import type { SpotifyStatus, SpotifyTopTracks, SpotifyTrack } from "@/types/personal";

const TOKEN_URL = "https://accounts.spotify.com/api/token";
const NOW_PLAYING_URL = "https://api.spotify.com/v1/me/player/currently-playing";
// Fetch a generous window so five *unique* tracks can be found even when
// the same song was replayed several times in a row.
const RECENTLY_PLAYED_URL = "https://api.spotify.com/v1/me/player/recently-played?limit=50";
// long_term covers roughly the last year of listening — Spotify's closest
// thing to a "recap" range. Requires the user-top-read scope. Fetch extra
// so five unique songs can be found even when Spotify ranks a single and
// its album cut as separate track IDs.
const TOP_TRACKS_URL = "https://api.spotify.com/v1/me/top/tracks?time_range=long_term&limit=20";

interface SpotifyApiTrack {
  name: string;
  artists: { name: string }[];
  album: { images: { url: string }[] };
  external_urls: { spotify: string };
}

function mapTrack(track: SpotifyApiTrack, playedAt?: string): SpotifyTrack {
  return {
    title: track.name,
    artist: track.artists.map((a) => a.name).join(", "),
    albumArt: track.album.images[0]?.url,
    url: track.external_urls.spotify,
    playedAt,
  };
}

function trackKey(track: SpotifyTrack): string {
  return `${track.title}::${track.artist}`.toLowerCase();
}

async function getAccessToken(): Promise<string | null> {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) return null;

  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshToken }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.access_token ?? null;
}

export async function getSpotifyStatus(): Promise<SpotifyStatus> {
  const accessToken = await getAccessToken();
  if (!accessToken) return { configured: false, isPlaying: false, recent: [] };

  const headers = { Authorization: `Bearer ${accessToken}` };

  let current: SpotifyTrack | undefined;
  let isPlaying = false;

  const nowRes = await fetch(NOW_PLAYING_URL, { headers, cache: "no-store" });
  if (nowRes.status === 200) {
    const data = await nowRes.json();
    if (data?.item) {
      current = mapTrack(data.item);
      isPlaying = Boolean(data.is_playing);
    }
  }

  const seen = new Set<string>();
  if (current) seen.add(trackKey(current));

  let recent: SpotifyTrack[] = [];
  const recentRes = await fetch(RECENTLY_PLAYED_URL, { headers, cache: "no-store" });
  if (recentRes.ok) {
    const data = await recentRes.json();
    const items: { track: SpotifyApiTrack; played_at: string }[] = data?.items ?? [];
    for (const item of items) {
      const track = mapTrack(item.track, item.played_at);
      const key = trackKey(track);
      if (seen.has(key)) continue;
      seen.add(key);
      recent.push(track);
    }
  }

  // Currently-playing track becomes the featured card; the rest of the
  // deduplicated recently-played list fills out the history strip below it.
  if (!current && recent.length) {
    current = recent.shift();
  }

  return { configured: true, isPlaying, current, recent: recent.slice(0, 4) };
}

export async function getSpotifyTopTracks(): Promise<SpotifyTopTracks> {
  const accessToken = await getAccessToken();
  if (!accessToken) return { configured: false, tracks: [] };

  const res = await fetch(TOP_TRACKS_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  // A 403 here almost always means the refresh token predates the
  // user-top-read scope being added — treat it the same as unconfigured.
  if (!res.ok) return { configured: false, tracks: [] };

  const data = await res.json();
  const items: SpotifyApiTrack[] = data?.items ?? [];

  const seen = new Set<string>();
  const tracks: SpotifyTrack[] = [];
  for (const item of items) {
    const track = mapTrack(item);
    const key = trackKey(track);
    if (seen.has(key)) continue;
    seen.add(key);
    tracks.push(track);
    if (tracks.length === 5) break;
  }

  return { configured: true, tracks };
}
