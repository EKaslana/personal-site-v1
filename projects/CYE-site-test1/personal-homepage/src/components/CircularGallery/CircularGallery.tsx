import { useMemo, useState } from 'react'
import './CircularGallery.css'

type CircularGalleryItem = {
  title: string
  caption: string
  image: string
}

type CircularGalleryProps = {
  items: CircularGalleryItem[]
}

export function CircularGallery({ items }: CircularGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  const visibleItems = useMemo(() => {
    return items.map((item, index) => {
      const offset = index - activeIndex
      const wrappedOffset =
        offset < -Math.floor(items.length / 2)
          ? offset + items.length
          : offset > Math.floor(items.length / 2)
            ? offset - items.length
            : offset

      return {
        ...item,
        index,
        offset: wrappedOffset,
      }
    })
  }, [activeIndex, items])

  return (
    <section className="circular-gallery" aria-label="Featured environment gallery">
      <div className="circular-gallery__stage">
        {visibleItems.map((item) => {
          const scale = 1 - Math.min(Math.abs(item.offset) * 0.16, 0.42)
          const translateX = item.offset * 19
          const rotateY = item.offset * -18
          const opacity = Math.abs(item.offset) > 2 ? 0 : 1

          return (
            <button
              key={item.title}
              type="button"
              className={`circular-gallery__card ${item.index === activeIndex ? 'is-active' : ''}`}
              onClick={() => setActiveIndex(item.index)}
              style={{
                transform: `translateX(${translateX}%) scale(${scale}) rotateY(${rotateY}deg)`,
                zIndex: 20 - Math.abs(item.offset),
                opacity,
              }}
              aria-pressed={item.index === activeIndex}
            >
              <img src={item.image} alt={item.title} />
              <div className="circular-gallery__meta">
                <span>{item.title}</span>
                <small>{item.caption}</small>
              </div>
            </button>
          )
        })}
      </div>

      <div className="circular-gallery__controls">
        <button
          type="button"
          className="circular-gallery__nav"
          onClick={() => setActiveIndex((previous) => (previous - 1 + items.length) % items.length)}
        >
          Previous
        </button>
        <p className="circular-gallery__indicator">
          {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
        </p>
        <button
          type="button"
          className="circular-gallery__nav"
          onClick={() => setActiveIndex((previous) => (previous + 1) % items.length)}
        >
          Next
        </button>
      </div>
    </section>
  )
}
