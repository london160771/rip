import { DOCS_SECTIONS, FAQ } from "./docsSections.js";

export function DocsPage() {
  return (
    <main className="page docs">
      <aside className="docs-aside">
        <h1>Docs</h1>
        <nav className="docs-toc" aria-label="On this page">
          {[...DOCS_SECTIONS, { id: "faq", title: "FAQ" }].map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.title}
            </a>
          ))}
        </nav>
      </aside>
      <div className="docs-body">
        {DOCS_SECTIONS.map((section) => (
          <section key={section.id} id={section.id} className="docs-section">
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.steps && (
              <ol className="docs-steps">
                {section.steps.map((step, index) => (
                  <li key={step}>
                    <span className="flow-number">{String(index + 1).padStart(2, "0")}</span>
                    {step}
                  </li>
                ))}
              </ol>
            )}
            {section.tips && <p className="docs-tip">{section.tips}</p>}
          </section>
        ))}
        <section id="faq" className="docs-section">
          <h2>FAQ</h2>
          {FAQ.map((item) => (
            <details key={item.question} className="faq">
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </section>
      </div>
    </main>
  );
}
