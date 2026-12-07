import { Bell, ChevronDown, LogOut, Menu } from 'lucide-react'
import { initials } from '../shared/utils/format'

/** Estructura común: menú lateral, barra superior y contenido. */
export default function AppShell({ nav, page, onNavigate, user, roleLabel, onLogout, children }) {
  const userInitials = initials(user.full_name)
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">L</div>
          <div>
            <b>LIMD</b>
            <small>LABORATORIO INTERACTIVO</small>
          </div>
        </div>
        <div className="side-caption">MENÚ PRINCIPAL</div>
        {nav.map((n) => (
          <button
            key={n.label}
            className={'nav-item ' + (page === n.label ? 'active' : '')}
            onClick={() => onNavigate(n.label)}
          >
            <n.icon size={17} />
            <span>{n.label}</span>
          </button>
        ))}
        <div className="side-bottom">
          <div className="profile">
            <div className="avatar">{userInitials}</div>
            <div>
              <b>{user.full_name}</b>
              <small>{roleLabel}</small>
            </div>
            <ChevronDown size={15} />
          </div>
          <button className="logout" onClick={onLogout}>
            <LogOut size={16} /> Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu">
            <Menu />
          </button>
          <div>
            <span className="eyebrow">PANEL DEL {roleLabel.toUpperCase()}</span>
            <h1>{page}</h1>
          </div>
          <div className="top-actions">
            <span className="period">Sesión activa</span>
            <button className="icon-btn">
              <Bell size={18} />
              <i />
            </button>
            <div className="top-user">
              <div className="avatar small">{userInitials}</div>
              <div>
                <b>{user.full_name}</b>
                <small>{roleLabel}</small>
              </div>
            </div>
          </div>
        </header>
        <div className="content">{children}</div>
      </main>
    </div>
  )
}
