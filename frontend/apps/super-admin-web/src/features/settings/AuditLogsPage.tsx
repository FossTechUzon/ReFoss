import { useMemo, useState } from "react";

interface AuditLogEntry {
  id: string;
  timestamp: string;
  adminName: string;
  module: string;
  action: string;
  details: string;
  ipAddress: string;
}

const SAMPLE_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "log-1",
    timestamp: "2026-12-22 10:14:22",
    adminName: "Super Admin",
    module: "Services",
    action: "Created",
    details: "Added service 'RFID System Setup' (₹13,500.00 final).",
    ipAddress: "192.168.1.12",
  },
  {
    id: "log-2",
    timestamp: "2026-12-22 09:48:05",
    adminName: "Super Admin",
    module: "Products",
    action: "Updated",
    details: "Updated discount on 'USB Barcode / QR Scanner' to 10%.",
    ipAddress: "192.168.1.12",
  },
  {
    id: "log-3",
    timestamp: "2026-12-21 18:05:40",
    adminName: "Ops Admin",
    module: "Clients",
    action: "Approved",
    details: "Approved client registration for AquaSplash Resort.",
    ipAddress: "192.168.1.24",
  },
  {
    id: "log-4",
    timestamp: "2026-12-21 16:30:11",
    adminName: "Super Admin",
    module: "Masters",
    action: "Updated",
    details: "Updated country-wise tax mapping for India (GST 18%).",
    ipAddress: "192.168.1.12",
  },
];

export function AuditLogsPage() {
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SAMPLE_AUDIT_LOGS.filter((log) => {
      if (moduleFilter && log.module !== moduleFilter) return false;
      if (actionFilter && log.action !== actionFilter) return false;
      if (!q) return true;
      return (
        log.adminName.toLowerCase().includes(q) ||
        log.module.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q)
      );
    });
  }, [search, moduleFilter, actionFilter]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <section
        className="card"
        style={{
          padding: "12px 14px",
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", flex: 1 }}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search admin, module, details..."
            style={{
              minWidth: "220px",
              flex: "1 1 240px",
              maxWidth: "340px",
              height: "38px",
              padding: "0 10px",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              fontSize: "0.88rem",
            }}
          />
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            style={{ height: "38px", padding: "0 10px", border: "1px solid #cbd5e1", borderRadius: "8px" }}
          >
            <option value="">All Modules</option>
            <option value="Clients">Clients</option>
            <option value="Masters">Masters</option>
            <option value="Services">Services</option>
            <option value="Products">Products</option>
          </select>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            style={{ height: "38px", padding: "0 10px", border: "1px solid #cbd5e1", borderRadius: "8px" }}
          >
            <option value="">All Actions</option>
            <option value="Created">Created</option>
            <option value="Updated">Updated</option>
            <option value="Approved">Approved</option>
            <option value="Deleted">Deleted</option>
          </select>
          <button
            type="button"
            className="btn btn-cancel btn-sm"
            onClick={() => {
              setSearch("");
              setModuleFilter("");
              setActionFilter("");
            }}
          >
            ↺ Reset
          </button>
        </div>

        <button type="button" className="btn btn-export btn-md">
          ⤓ Export
        </button>
      </section>

      <section className="card" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", textAlign: "left" }}>
              <th style={{ padding: "12px 14px" }}>Timestamp</th>
              <th style={{ padding: "12px 14px" }}>Admin</th>
              <th style={{ padding: "12px 14px" }}>Module</th>
              <th style={{ padding: "12px 14px" }}>Action</th>
              <th style={{ padding: "12px 14px" }}>Details</th>
              <th style={{ padding: "12px 14px" }}>IP Address</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: "24px", textAlign: "center", color: "#64748b" }}>
                  No audit logs match the selected filters.
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => (
                <tr key={log.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "10px 14px", whiteSpace: "nowrap", color: "#475569" }}>{log.timestamp}</td>
                  <td style={{ padding: "10px 14px", fontWeight: 600 }}>{log.adminName}</td>
                  <td style={{ padding: "10px 14px" }}>
                    <span className="pill">{log.module}</span>
                  </td>
                  <td style={{ padding: "10px 14px", fontWeight: 600, color: "#1d4ed8" }}>{log.action}</td>
                  <td style={{ padding: "10px 14px", color: "#334155" }}>{log.details}</td>
                  <td style={{ padding: "10px 14px", color: "#64748b" }}>
                    <code>{log.ipAddress}</code>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
