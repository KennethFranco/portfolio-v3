export interface SpotifyTrack {
  title: string;
  artist: string;
  albumArt?: string;
  url?: string;
  playedAt?: string;
}

export interface SpotifyStatus {
  configured: boolean;
  isPlaying: boolean;
  current?: SpotifyTrack;
  recent: SpotifyTrack[];
}

export interface SpotifyTopTracks {
  configured: boolean;
  tracks: SpotifyTrack[];
}

export interface HevyWorkoutSummary {
  title: string;
  date: string;
  exerciseCount: number;
  totalSets: number;
  totalVolumeKg: number;
}

export interface HevyExerciseSetCount {
  title: string;
  sets: number;
}

export interface HevyWorkoutDetail extends HevyWorkoutSummary {
  exercises: HevyExerciseSetCount[];
  // Raw Hevy muscle-group slugs (e.g. "chest", "upper_back") trained in
  // this workout, deduped — used to drive the body diagram.
  muscleGroups: string[];
}

export interface HevyStatus {
  configured: boolean;
  current?: HevyWorkoutDetail;
  recent: HevyWorkoutDetail[];
}

export interface HevyExerciseFrequency {
  name: string;
  count: number;
}

export interface HevyMuscleGroup {
  name: string;
  setCount: number;
}

export interface HevyRecap {
  configured: boolean;
  totalWorkouts?: number;
  sampleSize?: number;
  totalVolumeKg?: number;
  topExercises: HevyExerciseFrequency[];
  muscleGroups: HevyMuscleGroup[];
}
