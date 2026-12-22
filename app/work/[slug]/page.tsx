import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Chart } from '@/components/ui/Chart';
import { GoLink } from '@/components/ui/GoLink';
import { projects } from '@/lib/content';
import { inkOf } from '@/lib/inks';

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: p.short, description: p.summary } : {};
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  // The same two choices at the top and the bottom of every project.
  const actions = (
    <div className="row" data-draw="">
      <GoLink className="btn" href={`/#${p.slug}`}>Go back</GoLink>
      <a className="btn solid" href={p.repo} target="_blank" rel="noopener noreferrer">Open repo</a>
    </div>
  );
  return (
    <article className="project" style={inkOf(p.slug)}>
      <section className="plate" data-section="" data-ground="night">
        <div>
          <h1 data-draw="">{p.short}</h1>
          <p className="role" data-draw="">{p.title}</p>
          <p className="lede" data-draw="">{p.summary}</p>
          {actions}
          <dl className="facts" data-draw="">
            <div><dt>Type</dt><dd>{p.kind}</dd></div>
            <div><dt>Dates</dt><dd>{p.when}</dd></div>
            {p.extra && <div><dt>Also</dt><dd><a href={p.extra.href} target="_blank" rel="noopener noreferrer">{p.extra.label}</a></dd></div>}
          </dl>
        </div>
        <Image className="big-cover" src={`/covers/${p.slug}.webp`} alt="" width={900} height={1350} sizes="(max-width: 760px) 60vw, 30rem" preload />
      </section>

      <section className="block" data-section="" data-ground="paper">
        <div className="two">
          <div><h2 data-draw="">The problem</h2><p className="lede" data-draw="">{p.question}</p></div>
          <div><h2 data-draw="">What I built</h2><ul className="marks" data-draw="">{p.built.map((b) => <li key={b}>{b}</li>)}</ul></div>
        </div>
        <h2 data-draw="">Tech stack</h2>
        <dl className="stack" data-draw="">{p.stack.map((s) => <div key={s.group}><dt>{s.group}</dt><dd>{s.items}</dd></div>)}</dl>
      </section>

      <section className="block" data-section="" data-ground="night">
        <h2 data-draw="">Results</h2>
        <dl className="figures" data-draw="">{p.figures.map((f) => <div key={f.label}><dt>{f.value}</dt><dd>{f.label}</dd></div>)}</dl>
        <div className={p.chart ? 'two' : ''}>
          {p.chart && <div data-draw=""><Chart chart={p.chart} /></div>}
          <div className="findings" data-draw="">
            <h3>What I found</h3><p>{p.finding}</p>
            <h3>Limits</h3><p>{p.limits}</p>
          </div>
        </div>
        {actions}
      </section>
    </article>
  );
}
