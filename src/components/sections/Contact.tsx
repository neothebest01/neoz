import { ArrowRight, ArrowUpRight, Copy, Mail } from "lucide-react";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { copy, type Locale } from "@/config/copy";
import { configuredSocials } from "@/config/socials";
import { SectionTitle } from "./SectionTitle";

export function Contact({ locale, notify }: { locale: Locale; notify: (message: string) => void }) {
  const t = copy[locale];
  const email = configuredSocials.find((entry) => entry.platform === "Email");
  const emailHref = email?.href?.startsWith("mailto:") ? email.href : undefined;
  const contactLinks = configuredSocials.filter((entry) => entry.platform !== "Email");

  const requiredEmailField = {
    required: true,
    onInvalid(event: React.InvalidEvent<HTMLInputElement | HTMLTextAreaElement>) {
      if (event.currentTarget.validity.valueMissing) {
        event.currentTarget.setCustomValidity(t.emailForm.missingField);
      }
    },
    onInput(event: React.FormEvent<HTMLInputElement | HTMLTextAreaElement>) {
      event.currentTarget.setCustomValidity("");
    },
  };

  async function copyText(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      notify(t.copied);
    } catch {
      notify(t.copyFailed);
    }
  }

  function openEmailDraft(event: React.FormEvent<HTMLFormElement>, recipient: string) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const subject = String(fields.get("subject") ?? "").trim();
    const message = String(fields.get("body") ?? "").trim();
    if (!subject || !message) {
      notify(t.emailForm.required);
      event.currentTarget.querySelector<HTMLElement>(subject ? "textarea" : "input")?.focus();
      return;
    }
    const body = message.replace(/\r?\n/g, "\r\n");
    const draft = new URL(recipient);
    draft.search = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.assign(draft.href);
  }

  return (
    <section
      className="content-section contact-section section-frame"
      id="contact"
      aria-labelledby="contact-heading"
    >
      <SectionTitle id="contact" number="03" label={t.communication} title={t.contact} />
      <p className="contact-lead" data-reveal>
        {t.contactText}
      </p>
      {contactLinks.length > 0 && (
        <ul className="contact-list" data-stagger>
          {contactLinks.map((entry) => {
            const label = entry.label ?? (entry.platform === "Phone" ? t.phone : entry.platform);
            const title = (
              <>
                <span className="social-icon">
                  <SocialIcon platform={entry.platform} />
                </span>
                <span>{label}</span>
              </>
            );
            return (
              <li key={label}>
                <div className="contact-entry">
                  {entry.href ? (
                    <a
                      href={entry.href}
                      target={entry.href?.startsWith("https:") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                    >
                      {title}
                      <ArrowUpRight size={16} />
                    </a>
                  ) : (
                    <span>{title}</span>
                  )}
                  {entry.handle && <span className="contact-handle">{entry.handle}</span>}
                </div>
                {entry.copy && (
                  <button
                    className="icon-button"
                    aria-label={`${t.copy} ${label}`}
                    onClick={() => copyText(entry.copy!)}
                  >
                    <Copy size={16} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {email && emailHref && (
        <form
          className="contact-email"
          action={emailHref}
          aria-labelledby="contact-email-heading"
          aria-describedby="contact-email-hint"
          onSubmit={(event) => openEmailDraft(event, emailHref)}
          data-reveal
        >
          <div className="contact-email-header">
            <div>
              <h3 id="contact-email-heading"><Mail size={20} aria-hidden="true" />{t.emailForm.title}</h3>
              <a href={emailHref} aria-label={`Email ${email.handle}`}>{email.handle}</a>
            </div>
            {email.copy && (
              <button type="button" className="icon-button" aria-label={`${t.copy} Email`} onClick={() => copyText(email.copy!)}>
                <Copy size={16} />
              </button>
            )}
          </div>
          <label>
            {t.emailForm.subject}
            <input name="subject" type="text" maxLength={120} {...requiredEmailField} />
          </label>
          <label>
            {t.emailForm.message}
            <textarea name="body" rows={5} maxLength={1500} {...requiredEmailField} />
          </label>
          <div className="contact-email-actions">
            <button type="submit" className="button button-solid">
              {t.emailForm.submit}<ArrowUpRight size={16} aria-hidden="true" />
            </button>
            <p id="contact-email-hint">{t.emailForm.hint}</p>
          </div>
        </form>
      )}
      {!contactLinks.length && !emailHref && (
        <p className="empty-contact" data-reveal>
          <ArrowRight size={17} aria-hidden="true" />
          {t.emptyContact}
        </p>
      )}
    </section>
  );
}
