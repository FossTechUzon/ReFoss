import { useMemo, useState } from "react";
import { DataTable, type Column } from "../../components/DataTable";
import { StatusBadge } from "../../components/StatusBadge";

type AuditAction = "Created" | "Updated" | "Approved" | "Deleted" | "Login" | "Suspended";
type AuditStatus = "Success" | "Failed";

interface AuditLogEntry {
  id: string;
  timestamp: string;
  date: string;
  adminName: string;
  role: string;
  module: string;
  action: AuditAction;
  target: string;
  details: string;
  ipAddress: string;
  status: AuditStatus;
  isActive: boolean;
}

const SAMPLE_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "log-101",
    timestamp: "2026-12-24 11:42:18",
    date: "2026-12-24",
    adminName: "Super Admin",
    role: "Super Admin",
    module: "Clients",
    action: "Updated",
    target: "AquaSplash Resort",
    details: "Updated client status and contact details.",
    ipAddress: "192.168.1.12",
    status: "Success",
    isActive: true,
  },
  {
    id: "log-102",
    timestamp: "2026-12-24 10:14:22",
    date: "2026-12-24",
    adminName: "Super Admin",
    role: "Super Admin",
    module: "Services",
    action: "Created",
    target: "RFID System Setup",
    details: "Added service 'RFID System Setup' (₹13,500.00 final).",
    ipAddress: "192.168.1.12",
    status: "Success",
    isActive: true,
  },
  {
    id: "log-103",
    timestamp: "2026-12-23 17:48:05",
    date: "2026-12-23",
    adminName: "Ops Manager",
    role: "Operations Admin",
    module: "Products",
    action: "Updated",
    target: "USB Barcode / QR Scanner",
    details: "Updated discount from 5% to 10%.",
    ipAddress: "192.168.1.24",
    status: "Success",
    isActive: true,
  },
  {
    id: "log-104",
    timestamp: "2026-12-23 14:05:40",
    date: "2026-12-23",
    adminName: "Ops Manager",
    role: "Operations Admin",
    module: "Clients",
    action: "Approved",
    target: "BlueWave Water Park",
    details: "Approved client registration after payment verification.",
    ipAddress: "192.168.1.24",
    status: "Success",
    isActive: true,
  },
  {
    id: "log-105",
    timestamp: "2026-12-22 16:30:11",
    date: "2026-12-22",
    adminName: "Super Admin",
    role: "Super Admin",
    module: "Masters",
    action: "Updated",
    target: "India GST Mapping",
    details: "Updated country-wise tax mapping for India (GST 18%).",
    ipAddress: "192.168.1.12",
    status: "Success",
    isActive: true,
  },
  {
    id: "log-106",
    timestamp: "2026-12-22 11:02:55",
    date: "2026-12-22",
    adminName: "Unknown",
    role: "—",
    module: "Auth",
    action: "Login",
    target: "admin@refoss.app",
    details: "Invalid password attempt.",
    ipAddress: "203.0.113.45",
    status: "Failed",
    isActive: false,
  },
];

const ACTION_BADGE_STYLE: Record<AuditAction, { bg: string; color: string }> = {
  Created: { bg: "#dcfce7", color: "#15803d" },
  Updated: { bg: "#e0ecff", color: "#1d4ed8" },
  Approved: { bg: "#ccfbf1", color: "#0f766e" },
  Deleted: { bg: "#fee2e2", color: "#dc2626" },
  Suspended: { bg: "#fef3c7", color: "#b45309" },
  Login: { bg: "#f3e8ff", color: "#7e22ce" },
};

