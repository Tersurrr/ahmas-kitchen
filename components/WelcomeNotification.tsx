"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "amahs-kitchen-welcome-seen";

export default function WelcomeNotification() {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let shouldOpen = false;
    try {
      shouldOpen = !window.localStorage.getItem(STORAGE_KEY);
    } catch {
      // Storage can be unavailable in private browsing; the notice still remains dismissible.
      shouldOpen = true;
    }

    if (!shouldOpen) return;

    setOpen(true);
    setVisible(true);

    const fadeTimer = window.setTimeout(() => setVisible(false), 4000);
    const closeTimer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, "true");
      } catch {
        // The notice can still close when storage is unavailable.
      }
      setOpen(false);
    }, 4400);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(closeTimer);
    };
  }, []);

  function dismiss() {
    try {
      window.localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // Do not prevent visitors from closing the notice when storage is unavailable.
    }
    setVisible(false);
    window.setTimeout(() => setOpen(false), 400);
  }

  if (!open) return null;

  return (
    <aside
      role="status"
      aria-label="Welcome to Amahs Kitchen"
      className={`fixed z-[60] bottom-[calc(6rem+env(safe-area-inset-bottom))] right-4 lg:bottom-6 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-white/15 bg-obsidian/80 p-5 text-white shadow-modal backdrop-blur-xl transition-all duration-[400ms] ease-out ${visible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}
    >
      <button onClick={dismiss} aria-label="Dismiss welcome message" className="absolute right-3 top-3 rounded-full p-1 text-lg leading-none text-white/70 hover:bg-white/10">
        ×
      </button>
      <h2 className="font-brand pr-7 text-2xl font-semibold text-champagne-light">Welcome to Amahs Kitchen</h2>
      <p className="mt-3 text-sm leading-6 text-white/75">Click Menu to view our full menu</p>
      <p className="mt-1 text-sm leading-6 text-white/75">For special orders or custom catering requests, please contact us on WhatsApp</p>
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={dismiss}
          className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-white hover:bg-accent-dark"
        >
          Okay
        </button>
      </div>
    </aside>
  );
}
