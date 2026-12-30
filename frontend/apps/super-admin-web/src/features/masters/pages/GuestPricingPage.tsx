import { useEffect, useState, type FormEvent } from "react";

export interface GuestPricingConfig {
  id?: string;
  adultPrice: number;
  childUnder5Price: number;
  child5To12Price: number;
  extraGuest13PlusPrice: number;
  isActive: boolean;
}

const DEFAULT_PRICING: GuestPricingConfig = {
  adultPrice: 2000,
  childUnder5Price: 0,
  child5To12Price: 1000,
  extraGuest13PlusPrice: 1500,
  isActive: true,
};

export function GuestPricingPage() {
  const [pricing, setPricing] = useState<GuestPricingConfig>(DEFAULT_PRICING);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/v1/modules/guest-pricing")
      .then((res) => (res.ok ? res.json() : []))
      .then((rows: GuestPricingConfig[]) => {
        if (!cancelled && Array.isArray(rows) && rows.length > 0) {
          const latest = rows[0];
          setPricing({
            id: latest.id,
            adultPrice: Number(latest.adultPrice ?? DEFAULT_PRICING.adultPrice),
            childUnder5Price: Number(latest.childUnder5Price ?? DEFAULT_PRICING.childUnder5Price),
            child5To12Price: Number(latest.child5To12Price ?? DEFAULT_PRICING.child5To12Price),
            extraGuest13PlusPrice: Number(latest.extraGuest13PlusPrice ?? DEFAULT_PRICING.extraGuest13PlusPrice),
            isActive: latest.isActive ?? true,
          });
        }
      })
      .catch(() => {
        if (!cancelled) setError("Could not load guest pricing from database.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const payload = [
        {
          adultPrice: Number(pricing.adultPrice),
          childUnder5Price: Number(pricing.childUnder5Price),
          child5To12Price: Number(pricing.child5To12Price),
          extraGuest13PlusPrice: Number(pricing.extraGuest13PlusPrice),
          isActive: true,
        },
      ];
      const res = await fetch("/api/v1/modules/guest-pricing/sync", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Failed to save pricing (${res.status})`);
      setMessage("Guest pricing saved to database and synced with Customer Portal.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save guest pricing.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card">
      <div style={{ marginBottom: "16px" }}>
        <h3 style={{ margin: "0 0 4px" }}>Adult &amp; Child Pricing</h3>
        <p style={{ margin: 0, color: "#64748b", fontSize: "0.9rem" }}>
          Prices configured here are saved to the database and automatically synced with the Customer Portal booking page and payment receipts.
        </p>
      </div>

      {loading ? (
        <p style={{ color: "#64748b" }}>Loading guest pricing...</p>
      ) : (
        <form onSubmit={handleSave} className="form-grid" style={{ maxWidth: "680px" }}>
          <div className="form-field">
            <label htmlFor="gp-adult">Adult Price (₹ / night)</label>
            <input
              id="gp-adult"
              type="number"
              min={0}
              className="input"
              required
              value={pricing.adultPrice}
              onChange={(e) => setPricing((p) => ({ ...p, adultPrice: Number(e.target.value) }))}
            />
          </div>

          <div className="form-field">
            <label htmlFor="gp-u5">Child &lt; 5 yrs Price (₹ / night)</label>
            <input
              id="gp-u5"
              type="number"
              min={0}
              className="input"
              required
              value={pricing.childUnder5Price}
              onChange={(e) => setPricing((p) => ({ ...p, childUnder5Price: Number(e.target.value) }))}
            />
          </div>

          <div className="form-field">
            <label htmlFor="gp-512">Child 5–12 yrs Price (₹ / night)</label>
            <input
              id="gp-512"
              type="number"
              min={0}
              className="input"
              required
              value={pricing.child5To12Price}
              onChange={(e) => setPricing((p) => ({ ...p, child5To12Price: Number(e.target.value) }))}
            />
          </div>

          <div className="form-field">
            <label htmlFor="gp-13">Extra Guest 13+ Price (₹ / night)</label>
            <input
              id="gp-13"
              type="number"
              min={0}
              className="input"
              required
              value={pricing.extraGuest13PlusPrice}
              onChange={(e) => setPricing((p) => ({ ...p, extraGuest13PlusPrice: Number(e.target.value) }))}
            />
          </div>

          {message && (
            <div style={{ gridColumn: "1 / -1", color: "#15803d", fontWeight: 600 }}>
              {message}
            </div>
          )}
          {error && (
            <div style={{ gridColumn: "1 / -1", color: "#b91c1c", fontWeight: 600 }}>
              {error}
            </div>
          )}

          <div className="modal-footer" style={{ gridColumn: "1 / -1", justifyContent: "flex-start" }}>
            <button type="submit" className="btn btn-save btn-md" disabled={saving}>
              {saving ? "Saving..." : "Save Guest Pricing"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
