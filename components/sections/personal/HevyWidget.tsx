"use client";

import { useEffect, useState } from "react";
import { getHevyStatusAction, getHevyRecapAction } from "@/app/actions/personal";
import { BodyDiagram } from "@/components/sections/personal/BodyDiagram";
import type {
  HevyExerciseFrequency,
  HevyMuscleGroup,
  HevyRecap,
  HevyStatus,
  HevyWorkoutDetail,
} from "@/types/personal";

type View = "recent" | "recap";

function isoDaysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

const SAMPLE_CURRENT: HevyWorkoutDetail = {
  title: "Push Day",
  date: isoDaysAgo(1),
  exerciseCount: 5,
  totalSets: 18,
  totalVolumeKg: 4200,
  exercises: [
    { title: "Bench Press (Barbell)", sets: 4 },
    { title: "Overhead Press (Barbell)", sets: 3 },
    { title: "Incline Press (Dumbbell)", sets: 4 },
    { title: "Lateral Raise (Dumbbell)", sets: 4 },
    { title: "Triceps Pushdown", sets: 3 },
  ],
  muscleGroups: ["chest", "shoulders", "triceps"],
};
const SAMPLE_RECENT: HevyWorkoutDetail[] = [
  {
    title: "Pull Day",
    date: isoDaysAgo(3),
    exerciseCount: 6,
    totalSets: 20,
    totalVolumeKg: 3900,
    exercises: [
      { title: "Lat Pulldown (Cable)", sets: 4 },
      { title: "Seated Row (Cable)", sets: 3 },
      { title: "Face Pull", sets: 3 },
      { title: "Bicep Curl (Barbell)", sets: 4 },
      { title: "Hammer Curl (Dumbbell)", sets: 3 },
      { title: "Deadlift (Barbell)", sets: 3 },
    ],
    muscleGroups: ["lats", "upper_back", "biceps", "hamstrings"],
  },
  {
    title: "Leg Day",
    date: isoDaysAgo(5),
    exerciseCount: 5,
    totalSets: 17,
    totalVolumeKg: 5200,
    exercises: [
      { title: "Squat (Barbell)", sets: 4 },
      { title: "Leg Press (Machine)", sets: 4 },
      { title: "Leg Curl (Machine)", sets: 3 },
      { title: "Leg Extension (Machine)", sets: 3 },
      { title: "Calf Raise (Machine)", sets: 3 },
    ],
    muscleGroups: ["quadriceps", "hamstrings", "calves"],
  },
  {
    title: "Push Day",
    date: isoDaysAgo(8),
    exerciseCount: 5,
    totalSets: 16,
    totalVolumeKg: 4000,
    exercises: [
      { title: "Bench Press (Barbell)", sets: 4 },
      { title: "Overhead Press (Barbell)", sets: 3 },
      { title: "Incline Press (Dumbbell)", sets: 3 },
      { title: "Lateral Raise (Dumbbell)", sets: 3 },
      { title: "Triceps Pushdown", sets: 3 },
    ],
    muscleGroups: ["chest", "shoulders", "triceps"],
  },
];
const SAMPLE_TOTAL_WORKOUTS = 127;
const SAMPLE_SAMPLE_SIZE = 50;
const SAMPLE_TOTAL_VOLUME = 182_000;
const SAMPLE_TOP_EXERCISES: HevyExerciseFrequency[] = [
  { name: "Bench Press (Barbell)", count: 14 },
  { name: "Squat (Barbell)", count: 12 },
  { name: "Deadlift (Barbell)", count: 10 },
  { name: "Pull Up", count: 9 },
  { name: "Overhead Press (Barbell)", count: 8 },
];
const SAMPLE_MUSCLE_GROUPS: HevyMuscleGroup[] = [
  { name: "Quadriceps", setCount: 22 },
  { name: "Chest", setCount: 18 },
  { name: "Lats", setCount: 16 },
  { name: "Shoulders", setCount: 12 },
  { name: "Biceps", setCount: 8 },
];

function ViewToggle({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  const tabs: { key: View; label: string }[] = [
    { key: "recent", label: "Recent Workouts" },
    { key: "recap", label: "Training Recap" },
  ];
  return (
    <div className="flex border-b border-divider text-[10px] font-bold uppercase tracking-[0.06em]">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={`flex-1 px-3 py-2 transition-colors ${
            view === tab.key ? "bg-accent text-neutral-100" : "text-foreground opacity-60 hover:opacity-100"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function ExerciseSetList({ exercises }: { exercises: { title: string; sets: number }[] }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      {exercises.map((exercise, i) => (
        <div key={`${i}-${exercise.title}`} className="flex items-baseline gap-2 text-xs">
          <span className="flex-shrink-0 font-mono font-bold text-accent-kicker">{exercise.sets}x</span>
          <span className="truncate opacity-80">{exercise.title}</span>
        </div>
      ))}
    </div>
  );
}

function FeaturedWorkout({
  workout,
  label,
  sample,
}: {
  workout: HevyWorkoutDetail;
  label: string;
  sample?: boolean;
}) {
  return (
    <div className="animate-fade-in p-3">
      <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.06em] text-accent-kicker">
        {label} — {formatDate(workout.date)}
        {sample && " · sample"}
      </div>
      <div className="mb-3 text-sm font-bold">{workout.title}</div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <BodyDiagram trainedGroups={workout.muscleGroups} />
        <ExerciseSetList exercises={workout.exercises} />
      </div>
      <div className="mt-3 text-xs opacity-70">
        {workout.exerciseCount} exercises · {workout.totalSets} sets · {workout.totalVolumeKg.toLocaleString()} kg moved
      </div>
    </div>
  );
}

function WorkoutRows({
  workouts,
  selectedIndex,
  onSelect,
}: {
  workouts: HevyWorkoutDetail[];
  selectedIndex: number;
  onSelect: (i: number) => void;
}) {
  if (!workouts.length) return null;
  return (
    <div className="divide-y divide-divider border-t border-divider">
      {workouts.map((workout, i) => (
        <button
          key={`${i}-${workout.title}-${workout.date}`}
          type="button"
          onClick={() => onSelect(i)}
          className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs transition-colors hover:bg-foreground/5 ${
            i === selectedIndex ? "bg-foreground/5 font-bold text-accent-kicker" : "opacity-70"
          }`}
        >
          <span className="truncate font-bold">{workout.title}</span>
          <span className="flex-shrink-0">
            {formatDate(workout.date)} · {workout.totalVolumeKg.toLocaleString()} kg
          </span>
        </button>
      ))}
    </div>
  );
}

