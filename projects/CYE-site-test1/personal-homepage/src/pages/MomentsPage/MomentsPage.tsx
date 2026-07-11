import { momentItems, momentsContent } from '../../content/siteContent'
import './MomentsPage.css'

export function MomentsPage() {
  return (
    <div className="moments-page">
      <section className="moments-hero">
        <div className="moments-hero__copy">
          <p className="eyebrow">片段</p>
          <h1>{momentsContent.title}</h1>
          <p>{momentsContent.description}</p>
        </div>

        <div className="moments-video">
          <video
            aria-label={momentsContent.videoTitle}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            controls
            poster={momentItems[0].image}
          >
            <source src={momentsContent.videoSrc} type="video/mp4" />
            当前浏览器不支持内嵌视频播放。
          </video>
          <div className="moments-video__meta">
            <h2>{momentsContent.videoTitle}</h2>
            <p>{momentsContent.videoCaption}</p>
          </div>
        </div>
      </section>

      <section className="moments-grid">
        {momentItems.map((item) => (
          <article className="moment-card" key={item.title}>
            <img src={item.image} alt={item.title} />
            <div className="moment-card__body">
              <h2>{item.title}</h2>
              <p>{item.text}</p>
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}
