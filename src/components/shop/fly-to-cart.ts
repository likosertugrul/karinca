"use client";

/**
 * İmza öğe: "Sepete ekle"ye basınca bir karınca takıyı sırtlayıp navbar'daki sepete taşır.
 * Web Animations API ile; hareket azaltmada yalnızca sepet rozeti zıplar.
 */

const ANT_SVG = `<svg viewBox="0 0 40 56" width="28" height="39" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
<path d="M14 18 L6 10 M26 18 L34 10 M13 28 L3 28 M27 28 L37 28 M14 37 L5 47 M26 37 L35 47"/>
<path d="M17 6 Q13 1 10 2 M23 6 Q27 1 30 2"/>
<ellipse cx="20" cy="9" rx="4" ry="4" fill="currentColor"/>
<ellipse cx="20" cy="22" rx="4.5" ry="6" fill="currentColor"/>
<ellipse cx="20" cy="40" rx="6.5" ry="9.5" fill="currentColor"/>
</svg>`;

export function bumpCartBadge() {
  document.getElementById("sepet-ikonu")?.animate(
    [{ transform: "scale(1)" }, { transform: "scale(1.35)" }, { transform: "scale(1)" }],
    { duration: 380, easing: "cubic-bezier(.3,1.6,.5,1)" }
  );
}

export function flyToCart(from: HTMLElement, reduce: boolean) {
  const target = document.getElementById("sepet-ikonu");
  if (reduce || !target) {
    bumpCartBadge();
    return;
  }
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const start = { x: a.left + a.width / 2, y: a.top + a.height / 2 };
  const end = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  // Yay: düz çizginin ortasından yana doğru kıvrılır (sepet üstte olduğu için yukarı yay ekran dışına taşardı)
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy) || 1;
  const bend = Math.min(160, len * 0.25);
  const mid = { x: (start.x + end.x) / 2 + (dy / len) * bend, y: (start.y + end.y) / 2 - (dx / len) * bend };

  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = "position:fixed;left:0;top:0;z-index:60;pointer-events:none;color:var(--color-stencil-ink)";
  // Karınca + sırtındaki takı (küçük halka)
  el.innerHTML = `<div style="position:relative;transform:translate(-50%,-50%)">${ANT_SVG}<span style="position:absolute;left:50%;top:44%;width:12px;height:12px;margin:-6px 0 0 -6px;border:2px solid var(--color-kemik);border-radius:999px"></span></div>`;
  document.body.appendChild(el);

  // Karınca gittiği yöne baksın (SVG'de baş yukarıda: açıya 90° eklenir)
  const angle = (p: { x: number; y: number }, q: { x: number; y: number }) => (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 90;
  const frame = (p: { x: number; y: number }, deg: number, s = 1) => ({ transform: `translate(${p.x}px, ${p.y}px) rotate(${deg}deg) scale(${s})` });
  // İkinci derece Bézier üstünde ara noktalar
  const at = (t: number) => ({
    x: (1 - t) ** 2 * start.x + 2 * (1 - t) * t * mid.x + t ** 2 * end.x,
    y: (1 - t) ** 2 * start.y + 2 * (1 - t) * t * mid.y + t ** 2 * end.y,
  });
  const q1 = at(0.3);
  const m = at(0.55);
  const q2 = at(0.8);

  const anim = el.animate(
    [
      { ...frame(start, angle(start, q1), 0.6), opacity: 0 },
      { ...frame(start, angle(start, q1), 1), opacity: 1, offset: 0.08 },
      { ...frame(q1, angle(q1, m)), opacity: 1, offset: 0.35 },
      { ...frame(m, angle(m, q2)), opacity: 1, offset: 0.6 },
      { ...frame(q2, angle(q2, end)), opacity: 1, offset: 0.85 },
      { ...frame(end, angle(q2, end), 0.5), opacity: 0.2 },
    ],
    { duration: 1000, easing: "cubic-bezier(.45,.05,.4,1)" }
  );
  anim.onfinish = () => {
    el.remove();
    bumpCartBadge();
  };
}
