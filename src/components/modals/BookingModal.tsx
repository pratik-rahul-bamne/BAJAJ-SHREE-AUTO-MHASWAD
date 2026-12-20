"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { buildWhatsAppUrl } from "@/data/dealership";
import { useDialogA11y } from "@/hooks/useDialogA11y";

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";

export function BookingModal() {
  const { bookingOpen, bookingDefaultModel, models, contact, t, closeBookingModal } =
    useStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [model, setModel] = useState(bookingDefaultModel);
  const [color, setColor] = useState("Brooklyn Black");
  const [website, setWebsite] = useState("");
  const [challengeToken, setChallengeToken] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const turnstileWidgetId = useRef<string | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useDialogA11y(bookingOpen, closeBookingModal, dialogRef);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    name: string;
    phone: string;
    model: string;
    color: string;
    summary: string;
    mailtoUrl: string;
    whatsappUrl: string;
    emailSent: boolean;
  } | null>(null);

  const modelOptions = [
    ...models.map((m) => m.name),
    ...(models.some((m) => m.name === "Finance & Booking Enquiry")
      ? []
      : ["Finance & Booking Enquiry"]),
  ];

  async function refreshChallenge(): Promise<string> {
    try {
      const res = await fetch("/api/challenge", { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (res.ok && data && typeof data.token === "string") {
        setChallengeToken(data.token);
        return data.token;
      } else if (data?.error) {
        setErrorMsg(data.error);
      }
    } catch {
      // Ignore offline fetch failure
    }
    return "";
  }

  useEffect(() => {
    setModel(bookingDefaultModel || modelOptions[0] || "Bajaj Chetak 3502");
    setConfirmState(null);
    setErrorMsg(null);
    setCopied(false);
    setTurnstileToken("");
    setChallengeToken("");
    if (bookingOpen) {
      refreshChallenge();
    }
  }, [bookingDefaultModel, bookingOpen]);

  useEffect(() => {
    if (!bookingOpen || !TURNSTILE_SITE_KEY || !turnstileRef.current) return;

    let cancelled = false;
    function renderWidget() {
      if (cancelled || !turnstileRef.current || !window.turnstile) return;
      turnstileRef.current.innerHTML = "";
      turnstileWidgetId.current = window.turnstile.render(
        turnstileRef.current,
        {
          sitekey: TURNSTILE_SITE_KEY,
          callback: (token) => setTurnstileToken(token),
          "expired-callback": () => setTurnstileToken(""),
        }
      );
    }

    if (window.turnstile) {
      renderWidget();
      return () => {
        cancelled = true;
      };
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-turnstile="true"]'
    );
    if (!existingScript) {
      const script = document.createElement("script");
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.dataset.turnstile = "true";
      script.onload = renderWidget;
      document.head.appendChild(script);
    } else {
      existingScript.addEventListener("load", renderWidget);
    }

    return () => {
      cancelled = true;
    };
  }, [bookingOpen]);

  if (!bookingOpen) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const digits = trimmedPhone.replace(/\D/g, "");
    if (trimmedName.length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (digits.length < 10 || digits.length > 13) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setErrorMsg("Please complete the human verification check.");
      return;
    }

    setSubmitting(true);
    try {
      const activeChallenge = challengeToken || (await refreshChallenge());
      if (!activeChallenge) {
        setErrorMsg("Unable to initialize security check. Please try again.");
        return;
      }

      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          phone: trimmedPhone,
          model,
          color,
          website,
          challengeToken: activeChallenge,
          turnstileToken,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setErrorMsg(data?.error || "Unable to submit booking request.");
        refreshChallenge();
        if (window.turnstile && turnstileWidgetId.current) {
          window.turnstile.reset(turnstileWidgetId.current);
          setTurnstileToken("");
        }
        return;
      }

      const summary = `Booking / Price Enquiry - Bajaj Shree Auto Mhaswad\nName: ${trimmedName}\nMobile: ${trimmedPhone}\nModel: ${model}\nPreferred Color: ${color}`;
      setConfirmState({
        name: trimmedName,
        phone: trimmedPhone,
        model,
        color,
        summary,
        mailtoUrl:
          data.mailtoUrl ||
          `mailto:${contact.email}?subject=${encodeURIComponent(
            `New Enquiry: ${model} - ${trimmedName}`
          )}&body=${encodeURIComponent(summary)}`,
        whatsappUrl:
          data.whatsappUrl || buildWhatsAppUrl(summary, contact.whatsappNumber),
        emailSent: Boolean(data.emailSent),
      });
    } catch {
      setErrorMsg("Network error while saving enquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  async function copyBookingSummary() {
    if (!confirmState) return;
    try {
      await navigator.clipboard.writeText(confirmState.summary);
      setCopied(true);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <div
      ref={dialogRef}
      id="bookingModal"
      role="dialog"
      aria-modal="true"
      aria-label={t.bookingTitle}
      tabIndex={-1}
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
    >
      <div className="bg-white text-[#141414] border border-black/15 w-full max-w-md p-6 sm:p-7 relative shadow-2xl">
        <button
          type="button"
          onClick={closeBookingModal}
          aria-label="Close booking modal"
          className="absolute top-4 right-4 text-neutral-500 hover:text-black cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="eyebrow text-[#C81D25]">{t.bookingEyebrow}</div>
        <h3 className="font-serif-display text-2xl font-bold mt-1">
          {t.bookingTitle}
        </h3>
        <p className="text-xs text-neutral-600 mt-1">{t.bookingDesc}</p>

        {!confirmState ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5 text-xs">
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />
            <div>
              <label
                htmlFor="custName"
                className="block font-bold uppercase tracking-wider text-neutral-600 mb-1"
              >
                {t.bookingNameLabel}
              </label>
              <input
                id="custName"
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sanket Patil"
                className="w-full px-3 py-2.5 border border-black/20 text-sm focus:outline-none focus:border-[#C81D25]"
              />
            </div>

            <div>
              <label
                htmlFor="custPhone"
                className="block font-bold uppercase tracking-wider text-neutral-600 mb-1"
              >
                {t.bookingPhoneLabel}
              </label>
              <input
                id="custPhone"
                type="tel"
                required
                pattern="[0-9]{10}"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full px-3 py-2.5 border border-black/20 text-sm focus:outline-none focus:border-[#C81D25]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="custModel"
                  className="block font-bold uppercase tracking-wider text-neutral-600 mb-1"
                >
                  {t.bookingModelLabel}
                </label>
                <select
                  id="custModel"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full px-3 py-2.5 border border-black/20 text-sm bg-white focus:outline-none focus:border-[#C81D25]"
                >
                  {modelOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="custColor"
                  className="block font-bold uppercase tracking-wider text-neutral-600 mb-1"
                >
                  {t.bookingColorLabel}
                </label>
                <select
                  id="custColor"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-full px-3 py-2.5 border border-black/20 text-sm bg-white focus:outline-none focus:border-[#C81D25]"
                >
                  <option value="Brooklyn Black">Brooklyn Black</option>
                  <option value="Cyber White">Cyber White</option>
                  <option value="Indigo Metallic">Indigo Metallic</option>
                  <option value="Matte Coarse Grey">Matte Coarse Grey</option>
                  <option value="Racing Red">Racing Red</option>
                </select>
              </div>
            </div>

            {TURNSTILE_SITE_KEY && <div ref={turnstileRef} className="pt-1" />}

            {errorMsg && (
              <p className="text-xs text-[#C81D25] font-semibold">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 btn-crimson font-bold uppercase tracking-[0.18em] cursor-pointer disabled:opacity-60"
            >
              {submitting ? t.bookingSubmitting : t.bookingSubmit}
            </button>
          </form>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="p-4 bg-[#EFE9DF] border border-[#C6922B]/50 text-xs space-y-1">
              <div className="font-bold text-sm text-[#141414]">
                {confirmState.emailSent
                  ? "Enquiry Saved & Emailed!"
                  : "Enquiry Ready to Send"}
              </div>
              <div className="text-neutral-700 leading-relaxed">
                <strong>{confirmState.name}</strong> ({confirmState.phone})
                <br />
                Model: <strong>{confirmState.model}</strong> &bull; Color:{" "}
                <strong>{confirmState.color}</strong>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <a
                href={confirmState.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 px-4 bg-[#0D0D0D] hover:bg-[#1A1A1D] text-[#C6922B] font-bold text-xs text-center uppercase tracking-wider"
              >
                WhatsApp
              </a>
              <a
                href={confirmState.mailtoUrl}
                className="flex-1 py-2.5 px-4 btn-crimson font-bold text-xs text-center uppercase tracking-wider"
              >
                Email Shree Auto
              </a>
              <button
                type="button"
                onClick={copyBookingSummary}
                className="flex-1 py-2.5 px-4 border border-black/25 text-xs font-bold uppercase tracking-wider hover:bg-neutral-100 cursor-pointer"
              >
                {copied ? "Copied!" : "Copy Details"}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setConfirmState(null);
                setCopied(false);
                refreshChallenge();
              }}
              className="w-full text-xs text-neutral-500 underline cursor-pointer"
            >
              Edit Enquiry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
