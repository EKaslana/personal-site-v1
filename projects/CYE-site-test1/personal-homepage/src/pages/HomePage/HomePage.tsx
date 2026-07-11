import { Link } from 'react-router-dom'
import { PixelBlast } from '../../components/PixelBlast/PixelBlast'
import { TrueFocus } from '../../components/TrueFocus/TrueFocus'
import { galleryItems, heroContent, highlights } from '../../content/siteContent'
import './HomePage.css'

export function HomePage() {
  return (
    <div className="page-stack">
      <section className="hero-panel">
        <PixelBlast
          color="#b596e6"
          pixelSize={5}
          patternScale={2.35}
          patternDensity={1.04}
          pixelSizeJitter={0.5}
          liquid
          liquidStrength={0.18}
          liquidRadius={1.5}
          liquidWobbleSpeed={5.8}
          enableRipples
          rippleSpeed={0.56}
          rippleThickness={0.18}
          rippleIntensityScale={2.5}
          edgeFade={0.12}
          noiseAmount={0.05}
          speed={0.78}
        />

        <div className="hero-panel__content">
          <div className="hero-panel__copy">
            <p className="eyebrow">{heroContent.eyebrow}</p>
            <h1>{heroContent.title}</h1>
            <p className="hero-panel__lead">{heroContent.description}</p>

            <TrueFocus
              sentence={heroContent.focusSentence}
              borderColor="#9d84df"
              glowColor="rgba(212, 184, 255, 0.36)"
              animationDuration={0.2}
              pauseBetweenAnimations={2.1}
            />

            <div className="button-row">
              <Link className="button button--primary" to={heroContent.primaryCta.href}>
                {heroContent.primaryCta.label}
              </Link>
              <Link className="button button--ghost" to={heroContent.secondaryCta.href}>
                {heroContent.secondaryCta.label}
              </Link>
            </div>
          </div>

          <div className="hero-panel__visual">
            <img src={heroContent.heroImage} alt="小镜头大世界的花园旅行拼图封面。" />
          </div>
        </div>
      </section>

      <section className="content-grid">
        {highlights.map((item) => (
          <article className="info-card" key={item.title}>
            <p className="eyebrow">网站方向</p>
            <h2>{item.title}</h2>
            <p>{item.text}</p>
          </article>
        ))}
      </section>

      <section className="mosaic-section">
        <div className="section-heading">
          <p className="eyebrow">精选画面</p>
          <h2>现在整张首页的视觉语言，都由这组环境照片来决定。</h2>
        </div>

        <div className="mosaic-grid">
          <article className="mosaic-card mosaic-card--tall">
            <img src={galleryItems[4].image} alt={galleryItems[4].title} />
          </article>
          <article className="mosaic-card">
            <img src={galleryItems[1].image} alt={galleryItems[1].title} />
          </article>
          <article className="mosaic-card mosaic-card--text">
            <p>
              它不再是一个模板化的作品集首屏，而是先把你带进一个具体地点：层层绿色、薰衣草花田和柔软的夏日光线，后面的所有页面都从这个气质继续展开。
            </p>
          </article>
        </div>
      </section>
    </div>
  )
}
