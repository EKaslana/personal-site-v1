import { CircularGallery } from '../../components/CircularGallery/CircularGallery'
import { galleryItems, gallerySummary, travelPosterItems } from '../../content/siteContent'
import './GalleryPage.css'

export function GalleryPage() {
  return (
    <div className="gallery-page">
      <section className="gallery-page__hero">
        <p className="eyebrow">图集</p>
        <h1>用花朵、原野和细节近景，慢慢讲完整个网页的画面感。</h1>
        <p>{gallerySummary}</p>
      </section>

      <CircularGallery items={galleryItems} />

      <section className="gallery-grid" aria-label="图集网格">
        {galleryItems.map((item) => (
          <article className="gallery-grid__card" key={item.title}>
            <img src={item.image} alt={item.title} />
            <div className="gallery-grid__meta">
              <h2>{item.title}</h2>
              <p>{item.caption}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="poster-section">
        <div className="section-heading">
          <p className="eyebrow">旅行卡片</p>
          <h2>把新的竖版旅行图片也放进网页，作为另一组风格更强的收藏。</h2>
        </div>

        <div className="poster-grid">
          {travelPosterItems.map((item) => (
            <article className="poster-card" key={item.title}>
              <img src={item.image} alt={item.title} />
              <div className="poster-card__meta">
                <h3>{item.title}</h3>
                <p>{item.caption}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
