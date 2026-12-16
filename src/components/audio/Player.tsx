"use client";

import Image from "next/image";
import {
  ChevronDown,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { copy, type Locale } from "@/config/copy";
import type { Track } from "@/config/music";
import { readPreference, writePreference } from "@/lib/preferences";

export type NowPlaying = { track: Track; playing: boolean };

function timeLabel(seconds: number) {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function Visualizer({
  analyser,
  active,
  onBass,
}: {
  analyser: AnalyserNode;
  active: boolean;
  onBass: (level: number) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current;
    const drawing = node?.getContext("2d");
    if (!node || !drawing || !active) return;
    const bins = new Uint8Array(analyser.frequencyBinCount);
    const hzPerBin = analyser.context.sampleRate / analyser.fftSize;
    const bassStart = Math.max(1, Math.ceil(40 / hzPerBin));
    const bassEnd = Math.floor(180 / hzPerBin) + 1;
    const barStride = Math.max(1, Math.round(800 / hzPerBin));
    let frame = 0;
    let baseline = 0;
    const paint = () => {
      analyser.getByteFrequencyData(bins);
      let energy = 0;
      for (let bin = bassStart; bin < bassEnd; bin++) energy += bins[bin];
      const level = energy / ((bassEnd - bassStart) * 255);
      baseline += (level - baseline) * 0.04;
      onBass(Math.min(1, Math.max(0, (level - 0.25) * 0.85 + (level - baseline) * 2)));

      drawing.clearRect(0, 0, node.width, node.height);
      drawing.fillStyle = "#d7d7d7";
      for (let band = 0; band < 12; band++) {
        const height = Math.max(2, bins[Math.min(band * barStride, bins.length - 1)] * 0.075);
        drawing.fillRect(band * 5, (node.height - height) / 2, 2, height);
      }
      frame = requestAnimationFrame(paint);
    };

    function sync() {
      cancelAnimationFrame(frame);
      if (document.hidden) onBass(0);
      else frame = requestAnimationFrame(paint);
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", sync);
      onBass(0);
      drawing.clearRect(0, 0, node.width, node.height);
    };
  }, [active, analyser, onBass]);

  return <canvas ref={canvas} width={60} height={20} aria-hidden="true" />;
}

export default function Player({
  locale,
  tracks,
  motion,
  onBass,
  onChange,
}: {
  locale: Locale;
  tracks: Track[];
  motion: boolean;
  onBass: (level: number) => void;
  onChange: (value: NowPlaying) => void;
}) {
  const t = copy[locale];
  const audio = useRef<HTMLAudioElement>(null);
  const graph = useRef<{ context: AudioContext; analyser: AnalyserNode } | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode>();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.65);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState(false);
  const track = tracks[index];

  useEffect(() => {
    const node = audio.current;
    if (!node) return;
    const stored = readPreference("volume");
    const parsed =
      stored !== null && Number.isFinite(Number(stored))
        ? Math.min(1, Math.max(0, Number(stored)))
        : 0.65;
    node.volume = parsed;
    node.muted = readPreference("muted") === "true";
  }, []);

  useEffect(() => {
    const node = audio.current;
    return () => {
      node?.pause();
      const current = graph.current;
      if (current) void current.context.close().catch(() => {});
      graph.current = null;
    };
  }, []);

  useEffect(() => {
    onChange({ track, playing });
  }, [onChange, playing, track]);

  function start(node: HTMLAudioElement) {
    setError(false);
    // Keep playback independent from the visualizer on browsers without Web Audio.
    if (
      !graph.current &&
      motion &&
      typeof AudioContext !== "undefined" &&
      !track.source.startsWith("https://")
    ) {
      try {
        const context = new AudioContext();
        const spectrum = context.createAnalyser();
        spectrum.fftSize = 2048;
        spectrum.minDecibels = -80;
        spectrum.maxDecibels = -10;
        spectrum.smoothingTimeConstant = 0.55;
        context.createMediaElementSource(node).connect(spectrum);
        spectrum.connect(context.destination);
        graph.current = { context, analyser: spectrum };
        setAnalyser(spectrum);
      } catch {
        /* Audio playback can continue without analysis. */
      }
    }
    if (graph.current) void graph.current.context.resume().catch(() => {});
    void node.play().catch((reason: unknown) => {
      if (!(reason instanceof DOMException && reason.name === "AbortError")) setError(true);
    });
  }

  function changeTrack(offset: number, continuePlaying = playing) {
    const node = audio.current;
    if (!node) return;
    const nextIndex = (index + offset + tracks.length) % tracks.length;
    if (nextIndex === index) return;
    setIndex(nextIndex);
    setError(false);
    setDuration(0);
    setPosition(0);
    node.src = tracks[nextIndex].source;
    if (continuePlaying) start(node);
  }

  return (
    <aside className="music-player" aria-label={t.music}>
      <h3><Music2 size={18} aria-hidden="true" /> {t.musicHeading}</h3>
      <audio
        ref={audio}
        src={tracks[0].source}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setError(true)}
        onEnded={() => {
          setPlaying(false);
          changeTrack(1, true);
        }}
        onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
        onDurationChange={(event) =>
          setDuration(
            Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0,
          )
        }
        onVolumeChange={(event) => {
          setVolume(event.currentTarget.volume);
          setMuted(event.currentTarget.muted);
        }}
      />
      <div className="player-bar">
        <button
          className="icon-button play-button"
          aria-label={playing ? t.pause : t.play}
          onClick={() => {
            const node = audio.current;
            if (node?.paused) start(node);
            else node?.pause();
          }}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <button
          className="player-details"
          aria-expanded={expanded}
          aria-controls="player-controls"
          onClick={() => setExpanded(!expanded)}
        >
          {track.artwork && <Image src={track.artwork} alt="" width={32} height={32} />}
          <span>
            <strong>{track.title}</strong>
            <small>{track.artist}</small>
          </span>
          <ChevronDown size={15} />
        </button>
        {motion && analyser && (
          <Visualizer
            analyser={analyser}
            active={playing && !muted && volume > 0}
            onBass={onBass}
          />
        )}
      </div>
      <div id="player-controls" className="player-controls" hidden={!expanded}>
        <div className="seek-row">
          <span>{timeLabel(position)}</span>
          <input
            type="range"
            aria-label={t.progress}
            min={0}
            max={duration || 1}
            step={0.1}
            value={Math.min(position, duration)}
            disabled={!duration}
            onChange={(event) => {
              if (audio.current) audio.current.currentTime = event.target.valueAsNumber;
            }}
          />
          <span>{timeLabel(duration)}</span>
        </div>
        <div className="track-controls">
          {tracks.length > 1 && (
            <>
              <button className="icon-button" aria-label={t.previous} onClick={() => changeTrack(-1)}>
                <SkipBack size={16} />
              </button>
              <button className="icon-button" aria-label={t.next} onClick={() => changeTrack(1)}>
                <SkipForward size={16} />
              </button>
            </>
          )}
          <button
            className="icon-button"
            aria-label={muted ? t.unmute : t.mute}
            onClick={() => {
              if (audio.current) audio.current.muted = !muted;
              writePreference("muted", String(!muted));
            }}
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <input
            type="range"
            aria-label={t.volume}
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(event) => {
              if (audio.current) audio.current.volume = event.target.valueAsNumber;
              writePreference("volume", event.target.value);
            }}
          />
        </div>
      </div>
      {error && (
        <p className="audio-error" role="status">
          <Music2 size={14} />
          {t.audioError}
        </p>
      )}
    </aside>
  );
}
