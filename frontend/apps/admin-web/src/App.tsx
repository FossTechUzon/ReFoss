import { useState } from "react";

type AdminSection = "overview" | "branches" | "staff" | "packages" | "reports";

export function App() {
  const [section, setSection] = useState<AdminSection>("overview");

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "system-ui, sans-serif", background: "#f1f5f9" }}>
      <aside style={{ width: "240px", background: "#1e1b4b", color: "#fff", padding: "20px 14px", display: "flex", flexDirection: "column", gap: "8px" }}>
        <div style={{ marginBottom: "16px" }}>
          <h2 style={{ margin: 0, fontSize: "1.2rem" }}>ReFoss</h2>
          <span style={{ fontSize: "0.78rem", color: "#c7d2fe" }}>Resort Admin Portal</span>
        </div>
        {(["overview", "branches", "staff", "packages", "reports"] as AdminSection[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            style={{
              textAlign: "left",
              padding: "10px 12px",
              borderRadius: "8px",
              border: 0,
              cursor: "pointer",
              background: section === id ? "#4338ca" : "transparent",
              color: "#fff",
              fontWeight: section === id ? 600 : 400,
              textTransform: "capitalize",
            }}
          >
            {id}
          </button>
        ))}
        <button
          type="button"
          onClick={() => { window.location.href = "http://localhost:5173/login"; }}
          style={{
            marginTop: "auto",
            textAlign: "left",
            padding: "10px 12px",
            borderRadius: "8px",
            border: "1px solid rgba(255,255,255,0.2)",
            cursor: "pointer",
            background: "transparent",
            color: "#fca5a5",
            fontWeight: 600,
          }}
        >
          Logout
        </button>
      </aside>
      <main style={{ flex: 1, padding: "28px" }}>
        <h1 style={{ marginTop: 0, textTransform: "capitalize" }}>Admin Dashboard — {section}</h1>
        <div style={{ background: "#fff", padding: "20px", borderRadius: "12px", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
          <p style={{ margin: 0, color: "#475569" }}>
            Resort Admin workspace for managing branches, staff, packages, and revenue reports.
          </p>
        </div>
      </main>
    </div>
  );
}
