import { useEffect, useMemo, useState } from "react";

export interface CatalogItem {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
  description: string;
  price: number;
  discountPercent: number;
  finalPrice: number;
}

interface CatalogManagerPageProps {
  entityLabel: string;
  initialItems: CatalogItem[];
  showImage?: boolean;
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function calcFinalPrice(price: number, discountPercent: number): number {
  const safePrice = Number.isFinite(price) && price > 0 ? price : 0;
  const safeDiscount = Number.isFinite(discountPercent)
    ? Math.min(100, Math.max(0, discountPercent))
    : 0;
  return Number((safePrice - (safePrice * safeDiscount) / 100).toFixed(2));
}

export function CatalogManagerPage({ entityLabel, initialItems, showImage = false }: CatalogManagerPageProps) {
  const [items, setItems] = useState<CatalogItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [detailItem, setDetailItem] = useState<CatalogItem | null>(null);
  const [openMenu, setOpenMenu] = useState<{ item: CatalogItem; top: number; left: number } | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const closeMenu = () => setOpenMenu(null);
    window.addEventListener("scroll", closeMenu, true);
    window.addEventListener("resize", closeMenu);
    window.addEventListener("click", closeMenu);
    return () => {
      window.removeEventListener("scroll", closeMenu, true);
      window.removeEventListener("resize", closeMenu);
      window.removeEventListener("click", closeMenu);
    };
  }, [openMenu]);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [discountPercent, setDiscountPercent] = useState("");

  const finalPrice = calcFinalPrice(Number(price), Number(discountPercent));

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [items, search]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setSlugEdited(false);
    setImageUrl("");
    setDescription("");
    setPrice("");
    setDiscountPercent("");
    setShowForm(false);
  };

  const openCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (item: CatalogItem) => {
    setEditingId(item.id);
    setName(item.name);
    setSlug(item.slug);
    setSlugEdited(true);
    setImageUrl(item.imageUrl);
    setDescription(item.description);
    setPrice(String(item.price));
    setDiscountPercent(String(item.discountPercent));
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    const payload: CatalogItem = {
      id: editingId ?? `${Date.now()}`,
      name: trimmedName,
      slug: (slug.trim() || toSlug(trimmedName)).toLowerCase(),
      imageUrl: imageUrl.trim(),
      description: description.trim(),
      price: Math.max(0, Number(price) || 0),
      discountPercent: Math.min(100, Math.max(0, Number(discountPercent) || 0)),
      finalPrice,
    };

    if (editingId) {
      setItems((prev) => prev.map((item) => (item.id === editingId ? payload : item)));
    } else {
      setItems((prev) => [payload, ...prev]);
    }
    resetForm();
  };

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) {
      resetForm();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {/* Toolbar */}
      <section className="card" style={{ padding: "12px 14px", display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", flex: "1 1 280px" }}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${entityLabel.toLowerCase()}s...`}
            style={{
              flex: 1,
              maxWidth: "360px",
              height: "40px",
              padding: "0 12px",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              fontSize: "0.9rem",
            }}
          />
          <button type="button" className="btn btn-search btn-md">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg> Search
          </button>
          <button type="button" className="btn btn-cancel btn-sm" onClick={() => setSearch("")}>
            ↺ Reset
          </button>
        </div>
        <button type="button" className="btn btn-create btn-md" onClick={openCreate}>
          + Create
        </button>
      </section>

      {/* Create / Edit Popup Modal */}
      {showForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? `Edit ${entityLabel}` : `Add New ${entityLabel}`}
          onClick={resetForm}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10000,
            background: "rgba(15, 23, 42, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <section
            className="card"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "680px",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 20px 45px rgba(15, 23, 42, 0.22)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
              <h3 style={{ margin: 0, fontSize: "1.05rem" }}>
                {editingId ? `Edit ${entityLabel}` : `Add New ${entityLabel}`}
              </h3>
              <button
                type="button"
                className="btn btn-cancel btn-sm"
                aria-label="Close"
                onClick={resetForm}
                style={{ width: "30px", padding: 0 }}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.84rem", fontWeight: 600 }}>
                Name *
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setName(val);
                    if (!slugEdited) setSlug(toSlug(val));
                  }}
                  placeholder={`Enter ${entityLabel.toLowerCase()} name`}
                  style={{ height: "38px", padding: "0 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontWeight: 400 }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.84rem", fontWeight: 600 }}>
                Slug
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(toSlug(e.target.value));
                  }}
                  placeholder="auto-generated-slug"
                  style={{ height: "38px", padding: "0 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontWeight: 400 }}
                />
              </label>

              {showImage && (
                <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.84rem", fontWeight: 600 }}>
                  Image URL
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://..."
                    style={{ height: "38px", padding: "0 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontWeight: 400 }}
                  />
                </label>
              )}

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.84rem", fontWeight: 600 }}>
                Price (₹) *
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  placeholder="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  style={{ height: "38px", padding: "0 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontWeight: 400 }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.84rem", fontWeight: 600 }}>
                Discount (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  placeholder="0"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(e.target.value)}
                  style={{ height: "38px", padding: "0 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontWeight: 400 }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.84rem", fontWeight: 600 }}>
                Final Price (₹)
                <input
                  type="text"
                  readOnly
                  value={finalPrice.toFixed(2)}
                  style={{ height: "38px", padding: "0 10px", border: "1px solid #bbf7d0", background: "#f0fdf4", color: "#15803d", borderRadius: "6px", fontWeight: 700 }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.84rem", fontWeight: 600, gridColumn: "1 / -1" }}>
                Description
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={`Short description for this ${entityLabel.toLowerCase()}...`}
                  style={{ padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontWeight: 400, fontFamily: "inherit" }}
                />
              </label>

              <div style={{ gridColumn: "1 / -1", display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-cancel btn-md" onClick={resetForm}>
                  ✕ Cancel
                </button>
                <button type="submit" className="btn btn-save btn-md">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg> {editingId ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Table */}
      <section className="card" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", textAlign: "left" }}>
              <th style={{ padding: "12px 14px", width: "76px" }}>Actions</th>
              {showImage && <th style={{ padding: "12px 14px" }}>Image</th>}
              <th style={{ padding: "12px 14px" }}>Name</th>
              <th style={{ padding: "12px 14px" }}>Slug</th>
              <th style={{ padding: "12px 14px" }}>Description</th>
              <th style={{ padding: "12px 14px" }}>Price</th>
              <th style={{ padding: "12px 14px" }}>Discount (%)</th>
              <th style={{ padding: "12px 14px" }}>Final Price</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={showImage ? 8 : 7} style={{ padding: "24px", textAlign: "center", color: "#64748b" }}>
                  No {entityLabel.toLowerCase()}s found.
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => (
                <tr key={item.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "10px 14px" }}>
                    <button
                      type="button"
                      className="btn btn-cancel btn-sm"
                      aria-label="Actions"
                      aria-expanded={openMenu?.item.id === item.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (openMenu?.item.id === item.id) {
                          setOpenMenu(null);
                          return;
                        }
                        const rect = e.currentTarget.getBoundingClientRect();
                        setOpenMenu({ item, top: rect.bottom + 6, left: rect.left });
                      }}
                      style={{ width: "30px", padding: 0, fontSize: "1.1rem" }}
                    >
                      ⋮
                    </button>
                  </td>
                  {showImage && (
                    <td style={{ padding: "10px 14px" }}>
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          style={{ width: "40px", height: "40px", objectFit: "cover", borderRadius: "6px", border: "1px solid #e2e8f0" }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "40px",
                            height: "40px",
                            borderRadius: "6px",
                            background: "#eff6ff",
                            color: "#2563eb",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: 700,
                            fontSize: "0.8rem",
                          }}
                        >
                          {item.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </td>
                  )}
                  <td style={{ padding: "10px 14px", fontWeight: 600 }}>{item.name}</td>
                  <td style={{ padding: "10px 14px", color: "#475569" }}><code>{item.slug}</code></td>
                  <td style={{ padding: "10px 14px", color: "#475569", maxWidth: "240px" }}>
                    {item.description || "—"}
                  </td>
                  <td style={{ padding: "10px 14px" }}>₹{item.price.toFixed(2)}</td>
                  <td style={{ padding: "10px 14px" }}>{item.discountPercent}%</td>
                  <td style={{ padding: "10px 14px", fontWeight: 700, color: "#15803d" }}>
                    ₹{item.finalPrice.toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      {openMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: "fixed",
            top: openMenu.top,
            left: openMenu.left,
            zIndex: 9999,
            minWidth: "130px",
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            boxShadow: "0 10px 24px rgba(15, 23, 42, 0.16)",
            padding: "6px",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          <button
            type="button"
            className="btn btn-view btn-sm"
            style={{ width: "100%", justifyContent: "flex-start" }}
            onClick={() => {
              const target = openMenu.item;
              setOpenMenu(null);
              setDetailItem(target);
            }}
          >
            👁 Details
          </button>
          <button
            type="button"
            className="btn btn-edit btn-sm"
            style={{ width: "100%", justifyContent: "flex-start" }}
            onClick={() => {
              const target = openMenu.item;
              setOpenMenu(null);
              openEdit(target);
            }}
          >
            ✎ Edit
          </button>
          <button
            type="button"
            className="btn btn-delete btn-sm"
            style={{ width: "100%", justifyContent: "flex-start" }}
            onClick={() => {
              const targetId = openMenu.item.id;
              setOpenMenu(null);
              handleDelete(targetId);
            }}
          >
            🗑 Delete
          </button>
        </div>
      )}

      {/* Details Popup Modal */}
      {detailItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${entityLabel} Details`}
          onClick={() => setDetailItem(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10000,
            background: "rgba(15, 23, 42, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <section
            className="card"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "520px",
              boxShadow: "0 20px 45px rgba(15, 23, 42, 0.22)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
              <h3 style={{ margin: 0, fontSize: "1.05rem" }}>{entityLabel} Details</h3>
              <button
                type="button"
                className="btn btn-cancel btn-sm"
                aria-label="Close"
                onClick={() => setDetailItem(null)}
                style={{ width: "30px", padding: 0 }}
              >
                ✕
              </button>
            </div>

            {detailItem.imageUrl && (
              <img
                src={detailItem.imageUrl}
                alt={detailItem.name}
                style={{ width: "100%", maxHeight: "200px", objectFit: "cover", borderRadius: "8px", marginBottom: "12px", border: "1px solid #e2e8f0" }}
              />
            )}

            <dl style={{ display: "grid", gridTemplateColumns: "130px 1fr", gap: "8px 12px", margin: 0, fontSize: "0.9rem" }}>
              <dt style={{ color: "#64748b", fontWeight: 600 }}>Name</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>{detailItem.name}</dd>
              <dt style={{ color: "#64748b", fontWeight: 600 }}>Slug</dt>
              <dd style={{ margin: 0 }}><code>{detailItem.slug}</code></dd>
              <dt style={{ color: "#64748b", fontWeight: 600 }}>Description</dt>
              <dd style={{ margin: 0 }}>{detailItem.description || "—"}</dd>
              <dt style={{ color: "#64748b", fontWeight: 600 }}>Price</dt>
              <dd style={{ margin: 0 }}>₹{detailItem.price.toFixed(2)}</dd>
              <dt style={{ color: "#64748b", fontWeight: 600 }}>Discount</dt>
              <dd style={{ margin: 0 }}>{detailItem.discountPercent}%</dd>
              <dt style={{ color: "#64748b", fontWeight: 600 }}>Final Price</dt>
              <dd style={{ margin: 0, fontWeight: 700, color: "#15803d" }}>₹{detailItem.finalPrice.toFixed(2)}</dd>
            </dl>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "16px" }}>
              <button type="button" className="btn btn-cancel btn-md" onClick={() => setDetailItem(null)}>
                ✕ Close
              </button>
              <button
                type="button"
                className="btn btn-edit btn-md"
                onClick={() => {
                  const target = detailItem;
                  setDetailItem(null);
                  openEdit(target);
                }}
              >
                ✎ Edit
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
