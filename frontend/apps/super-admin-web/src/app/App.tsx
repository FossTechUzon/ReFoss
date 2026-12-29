import { useEffect, useState } from "react";
import {
  CUSTOMER_SUB_NAV,
  getPagePath,
  MASTER_SUB_NAV,
  parsePagePath,
  SETTINGS_SUB_NAV,
  SUPER_ADMIN_NAV,
  type CustomerTabId,
  type SettingsTabId,
  type SuperAdminSectionId,
} from "./navigation";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { MastersPage } from "../features/masters/MastersPage";
import { ServicesPage } from "../features/services/ServicesPage";
import { ProductsPage } from "../features/products/ProductsPage";
import { ClientsPage } from "../features/clients/ClientsPage";
import { BranchesPage } from "../features/branches/BranchesPage";
import { BookingsPage } from "../features/bookings/BookingsPage";
import { AuditLogsPage } from "../features/settings/AuditLogsPage";
import { CompanyProfilePage } from "../features/settings/CompanyProfilePage";
import { UsersPage } from "../features/settings/UsersPage";
import { CustomerPage } from "../features/customer/CustomerPage";
import { LoginPage, type AuthenticatedUser } from "../features/auth/LoginPage";
import type { MasterTabId } from "../features/masters/types";

const AUTH_STORAGE_KEY = "refoss.authenticatedUser";

function loadAuthenticatedUser(): AuthenticatedUser | null {
  try {
    const storedUser = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!storedUser) return null;
    const user = JSON.parse(storedUser) as AuthenticatedUser;
    return user.id && user.email && user.role ? user : null;
  } catch {
    return null;
  }
}

