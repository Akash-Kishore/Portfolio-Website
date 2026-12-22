import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { GoLink } from '@/components/ui/GoLink';
import { achievements, certificates, education, extras, person, projects, resumeFile, roles, skills } from '@/lib/content';

export const metadata: Metadata = { title: 'Résumé', description: 'Education, projects, achievements, volunteering, certifications and skills.' };

const out = { target: '_blank', rel: 'noopener noreferrer' };
const Part = ({ title, children }: { title: string; children: ReactNode }) => <section><h2>{title}</h2>{children}</section>;
const Item = ({ title, when, children }: { title: ReactNode; when: string; children: ReactNode }) => (
  <div className="item"><h3>{title}</h3><span>{when}</span><div>{children}</div></div>
);

/** The same sections and the same words as the PDF, in the same order. */
export default function Resume() {
  return (
    <article className="cv" data-section="" data-ground="paper">
      <header data-draw="">
        <h1>{person.name}</h1>
        <p>Quantum computing and applied machine learning. {person.city}.</p>
        <p className="links">
          <a href={`mailto:${person.email}`}>{person.email}</a>
          {person.links.map((l) => <a key={l.label} href={l.href} {...out}>{l.label}</a>)}
        </p>
        <div className="row"><a className="btn solid" href={resumeFile} download>Download résumé</a><GoLink className="btn" href="/">Go back</GoLink></div>
      </header>
      <div>
        <Part title="Education">{education.map((e) => <Item key={e.place} title={e.place} when={e.when}><p>{e.what}. {e.score}</p></Item>)}</Part>
        {(['Research projects', 'Software and machine learning projects'] as const).map((part) => (
          <Part key={part} title={part}>
            {projects.filter((p) => p.cv.part === part).map((p) => (
              <Item key={p.slug} title={<GoLink href={`/work/${p.slug}`}>{p.slug === 'q-quest' ? `${p.short}, ${p.title}` : p.title}</GoLink>} when={p.when}>
                <p className="kind">{p.kind}</p>
                <ul>{p.cv.points.map((x) => <li key={x}>{x}</li>)}</ul>
                <p><strong>Technologies:</strong> {p.cv.tools}</p>
                <p className="more"><a href={p.repo} {...out}>GitHub</a>{p.extra && <a href={p.extra.href} {...out}>{p.extra.label}</a>}</p>
              </Item>
            ))}
          </Part>
        ))}
        <Part title="Achievements">{achievements.map((a) => <Item key={a.title} title={`${a.rank} ${a.of}, ${a.title}, ${a.by}`} when={a.when}><p>{a.text}</p></Item>)}</Part>
        <Part title="Leadership and volunteering">{[...roles, ...extras].map((r) => <Item key={r.place} title={`${r.what}, ${r.place}`} when={r.when}><p>{r.text}</p></Item>)}</Part>
        <Part title="Certifications">{certificates.map((c) => <Item key={c.title} title={<a href={c.url} {...out}>{c.title}</a>} when={c.when}><p>{c.by}</p></Item>)}</Part>
        <Part title="Skills">{skills.map((s) => <p key={s.group}><strong>{s.group}:</strong> {s.items.join(', ')}{s.note && ` (${s.note.toLowerCase()})`}</p>)}</Part>
      </div>
    </article>
  );
}
