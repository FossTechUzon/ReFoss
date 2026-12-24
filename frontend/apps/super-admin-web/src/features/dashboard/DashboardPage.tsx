import { DashboardCharts } from "./DashboardCharts";

type CardTone = "blue" | "green" | "orange" | "purple" | "teal" | "rose";

interface CountCardItem {
  label: string;
  value: string;
  tone: CardTone;
  badge?: string;
  icon: string;
}

const KPI_ITEMS: { label: string; value: string; tone: CardTone; icon: string }[] = [
  { label: "Active Clients", value: "0", tone: "blue", icon: "🏢" },
  { label: "Expired Clients", value: "0", tone: "orange", icon: "⏳" },
  { label: "Upcoming Renewals", value: "0", tone: "purple", icon: "🔄" },
  { label: "Total Resorts", value: "0", tone: "teal", icon: "🏝️" },
];

const COUNT_CARDS: CountCardItem[] = [
  // Row 1 (6 cards)
  { label: "New Applications", value: "0", tone: "blue", icon: "📝" },
  { label: "Pending Approval", value: "0", tone: "rose", badge: "Action", icon: "⏱" },
  { label: "Approved Clients", value: "0", tone: "green", icon: "✓" },
  { label: "Suspended Clients", value: "0", tone: "orange", icon: "⊘" },
  { label: "Active Branches", value: "0", tone: "teal", icon: "⑂" },
  { label: "Total Subscriptions", value: "0", tone: "purple", icon: "▣" },
  // Row 2 (6 cards)
  { label: "Active Plans", value: "0", tone: "green", icon: "★" },
  { label: "Failed Payments", value: "0", tone: "rose", badge: "Action", icon: "!" },
  { label: "Total Services", value: "0", tone: "blue", icon: "◈" },
  { label: "Total Products", value: "0", tone: "purple", icon: "⬡" },
  { label: "Registered Devices", value: "0", tone: "teal", icon: "⎙" },
  { label: "Open Support", value: "0", tone: "orange", icon: "?" },
];

export function DashboardPage() {
  return (
    <>
      <section className="filter-bar" aria-label="Dashboard filters">
        <select id="dash-admin" defaultValue="">
          <option value="">All Admins</option>
        </select>
        <select id="dash-module" defaultValue="">
          <option value="">All Modules</option>
          <option value="clients">Clients</option>
          <option value="subscriptions">Subscriptions</option>
          <option value="masters">Masters</option>
          <option value="branches">Branches</option>
        </select>
        <select id="dash-activity" defaultValue="">
          <option value="">All Activity Types</option>
          <option value="created">Created</option>
          <option value="updated">Updated</option>
          <option value="approved">Approved</option>
          <option value="suspended">Suspended</option>
        </select>
        <input id="dash-from" type="date" aria-label="From date" />
        <input id="dash-to" type="date" aria-label="To date" />
        <button
          type="button"
          className="btn btn-cancel btn-sm"
          onClick={() => {
            (document.getElementById("dash-admin") as HTMLSelectElement).value = "";
            (document.getElementById("dash-module") as HTMLSelectElement).value = "";
            (document.getElementById("dash-activity") as HTMLSelectElement).value = "";
            (document.getElementById("dash-from") as HTMLInputElement).value = "";
            (document.getElementById("dash-to") as HTMLInputElement).value = "";
          }}
        >
          ↺ Reset
        </button>
      </section>

      <section className="kpi-grid" aria-label="Platform KPIs">
        {KPI_ITEMS.map((item) => (
          <article key={item.label} className={`kpi-card tone-${item.tone}`}>
            <div className="kpi-top">
              <span className="kpi-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span className="kpi-value">{item.value}</span>
            </div>
            <div className="kpi-label">{item.label}</div>
          </article>
        ))}
      </section>

      <section className="ops-panel" aria-label="Platform Operations Summary">
        <div className="ops-panel-header">
          <div className="ops-panel-title">
            <span className="ops-panel-icon" aria-hidden="true">
              ⊞
            </span>
            <h3>Platform Overview &amp; Counts</h3>
          </div>
          <span className="ops-panel-tag">Super Admin Phase 1</span>
        </div>

        <div className="count-grid">
          {COUNT_CARDS.map((card) => (
            <article key={card.label} className={`count-card tone-${card.tone}`}>
              <div className="count-icon" aria-hidden="true">
                {card.icon}
              </div>
              <div className="count-body">
                <div className="count-value-row">
                  <span className="count-value">{card.value}</span>
                  {card.badge && <span className="count-badge">{card.badge}</span>}
                </div>
                <div className="count-label">{card.label}</div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <DashboardCharts />
    </>
  );
}
