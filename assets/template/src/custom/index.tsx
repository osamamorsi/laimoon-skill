import React from "react";
import { E, pe, pop, rgba } from "../lib/ease";
import type { CustomProps } from "../types";

/* =====================================================================================================
 * Custom components — anything the plan cannot express (UI mock-ups, chat bubbles, counters, diagrams).
 * Register them in CUSTOM; use them as a clip ({"kind": "custom", "name": "Card"}) or in plan.overlays.
 * They receive { t, at, until, brand, width, height, ...props } — animate from t with the E presets.
 * Same craft rules: Bezier, safe margins, Arabic RTL, never over a face.
 * ===================================================================================================== */

/** a card that pops in with a title and a list that ticks in one by one */
const Card: React.FC<CustomProps> = ({ t, at, until, brand, height, ...p }) => {
  const title = String(p.title ?? "");
  const lines = (p.lines as string[] | undefined) ?? [];
  const y = Number(p.y ?? height * 0.36);
  const k = pop(t, at + 0.05, 0.5, 1.4);
  const out = pe(t, until - 0.3, until, E.exit);
  const font = String(p.font ?? "inherit");
  if (k <= 0 || out >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: y, borderRadius: 34, background: rgba(brand.paper, 0.97), boxShadow: "0 30px 60px rgba(0,0,0,.35)", padding: "40px 48px", direction: "rtl", fontFamily: font, transform: `scale(${k * (1 - 0.1 * out)})`, opacity: 1 - out, transformOrigin: "50% 30%" }}>
      <div style={{ fontSize: 64, fontWeight: 700, color: brand.ink, marginBottom: lines.length ? 18 : 0 }}>{title}</div>
      {lines.map((l, i) => {
        const a = at + 0.35 + i * 0.22;
        const q = pe(t, a, a + 0.35);
        const tick = pop(t, a + 0.1, 0.4, 1.8);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, height: 76, opacity: q, transform: `translateX(${(1 - q) * -30}px)`, borderTop: i ? `1px solid ${rgba(brand.ink, 0.1)}` : "none" }}>
            <div style={{ width: 46, height: 46, borderRadius: 13, background: brand.bg, color: brand.accent, fontSize: 30, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${Math.max(0.6, tick)})` }}>✓</div>
            <div style={{ fontSize: 40, fontWeight: 400, color: brand.ink, direction: /[A-Za-z]/.test(l) && !/[؀-ۿ]/.test(l) ? "ltr" : "rtl" }}>{l}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", inset: 0, borderRadius: 34, pointerEvents: "none", boxShadow: `inset 0 0 0 2px ${rgba(brand.accent, 0.5)}` }} />
    </div>
  );
};

/** a chat bubble («كبّر العنوان») typed then sent, with an optional reply */
const Chat: React.FC<CustomProps> = ({ t, at, until, brand, height, ...p }) => {
  const msg = String(p.text ?? "");
  const reply = p.reply ? String(p.reply) : "";
  const y = Number(p.y ?? height * 0.42);
  const font = String(p.font ?? "inherit");
  const sent = t > at + 0.15 + msg.length / 22;
  const typed = msg.slice(0, Math.max(0, Math.floor((t - at - 0.1) * 22)));
  const r = pe(t, at + 0.9 + msg.length / 22, at + 1.2 + msg.length / 22);
  const out = pe(t, until - 0.3, until, E.exit);
  if (t < at || out >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: y, direction: "rtl", fontFamily: font, opacity: 1 - out }}>
      <div style={{ display: "flex", justifyContent: "flex-start" }}>
        <div style={{ padding: "22px 34px 26px", borderRadius: "34px 34px 10px 34px", background: brand.ink, color: brand.paper, fontSize: 48, transform: `scale(${sent ? pop(t, at + 0.15 + msg.length / 22, 0.4, 1.4) : 1})`, transformOrigin: "100% 100%", opacity: sent ? 1 : 0.85 }}>
          {sent ? msg : typed}
          {!sent && <span style={{ opacity: Math.floor(t * 2.6) % 2 ? 1 : 0.2 }}>|</span>}
        </div>
      </div>
      {reply && r > 0 && (
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 26, opacity: r, transform: `translateY(${(1 - r) * 20}px)` }}>
          <div style={{ padding: "20px 32px 24px", borderRadius: "34px 34px 34px 10px", background: brand.paper, color: brand.ink, fontSize: 44, boxShadow: "0 12px 30px rgba(0,0,0,.25)" }}>{reply}</div>
        </div>
      )}
    </div>
  );
};

export const CUSTOM: Record<string, React.FC<CustomProps>> = { Card, Chat };
