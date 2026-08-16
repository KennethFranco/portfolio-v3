"use server";

import { getSpotifyStatus, getSpotifyTopTracks } from "@/lib/spotify";
import { getHevyStatus, getHevyRecap } from "@/lib/hevy";
import type { SpotifyStatus, SpotifyTopTracks, HevyStatus, HevyRecap } from "@/types/personal";

export async function getSpotifyStatusAction(): Promise<SpotifyStatus> {
  try {
    return await getSpotifyStatus();
  } catch {
    return { configured: false, isPlaying: false, recent: [] };
  }
}

export async function getSpotifyTopTracksAction(): Promise<SpotifyTopTracks> {
  try {
    return await getSpotifyTopTracks();
  } catch {
    return { configured: false, tracks: [] };
  }
}

export async function getHevyStatusAction(): Promise<HevyStatus> {
  try {
    return await getHevyStatus();
  } catch {
    return { configured: false, recent: [] };
  }
}

export async function getHevyRecapAction(): Promise<HevyRecap> {
  try {
    return await getHevyRecap();
  } catch {
    return { configured: false, topExercises: [] };
  }
}
