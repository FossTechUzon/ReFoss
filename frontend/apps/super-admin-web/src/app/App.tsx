import { useState } from "react";
import {
  MASTER_SUB_NAV,
  SUPER_ADMIN_NAV,
  type SuperAdminSectionId,
} from "./navigation";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { MastersPage } from "../features/masters/MastersPage";
import type { MasterTabId } from "../features/masters/types";

export function App() {
  const [activeId, setActiveId] = useState<SuperAdminSectionId>("dashboard");
  const [activeMasterTab, setActiveMasterTab] = useState<MasterTabId>("resort-types");
  const [mastersOpen, setMastersOpen] = useState(true);

  const activeItem = SUPER_ADMIN_NAV.find((item) => item.id === activeId)!;
  const activeMasterItem = MASTER_SUB_NAV.find((item) => item.id === activeMasterTab);

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <h1>ReFoss</h1>
          <p>Super Admin Portal</p>
        </div>
        <nav className="nav" aria-label="Super Admin navigation">
          {SUPER_ADMIN_NAV.map((item) => {
            if (item.id === "masters") {
              return (
                <div key={item.id} className="nav-group">
                  <button
                    type="button"
                    className={`nav-item nav-item-parent ${
                      activeId === "masters" ? "active" : ""
                    }`}
                    aria-expanded={mastersOpen}
                    onClick={() => {
                      if (activeId === "masters") {
                        setMastersOpen((open) => !open);
                      } else {
                        setActiveId("masters");
                        setMastersOpen(true);
                      }
                    }}
                  >
                    <span>{item.label}</span>
                    <span className="nav-chevron">{mastersOpen ? "▾" : "▸"}</span>
                  </button>
                  {mastersOpen && (
                    <div className="nav-sublist" role="group" aria-label="Masters sub menu">
                      {MASTER_SUB_NAV.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          className={`nav-subitem ${
                            activeId === "masters" && activeMasterTab === sub.id ? "active" : ""
                          }`}
                          onClick={() => {
                            setActiveId("masters");
                            setActiveMasterTab(sub.id);
                          }}
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${item.id === activeId ? "active" : ""}`}
                onClick={() => setActiveId(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="content">
        <header className="header">
          <h2>
            {activeId === "masters" && activeMasterItem
              ? `${activeItem.label} / ${activeMasterItem.label}`
              : activeItem.label}
          </h2>
          <p>{activeItem.description}</p>
        </header>

        {activeId === "dashboard" ? (
          <DashboardPage />
        ) : activeId === "masters" ? (
          <MastersPage activeTab={activeMasterTab} />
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
