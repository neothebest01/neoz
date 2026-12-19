import { AudioLines, Circle, ChevronDown } from "lucide-react";
import { useState } from "react";
import { copy, type Locale } from "@/config/copy";
import type { NowPlaying } from "@/components/audio/Player";

export function DynamicIsland({
  locale,
  audio,
}: {
  locale: Locale;
  audio?: NowPlaying;
}) {
  const [expanded, setExpanded] = useState(false);
  const t = copy[locale];
  const label = audio?.playing ? audio.track.title : t.activity;
  return (
    <aside className="dynamic-island">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="island-content"
        onClick={() => setExpanded(!expanded)}
      >
        {audio?.playing ? <AudioLines size={15} /> : <Circle size={10} />}
        {label}
        <ChevronDown size={14} />
      </button>
      <div id="island-content" hidden={!expanded}>
        {audio && (
          <p>
            <AudioLines size={15} />
            {audio.track.title} · {audio.track.artist}
          </p>
        )}
        {!audio && <p>{t.noActivity}</p>}
      </div>
    </aside>
  );
}
