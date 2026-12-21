const REVENUE_MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const REVENUE_VALUES = [18, 24, 21, 31, 38, 46]; // in Lakhs (sample)
const CLIENT_GROWTH = [12, 16, 20, 26, 33, 41];

const SUB_STATUS = [
  { label: "Active", value: 64, color: "#059669" },
  { label: "Pending", value: 14, color: "#2563eb" },
  { label: "Expiring Soon", value: 12, color: "#ea580c" },
  { label: "Expired", value: 10, color: "#dc2626" },
];

const ONBOARDING_BARS = [
  { month: "Jul", approved: 14, pending: 4 },
  { month: "Aug", approved: 18, pending: 5 },
  { month: "Sep", approved: 15, pending: 3 },
  { month: "Oct", approved: 22, pending: 6 },
  { month: "Nov", approved: 28, pending: 5 },
  { month: "Dec", approved: 34, pending: 7 },
];

const RESORT_TYPES = [
  { label: "Water Park", count: 48, pct: 80, color: "#2563eb" },
  { label: "Water Resort", count: 36, pct: 60, color: "#0891b2" },
  { label: "Theme Resort", count: 22, pct: 37, color: "#7c3aed" },
  { label: "Family Retreat", count: 14, pct: 23, color: "#059669" },
];

function buildPolyline(values: number[], width: number, height: number, maxVal: number, padX = 28, padY = 18) {
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;
  return values.map((v, i) => {
    const x = padX + (i / (values.length - 1)) * usableW;
    const y = height - padY - (v / maxVal) * usableH;
    return { x, y, v };
  });
}

export function DashboardCharts() {
  const revW = 600;
  const revH = 210;
  const maxRev = 50;
  const revPoints = buildPolyline(REVENUE_VALUES, revW, revH, maxRev);
  const clientPoints = buildPolyline(CLIENT_GROWTH, revW, revH, maxRev);

  const revPath = revPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const revArea = `${revPath} L ${revPoints[revPoints.length - 1].x} ${revH - 18} L ${revPoints[0].x} ${revH - 18} Z`;
  const clientPath = clientPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  // Donut chart math
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <section className="charts-section" aria-label="KPI Graphs and Charts">
      {/* Row 1: 4:2 split (wide trend chart + compact donut) */}
      <div className="charts-row charts-row-4-2">
        <article className="chart-card">
          <div className="chart-header">
            <div>
              <h3>Subscription Revenue &amp; Client Growth</h3>
              <p>Last 6 months platform trend (₹ Lakhs vs Active Clients)</p>
            </div>
            <div className="chart-legend">
              <span className="legend-item">
                <i className="dot dot-blue" /> Revenue
              </span>
              <span className="legend-item">
                <i className="dot dot-teal" /> Clients
              </span>
            </div>
          </div>

          <div className="chart-svg-wrap">
            <svg viewBox={`0 0 ${revW} ${revH}`} className="chart-svg" role="img" aria-label="Subscription revenue and client growth trend">
              <defs>
                <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              {[0, 1, 2, 3, 4].map((step) => {
                const y = 18 + (step / 4) * (revH - 36);
                return (
                  <line key={step} x1={28} y1={y} x2={revW - 28} y2={y} stroke="#e2e8f0" strokeDasharray="4 4" />
                );
              })}
              <path d={revArea} fill="url(#revFill)" />
              <path d={revPath} fill="none" stroke="#2563eb" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d={clientPath} fill="none" stroke="#0891b2" strokeWidth="2.2" strokeDasharray="5 4" strokeLinecap="round" strokeLinejoin="round" />
              {revPoints.map((p, i) => (
                <g key={REVENUE_MONTHS[i]}>
                  <circle cx={p.x} cy={p.y} r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                  <text x={p.x} y={revH - 2} textAnchor="middle" fontSize="11" fill="#64748b">
                    {REVENUE_MONTHS[i]}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </article>

        <article className="chart-card">
          <div className="chart-header">
            <div>
              <h3>Subscription Status</h3>
              <p>Current plan distribution</p>
            </div>
          </div>

          <div className="donut-layout">
            <svg viewBox="0 0 150 150" className="donut-svg" role="img" aria-label="Subscription status donut chart">
              <circle cx="75" cy="75" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="18" />
              {SUB_STATUS.map((seg) => {
                const dash = (seg.value / 100) * circumference;
                const currentOffset = offset;
                offset += dash;
                return (
                  <circle
                    key={seg.label}
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="18"
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={-currentOffset}
                    transform="rotate(-90 75 75)"
                  />
                );
              })}
              <text x="75" y="72" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0f172a">
                100%
              </text>
              <text x="75" y="90" textAnchor="middle" fontSize="10" fill="#64748b">
                Plans
              </text>
            </svg>

            <ul className="donut-legend">
              {SUB_STATUS.map((seg) => (
                <li key={seg.label}>
                  <span className="legend-item">
                    <i className="dot" style={{ background: seg.color }} />
                    {seg.label}
                  </span>
                  <strong>{seg.value}%</strong>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </div>

      {/* Row 2: 4:2 split (bar chart + horizontal category breakdown) */}
      <div className="charts-row charts-row-4-2">
        <article className="chart-card">
          <div className="chart-header">
            <div>
              <h3>Client Onboarding Funnel</h3>
              <p>Approved vs pending client registrations</p>
            </div>
            <div className="chart-legend">
              <span className="legend-item">
                <i className="dot dot-green" /> Approved
              </span>
              <span className="legend-item">
                <i className="dot dot-orange" /> Pending
              </span>
            </div>
          </div>

          <div className="bar-chart">
            {ONBOARDING_BARS.map((bar) => (
              <div key={bar.month} className="bar-group">
                <div className="bar-pair">
                  <div
                    className="bar bar-approved"
                    style={{ height: `${Math.round((bar.approved / 36) * 100)}%` }}
                    title={`Approved: ${bar.approved}`}
                  />
                  <div
                    className="bar bar-pending"
                    style={{ height: `${Math.round((bar.pending / 36) * 100)}%` }}
                    title={`Pending: ${bar.pending}`}
                  />
                </div>
                <span className="bar-label">{bar.month}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="chart-card">
          <div className="chart-header">
            <div>
              <h3>Resorts by Type</h3>
              <p>Active properties breakdown</p>
            </div>
          </div>

          <div className="progress-list">
            {RESORT_TYPES.map((item) => (
              <div key={item.label} className="progress-item">
                <div className="progress-top">
                  <span>{item.label}</span>
                  <strong>{item.count}</strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${item.pct}%`, background: item.color }} />
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
