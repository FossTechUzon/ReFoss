import { useState, type FormEvent } from "react";
import { DataTable, type Column } from "../../../components/DataTable";
import { Modal } from "../../../components/Modal";
import { StatusBadge } from "../../../components/StatusBadge";
import type { City, Country, Pincode, StateRegion } from "../types";

type GeoTab = "countries" | "states" | "cities" | "pincodes";

const FALLBACK_TIMEZONES = [
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Singapore",
  "Europe/London",
  "America/New_York",
  "America/Los_Angeles",
  "Australia/Sydney",
  "UTC",
];

const TIMEZONE_OPTIONS: string[] = (() => {
  try {
    const intl = Intl as typeof Intl & { supportedValuesOf?: (key: string) => string[] };
    if (typeof intl.supportedValuesOf === "function") {
      const list = intl.supportedValuesOf("timeZone");
      if (list.length > 0) return list;
    }
  } catch {
    // Fallback to curated list when supportedValuesOf is unavailable
  }
  return FALLBACK_TIMEZONES;
})();

const COUNTRY_TIMEZONES_BY_ISO: Record<string, string[]> = {
  IN: ["Asia/Kolkata"],
  AE: ["Asia/Dubai"],
  US: [
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "America/Anchorage",
    "Pacific/Honolulu",
  ],
  GB: ["Europe/London"],
  UK: ["Europe/London"],
  AU: [
    "Australia/Sydney",
    "Australia/Melbourne",
    "Australia/Brisbane",
    "Australia/Perth",
    "Australia/Adelaide",
  ],
  CA: [
    "America/Toronto",
    "America/Vancouver",
    "America/Edmonton",
    "America/Winnipeg",
    "America/Halifax",
  ],
  SG: ["Asia/Singapore"],
  SA: ["Asia/Riyadh"],
  JP: ["Asia/Tokyo"],
  DE: ["Europe/Berlin"],
  FR: ["Europe/Paris"],
  MY: ["Asia/Kuala_Lumpur"],
  TH: ["Asia/Bangkok"],
  ID: ["Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura"],
  NZ: ["Pacific/Auckland"],
  CN: ["Asia/Shanghai"],
};

const COUNTRY_NAME_TO_ISO: Record<string, string> = {
  india: "IN",
  "united arab emirates": "AE",
  uae: "AE",
  "united states": "US",
  "united states of america": "US",
  usa: "US",
  "united kingdom": "GB",
  uk: "GB",
  australia: "AU",
  canada: "CA",
  singapore: "SG",
  "saudi arabia": "SA",
  japan: "JP",
  germany: "DE",
  france: "FR",
  malaysia: "MY",
  thailand: "TH",
  indonesia: "ID",
  "new zealand": "NZ",
  china: "CN",
};

function getTimezonesForCountry(name: string, isoCode: string): string[] {
  const iso = isoCode.trim().toUpperCase();
  if (iso && COUNTRY_TIMEZONES_BY_ISO[iso]) {
    return COUNTRY_TIMEZONES_BY_ISO[iso];
  }
  const mappedIso = COUNTRY_NAME_TO_ISO[name.trim().toLowerCase()];
  if (mappedIso && COUNTRY_TIMEZONES_BY_ISO[mappedIso]) {
    return COUNTRY_TIMEZONES_BY_ISO[mappedIso];
  }
  return TIMEZONE_OPTIONS;
}

export interface GeographyMasterPageProps {
  countries: Country[];
  states: StateRegion[];
  cities: City[];
  pincodes: Pincode[];
  onCountriesChange: (next: Country[]) => void;
  onStatesChange: (next: StateRegion[]) => void;
  onCitiesChange: (next: City[]) => void;
  onPincodesChange: (next: Pincode[]) => void;
}

