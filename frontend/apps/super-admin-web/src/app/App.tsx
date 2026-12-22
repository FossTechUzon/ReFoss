import { useEffect, useState } from "react";
import {
  getPagePath,
  MASTER_SUB_NAV,
  parsePagePath,
  SETTINGS_SUB_NAV,
  SUPER_ADMIN_NAV,
  type SettingsTabId,
  type SuperAdminSectionId,
} from "./navigation";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { MastersPage } from "../features/masters/MastersPage";
import { ServicesPage } from "../features/services/ServicesPage";
import { ProductsPage } from "../features/products/ProductsPage";
import { ClientsPage } from "../features/clients/ClientsPage";
import { BranchesPage } from "../features/branches/BranchesPage";
import { AuditLogsPage } from "../features/settings/AuditLogsPage";
import { CompanyProfilePage } from "../features/settings/CompanyProfilePage";
import type { MasterTabId } from "../features/masters/types";

export function App() {
  const initialRoute = parsePagePath(window.location.pathname);
  const [activeId, setActiveId] = useState<SuperAdminSectionId>(initialRoute.sectionId);
  const [activeMasterTab, setActiveMasterTab] = useState<MasterTabId>(initialRoute.masterTabId);
  const [activeSettingsTab, setActiveSettingsTab] = useState<SettingsTabId>(initialRoute.settingsTabId);
  const [mastersOpen, setMastersOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(initialRoute.sectionId === "settings");
  const [openAddBranch, setOpenAddBranch] = useState(false);

  const navigate = (
    sectionId: SuperAdminSectionId,
    masterTabId?: MasterTabId,
    settingsTabId?: SettingsTabId
  ) => {
    const nextMaster = masterTabId ?? activeMasterTab;
    const nextSettings = settingsTabId ?? activeSettingsTab;
    setActiveId(sectionId);
    if (masterTabId) setActiveMasterTab(masterTabId);
    if (settingsTabId) setActiveSettingsTab(settingsTabId);
    const nextPath = getPagePath(
      sectionId,
      sectionId === "masters" ? nextMaster : undefined,
      sectionId === "settings" ? nextSettings : undefined
    );
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
    }
  };

  useEffect(() => {
    const normalizedPath = getPagePath(
      activeId,
      activeId === "masters" ? activeMasterTab : undefined,
      activeId === "settings" ? activeSettingsTab : undefined
    );
    if (window.location.pathname !== normalizedPath) {
      window.history.replaceState({}, "", normalizedPath);
    }

    const handlePopState = () => {
      const next = parsePagePath(window.location.pathname);
      setActiveId(next.sectionId);
      setActiveMasterTab(next.masterTabId);
      setActiveSettingsTab(next.settingsTabId);
      if (next.sectionId === "masters") setMastersOpen(true);
      if (next.sectionId === "settings") setSettingsOpen(true);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [activeId, activeMasterTab, activeSettingsTab]);

  const activeItem = SUPER_ADMIN_NAV.find((item) => item.id === activeId)!;
  const activeMasterItem = MASTER_SUB_NAV.find((item) => item.id === activeMasterTab);
  const activeSettingsItem = SETTINGS_SUB_NAV.find((item) => item.id === activeSettingsTab);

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
                    className={`nav-item nav-item-parent ${activeId === "masters" ? "active" : ""
                      }`}
                    aria-expanded={mastersOpen}
                    onClick={() => {
                      if (activeId === "masters") {
                        setMastersOpen((open) => !open);
                      } else {
                        setMastersOpen(true);
                        navigate("masters", activeMasterTab);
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
                          className={`nav-subitem ${activeId === "masters" && activeMasterTab === sub.id ? "active" : ""
                            }`}
                          onClick={() => navigate("masters", sub.id)}
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            if (item.id === "settings") {
              return (
                <div key={item.id} className="nav-group">
                  <button
                    type="button"
                    className={`nav-item nav-item-parent ${activeId === "settings" ? "active" : ""
                      }`}
                    aria-expanded={settingsOpen}
                    onClick={() => {
                      if (activeId === "settings") {
                        setSettingsOpen((open) => !open);
                      } else {
                        setSettingsOpen(true);
                        navigate("settings", undefined, activeSettingsTab);
                      }
                    }}
                  >
                    <span>{item.label}</span>
                    <span className="nav-chevron">{settingsOpen ? "▾" : "▸"}</span>
                  </button>
                  {settingsOpen && (
                    <div className="nav-sublist" role="group" aria-label="Settings sub menu">
                      {SETTINGS_SUB_NAV.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          className={`nav-subitem ${activeId === "settings" && activeSettingsTab === sub.id ? "active" : ""
                            }`}
                          onClick={() => navigate("settings", undefined, sub.id)}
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
                onClick={() => navigate(item.id)}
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
              : activeId === "settings" && activeSettingsItem
                ? `${activeItem.label} / ${activeSettingsItem.label}`
                : activeItem.label}
          </h2>
          <p>{activeItem.description}</p>
        </header>

        {activeId === "dashboard" ? (
          <DashboardPage />
        ) : activeId === "masters" ? (
          <MastersPage activeTab={activeMasterTab} />
        ) : activeId === "services" ? (
          <ServicesPage />
        ) : activeId === "products" ? (
          <ProductsPage />
        ) : activeId === "clients" ? (
          <ClientsPage
            onAddBranch={() => {
              setOpenAddBranch(true);
              navigate("branches");
            }}
          />
        ) : activeId === "branches" ? (
          <BranchesPage
            autoOpenCreate={openAddBranch}
            onAutoOpenHandled={() => setOpenAddBranch(false)}
          />
        ) : activeId === "plans" ? (
          <MastersPage activeTab="plans" />
        ) : activeId === "settings" ? (
          activeSettingsTab === "audit-logs" ? <AuditLogsPage /> : <CompanyProfilePage />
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
