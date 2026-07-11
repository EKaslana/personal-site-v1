import { aboutContent } from '../../content/siteContent'
import './AboutPage.css'

export function AboutPage() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="about-hero__copy">
          <p className="eyebrow">关于这个版本</p>
          <h1>这是一个柔和、可继续生长，也方便后续补内容的中文个人主页。</h1>
          <p>{aboutContent.intro}</p>
          <blockquote>{aboutContent.quote}</blockquote>
        </div>

        <div className="about-hero__visual">
          <img src={aboutContent.portraitImage} alt="校园前的紫色花田。" />
        </div>
      </section>

      <section className="about-grid">
        <article className="about-card">
          <p className="eyebrow">关键词</p>
          <ul className="pill-list">
            {aboutContent.values.map((value) => (
              <li key={value}>{value}</li>
            ))}
          </ul>
        </article>

        <article className="about-card">
          <p className="eyebrow">补充说明</p>
          <div className="note-list">
            {aboutContent.notes.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </div>
        </article>

        <article className="about-card about-card--contact">
          <p className="eyebrow">{aboutContent.contact.eyebrow}</p>
          <h2>{aboutContent.contact.title}</h2>
          <p className="about-contact__description">{aboutContent.contact.description}</p>

          <div className="about-contact__list">
            {aboutContent.contact.items.map((item) => (
              <div className="about-contact__item" key={item.label}>
                <span className="about-contact__label">{item.label}</span>
                <strong className="about-contact__value">{item.value}</strong>
              </div>
            ))}
          </div>

          <p className="about-contact__note">{aboutContent.contact.note}</p>
        </article>
      </section>
    </div>
  )
}
