import { AudioLines, Circle, ChevronDown } from "lucide-react";
import { useState } from "react";
import { copy, type Locale } from "@/config/copy";
import { DiscordPresence, presenceSummary } from "@/components/discord/DiscordPresence";
import type { NowPlaying } from "@/components/audio/Player";
import type { PresenceView } from "@/hooks/usePresence";

export function DynamicIsland({
  locale,
  presence,
  audio,
}: {
  locale: Locale;
  presence: PresenceView;
  audio?: NowPlaying;
}) {
  const [expanded, setExpanded] = useState(false);
  const t = copy[locale];
  const hasPresence = presence.phase !== "disabled";
  const label = audio?.playing
    ? audio.track.title
    : hasPresence
      ? presenceSummary(presence, locale)
      : t.activity;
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
        <DiscordPresence locale={locale} view={presence} />
        {audio && (
          <p>
            <AudioLines size={15} />
            {audio.track.title} · {audio.track.artist}
          </p>
        )}
        {!hasPresence && !audio && <p>{t.noActivity}</p>}
      </div>
    </aside>
  );
}
