const KPI_ITEMS = [
  { label: "Active Clients", value: "—" },
  { label: "Expired Clients", value: "—" },
  { label: "Upcoming Renewals", value: "—" },
  { label: "Total Resorts", value: "—" },
];

export function DashboardPage() {
  return (
    <>
      <section className="filter-bar" aria-label="Dashboard filters">
        <select defaultValue="">
          <option value="">All Admins</option>
        </select>
        <select defaultValue="">
          <option value="">All Modules</option>
          <option value="clients">Clients</option>
          <option value="subscriptions">Subscriptions</option>
          <option value="masters">Masters</option>
          <option value="branches">Branches</option>
        </select>
        <select defaultValue="">
          <option value="">All Activity Types</option>
          <option value="created">Created</option>
          <option value="updated">Updated</option>
          <option value="approved">Approved</option>
          <option value="suspended">Suspended</option>
        </select>
        <input type="date" aria-label="From date" />
        <input type="date" aria-label="To date" />
      </section>

      <section className="kpi-grid" aria-label="Platform KPIs">
        {KPI_ITEMS.map((item) => (
          <article key={item.label} className="card">
            <div className="kpi-label">{item.label}</div>
            <div className="kpi-value">{item.value}</div>
          </article>
        ))}
      </section>
    </>
  );
}
