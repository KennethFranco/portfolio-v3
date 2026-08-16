"use client";

import { useEffect, useState } from "react";
import { getSpotifyStatusAction, getSpotifyTopTracksAction } from "@/app/actions/personal";
import type { SpotifyStatus, SpotifyTopTracks, SpotifyTrack } from "@/types/personal";

const POLL_MS = 30_000;
type View = "recent" | "recap";

function isoMinutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

function formatRelativeTime(iso: string): string {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const SAMPLE_CURRENT: SpotifyTrack = { title: "Nights", artist: "Frank Ocean", url: "https://open.spotify.com" };
const SAMPLE_RECENT: SpotifyTrack[] = [
  { title: "Ivy", artist: "Frank Ocean", url: "https://open.spotify.com", playedAt: isoMinutesAgo(12) },
  { title: "Bad Religion", artist: "Frank Ocean", url: "https://open.spotify.com", playedAt: isoMinutesAgo(48) },
  { title: "Pyramids", artist: "Frank Ocean", url: "https://open.spotify.com", playedAt: isoMinutesAgo(300) },
];
const SAMPLE_TOP_TRACKS: SpotifyTrack[] = [
  { title: "Ivy", artist: "Frank Ocean", url: "https://open.spotify.com" },
  { title: "Nights", artist: "Frank Ocean", url: "https://open.spotify.com" },
  { title: "Self Control", artist: "Frank Ocean", url: "https://open.spotify.com" },
  { title: "Pyramids", artist: "Frank Ocean", url: "https://open.spotify.com" },
  { title: "White Ferrari", artist: "Frank Ocean", url: "https://open.spotify.com" },
];

function EqualizerBars() {
  return (
    <span className="flex h-2.5 items-end gap-[2px]" aria-hidden="true">
      <span className="h-2.5 w-[2px] origin-bottom animate-eq-bounce bg-accent-kicker [animation-delay:-0.3s]" />
      <span className="h-2.5 w-[2px] origin-bottom animate-eq-bounce bg-accent-kicker [animation-delay:-0.15s]" />
      <span className="h-2.5 w-[2px] origin-bottom animate-eq-bounce bg-accent-kicker" />
    </span>
  );
}

function ViewToggle({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  const tabs: { key: View; label: string }[] = [
    { key: "recent", label: "Recently Played" },
    { key: "recap", label: "Yearly Recap" },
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

function FeaturedTrack({
  track,
  label,
  sample,
}: {
  track: SpotifyTrack;
  label: React.ReactNode;
  sample?: boolean;
}) {
  return (
    <a
      href={track.url}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-3.5 p-3 transition-colors hover:bg-foreground/5"
    >
      {track.albumArt ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={track.albumArt} alt="" className="h-14 w-14 flex-shrink-0 border border-divider object-cover" />
      ) : (
        <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center border border-divider text-center font-mono text-[9px] leading-tight text-neutral-700">
          ALBUM
          <br />
          ART
        </div>
      )}
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.06em] text-accent-kicker">
          {label}
          {sample && " · sample"}
        </div>
        <div className="truncate text-sm font-bold">{track.title}</div>
        <div className="truncate text-xs opacity-70">{track.artist}</div>
      </div>
    </a>
  );
}

function TrackRows({ rows }: { rows: { track: SpotifyTrack; stat?: string }[] }) {
  if (!rows.length) return null;
  return (
    <div className="divide-y divide-divider border-t border-divider">
      {rows.map(({ track, stat }, i) => (
        <a
          key={`${i}-${track.title}-${track.artist}`}
          href={track.url}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between gap-3 px-3 py-2 text-xs opacity-70 transition-colors hover:bg-foreground/5 hover:opacity-100"
        >
          <span className="flex min-w-0 items-baseline gap-1.5">
            <span className="truncate font-bold">{track.title}</span>
            <span className="truncate">{track.artist}</span>
          </span>
          {stat && <span className="flex-shrink-0">{stat}</span>}
        </a>
      ))}
    </div>
  );
}

function RecentPlayed() {
  const [status, setStatus] = useState<SpotifyStatus | null>(null);

  useEffect(() => {
    let cancelled = false;
    let interval: ReturnType<typeof setInterval> | undefined;

    function poll() {
      getSpotifyStatusAction().then((next) => {
        if (cancelled) return;
        setStatus(next);
        // Nothing will change until env vars are added (which needs a
        // server restart anyway), so don't bother polling until then.
        if (next.configured && !interval) {
          interval = setInterval(poll, POLL_MS);
        }
      });
    }
    poll();

    return () => {
      cancelled = true;
      if (interval) clearInterval(interval);
    };
  }, []);

  if (!status) {
    return <p className="p-3 text-sm leading-relaxed opacity-60">Checking what's playing…</p>;
  }

  if (!status.configured) {
    return (
      <>
        <FeaturedTrack
          track={SAMPLE_CURRENT}
          label={
            <>
              <EqualizerBars />
              Now playing
            </>
          }
          sample
        />
        <TrackRows rows={SAMPLE_RECENT.map((track) => ({ track, stat: formatRelativeTime(track.playedAt!) }))} />
      </>
    );
  }

  if (!status.current) {
    return <p className="p-3 text-sm leading-relaxed opacity-80">Nothing playing right now — check back later.</p>;
  }

  const { current, isPlaying, recent } = status;

  return (
    <>
      <FeaturedTrack
        track={current}
        label={
          <>
            {isPlaying && <EqualizerBars />}
            {isPlaying ? "Now playing" : "Last played"}
            {!isPlaying && current.playedAt && ` · ${formatRelativeTime(current.playedAt)}`}
          </>
        }
      />
      <TrackRows
        rows={recent.map((track) => ({ track, stat: track.playedAt ? formatRelativeTime(track.playedAt) : undefined }))}
      />
    </>
  );
}

function YearlyRecap() {
  const [topTracks, setTopTracks] = useState<SpotifyTopTracks | null>(null);

  useEffect(() => {
    getSpotifyTopTracksAction().then(setTopTracks);
  }, []);

  if (!topTracks) {
    return <p className="p-3 text-sm leading-relaxed opacity-60">Crunching a year of listening…</p>;
  }

  const tracks = topTracks.configured ? topTracks.tracks : SAMPLE_TOP_TRACKS;

  if (!tracks.length) {
    return <p className="p-3 text-sm leading-relaxed opacity-80">Not enough listening history yet — check back later.</p>;
  }

  const [top, ...rest] = tracks;

  return (
    <>
      <FeaturedTrack track={top} label="#1 most played" sample={!topTracks.configured} />
      <TrackRows rows={rest.map((track, i) => ({ track, stat: `#${i + 2}` }))} />
    </>
  );
}

export function SpotifyWidget() {
  const [view, setView] = useState<View>("recent");

  return (
    <div className="border border-divider">
      <ViewToggle view={view} onChange={setView} />
      {view === "recent" ? <RecentPlayed /> : <YearlyRecap />}
    </div>
  );
}
