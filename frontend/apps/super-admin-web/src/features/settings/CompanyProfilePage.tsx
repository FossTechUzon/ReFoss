import { useState } from "react";

interface CompanyProfile {
  companyName: string;
  legalName: string;
  email: string;
  mobile: string;
  website: string;
  gstNumber: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  timezone: string;
  currency: string;
  logoUrl: string;
}

const INITIAL_PROFILE: CompanyProfile = {
  companyName: "ReFoss SaaS",
  legalName: "Fosstech Technologies Pvt. Ltd.",
  email: "support@refoss.app",
  mobile: "+91 98765 43210",
  website: "https://refoss.app",
  gstNumber: "27AAAAA0000A1Z5",
  address: "Tech Park, Phase 2",
  city: "Mumbai",
  state: "Maharashtra",
  country: "India",
  pincode: "400001",
  timezone: "Asia/Kolkata",
  currency: "INR",
  logoUrl: "",
};

const inputStyle: React.CSSProperties = {
  height: "38px",
  padding: "0 10px",
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  fontSize: "0.9rem",
  fontWeight: 400,
};

const labelStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "4px",
  fontSize: "0.84rem",
  fontWeight: 600,
  color: "#334155",
};

export function CompanyProfilePage() {
  const [profile, setProfile] = useState<CompanyProfile>(INITIAL_PROFILE);
  const [savedMessage, setSavedMessage] = useState("");

  const update = (field: keyof CompanyProfile, value: string) => {
    setSavedMessage("");
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMessage("Company profile saved (local preview).");
  };

  return (
    <section className="card">
      <form
        onSubmit={handleSubmit}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "14px",
        }}
      >
        <label style={labelStyle}>
          Company Name *
          <input
            type="text"
            required
            value={profile.companyName}
            onChange={(e) => update("companyName", e.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          Legal Name
          <input
            type="text"
            value={profile.legalName}
            onChange={(e) => update("legalName", e.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          Email *
          <input
            type="email"
            required
            value={profile.email}
            onChange={(e) => update("email", e.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          Mobile Number
          <input
            type="tel"
            value={profile.mobile}
            onChange={(e) => update("mobile", e.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          Website
          <input
            type="url"
            value={profile.website}
            onChange={(e) => update("website", e.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          GST / Tax / VAT Number
          <input
            type="text"
            value={profile.gstNumber}
            onChange={(e) => update("gstNumber", e.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={{ ...labelStyle, gridColumn: "1 / -1" }}>
          Address
          <input
            type="text"
            value={profile.address}
            onChange={(e) => update("address", e.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          City
          <input
            type="text"
            value={profile.city}
            onChange={(e) => update("city", e.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          State
          <input
            type="text"
            value={profile.state}
            onChange={(e) => update("state", e.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          Country
          <input
            type="text"
            value={profile.country}
            onChange={(e) => update("country", e.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          Pincode
          <input
            type="text"
            value={profile.pincode}
            onChange={(e) => update("pincode", e.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          Timezone
          <input
            type="text"
            value={profile.timezone}
            onChange={(e) => update("timezone", e.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          Currency
          <select
            value={profile.currency}
            onChange={(e) => update("currency", e.target.value)}
            style={inputStyle}
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>
        </label>

        <label style={{ ...labelStyle, gridColumn: "1 / -1" }}>
          Logo URL
          <input
            type="url"
            value={profile.logoUrl}
            onChange={(e) => update("logoUrl", e.target.value)}
            placeholder="https://..."
            style={inputStyle}
          />
        </label>

        <div
          style={{
            gridColumn: "1 / -1",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            marginTop: "6px",
          }}
        >
          <span style={{ fontSize: "0.86rem", color: "#15803d", fontWeight: 600 }}>
            {savedMessage}
          </span>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              className="btn btn-cancel btn-md"
              onClick={() => {
                setProfile(INITIAL_PROFILE);
                setSavedMessage("");
              }}
            >
              ✕ Reset
            </button>
            <button type="submit" className="btn btn-save btn-md">
              💾 Save Profile
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
