import { NavLink, Outlet } from 'react-router-dom'
import { navItems } from '../../content/siteContent'
import './Layout.css'

export function Layout() {
  return (
    <div className="site-shell">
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
