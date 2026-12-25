"use client";

import { useEffect, useRef } from "react";

/**
 * Last data each admin page loaded, kept while the admin moves between pages.
 * Returning to a page shows this right away (then refreshes quietly) instead of
 * a blank "Loading…" screen, which is what made the page jump to the top.
 */
const adminCache = new Map<string, unknown>();

export function readAdminCache<T>(key: string): T | undefined {
  return adminCache.get(key) as T | undefined;
}

export function writeAdminCache<T>(key: string, value: T) {
  adminCache.set(key, value);
}

const scrollKey = (key: string) => `admin-scroll:${key}`;

/**
 * Remembers how far down an admin page was scrolled and returns there, without
 * animation, once the page's content is on screen again.
 */
export function useScrollMemory(key: string, ready: boolean) {
  const restored = useRef(false);

  useEffect(() => {
    let frame = 0;
    const save = () => {
      if (!restored.current) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        try {
          sessionStorage.setItem(scrollKey(key), String(Math.round(window.scrollY)));
        } catch {
          // Private browsing can block storage; scrolling still works.
        }
      });
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", save);
    };
  }, [key]);

  useEffect(() => {
    if (!ready || restored.current) return;
    let saved = 0;
    try {
      saved = Number(sessionStorage.getItem(scrollKey(key))) || 0;
    } catch {
      saved = 0;
    }
    // Next.js may scroll to the top just after a page appears, so the position is
    // set again a moment later, unless the admin has started scrolling by then.
    let userMoved = false;
    const markMoved = () => {
      userMoved = true;
    };
    const events = ["wheel", "touchstart", "keydown", "mousedown"] as const;
    events.forEach((name) => window.addEventListener(name, markMoved, { passive: true }));
    const apply = () => {
      if (!userMoved && Math.abs(window.scrollY - saved) > 2) {
        window.scrollTo({ top: saved, behavior: "instant" });
      }
    };
    const frame = requestAnimationFrame(apply);
    const timers = [setTimeout(apply, 120), setTimeout(apply, 350)];
    const done = setTimeout(() => {
      apply();
      restored.current = true;
      events.forEach((name) => window.removeEventListener(name, markMoved));
    }, 600);
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      clearTimeout(done);
      events.forEach((name) => window.removeEventListener(name, markMoved));
    };
  }, [key, ready]);
}

/** Stops the page behind an open form from scrolling or shifting on phones. */
export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [locked]);
}