export function GeographyMasterPage({
  countries,
  states,
  cities,
  pincodes,
  onCountriesChange,
  onStatesChange,
  onCitiesChange,
  onPincodesChange,
}: GeographyMasterPageProps) {
  const [geoTab, setGeoTab] = useState<GeoTab>("countries");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [countryDraft, setCountryDraft] = useState<Omit<Country, "id">>({
    name: "",
    isoCode: "",
    phoneCode: "",
    currencyCode: "",
    timezone: TIMEZONE_OPTIONS[0] ?? "Asia/Kolkata",
    isActive: true,
  });
  const [stateDraft, setStateDraft] = useState<Omit<StateRegion, "id">>({
    countryId: countries[0]?.id ?? "",
    name: "",
    code: "",
    isActive: true,
  });
  const [cityDraft, setCityDraft] = useState<Omit<City, "id">>({
    stateId: states[0]?.id ?? "",
    name: "",
    isActive: true,
  });
  const [pincodeDraft, setPincodeDraft] = useState<Omit<Pincode, "id">>({
    cityId: cities[0]?.id ?? "",
    code: "",
    areaName: "",
    isActive: true,
  });

  const countryById = new Map(countries.map((c) => [c.id, c]));
  const stateById = new Map(states.map((s) => [s.id, s]));
  const cityById = new Map(cities.map((c) => [c.id, c]));
  const q = search.trim().toLowerCase();
  const countryTimezoneOptions = getTimezonesForCountry(
    countryDraft.name,
    countryDraft.isoCode
  );

  function openCreate() {
    setEditingId(null);
    if (geoTab === "countries") {
      setCountryDraft({
        name: "",
        isoCode: "",
        phoneCode: "",
        currencyCode: "",
        timezone: TIMEZONE_OPTIONS[0] ?? "Asia/Kolkata",
        isActive: true,
      });
    } else if (geoTab === "states") {
      setStateDraft({ countryId: countries[0]?.id ?? "", name: "", code: "", isActive: true });
    } else if (geoTab === "cities") {
      setCityDraft({ stateId: states[0]?.id ?? "", name: "", isActive: true });
    } else {
      setPincodeDraft({ cityId: cities[0]?.id ?? "", code: "", areaName: "", isActive: true });
    }
    setModalOpen(true);
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    if (geoTab === "countries") {
      if (editingId) {
        onCountriesChange(
          countries.map((c) => (c.id === editingId ? { ...countryDraft, id: editingId } : c))
        );
      } else {
        onCountriesChange([{ ...countryDraft, id: `c-${Date.now()}` }, ...countries]);
      }
    } else if (geoTab === "states") {
      if (editingId) {
        onStatesChange(
          states.map((s) => (s.id === editingId ? { ...stateDraft, id: editingId } : s))
        );
      } else {
        onStatesChange([{ ...stateDraft, id: `st-${Date.now()}` }, ...states]);
      }
    } else if (geoTab === "cities") {
      if (editingId) {
        onCitiesChange(
          cities.map((c) => (c.id === editingId ? { ...cityDraft, id: editingId } : c))
        );
      } else {
        onCitiesChange([{ ...cityDraft, id: `ct-${Date.now()}` }, ...cities]);
      }
    } else {
      if (editingId) {
        onPincodesChange(
          pincodes.map((p) => (p.id === editingId ? { ...pincodeDraft, id: editingId } : p))
        );
      } else {
        onPincodesChange([{ ...pincodeDraft, id: `pin-${Date.now()}` }, ...pincodes]);
      }
    }
    setModalOpen(false);
  }

  const countryColumns: Column<Country>[] = [
    { key: "name", header: "Country", render: (r) => <strong>{r.name}</strong> },
    { key: "isoCode", header: "ISO", render: (r) => r.isoCode },
    { key: "phoneCode", header: "Phone Code", render: (r) => r.phoneCode },
    { key: "currencyCode", header: "Currency", render: (r) => r.currencyCode },
    { key: "status", header: "Status", render: (r) => <StatusBadge active={r.isActive} /> },
    { key: "timezone", header: "Time Zone", render: (r) => r.timezone || "—" },
  ];

  const stateColumns: Column<StateRegion>[] = [
    { key: "name", header: "State", render: (r) => <strong>{r.name}</strong> },
    { key: "code", header: "Code", render: (r) => r.code },
    {
      key: "country",
      header: "Country",
      render: (r) => countryById.get(r.countryId)?.name ?? "—",
    },
    { key: "status", header: "Status", render: (r) => <StatusBadge active={r.isActive} /> },
  ];

  const cityColumns: Column<City>[] = [
    { key: "name", header: "City", render: (r) => <strong>{r.name}</strong> },
    {
      key: "state",
      header: "State",
      render: (r) => stateById.get(r.stateId)?.name ?? "—",
    },
    {
      key: "country",
      header: "Country",
      render: (r) => {
        const st = stateById.get(r.stateId);
        return st ? countryById.get(st.countryId)?.name ?? "—" : "—";
      },
    },
    { key: "status", header: "Status", render: (r) => <StatusBadge active={r.isActive} /> },
  ];

  const pincodeColumns: Column<Pincode>[] = [
    { key: "code", header: "Pincode", render: (r) => <strong>{r.code}</strong> },
    { key: "areaName", header: "Area", render: (r) => r.areaName },
    {
      key: "city",
      header: "City",
      render: (r) => cityById.get(r.cityId)?.name ?? "—",
    },
    { key: "status", header: "Status", render: (r) => <StatusBadge active={r.isActive} /> },
  ];

  const geoTabs: { id: GeoTab; label: string }[] = [
    { id: "countries", label: `Countries (${countries.length})` },
    { id: "states", label: `States (${states.length})` },
    { id: "cities", label: `Cities (${cities.length})` },
    { id: "pincodes", label: `Pincodes (${pincodes.length})` },
  ];

  const addLabel =
    geoTab === "countries"
      ? "Country"
      : geoTab === "states"
      ? "State"
      : geoTab === "cities"
      ? "City"
      : "Pincode";

  return (
    <section className="card">
      <div className="sub-tabs-bar">
        <div className="sub-tabs" role="tablist" aria-label="Geography entities">
          {geoTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={geoTab === t.id}
              className={`sub-tab-btn ${geoTab === t.id ? "active" : ""}`}
              onClick={() => {
                setGeoTab(t.id);
                setSearch("");
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="sub-tabs-actions">
          <input
            type="search"
            className="input"
            placeholder={`Search ${geoTab}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="button" className="btn btn-create" onClick={openCreate}>
            + Create
          </button>
        </div>
      </div>

      {geoTab === "countries" && (
        <DataTable
          columns={countryColumns}
          rows={countries.filter(
            (c) =>
              !q ||
              c.name.toLowerCase().includes(q) ||
              c.isoCode.toLowerCase().includes(q) ||
              c.currencyCode.toLowerCase().includes(q) ||
              c.timezone.toLowerCase().includes(q)
          )}
          onEdit={(row) => {
            setEditingId(row.id);
            const { id: _id, ...rest } = row;
            setCountryDraft(rest);
            setModalOpen(true);
          }}
          onToggleStatus={(row) =>
            onCountriesChange(
              countries.map((c) => (c.id === row.id ? { ...c, isActive: !c.isActive } : c))
            )
          }
          onDelete={(row) => onCountriesChange(countries.filter((c) => c.id !== row.id))}
        />
      )}

      {geoTab === "states" && (
        <DataTable
          columns={stateColumns}
          rows={states.filter(
            (s) => !q || s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)
          )}
          onEdit={(row) => {
            setEditingId(row.id);
            const { id: _id, ...rest } = row;
            setStateDraft(rest);
            setModalOpen(true);
          }}
          onToggleStatus={(row) =>
            onStatesChange(
              states.map((s) => (s.id === row.id ? { ...s, isActive: !s.isActive } : s))
            )
          }
          onDelete={(row) => onStatesChange(states.filter((s) => s.id !== row.id))}
        />
      )}

      {geoTab === "cities" && (
        <DataTable
          columns={cityColumns}
          rows={cities.filter((c) => !q || c.name.toLowerCase().includes(q))}
          onEdit={(row) => {
            setEditingId(row.id);
            const { id: _id, ...rest } = row;
            setCityDraft(rest);
            setModalOpen(true);
          }}
          onToggleStatus={(row) =>
            onCitiesChange(
              cities.map((c) => (c.id === row.id ? { ...c, isActive: !c.isActive } : c))
            )
          }
          onDelete={(row) => onCitiesChange(cities.filter((c) => c.id !== row.id))}
        />
      )}

      {geoTab === "pincodes" && (
        <DataTable
          columns={pincodeColumns}
          rows={pincodes.filter(
            (p) =>
              !q ||
              p.code.toLowerCase().includes(q) ||
              p.areaName.toLowerCase().includes(q)
          )}
          onEdit={(row) => {
            setEditingId(row.id);
            const { id: _id, ...rest } = row;
            setPincodeDraft(rest);
            setModalOpen(true);
          }}
          onToggleStatus={(row) =>
            onPincodesChange(
              pincodes.map((p) => (p.id === row.id ? { ...p, isActive: !p.isActive } : p))
            )
          }
          onDelete={(row) => onPincodesChange(pincodes.filter((p) => p.id !== row.id))}
        />
      )}

      <Modal
        open={modalOpen}
        title={editingId ? `Edit ${addLabel}` : `Add ${addLabel}`}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="form-grid">
          {geoTab === "countries" && (
            <>
              <div className="form-field">
                <label htmlFor="c-name">Country Name</label>
                <input
                  id="c-name"
                  className="input"
                  required
                  value={countryDraft.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    const tzList = getTimezonesForCountry(name, countryDraft.isoCode);
                    setCountryDraft((p) => ({
                      ...p,
                      name,
                      timezone: tzList.includes(p.timezone) ? p.timezone : tzList[0] ?? "",
                    }));
                  }}
                />
              </div>
              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="c-iso">ISO Code</label>
                  <input
                    id="c-iso"
                    className="input"
                    required
                    value={countryDraft.isoCode}
                    onChange={(e) => {
                      const isoCode = e.target.value.toUpperCase();
                      const tzList = getTimezonesForCountry(countryDraft.name, isoCode);
                      setCountryDraft((p) => ({
                        ...p,
                        isoCode,
                        timezone: tzList.includes(p.timezone) ? p.timezone : tzList[0] ?? "",
                      }));
                    }}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="c-phone">Phone Code</label>
                  <input
                    id="c-phone"
                    className="input"
                    required
                    value={countryDraft.phoneCode}
                    onChange={(e) => setCountryDraft((p) => ({ ...p, phoneCode: e.target.value }))}
                  />
                </div>
              </div>
              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="c-curr">Currency Code</label>
                  <input
                    id="c-curr"
                    className="input"
                    required
                    value={countryDraft.currencyCode}
                    onChange={(e) =>
                      setCountryDraft((p) => ({ ...p, currencyCode: e.target.value.toUpperCase() }))
                    }
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="c-tz">Time Zone</label>
                  <select
                    id="c-tz"
                    className="select"
                    required
                    value={countryDraft.timezone}
                    onChange={(e) => setCountryDraft((p) => ({ ...p, timezone: e.target.value }))}
                  >
                    <option value="">Select time zone</option>
                    {countryTimezoneOptions.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {geoTab === "states" && (
            <>
              <div className="form-field">
                <label htmlFor="s-country">Country</label>
                <select
                  id="s-country"
                  className="select"
                  required
                  value={stateDraft.countryId}
                  onChange={(e) => setStateDraft((p) => ({ ...p, countryId: e.target.value }))}
                >
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="s-name">State Name</label>
                  <input
                    id="s-name"
                    className="input"
                    required
                    value={stateDraft.name}
                    onChange={(e) => setStateDraft((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="s-code">State Code</label>
                  <input
                    id="s-code"
                    className="input"
                    required
                    value={stateDraft.code}
                    onChange={(e) =>
                      setStateDraft((p) => ({ ...p, code: e.target.value.toUpperCase() }))
                    }
                  />
                </div>
              </div>
            </>
          )}

          {geoTab === "cities" && (
            <>
              <div className="form-field">
                <label htmlFor="ct-state">State</label>
                <select
                  id="ct-state"
                  className="select"
                  required
                  value={cityDraft.stateId}
                  onChange={(e) => setCityDraft((p) => ({ ...p, stateId: e.target.value }))}
                >
                  {states.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({countryById.get(s.countryId)?.isoCode ?? ""})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="ct-name">City Name</label>
                <input
                  id="ct-name"
                  className="input"
                  required
                  value={cityDraft.name}
                  onChange={(e) => setCityDraft((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
            </>
          )}

          {geoTab === "pincodes" && (
            <>
              <div className="form-field">
                <label htmlFor="pin-city">City</label>
                <select
                  id="pin-city"
                  className="select"
                  required
                  value={pincodeDraft.cityId}
                  onChange={(e) => setPincodeDraft((p) => ({ ...p, cityId: e.target.value }))}
                >
                  {cities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="pin-code">Pincode</label>
                  <input
                    id="pin-code"
                    className="input"
                    required
                    value={pincodeDraft.code}
                    onChange={(e) => setPincodeDraft((p) => ({ ...p, code: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="pin-area">Area Name</label>
                  <input
                    id="pin-area"
                    className="input"
                    required
                    value={pincodeDraft.areaName}
                    onChange={(e) => setPincodeDraft((p) => ({ ...p, areaName: e.target.value }))}
                  />
                </div>
              </div>
            </>
          )}

          <label
            className={`active-pill ${
              (geoTab === "countries"
                ? countryDraft.isActive
                : geoTab === "states"
                ? stateDraft.isActive
                : geoTab === "cities"
                ? cityDraft.isActive
                : pincodeDraft.isActive)
                ? "checked"
                : ""
            }`}
          >
            <input
              type="checkbox"
              checked={
                geoTab === "countries"
                  ? countryDraft.isActive
                  : geoTab === "states"
                  ? stateDraft.isActive
                  : geoTab === "cities"
                  ? cityDraft.isActive
                  : pincodeDraft.isActive
              }
              onChange={(e) => {
                const checked = e.target.checked;
                if (geoTab === "countries") {
                  setCountryDraft((p) => ({ ...p, isActive: checked }));
                } else if (geoTab === "states") {
                  setStateDraft((p) => ({ ...p, isActive: checked }));
                } else if (geoTab === "cities") {
                  setCityDraft((p) => ({ ...p, isActive: checked }));
                } else {
                  setPincodeDraft((p) => ({ ...p, isActive: checked }));
                }
              }}
            />
            <span>Active</span>
          </label>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-cancel btn-md"
              onClick={() => setModalOpen(false)}
            >
              ✕ Cancel
            </button>
            <button type="submit" className="btn btn-save btn-md">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg> Save
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
