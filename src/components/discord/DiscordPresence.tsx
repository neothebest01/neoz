import Image from "next/image";
import { Gamepad2, Music2 } from "lucide-react";
import { copy, type Locale } from "@/config/copy";
import { SocialIcon } from "@/components/ui/SocialIcon";
import type { PresenceView } from "@/hooks/usePresence";

export function presenceSummary(view: PresenceView, locale: Locale) {
  const t = copy[locale];
  if (view.phase === "stale") return t.reconnecting;
  if (!("data" in view)) return view.phase === "loading" ? t.connecting : t.unavailable;
  return t.discordStatuses[view.data.discord_status];
}

export function DiscordPresence({ locale, view }: { locale: Locale; view: PresenceView }) {
  if (view.phase === "disabled") return null;
  const t = copy[locale];
  const data = "data" in view ? view.data : undefined;
  const user = data?.discord_user;
  const custom = data?.activities.find((activity) => activity?.type === 4);
  const activity = data?.activities.find(
    (item) => item?.type !== 4 && item?.name && !(data.spotify && item.type === 2),
  );
  const spotify = data?.spotify;
  const album = spotify?.album_art_url?.match(/^https:\/\/i\.scdn\.co\/image\/[a-z0-9]+$/i)
    ? spotify.album_art_url
    : undefined;
  const avatar =
    user &&
    (user.avatar && /^[a-z0-9_]+$/i.test(user.avatar)
      ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`
      : `https://cdn.discordapp.com/embed/avatars/${(BigInt(user.id) >> BigInt(22)) % BigInt(6)}.png`);

  return (
    <article className="presence-panel">
      <h3>
        <SocialIcon platform="Discord" />
        {t.presence}
      </h3>
      <p className="presence-status" role="status">
        <span
          className="status-dot"
          data-status={view.phase === "fresh" ? data?.discord_status : undefined}
        />
        {presenceSummary(view, locale)}
      </p>
      {user && (
        <div className="presence-user">
          {avatar && <Image src={avatar} width={44} height={44} alt="" />}
          <div>
            <strong>{user.display_name || user.global_name || user.username}</strong>
            <p>@{user.username}</p>
          </div>
        </div>
      )}
      {custom?.state && <p className="discord-custom">{custom.state}</p>}
      {activity && (
        <div className="presence-activity">
          <Gamepad2 size={19} />
          <div>
            <strong>
              {activity.type === 0 ? `${t.playing} ` : ""}
              {activity.name}
            </strong>
            {activity.details && <p>{activity.details}</p>}
            {activity.state && <p>{activity.state}</p>}
          </div>
        </div>
      )}
      {spotify?.song && (
        <div className="presence-activity">
          {album ? <Image src={album} width={36} height={36} alt="" /> : <Music2 size={19} />}
          <div>
            <strong>{spotify.song}</strong>
            <p>{spotify.artist}</p>
          </div>
        </div>
      )}
    </article>
  );
}
