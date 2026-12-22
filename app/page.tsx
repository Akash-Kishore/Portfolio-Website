import { Beyond } from '@/components/sections/Beyond';
import { Medal, Seal } from '@/components/sections/Medal';
import { Projects } from '@/components/sections/Projects';
import { Painting } from '@/components/scene/Painting';
import { GoLink } from '@/components/ui/GoLink';
import { achievements, certificates, credly, education, experiments, person, research, resumeFile, roles, skills } from '@/lib/content';
import { inkOf } from '@/lib/inks';

const out = { target: '_blank', rel: 'noopener noreferrer' };
const issuers = [...new Set(certificates.map((c) => c.by))];

export default function Home() {
  return (
    <>
      <section className="hero" data-section="" data-ground="paper" aria-label="Introduction">
        <Painting />
        <div className="hero-words" data-quiet="">
          <h1 data-draw="">Akash<br />Kishore</h1>
          <p className="role" data-draw="">Quantum computing and applied machine learning</p>
          <p className="lede" data-draw="">
            I’m an electronics and telecom engineer with a keen interest in building and testing projects. I’m a jack of all
            trades, from Arduino robots to web apps, and quantum computing is the field I love most.
          </p>
          <div className="row" data-draw="">
            <GoLink className="btn solid" href="/#projects">See my projects</GoLink>
            <GoLink className="btn" href="/resume">View résumé</GoLink>
          </div>
        </div>
      </section>

      <section id="projects" className="block projects" data-section="" data-ground="night">
        <header className="head centre">
          <h2 data-draw="">Projects</h2>
        </header>
        <Projects />
        <div className="also">
          <h3 data-draw="">Smaller experiments</h3>
          <ul>
            {experiments.map((e) => <li key={e.href} data-draw=""><a href={e.href} {...out}>{e.title}</a><span>{e.text}</span></li>)}
          </ul>
        </div>
      </section>

      <section id="research" className="block" data-section="" data-ground="paper">
        <header className="head">
          <h2 data-draw="">Research</h2>
          <figure className="quote" data-draw="">
            <blockquote>“It’s a wonderful problem, because it doesn’t look so easy.”</blockquote>
            <figcaption>Richard Feynman, on simulating nature with quantum computers, 1981</figcaption>
          </figure>
        </header>
        <ol className="asks">
          {research.map((r) => (
            <li key={r.slug} style={inkOf(r.slug)} data-draw="">
              <h3>{r.ask}</h3>
              <div><p>{r.answer}</p><p className="kind">{r.state}</p></div>
              <GoLink className="btn" href={`/work/${r.slug}`}>See the study<span className="sr">: {r.ask}</span></GoLink>
            </li>
          ))}
        </ol>
      </section>

      <section id="achievements" className="block" data-section="" data-ground="orchid">
        <h2 data-draw="">Achievements</h2>
        <div className="awards">
          {achievements.map((a, i) => (
            <article key={a.title} data-draw="">
              {i === 0 ? <Medal rank="47th" place={47} of={549} /> : <Medal rank="2nd" place={2} />}
              <div>
                <h3>{a.title}</h3>
                <p className="kind">{a.by}, {a.when}</p>
                <p>{a.text}</p>
                {i === 0 && <p className="note">Each notch on the rim is one participant. Mine is the 47th.</p>}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="experience" className="block" data-section="" data-ground="paper">
        <h2 data-draw="">Experience</h2>
        <ol className="rows">
          {roles.map((r) => (
            <li key={r.place} data-draw=""><span className="when">{r.when}</span><div><h3>{r.what}</h3><p className="kind">{r.place}</p></div><p>{r.text}</p></li>
          ))}
        </ol>
      </section>

      <section id="certifications" className="block joined" data-section="" data-ground="paper">
        <h2 data-draw="">Certifications</h2>
        <ul className="certs">
          {certificates.map((c, i) => (
            <li key={c.title} data-draw="">
              <Seal id={`seal-${i}`} seed={issuers.indexOf(c.by)} />
              <h3>{c.title}</h3>
              <p className="kind">{c.by}</p>
              <p>{c.when}</p>
              <a className="btn" href={c.url} {...out}>View certificate<span className="sr">: {c.title}</span></a>
            </li>
          ))}
        </ul>
        {credly && <div className="row" data-draw=""><a className="btn solid" href={credly} {...out}>See all badges on Credly</a></div>}
      </section>

      <section id="skills" className="block" data-section="" data-ground="night">
        <h2 data-draw="">Skills</h2>
        <dl className="skills">
          {skills.filter((s) => !s.cvOnly).map((s) => (
            <div key={s.group} data-draw=""><dt>{s.group}</dt><dd><ul className="tags">{s.items.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>
          ))}
        </dl>
      </section>

      <section id="education" className="block" data-section="" data-ground="paper">
        <h2 data-draw="">Education</h2>
        <ol className="rows">
          {education.map((e) => (
            <li key={e.place} data-draw=""><span className="when">{e.when}</span><div><h3>{e.place}</h3><p className="kind">{e.what}</p></div><p className="score">{e.score}</p></li>
          ))}
        </ol>
      </section>

      <Beyond />

      <section id="contact" className="block contact" data-section="" data-ground="night">
        <h2 data-draw="">Write to me</h2>
        <p className="lede" data-draw="">If you’re hiring, researching, or curious about something here, I’d like to hear from you.</p>
        <div className="row" data-draw="">
          <a className="btn solid" href={`mailto:${person.email}`}>{person.email}</a>
          <a className="btn" href={resumeFile} download>Download résumé</a>
        </div>
        <p className="links" data-draw="">{person.links.map((l) => <a key={l.label} href={l.href} {...out}>{l.label}</a>)}</p>
        <div className="dusk" aria-hidden="true" />
      </section>
    </>
  );
}
