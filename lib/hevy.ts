import type {
  HevyExerciseFrequency,
  HevyExerciseSetCount,
  HevyMuscleGroup,
  HevyRecap,
  HevyStatus,
  HevyWorkoutDetail,
  HevyWorkoutSummary,
} from "@/types/personal";

const workoutsUrl = (page: number, pageSize: number) =>
  `https://api.hevyapp.com/v1/workouts?page=${page}&pageSize=${pageSize}`;
const WORKOUT_COUNT_URL = "https://api.hevyapp.com/v1/workouts/count";
const exerciseTemplateUrl = (id: string) => `https://api.hevyapp.com/v1/exercise_templates/${id}`;
// Hevy caps pageSize at 10, so a true full-year aggregate would take dozens
// of paginated calls. Sample a handful of pages instead and label the
// sample size honestly rather than imply a full year like Spotify's API can.
const RECAP_PAGES = 5;
const RECAP_PAGE_SIZE = 10;

interface HevySet {
  weight_kg: number | null;
  reps: number | null;
}

interface HevyExercise {
  title: string;
  exercise_template_id: string;
  sets: HevySet[];
}

interface HevyWorkoutRaw {
  title: string;
  start_time: string;
  exercises: HevyExercise[];
}

function prettifyMuscleGroup(raw: string): string {
  return raw.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function volumeKg(workout: HevyWorkoutRaw): number {
  return workout.exercises.reduce(
    (sum, ex) => sum + ex.sets.reduce((s, set) => s + (set.weight_kg ?? 0) * (set.reps ?? 0), 0),
    0,
  );
}

function summarize(workout: HevyWorkoutRaw): HevyWorkoutSummary {
  return {
    title: workout.title,
    date: workout.start_time,
    exerciseCount: workout.exercises.length,
    totalSets: workout.exercises.reduce((sum, ex) => sum + ex.sets.length, 0),
    totalVolumeKg: Math.round(volumeKg(workout)),
  };
}

export async function getHevyStatus(): Promise<HevyStatus> {
  const apiKey = process.env.HEVY_API_KEY;
  if (!apiKey) return { configured: false, recent: [] };

  const headers = { "api-key": apiKey };
  const res = await fetch(workoutsUrl(1, 5), { headers, cache: "no-store" });
  if (!res.ok) return { configured: true, recent: [] };

  const data = await res.json();
  const workouts: HevyWorkoutRaw[] = data?.workouts ?? [];
  if (!workouts.length) return { configured: true, recent: [] };

  // Look up the muscle group for every distinct exercise across all fetched
  // workouts once, so each workout (not just the featured one) can show its
  // own body diagram when clicked.
  const templateIds = [
    ...new Set(workouts.flatMap((w) => w.exercises.map((ex) => ex.exercise_template_id))),
  ];
  const templates = await Promise.all(
    templateIds.map((id) =>
      fetch(exerciseTemplateUrl(id), { headers, cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ),
  );
  const muscleGroupByTemplate = new Map<string, string>();
  templates.forEach((template, i) => {
    if (template?.primary_muscle_group) muscleGroupByTemplate.set(templateIds[i], template.primary_muscle_group);
  });

  function detail(workout: HevyWorkoutRaw): HevyWorkoutDetail {
    const exercises: HevyExerciseSetCount[] = workout.exercises.map((ex) => ({
      title: ex.title,
      sets: ex.sets.length,
    }));
    const muscleGroups = [
      ...new Set(
        workout.exercises
          .map((ex) => muscleGroupByTemplate.get(ex.exercise_template_id))
          .filter((g): g is string => Boolean(g)),
      ),
    ];
    return { ...summarize(workout), exercises, muscleGroups };
  }

  const [currentRaw, ...recentRaw] = workouts;
  return {
    configured: true,
    current: detail(currentRaw),
    recent: recentRaw.map(detail),
  };
}

export async function getHevyRecap(): Promise<HevyRecap> {
  const apiKey = process.env.HEVY_API_KEY;
  if (!apiKey) return { configured: false, topExercises: [], muscleGroups: [] };

  const headers = { "api-key": apiKey };

  const countRes = await fetch(WORKOUT_COUNT_URL, { headers, cache: "no-store" });
  if (!countRes.ok) return { configured: false, topExercises: [], muscleGroups: [] };
  const countData = await countRes.json();
  const totalWorkouts: number = countData?.workout_count ?? 0;

  const pages = await Promise.all(
    Array.from({ length: RECAP_PAGES }, (_, i) =>
      fetch(workoutsUrl(i + 1, RECAP_PAGE_SIZE), { headers, cache: "no-store" }).then((r) =>
        r.ok ? r.json() : null,
      ),
    ),
  );
  const workouts: HevyWorkoutRaw[] = pages.flatMap((page) => page?.workouts ?? []);

  // Key by template ID (not title) since that's the stable join key against
  // the exercise-template library — titles alone aren't guaranteed unique.
  const exerciseTitles = new Map<string, string>();
  const exerciseOccurrences = new Map<string, number>();
  const setsByTemplate = new Map<string, number>();
  let totalVolumeKg = 0;

  for (const workout of workouts) {
    totalVolumeKg += volumeKg(workout);
    for (const exercise of workout.exercises) {
      const id = exercise.exercise_template_id;
      exerciseTitles.set(id, exercise.title);
      exerciseOccurrences.set(id, (exerciseOccurrences.get(id) ?? 0) + 1);
      setsByTemplate.set(id, (setsByTemplate.get(id) ?? 0) + exercise.sets.length);
    }
  }

  const topExercises: HevyExerciseFrequency[] = [...exerciseOccurrences.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, count]) => ({ name: exerciseTitles.get(id) ?? id, count }));

  // Body recap: join each distinct exercise against its template to find
  // its primary muscle group, then weight by sets logged (a fairer measure
  // of training volume than raw exercise-occurrence count).
  const templateIds = [...setsByTemplate.keys()];
  const templates = await Promise.all(
    templateIds.map((id) =>
      fetch(exerciseTemplateUrl(id), { headers, cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ),
  );

  const setsByMuscleGroup = new Map<string, number>();
  templates.forEach((template, i) => {
    const muscleGroup: string | undefined = template?.primary_muscle_group;
    if (!muscleGroup) return;
    const sets = setsByTemplate.get(templateIds[i]) ?? 0;
    setsByMuscleGroup.set(muscleGroup, (setsByMuscleGroup.get(muscleGroup) ?? 0) + sets);
  });

  const muscleGroups: HevyMuscleGroup[] = [...setsByMuscleGroup.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, setCount]) => ({ name: prettifyMuscleGroup(name), setCount }));

  return {
    configured: true,
    totalWorkouts,
    sampleSize: workouts.length,
    totalVolumeKg: Math.round(totalVolumeKg),
    topExercises,
    muscleGroups,
  };
}