export function AuditLogsPage() {
  const [search, setSearch] = useState("");
  const [adminFilter, setAdminFilter] = useState("all");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | AuditStatus>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const adminOptions = Array.from(new Set(SAMPLE_AUDIT_LOGS.map((l) => l.adminName))).sort();
  const moduleOptions = Array.from(new Set(SAMPLE_AUDIT_LOGS.map((l) => l.module))).sort();
  const actionOptions = Array.from(new Set(SAMPLE_AUDIT_LOGS.map((l) => l.action))).sort();

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SAMPLE_AUDIT_LOGS.filter((log) => {
      if (adminFilter !== "all" && log.adminName !== adminFilter) return false;
      if (moduleFilter !== "all" && log.module !== moduleFilter) return false;
      if (actionFilter !== "all" && log.action !== actionFilter) return false;
      if (statusFilter !== "all" && log.status !== statusFilter) return false;
      if (fromDate && log.date < fromDate) return false;
      if (toDate && log.date > toDate) return false;
      if (!q) return true;
      return (
        log.adminName.toLowerCase().includes(q) ||
        log.module.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        log.ipAddress.toLowerCase().includes(q)
      );
    });
  }, [search, adminFilter, moduleFilter, actionFilter, statusFilter, fromDate, toDate]);

  const counts = useMemo(
    () => ({
      total: filteredLogs.length,
      created: filteredLogs.filter((l) => l.action === "Created").length,
      updated: filteredLogs.filter((l) => l.action === "Updated").length,
      approved: filteredLogs.filter((l) => l.action === "Approved").length,
      failed: filteredLogs.filter((l) => l.status === "Failed").length,
    }),
    [filteredLogs]
  );

  function handleReset() {
    setSearch("");
    setAdminFilter("all");
    setModuleFilter("all");
    setActionFilter("all");
    setStatusFilter("all");
    setFromDate("");
    setToDate("");
  }

  function handleExportCsv() {
    const headers = ["Timestamp", "Admin", "Role", "Module", "Action", "Target", "Details", "IP Address", "Status"];
    const rows = filteredLogs.map((l) => [
      l.timestamp,
      l.adminName,
      l.role,
      l.module,
      l.action,
      l.target,
      `"${l.details.replace(/"/g, '""')}"`,
      l.ipAddress,
      l.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "refoss-audit-logs.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const columns: Column<AuditLogEntry>[] = [
    { key: "timestamp", header: "Timestamp", render: (r) => <span style={{ whiteSpace: "nowrap" }}>{r.timestamp}</span> },
    {
      key: "admin",
      header: "Admin",
      render: (r) => (
        <div>
          <strong>{r.adminName}</strong>
          <div className="form-hint">{r.role}</div>
        </div>
      ),
    },
    { key: "module", header: "Module", render: (r) => <span className="pill">{r.module}</span> },
    {
      key: "action",
      header: "Action",
      render: (r) => {
        const st = ACTION_BADGE_STYLE[r.action];
        return (
          <span
            style={{
              display: "inline-block",
              padding: "3px 10px",
              borderRadius: "999px",
              fontSize: "0.78rem",
              fontWeight: 700,
              background: st.bg,
              color: st.color,
            }}
          >
            {r.action}
          </span>
        );
      },
    },
    { key: "target", header: "Target / Entity", render: (r) => <strong>{r.target}</strong> },
    { key: "details", header: "Details", render: (r) => r.details },
    { key: "ipAddress", header: "IP Address", render: (r) => <code>{r.ipAddress}</code> },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <StatusBadge active={r.status === "Success"} activeLabel="Success" inactiveLabel="Failed" />
      ),
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {/* Summary Count Strip */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: "8px",
        }}
      >
        {[
          { label: "Total Events", value: counts.total, tone: "blue" },
          { label: "Created", value: counts.created, tone: "green" },
          { label: "Updated", value: counts.updated, tone: "purple" },
          { label: "Approved", value: counts.approved, tone: "teal" },
          { label: "Failed", value: counts.failed, tone: "rose" },
        ].map((item) => (
          <article key={item.label} className={`count-card tone-${item.tone}`}>
            <div className="count-body">
              <div className="count-value">{item.value}</div>
              <div className="count-label">{item.label}</div>
            </div>
          </article>
        ))}
      </section>

      {/* Main Card with Filter Bar + Systematic Table */}
      <section className="card">
        <div className="toolbar" style={{ flexWrap: "wrap", gap: "8px" }}>
          <div className="toolbar-left" style={{ flexWrap: "wrap", gap: "8px" }}>
            <input
              type="search"
              className="input"
              placeholder="Search admin, target, details, IP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="select"
              aria-label="Filter by admin"
              value={adminFilter}
              onChange={(e) => setAdminFilter(e.target.value)}
            >
              <option value="all">All Admins</option>
              {adminOptions.map((admin) => (
                <option key={admin} value={admin}>
                  {admin}
                </option>
              ))}
            </select>
            <select
              className="select"
              aria-label="Filter by module"
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
            >
              <option value="all">All Modules</option>
              {moduleOptions.map((mod) => (
                <option key={mod} value={mod}>
                  {mod}
                </option>
              ))}
            </select>
            <select
              className="select"
              aria-label="Filter by action"
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
            >
              <option value="all">All Actions</option>
              {actionOptions.map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </select>
            <select
              className="select"
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | AuditStatus)}
            >
              <option value="all">All Status</option>
              <option value="Success">Success</option>
              <option value="Failed">Failed</option>
            </select>
            <input
              type="date"
              className="input"
              aria-label="From date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              style={{ width: "auto" }}
            />
            <input
              type="date"
              className="input"
              aria-label="To date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              style={{ width: "auto" }}
            />
            <button type="button" className="btn btn-cancel btn-sm" onClick={handleReset}>
              ↺ Reset
            </button>
          </div>

          <button type="button" className="btn btn-export btn-md" onClick={handleExportCsv}>
            ⤓ Export CSV
          </button>
        </div>

        <DataTable
          columns={columns}
          rows={filteredLogs}
          emptyMessage="No audit logs match the selected filters."
        />
      </section>
    </div>
  );
}
