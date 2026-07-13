import { NavLink, Outlet } from 'react-router-dom'
import { PixelBlast } from '../PixelBlast/PixelBlast'
import { navItems } from '../../content/siteContent'
import './Layout.css'

export function Layout() {
  return (
    <div className="site-shell">
      <PixelBlast
        color="#d8c1ff"
        pixelSize={4.5}
        patternScale={2.28}
        patternDensity={1.08}
        pixelSizeJitter={0.54}
        liquid
        liquidStrength={0.26}
        liquidRadius={1.7}
        liquidWobbleSpeed={6.2}
        enableRipples
        rippleSpeed={0.62}
        rippleThickness={0.2}
        rippleIntensityScale={3.15}
        edgeFade={0.08}
        noiseAmount={0.07}
        speed={0.84}
      />

      <header className="site-header">
        <NavLink className="site-brand" to="/">
          CYE 花园主页
        </NavLink>

        <nav aria-label="主导航" className="site-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              className={({ isActive }) => `site-nav__link ${isActive ? 'is-active' : ''}`}
              to={item.href}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <p>整站围绕“其他环境素材 - CYE”这组照片展开。</p>
        <p>当前文案已经中文化，后续也可以继续替换成你的真实介绍。</p>
      </footer>
    </div>
  )
}
