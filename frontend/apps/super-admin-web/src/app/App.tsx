import { useState } from "react";
import { SUPER_ADMIN_NAV, type SuperAdminSectionId } from "./navigation";
import { DashboardPage } from "../features/dashboard/DashboardPage";

export function App() {
  const [activeId, setActiveId] = useState<SuperAdminSectionId>("dashboard");
  const activeItem = SUPER_ADMIN_NAV.find((item) => item.id === activeId)!;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <h1>ReFoss</h1>
          <p>Super Admin Portal</p>
        </div>
        <nav className="nav" aria-label="Super Admin navigation">
          {SUPER_ADMIN_NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${item.id === activeId ? "active" : ""}`}
              onClick={() => setActiveId(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="content">
        <header className="header">
          <h2>{activeItem.label}</h2>
          <p>{activeItem.description}</p>
        </header>

        {activeId === "dashboard" ? (
          <DashboardPage />
        ) : (
          <section className="card">
            <p style={{ margin: 0 }}>
              Module placeholder ready for API integration (`GET /api/v1/super-admin/{activeId}`).
            </p>
            {activeItem.subItems && (
              <div className="pill-list">
                {activeItem.subItems.map((sub) => (
                  <span key={sub} className="pill">
                    {sub}
                  </span>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
