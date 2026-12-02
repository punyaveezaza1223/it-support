import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";

const links = [
  { path: "/", label: "ภาพรวม", icon: "▦", end: true },
  { path: "/tickets", label: "รายการแจ้งซ่อม", icon: "▤", end: true },
  { path: "/tickets/new", label: "สร้างใบแจ้งซ่อม", icon: "+", end: false },
  { path: "/assets", label: "จัดการอุปกรณ์", icon: "▣", end: false },
];

export const MainLayout = (): JSX.Element => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className={`app-shell ${collapsed ? "is-collapsed" : ""}`}>
      {mobileOpen && (
        <button
          className="mobile-backdrop"
          aria-label="ปิดเมนู"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={`app-sidebar ${mobileOpen ? "is-open" : ""}`}>
        <div className="sidebar-brand">
          <span className="brand-mark">IT</span>
          <div className="sidebar-label">
            <strong>Support Portal</strong>
            <small>INTERNAL WORKSPACE</small>
          </div>
          <button
            className="sidebar-close"
            aria-label="ปิดเมนู"
            onClick={() => setMobileOpen(false)}
          >
            ×
          </button>
        </div>
        <div className="sidebar-section sidebar-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="เมนูหลัก">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="nav-icon" aria-hidden="true">
                {link.icon}
              </span>
              <span className="sidebar-label">{link.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-help sidebar-label">
            <span>✦</span>
            <div>
              <strong>IT Support</strong>
              <p>พื้นที่สำหรับจัดการงานและอุปกรณ์</p>
            </div>
          </div>
          <button
            className="collapse-button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "ขยายเมนู" : "ย่อเมนู"}
          >
            {collapsed ? "›" : "‹"}
            <span className="sidebar-label">ย่อเมนู</span>
          </button>
        </div>
      </aside>
      <div className="app-content">
        <header className="app-header">
          <button
            className="mobile-menu"
            onClick={() => setMobileOpen(true)}
            aria-label="เปิดเมนู"
          >
            ☰
          </button>
          <div>
            <span className="header-caption">IT SUPPORT WORKSPACE</span>
            <p className="header-title">ศูนย์บริการเทคโนโลยีสารสนเทศ</p>
          </div>
          <div className="header-indicator">
            <span className="header-dot" /> Internal portal
          </div>
        </header>
        <main className="app-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