function ExerciseRows({ exercises }: { exercises: HevyExerciseFrequency[] }) {
  return (
    <div className="divide-y divide-divider">
      {exercises.map((exercise, i) => (
        <div key={`${i}-${exercise.name}`} className="flex items-center gap-3 px-3 py-2 text-xs opacity-70">
          <span className="w-4 flex-shrink-0 font-mono font-bold text-accent-kicker">{i + 1}</span>
          <span className="min-w-0 flex-1 truncate font-bold">{exercise.name}</span>
          <span className="flex-shrink-0">{exercise.count}x</span>
        </div>
      ))}
    </div>
  );
}

function MuscleGroupBars({ groups }: { groups: HevyMuscleGroup[] }) {
  const max = Math.max(...groups.map((g) => g.setCount), 1);
  return (
    <div className="flex flex-col gap-2 p-3">
      {groups.map((group, i) => (
        <div key={`${i}-${group.name}`} className="flex items-center gap-2.5 text-xs">
          <span className="w-24 flex-shrink-0 truncate font-bold">{group.name}</span>
          <div className="h-2 flex-1 bg-foreground/10">
            <div className="h-full bg-accent" style={{ width: `${(group.setCount / max) * 100}%` }} />
          </div>
          <span className="w-14 flex-shrink-0 text-right opacity-70">{group.setCount} sets</span>
        </div>
      ))}
    </div>
  );
}

function RecentWorkouts() {
  const [status, setStatus] = useState<HevyStatus | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    getHevyStatusAction().then(setStatus);
  }, []);

  if (!status) {
    return <p className="p-3 text-sm leading-relaxed opacity-60">Pulling recent sessions…</p>;
  }

  if (!status.configured) {
    const all = [SAMPLE_CURRENT, ...SAMPLE_RECENT];
    return (
      <>
        <FeaturedWorkout
          key={selectedIndex}
          workout={all[selectedIndex]}
          label={selectedIndex === 0 ? "Last workout" : "Selected workout"}
          sample
        />
        <WorkoutRows workouts={all} selectedIndex={selectedIndex} onSelect={setSelectedIndex} />
      </>
    );
  }

  if (!status.current) {
    return <p className="p-3 text-sm leading-relaxed opacity-80">No workouts logged yet — check back later.</p>;
  }

  const all = [status.current, ...status.recent];

  return (
    <>
      <FeaturedWorkout
        key={selectedIndex}
        workout={all[selectedIndex]}
        label={selectedIndex === 0 ? "Last workout" : "Selected workout"}
      />
      <WorkoutRows workouts={all} selectedIndex={selectedIndex} onSelect={setSelectedIndex} />
    </>
  );
}

function TrainingRecap() {
  const [recap, setRecap] = useState<HevyRecap | null>(null);

  useEffect(() => {
    getHevyRecapAction().then(setRecap);
  }, []);

  if (!recap) {
    return <p className="p-3 text-sm leading-relaxed opacity-60">Crunching your training history…</p>;
  }

  const exercises = recap.configured ? recap.topExercises : SAMPLE_TOP_EXERCISES;

  if (!exercises.length) {
    return <p className="p-3 text-sm leading-relaxed opacity-80">Not enough workouts logged yet — check back later.</p>;
  }

  const totalWorkouts = recap.configured ? recap.totalWorkouts : SAMPLE_TOTAL_WORKOUTS;
  const totalVolumeKg = recap.configured ? recap.totalVolumeKg : SAMPLE_TOTAL_VOLUME;
  const sampleSize = recap.configured ? recap.sampleSize : SAMPLE_SAMPLE_SIZE;
  const muscleGroups = recap.configured ? recap.muscleGroups : SAMPLE_MUSCLE_GROUPS;

  return (
    <>
      <div className="p-3">
        <div className="text-sm font-bold">
          {totalWorkouts?.toLocaleString()} workouts logged
          {!recap.configured && " · sample"}
        </div>
        <div className="text-xs opacity-70">
          {totalVolumeKg?.toLocaleString()} kg moved · last {sampleSize} sampled
        </div>
      </div>
      <div className="border-t border-divider px-3 pt-2 text-[10px] font-bold uppercase tracking-[0.06em] text-accent-kicker">
        Most trained
      </div>
      <ExerciseRows exercises={exercises} />
      {muscleGroups.length > 0 && (
        <>
          <div className="border-t border-divider px-3 pt-2 text-[10px] font-bold uppercase tracking-[0.06em] text-accent-kicker">
            Body recap
          </div>
          <MuscleGroupBars groups={muscleGroups} />
        </>
      )}
    </>
  );
}

export function HevyWidget() {
  const [view, setView] = useState<View>("recent");

  return (
    <div className="border border-divider">
      <ViewToggle view={view} onChange={setView} />
      {view === "recent" ? <RecentWorkouts /> : <TrainingRecap />}
    </div>
  );
}
