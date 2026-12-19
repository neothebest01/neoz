import Image from "next/image";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { copy, type Locale } from "@/config/copy";
import { profile } from "@/config/profile";
import { configuredSocials } from "@/config/socials";
import { SectionTitle } from "./SectionTitle";

export function About({
  locale,
  musicPlayer,
}: { locale: Locale; musicPlayer?: React.ReactNode }) {
  const t = copy[locale];
  return (
    <section className="content-section section-frame" id="about" aria-labelledby="about-heading">
      <SectionTitle id="about" number="01" label={t.identity} title={t.about} />
      <div className="about-grid" data-stagger>
        <article className="profile-panel">
          <div className="profile-intro">
            <Image src={profile.avatar} width={84} height={84} alt="" className="profile-avatar" />
            <div>
              <h3>{t.information}</h3>
              {profile.username && <p className="minor">@{profile.username}</p>}
              <p>{profile.bio?.[locale] ?? t.role}</p>
            </div>
          </div>
          <dl className="profile-facts">
            <div>
              <dt>{t.location}</dt>
              <dd>
                {profile.location[locale]} · {profile.timeZone}
              </dd>
            </div>
            <div>
              <dt>{t.languages}</dt>
              <dd>{profile.languages[locale]}</dd>
            </div>
            {!!profile.interests.length && (
              <div>
                <dt>{t.interests}</dt>
                <dd>{profile.interests.map((item) => item[locale]).join(" · ")}</dd>
              </div>
            )}
          </dl>
          {!!configuredSocials.length && (
            <div className="profile-socials">
              {configuredSocials
                .filter((entry) => entry.href)
                .map((entry) => (
                  <a
                    key={entry.label ?? entry.platform}
                    href={entry.href}
                    aria-label={entry.label ?? (entry.platform === "Phone" ? t.phone : entry.platform)}
                    target={entry.href?.startsWith("https:") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                  >
                    <SocialIcon platform={entry.platform} />
                  </a>
                ))}
            </div>
          )}
        </article>
        {profile.now && (
          <aside className="now-panel">
            <h3>
              <span className="signal" aria-hidden="true" />
              {t.now}
            </h3>
            <p>{profile.now[locale]}</p>
          </aside>
        )}
        <section className="skills-panel" aria-labelledby="profile-focus">
          <h3 id="profile-focus">{t.focusAreas}</h3>
          <ul className="tags">
            {profile.focusAreas.map((area) => <li key={area.en}>{area[locale]}</li>)}
          </ul>
          <h3>{t.skills}</h3>
          <ul className="tags">
            {profile.skills.map((skill) => <li key={skill}>{skill}</li>)}
          </ul>
          <h3>{t.tools}</h3>
          <ul className="tags">
            {profile.tools.map((tool) => <li key={tool}>{tool}</li>)}
          </ul>
        </section>
        <section className="now-panel goals-panel" aria-labelledby="profile-goals">
          <h3 id="profile-goals">{t.goals}</h3>
          <p>{profile.goals[locale]}</p>
        </section>
      </div>
      {musicPlayer}
    </section>
  );
}
