import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import './TrueFocus.css'

type TrueFocusProps = {
  sentence: string
  separator?: string
  blurAmount?: number
  borderColor?: string
  glowColor?: string
  animationDuration?: number
  pauseBetweenAnimations?: number
}

export function TrueFocus({
  sentence,
  separator = ' ',
  blurAmount = 6,
  borderColor = '#8d78c8',
  glowColor = 'rgba(191, 167, 255, 0.45)',
  animationDuration = 0.45,
  pauseBetweenAnimations = 1.2,
}: TrueFocusProps) {
  const words = sentence.split(separator)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [focusRect, setFocusRect] = useState({ x: 0, y: 0, width: 0, height: 0 })
  const containerRef = useRef<HTMLDivElement | null>(null)
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([])

  useEffect(() => {
    const updateFocusRect = () => {
      const activeWord = wordRefs.current[currentIndex]
      const container = containerRef.current
      if (!activeWord || !container) return

      const parentRect = container.getBoundingClientRect()
      const activeRect = activeWord.getBoundingClientRect()
      const insetX = 8
      const insetY = 10
      setFocusRect({
        x: activeRect.left - parentRect.left - insetX,
        y: activeRect.top - parentRect.top - insetY,
        width: activeRect.width + insetX * 2,
        height: activeRect.height + insetY * 2,
      })
    }

    updateFocusRect()

    const resizeObserver = new ResizeObserver(updateFocusRect)
    if (containerRef.current) resizeObserver.observe(containerRef.current)
    window.addEventListener('resize', updateFocusRect)

    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('resize', updateFocusRect)
    }
  }, [currentIndex, words.length])

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentIndex((previous) => (previous + 1) % words.length)
    }, (animationDuration + pauseBetweenAnimations) * 1000)

    return () => window.clearInterval(interval)
  }, [animationDuration, pauseBetweenAnimations, words.length])

  return (
    <div className="focus-container" ref={containerRef}>
      {words.map((word, index) => {
        const isActive = index === currentIndex
        return (
          <span
            key={`${word}-${index}`}
            ref={(node) => {
              wordRefs.current[index] = node
            }}
            className={`focus-chip ${isActive ? 'is-active' : ''}`}
          >
            <span
              className={`focus-word ${isActive ? 'is-active' : ''}`}
              style={{
                filter: isActive ? 'blur(0px)' : `blur(${blurAmount}px)`,
                transition: `filter ${animationDuration}s ease`,
              }}
            >
              {word}
            </span>
          </span>
        )
      })}

      <motion.div
        className="focus-frame"
        animate={{
          x: focusRect.x,
          y: focusRect.y,
          width: focusRect.width,
          height: focusRect.height,
          opacity: focusRect.width > 0 ? 1 : 0,
        }}
        transition={{ duration: animationDuration }}
        style={
          {
            '--border-color': borderColor,
            '--glow-color': glowColor,
          } as React.CSSProperties
        }
      >
        <span className="corner top-left" />
        <span className="corner top-right" />
        <span className="corner bottom-left" />
        <span className="corner bottom-right" />
      </motion.div>
    </div>
  )
}