export function App() {
  const initialRoute = parsePagePath(window.location.pathname);
  const [activeId, setActiveId] = useState<SuperAdminSectionId>(initialRoute.sectionId);
  const [activeMasterTab, setActiveMasterTab] = useState<MasterTabId>(initialRoute.masterTabId);
  const [activeSettingsTab, setActiveSettingsTab] = useState<SettingsTabId>(initialRoute.settingsTabId);
  const [activeCustomerTab, setActiveCustomerTab] = useState<CustomerTabId>(initialRoute.customerTabId);
  const [mastersOpen, setMastersOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(initialRoute.sectionId === "settings");
  const [customerOpen, setCustomerOpen] = useState(initialRoute.sectionId === "customer");
  const [openAddBranch, setOpenAddBranch] = useState(false);
  const [branchClientFilter, setBranchClientFilter] = useState<{ label: string; match: string } | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthenticatedUser | null>(() => loadAuthenticatedUser());
  const [showLogin, setShowLogin] = useState(() => loadAuthenticatedUser() === null);

  const navigate = (
    sectionId: SuperAdminSectionId,
    masterTabId?: MasterTabId,
    settingsTabId?: SettingsTabId,
    customerTabId?: CustomerTabId
  ) => {
    const nextMaster = masterTabId ?? activeMasterTab;
    const nextSettings = settingsTabId ?? activeSettingsTab;
    const nextCustomer = customerTabId ?? activeCustomerTab;
    setActiveId(sectionId);
    if (masterTabId) setActiveMasterTab(masterTabId);
    if (settingsTabId) setActiveSettingsTab(settingsTabId);
    if (customerTabId) setActiveCustomerTab(customerTabId);
    const nextPath = getPagePath(
      sectionId,
      sectionId === "masters" ? nextMaster : undefined,
      sectionId === "settings" ? nextSettings : undefined,
      sectionId === "customer" ? nextCustomer : undefined
    );
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
    }
  };

  useEffect(() => {
    if (showLogin) {
      if (window.location.pathname !== "/login") {
        window.history.replaceState({}, "", "/login");
      }
      return;
    }
    const normalizedPath = getPagePath(
      activeId,
      activeId === "masters" ? activeMasterTab : undefined,
      activeId === "settings" ? activeSettingsTab : undefined,
      activeId === "customer" ? activeCustomerTab : undefined
    );
    if (window.location.pathname !== normalizedPath) {
      window.history.replaceState({}, "", normalizedPath);
    }

    const handlePopState = () => {
      if (window.location.pathname === "/login") {
        setShowLogin(true);
        return;
      }
      setShowLogin(false);
      const next = parsePagePath(window.location.pathname);
      setActiveId(next.sectionId);
      setActiveMasterTab(next.masterTabId);
      setActiveSettingsTab(next.settingsTabId);
      setActiveCustomerTab(next.customerTabId);
      if (next.sectionId === "masters") setMastersOpen(true);
      if (next.sectionId === "settings") setSettingsOpen(true);
      if (next.sectionId === "customer") setCustomerOpen(true);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [activeId, activeMasterTab, activeSettingsTab, activeCustomerTab, showLogin]);

  if (showLogin) {
    return (
      <LoginPage
        onLogin={(user, rememberMe) => {
          if (rememberMe) {
            localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
          } else {
            localStorage.removeItem(AUTH_STORAGE_KEY);
          }
          setCurrentUser(user);
          setShowLogin(false);
          const role = (user.role || "").toLowerCase().replace(/\s+/g, "");
          if (role === "customer") {
            window.location.href = "http://localhost:5176";
          } else if (role === "branchmanager" || role === "employee") {
            window.location.href = "http://localhost:5175";
          } else if (role === "resortadmin" || role === "admin") {
            window.location.href = "http://localhost:5174";
          } else {
            navigate("dashboard");
          }
        }}
      />
    );
  }

  const activeItem = SUPER_ADMIN_NAV.find((item) => item.id === activeId)!;
  const activeMasterItem = MASTER_SUB_NAV.find((item) => item.id === activeMasterTab);
  const activeSettingsItem = SETTINGS_SUB_NAV.find((item) => item.id === activeSettingsTab);
  const activeCustomerItem = CUSTOMER_SUB_NAV.find((item) => item.id === activeCustomerTab);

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

            if (item.id === "customer") {
              return (
                <div key={item.id} className="nav-group">
                  <button
                    type="button"
                    className={`nav-item nav-item-parent ${activeId === "customer" ? "active" : ""}`}
                    onClick={() => setCustomerOpen((prev) => !prev)}
                  >
                    <span>{item.label}</span>
                    <span className="nav-chevron">{customerOpen ? "▾" : "▸"}</span>
                  </button>
                  {customerOpen && (
                    <div className="nav-sublist" role="group" aria-label="Customer sub menu">
                      {CUSTOMER_SUB_NAV.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          className={`nav-subitem ${activeId === "customer" && activeCustomerTab === sub.id ? "active" : ""
                            }`}
                          onClick={() => navigate("customer", undefined, undefined, sub.id)}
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

        <div style={{ marginTop: "auto", paddingTop: "12px", borderTop: "1px solid rgba(148, 163, 184, 0.2)" }}>
          {currentUser && (
            <div style={{ padding: "0 10px 8px", fontSize: "0.78rem", color: "#cbd5e1" }}>
              <div style={{ fontWeight: 600, color: "#f8fafc" }}>{currentUser.name}</div>
              <div>{currentUser.role}</div>
            </div>
          )}
          <button
            type="button"
            className="nav-item"
            onClick={() => {
              localStorage.removeItem(AUTH_STORAGE_KEY);
              setCurrentUser(null);
              setShowLogin(true);
              window.history.pushState({}, "", "/login");
            }}
            style={{ display: "flex", alignItems: "center", gap: "8px" }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      <main className="content">
        <header className="header">
          <h2>
            {activeId === "masters" && activeMasterItem
              ? `${activeItem.label} / ${activeMasterItem.label}`
              : activeId === "settings" && activeSettingsItem
                ? `${activeItem.label} / ${activeSettingsItem.label}`
                : activeId === "customer" && activeCustomerItem
                  ? `${activeItem.label} / ${activeCustomerItem.label}`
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
              setBranchClientFilter(null);
              setOpenAddBranch(true);
              navigate("branches");
            }}
            onViewBranches={(client) => {
              setBranchClientFilter({ label: client.companyName, match: client.brandName || client.companyName });
              navigate("branches");
            }}
          />
        ) : activeId === "branches" ? (
          <BranchesPage
            autoOpenCreate={openAddBranch}
            onAutoOpenHandled={() => setOpenAddBranch(false)}
            clientFilterLabel={branchClientFilter?.label ?? null}
            clientFilterMatch={branchClientFilter?.match ?? null}
            onBackToClients={() => {
              setBranchClientFilter(null);
              navigate("clients");
            }}
            onClearClientFilter={() => setBranchClientFilter(null)}
          />
        ) : activeId === "bookings" && currentUser ? (
          <BookingsPage currentUser={currentUser} />
        ) : activeId === "plans" ? (
          <MastersPage activeTab="plans" />
        ) : activeId === "settings" ? (
          activeSettingsTab === "users" ? (
            <UsersPage />
          ) : activeSettingsTab === "audit-logs" ? (
            <AuditLogsPage />
          ) : (
            <CompanyProfilePage />
          )
        ) : activeId === "customer" ? (
          <CustomerPage
            activeTab={activeCustomerTab}
            currentUser={currentUser}
            onNavigateToBooking={() => navigate("customer", undefined, undefined, "booking")}
          />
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
