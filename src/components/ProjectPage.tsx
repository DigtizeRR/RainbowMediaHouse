import type { CSSProperties } from 'react'
import { findCase, projectNote, type CaseProject } from '../content/site'

export function ProjectPage({ project }: { project: CaseProject }) {
  const { lead, facts, parts, delivered, next } = project.caseStudy
  const nextProject = findCase(next)!

  return (
    <main id="case" tabIndex={-1}>
      <div className="top" style={{ '--c': project.bg, '--t': project.fg } as CSSProperties}>
        <a href="#work">All work</a>
        <h1>{project.name}</h1>
        <p className="lead">{lead}</p>
      </div>
      <section>
        <dl>
          {facts.map(([term, detail]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </section>
      {parts.map(([heading, text]) => (
        <section key={heading} className="two">
          <h2>{heading}</h2>
          <p>{text}</p>
        </section>
      ))}
      <section className="two">
        <h2>What we delivered</h2>
        <ul>
          {delivered.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </section>
      <section>
        <p className="note">{projectNote}</p>
      </section>
      <a
        className="next"
        style={{ '--c2': nextProject.bg, '--t2': nextProject.fg } as CSSProperties}
        href={`#${next}`}
      >
        Next project<b>{nextProject.name}</b>
      </a>
    </main>
  )
}
