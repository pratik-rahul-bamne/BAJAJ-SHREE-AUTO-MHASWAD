"use client";

import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { IMAGE_BANK } from "@/data/defaults";
import { buildWhatsAppUrl } from "@/data/dealership";
import { useStore } from "@/context/StoreContext";
import type {
  AuditLogEntry,
  BikeCategory,
  BikeStatus,
  EnquiryRecord,
  ImagePresetKey,
  VehicleModel,
} from "@/types/dealership";

export function AdminModal() {
  const {
    adminOpen,
    isAdminLoggedIn,
    models,
    offer,
    closeAdminModal,
    setModels,
    setOffer,
    setIsAdminLoggedIn,
  } = useStore();

  const [username, setUsername] = useState("");
  const [passcode, setPasscode] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<
    "bikes" | "offers" | "enquiries" | "settings"
  >("bikes");
  const [toast, setToast] = useState<string | null>(null);

  // Enquiries Lead State
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);

  // Security & Audit State
  const [mustChangePasscode, setMustChangePasscode] = useState(false);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loadingAudit, setLoadingAudit] = useState(false);

  // Bike Form State
  const [editId, setEditId] = useState("");
  const [bkName, setBkName] = useState("");
  const [bkCategory, setBkCategory] = useState<BikeCategory>("Electric");
  const [bkStatus, setBkStatus] = useState<BikeStatus>("Available");
  const [bkEngine, setBkEngine] = useState("");
  const [bkRange, setBkRange] = useState("");
  const [bkOffer, setBkOffer] = useState("");
  const [bkSpeed, setBkSpeed] = useState("");
  const [bkBrakes, setBkBrakes] = useState("");
  const [bkPreset, setBkPreset] = useState<ImagePresetKey>("bank3502");
  const [bkDesc, setBkDesc] = useState("");

  // Offer Form State
  const [offBadge, setOffBadge] = useState(offer.badge);
  const [offAmount, setOffAmount] = useState(offer.amount);
  const [offSubtext, setOffSubtext] = useState(offer.subtext);
  const [offBannerText, setOffBannerText] = useState(offer.bannerText);
  const [offBannerVisible, setOffBannerVisible] = useState(offer.bannerVisible);

  // Settings State
  const [currentAdminPass, setCurrentAdminPass] = useState("");
  const [newAdminPass, setNewAdminPass] = useState("");
  const [passError, setPassError] = useState<string | null>(null);

  useEffect(() => {
    setOffBadge(offer.badge);
    setOffAmount(offer.amount);
    setOffSubtext(offer.subtext);
    setOffBannerText(offer.bannerText);
    setOffBannerVisible(offer.bannerVisible);
  }, [offer, adminOpen]);

  async function fetchEnquiries() {
    setLoadingEnquiries(true);
    try {
      const res = await fetch("/api/enquiry");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.enquiries)) setEnquiries(data.enquiries);
      }
    } finally {
      setLoadingEnquiries(false);
    }
  }

  async function fetchAuditLogs() {
    setLoadingAudit(true);
    try {
      const res = await fetch("/api/admin/audit");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.logs)) setAuditLogs(data.logs);
      }
    } finally {
      setLoadingAudit(false);
    }
  }

  useEffect(() => {
    if (adminOpen && isAdminLoggedIn) {
      fetchEnquiries();
      fetchAuditLogs();
      fetch("/api/admin/session")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d && typeof d.mustChangePasscode === "boolean") {
            setMustChangePasscode(d.mustChangePasscode);
          }
        })
        .catch(() => {});
    }
  }, [adminOpen, isAdminLoggedIn]);

  if (!adminOpen) return null;

  function showToastMsg(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }

  function resetBikeForm() {
    setEditId("");
    setBkName("");
    setBkCategory("Electric");
    setBkStatus("Available");
    setBkEngine("");
    setBkRange("");
    setBkOffer("");
    setBkSpeed("");
    setBkBrakes("");
    setBkPreset("bank3502");
    setBkDesc("");
  }

  function editModel(m: VehicleModel) {
    setEditId(m.id);
    setBkName(m.name);
    setBkCategory(m.category);
    setBkStatus(m.status);
    setBkEngine(m.engine);
    setBkRange(m.range);
    setBkOffer(m.offer);
    setBkSpeed(m.speed || "");
    setBkBrakes(m.brakes || "");
    setBkPreset(m.preset || "bankRedBike");
    setBkDesc(m.desc || "");
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, passcode }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        setIsAdminLoggedIn(true);
        setMustChangePasscode(Boolean(data.mustChangePasscode));
        if (data.mustChangePasscode) {
          setActiveTab("settings");
        }
        setUsername("");
        setPasscode("");
      } else if (data?.error) {
        setLoginError(data.error);
      } else if (res.status >= 500) {
        setLoginError("Server configuration error while signing in.");
      } else {
        setLoginError("Invalid credentials.");
      }
    } catch {
      setLoginError("Network error while signing in.");
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setIsAdminLoggedIn(false);
    setUsername("");
    setPasscode("");
  }

  async function handleSaveBike(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/models", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editId || undefined,
        name: bkName.trim(),
        category: bkCategory,
        status: bkStatus,
        engine: bkEngine.trim(),
        range: bkRange.trim(),
        offer: bkOffer.trim(),
        speed: bkSpeed.trim(),
        brakes: bkBrakes.trim(),
        preset: bkPreset,
        desc: bkDesc.trim(),
      }),
    });
    const data = await res.json();
    if (res.ok && data.models) {
      setModels(data.models);
      resetBikeForm();
      showToastMsg("Model saved live!");
    } else {
      showToastMsg(data.error || "Failed to save model.");
    }
  }

  async function handleDeleteBike(id: string) {
    if (!window.confirm("Remove this vehicle from the catalog?")) return;
    const res = await fetch(`/api/models?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok && data.models) {
      setModels(data.models);
      fetchAuditLogs();
      showToastMsg("Model removed.");
    }
  }

  async function handleSaveOffer(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/offers", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        badge: offBadge.trim(),
        amount: offAmount.trim(),
        subtext: offSubtext.trim(),
        bannerText: offBannerText.trim(),
        bannerVisible: offBannerVisible,
      }),
    });
    const data = await res.json();
    if (res.ok && data.offer) {
      setOffer(data.offer);
      showToastMsg("Offers published live!");
    }
  }

  async function handleDeleteEnquiry(id: string) {
    if (!window.confirm("Delete this customer enquiry permanently?")) return;
    const res = await fetch(`/api/enquiry?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok && Array.isArray(data.enquiries)) {
      setEnquiries(data.enquiries);
      fetchAuditLogs();
      showToastMsg("Enquiry removed.");
    }
  }

  function exportEnquiriesCsv() {
    if (!enquiries.length) return;
    const escapeCsv = (val: string) => {
      const normalized = String(val ?? "").replace(/\r\n/g, "\n");
      // Neutralize spreadsheet formula triggers (=, +, -, @, tab, CR)
      const safe = /^[=+\-@\t\r]/.test(normalized)
        ? `'${normalized}`
        : normalized;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const rows = [
      ["Date", "Name", "Phone", "Model", "Color", "Message", "EmailSent"].join(
        ","
      ),
      ...enquiries.map((e) =>
        [
          escapeCsv(new Date(e.createdAt).toLocaleString("en-IN")),
          escapeCsv(e.name),
          escapeCsv(e.phone),
          escapeCsv(e.model),
          escapeCsv(e.color),
          escapeCsv(e.message || ""),
          e.emailSent ? "Yes" : "No",
        ].join(",")
      ),
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `shree-auto-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleUpdatePass(e: FormEvent) {
    e.preventDefault();
    setPassError(null);
    const res = await fetch("/api/admin/password", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPasscode: currentAdminPass,
        passcode: newAdminPass,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setCurrentAdminPass("");
      setNewAdminPass("");
      setMustChangePasscode(false);
      fetchAuditLogs();
      showToastMsg("Passcode updated! Prior sessions revoked.");
    } else {
      setPassError(data.error || "Unable to update passcode.");
    }
  }

  async function handleResetDefaults() {
    if (
      !window.confirm(
        "Restore default models and Dhamaka Offer? Custom model changes will be overwritten."
      )
    ) {
      return;
    }
    const res = await fetch("/api/admin/reset", { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      if (data.models) setModels(data.models);
      if (data.offer) setOffer(data.offer);
      fetchAuditLogs();
      showToastMsg("Defaults restored.");
    }
  }

  return (
    <div
      id="adminModal"
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
    >
      {!isAdminLoggedIn ? (
        <div
          id="adminLoginView"
          className="bg-[#141414] border border-[#C6922B]/50 w-full max-w-sm p-6 sm:p-7 text-white relative"
        >
          <button
            type="button"
            onClick={closeAdminModal}
            aria-label="Close admin login"
            className="absolute top-4 right-4 text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="eyebrow text-[#C6922B]">Restricted Access</div>
          <h3 className="font-serif-display text-2xl font-bold mt-1">
            Admin Login
          </h3>
          <p className="text-xs text-neutral-400 mt-1">
            Manage Bajaj bikes, stock status, enquiries, and live Dhamaka
            Offers.
          </p>

          <form onSubmit={handleLogin} className="mt-5 space-y-3.5">
            <div>
              <label
                htmlFor="adminUser"
                className="block eyebrow text-neutral-400 mb-1"
              >
                Username
              </label>
              <input
                id="adminUser"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-3 py-2.5 bg-[#0D0D0D] border border-white/20 text-sm text-white focus:outline-none focus:border-[#C6922B]"
              />
            </div>
            <div>
              <label
                htmlFor="adminPass"
                className="block eyebrow text-neutral-400 mb-1"
              >
                Passcode
              </label>
              <input
                id="adminPass"
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode"
                className="w-full px-3 py-2.5 bg-[#0D0D0D] border border-white/20 text-sm text-white focus:outline-none focus:border-[#C6922B]"
              />
            </div>
            {loginError && (
              <div className="text-xs text-red-400 font-semibold">
                {loginError}
              </div>
            )}
            <button
              type="submit"
              className="w-full py-3 btn-crimson text-xs font-bold uppercase tracking-[0.18em] cursor-pointer"
            >
              Sign In
            </button>
          </form>
        </div>
      ) : (
        <div
          id="adminDashboardView"
          className="bg-[#0D0D0D] border border-[#C6922B]/40 w-full max-w-4xl max-h-[92dvh] text-white flex flex-col overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-3">
            <div>
              <div className="eyebrow text-[#C6922B]">
                Bajaj Shree Auto Mhaswad
              </div>
              <h3 className="font-serif-display text-xl font-bold">
                Admin Dashboard
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 border border-white/25 text-[11px] font-bold uppercase tracking-wider hover:border-[#C81D25] hover:text-[#C81D25] cursor-pointer"
              >
                Logout
              </button>
              <button
                type="button"
                onClick={closeAdminModal}
                aria-label="Close dashboard"
                className="p-1.5 border border-white/20 text-neutral-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-6 pt-3 border-b border-white/10 flex gap-2 overflow-x-auto bg-[#141414]">
            {[
              { id: "bikes", label: "Bikes & Inventory" },
              { id: "offers", label: "Offers & Banner" },
              { id: "enquiries", label: `Enquiries (${enquiries.length})` },
              { id: "settings", label: "Settings" },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() =>
                    setActiveTab(
                      tab.id as "bikes" | "offers" | "enquiries" | "settings"
                    )
                  }
                  className={
                    active
                      ? "px-4 py-2 text-[11px] font-bold uppercase tracking-wider border-b-2 border-[#C81D25] text-white cursor-pointer whitespace-nowrap"
                      : "px-4 py-2 text-[11px] font-bold uppercase tracking-wider border-b-2 border-transparent text-neutral-400 hover:text-white cursor-pointer whitespace-nowrap"
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-6 overflow-y-auto flex-1 space-y-6">
            {mustChangePasscode && (
              <div className="px-4 py-3 bg-amber-900/40 border border-[#C6922B]/60 text-amber-200 text-xs flex flex-wrap items-center justify-between gap-2">
                <span>
                  Security Notice: You are using the default initial passcode.
                  Please set an 8+ character alphanumeric passcode in Settings.
                </span>
                {activeTab !== "settings" && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("settings")}
                    className="px-2.5 py-1 border border-[#C6922B] text-[#C6922B] font-bold uppercase text-[10px] cursor-pointer"
                  >
                    Open Settings
                  </button>
                )}
              </div>
            )}
            {toast && (
              <div className="px-4 py-2.5 bg-emerald-900/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
                {toast}
              </div>
            )}

            {activeTab === "bikes" && (
              <div className="space-y-6">
                <form
                  onSubmit={handleSaveBike}
                  className="p-5 bg-[#141414] border border-white/10 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="eyebrow text-[#C6922B]">
                      {editId ? `Editing: ${bkName}` : "Add / Edit Model"}
                    </h4>
                    <button
                      type="button"
                      onClick={resetBikeForm}
                      className="text-xs text-neutral-400 underline hover:text-white cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                    <input
                      type="text"
                      required
                      value={bkName}
                      onChange={(e) => setBkName(e.target.value)}
                      placeholder="Model Name (e.g. Bajaj Pulsar N160)"
                      className="px-3 py-2 bg-[#0D0D0D] border border-white/15 text-white focus:border-[#C6922B] focus:outline-none"
                    />
                    <select
                      value={bkCategory}
                      onChange={(e) =>
                        setBkCategory(e.target.value as BikeCategory)
                      }
                      className="px-3 py-2 bg-[#0D0D0D] border border-white/15 text-white"
                    >
                      <option value="Electric">Electric</option>
                      <option value="Sports">Sports</option>
                      <option value="Street">Street</option>
                      <option value="Commuter">Commuter</option>
                    </select>
                    <select
                      value={bkStatus}
                      onChange={(e) =>
                        setBkStatus(e.target.value as BikeStatus)
                      }
                      className="px-3 py-2 bg-[#0D0D0D] border border-white/15 text-white"
                    >
                      <option value="Available">Available</option>
                      <option value="Limited Stock">Limited Stock</option>
                      <option value="Coming Soon">Coming Soon</option>
                    </select>
                    <input
                      type="text"
                      required
                      value={bkEngine}
                      onChange={(e) => setBkEngine(e.target.value)}
                      placeholder="Engine / Battery (e.g. 149.68 cc)"
                      className="px-3 py-2 bg-[#0D0D0D] border border-white/15 text-white focus:border-[#C6922B] focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      value={bkRange}
                      onChange={(e) => setBkRange(e.target.value)}
                      placeholder="Range / Type (e.g. Streetfighter)"
                      className="px-3 py-2 bg-[#0D0D0D] border border-white/15 text-white focus:border-[#C6922B] focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      value={bkOffer}
                      onChange={(e) => setBkOffer(e.target.value)}
                      placeholder="Offer Tag (e.g. Finance Ready)"
                      className="px-3 py-2 bg-[#0D0D0D] border border-white/15 text-white focus:border-[#C6922B] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={bkSpeed}
                      onChange={(e) => setBkSpeed(e.target.value)}
                      placeholder="Top Speed / Power (optional)"
                      className="px-3 py-2 bg-[#0D0D0D] border border-white/15 text-white focus:border-[#C6922B] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={bkBrakes}
                      onChange={(e) => setBkBrakes(e.target.value)}
                      placeholder="Brakes (e.g. Disc CBS)"
                      className="px-3 py-2 bg-[#0D0D0D] border border-white/15 text-white focus:border-[#C6922B] focus:outline-none"
                    />
                    <select
                      value={bkPreset}
                      onChange={(e) =>
                        setBkPreset(e.target.value as ImagePresetKey)
                      }
                      className="px-3 py-2 bg-[#0D0D0D] border border-white/15 text-white"
                    >
                      <option value="bank3502">Chetak 3502 Black</option>
                      <option value="bank3503">Chetak 3503 White</option>
                      <option value="bankRedBike">Pulsar Red Studio</option>
                      <option value="bankBlueBike">Pulsar Blue Studio</option>
                      <option value="bankBlackBike">Bajaj Black Studio</option>
                    </select>
                  </div>

                  <input
                    type="text"
                    value={bkDesc}
                    onChange={(e) => setBkDesc(e.target.value)}
                    placeholder="Short description for catalog card"
                    className="w-full px-3 py-2 bg-[#0D0D0D] border border-white/15 text-xs text-white focus:border-[#C6922B] focus:outline-none"
                  />

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="btn-crimson px-6 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
                    >
                      Save Model
                    </button>
                  </div>
                </form>

                <div className="space-y-2.5">
                  {models.map((m) => (
                    <div
                      key={m.id}
                      className="p-3 bg-[#141414] border border-white/10 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={IMAGE_BANK[m.preset] || IMAGE_BANK.bankRedBike}
                          alt=""
                          className="w-16 h-12 object-contain bg-[#0D0D0D] border border-white/10 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white truncate">
                            {m.name}
                          </div>
                          <div className="text-[11px] text-neutral-400">
                            {m.category} &bull; {m.status} &bull;{" "}
                            <span className="text-[#C6922B]">{m.offer}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => editModel(m)}
                          className="px-3 py-1 border border-white/25 text-xs font-bold hover:border-[#C6922B] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBike(m.id)}
                          className="px-3 py-1 border border-red-400/40 text-xs font-bold text-red-300 hover:bg-red-500/15 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "offers" && (
              <form
                onSubmit={handleSaveOffer}
                className="p-5 bg-[#141414] border border-white/10 space-y-4 text-xs"
              >
                <h4 className="eyebrow text-[#C6922B]">
                  Update Live Showroom Offers
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-neutral-400 mb-1">
                      Offer Badge
                    </label>
                    <input
                      type="text"
                      required
                      value={offBadge}
                      onChange={(e) => setOffBadge(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0D0D0D] border border-white/15 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">
                      Down Payment Highlight
                    </label>
                    <input
                      type="text"
                      required
                      value={offAmount}
                      onChange={(e) => setOffAmount(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0D0D0D] border border-white/15 text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">
                    Subtext (English / Marathi)
                  </label>
                  <input
                    type="text"
                    required
                    value={offSubtext}
                    onChange={(e) => setOffSubtext(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0D0D0D] border border-white/15 text-white"
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">
                    Top Banner Text
                  </label>
                  <input
                    type="text"
                    required
                    value={offBannerText}
                    onChange={(e) => setOffBannerText(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0D0D0D] border border-white/15 text-white"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={offBannerVisible}
                    onChange={(e) => setOffBannerVisible(e.target.checked)}
                    className="accent-[#C81D25]"
                  />{" "}
                  Show top announcement strip
                </label>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="btn-crimson px-6 py-2.5 font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Publish Offer
                  </button>
                </div>
              </form>
            )}

            {activeTab === "enquiries" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="eyebrow text-[#C6922B]">
                      Saved Customer Enquiries
                    </h4>
                    <p className="text-xs text-neutral-400 mt-1">
                      Submitted via Booking &amp; Price Enquiry modal.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={fetchEnquiries}
                      className="px-3 py-1.5 border border-white/25 text-xs font-bold uppercase hover:border-[#C6922B] cursor-pointer"
                    >
                      Refresh
                    </button>
                    {enquiries.length > 0 && (
                      <button
                        type="button"
                        onClick={exportEnquiriesCsv}
                        className="px-3 py-1.5 btn-crimson text-xs font-bold uppercase cursor-pointer"
                      >
                        Export CSV
                      </button>
                    )}
                  </div>
                </div>

                {loadingEnquiries ? (
                  <div className="p-6 bg-[#141414] border border-white/10 text-xs text-neutral-400">
                    Loading enquiries...
                  </div>
                ) : enquiries.length === 0 ? (
                  <div className="p-6 bg-[#141414] border border-white/10 text-xs text-neutral-400">
                    No customer enquiries saved yet.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {enquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="p-4 bg-[#141414] border border-white/10 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="space-y-1 text-xs">
                          <div className="font-bold text-sm text-white">
                            {enq.name}{" "}
                            <span className="text-neutral-400 font-normal">
                              &bull;{" "}
                              {new Date(enq.createdAt).toLocaleString("en-IN")}
                            </span>
                          </div>
                          <div className="text-neutral-300">
                            Model:{" "}
                            <span className="text-[#C6922B] font-semibold">
                              {enq.model}
                            </span>{" "}
                            &bull; Color: {enq.color}
                          </div>
                          <div>
                            Mobile:{" "}
                            <a
                              href={`tel:${enq.phone}`}
                              className="text-[#C6922B] font-bold hover:underline"
                            >
                              {enq.phone}
                            </a>{" "}
                            &bull;{" "}
                            <span className="text-neutral-400">
                              {enq.emailSent ? "Email Sent" : "Saved Locally"}
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <a
                            href={buildWhatsAppUrl(
                              `Hello ${enq.name}, thank you for enquiring about ${enq.model} (${enq.color}) at Bajaj Shree Auto, Mhaswad!`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 border border-[#C6922B]/50 text-[#C6922B] text-xs font-bold hover:bg-[#C6922B]/15"
                          >
                            WhatsApp
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteEnquiry(enq.id)}
                            className="px-3 py-1.5 border border-red-400/40 text-xs font-bold text-red-300 hover:bg-red-500/15 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "settings" && (
              <div className="space-y-5">
                <form
                  onSubmit={handleUpdatePass}
                  className="p-5 bg-[#141414] border border-white/10 space-y-3 max-w-md text-xs"
                >
                  <h4 className="eyebrow text-[#C6922B]">
                    Change Admin Passcode
                  </h4>
                  <p className="text-[11px] text-neutral-400">
                    Minimum 8 characters with letters and numbers. Updating
                    revokes all older login sessions.
                  </p>
                  <input
                    type="password"
                    required
                    value={currentAdminPass}
                    onChange={(e) => setCurrentAdminPass(e.target.value)}
                    placeholder="Current passcode"
                    className="w-full px-3 py-2 bg-[#0D0D0D] border border-white/15 text-white"
                  />
                  <input
                    type="password"
                    minLength={8}
                    required
                    value={newAdminPass}
                    onChange={(e) => setNewAdminPass(e.target.value)}
                    placeholder="New passcode (8+ chars, letters & numbers)"
                    className="w-full px-3 py-2 bg-[#0D0D0D] border border-white/15 text-white"
                  />
                  {passError && (
                    <div className="text-red-400 font-semibold">{passError}</div>
                  )}
                  <button
                    type="submit"
                    className="btn-crimson px-5 py-2 font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Update Passcode
                  </button>
                </form>

                <div className="p-5 bg-[#141414] border border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold">Reset Default Data</div>
                    <div className="text-xs text-neutral-400">
                      Restore original models and ₹15,999* Dhamaka Offer.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetDefaults}
                    className="px-4 py-2 border border-red-400/50 text-red-300 text-xs font-bold uppercase hover:bg-red-500/15 cursor-pointer"
                  >
                    Reset Defaults
                  </button>
                </div>

                <div className="p-5 bg-[#141414] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="eyebrow text-[#C6922B]">
                      Security Audit Log ({auditLogs.length})
                    </h4>
                    <button
                      type="button"
                      onClick={fetchAuditLogs}
                      className="px-3 py-1 border border-white/20 text-[11px] font-bold uppercase hover:border-[#C6922B] cursor-pointer"
                    >
                      Refresh
                    </button>
                  </div>
                  {loadingAudit ? (
                    <div className="text-xs text-neutral-400">
                      Loading security log...
                    </div>
                  ) : auditLogs.length === 0 ? (
                    <div className="text-xs text-neutral-400">
                      No audit events recorded yet.
                    </div>
                  ) : (
                    <div className="max-h-56 overflow-y-auto divide-y divide-white/10 border border-white/10 bg-[#0D0D0D]">
                      {auditLogs.slice(0, 50).map((entry) => (
                        <div
                          key={entry.id}
                          className="px-3 py-2 text-[11px] flex flex-wrap items-center justify-between gap-2"
                        >
                          <div>
                            <span className="font-bold text-[#C6922B]">
                              {entry.action}
                            </span>{" "}
                            <span className="text-neutral-300">
                              — {entry.detail}
                            </span>
                          </div>
                          <div className="text-neutral-500 font-mono text-[10px]">
                            {entry.ip} &bull;{" "}
                            {new Date(entry.createdAt).toLocaleString("en-IN")}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
