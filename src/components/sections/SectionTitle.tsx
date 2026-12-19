import type { Section } from "@/config/copy";

export function SectionTitle({
  id,
  number,
  label,
  title,
}: {
  id: Section;
  number: string;
  label: string;
  title: string;
}) {
  return (
    <header className="section-title" data-reveal>
      <p className="eyebrow">
        <span>{number}</span> / {label}
      </p>
      <h2 id={`${id}-heading`} tabIndex={-1}>
        {title}
      </h2>
    </header>
  );
}
