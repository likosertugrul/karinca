"use client";

import { useState } from "react";
import { youTubeEmbedUrl, youTubeThumbUrl, youTubeWatchUrl } from "@/lib/youtube";

/**
 * YouTube videosu, tıklanınca yüklenen kapakla. Oynatıcı ağır ve çerez bırakıyor:
 * tıklanana kadar yalnızca kapak resmi gelir, oynatıcı çerezsiz alan adından açılır.
 * Kapak stencil gibi soluk durur, üstüne gelince renklenir (stencil → mürekkep).
 */
export function YouTubeVideo({ id, title }: { id: string; title: string | null }) {
  const [playing, setPlaying] = useState(false);
  const name = title ?? "Ürün videosu";

  return (
    <figure>
      <div className="relative aspect-video overflow-hidden rounded-sm bg-is">
        {playing ? (
          <iframe
            src={youTubeEmbedUrl(id)}
            title={name}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 size-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Videoyu oynat: ${name}`}
            className="group absolute inset-0 size-full cursor-pointer text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-stencil-ink"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- YouTube kapağı, optimize edilecek yerel görsel değil */}
            <img
              src={youTubeThumbUrl(id)}
              alt=""
              loading="lazy"
              className="absolute inset-0 size-full scale-[1.02] object-cover opacity-70 grayscale transition-[filter,opacity,transform] duration-500 group-hover:scale-100 group-hover:opacity-100 group-hover:grayscale-0 group-focus-visible:opacity-100 group-focus-visible:grayscale-0 motion-reduce:transition-none"
            />
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-murekkep/90 via-murekkep/20 to-transparent" />
            <span
              aria-hidden
              className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-stencil text-kemik shadow-[0_0_0_6px_rgb(91_63_196/0.25)] transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none"
            >
              <svg viewBox="0 0 24 24" className="ml-1 size-6" fill="currentColor">
                <path d="M7 4.5v15l12.5-7.5z" />
              </svg>
            </span>
            {title && (
              <span className="absolute inset-x-4 bottom-3 line-clamp-2 text-[0.95rem] leading-snug font-semibold text-kemik sm:inset-x-5 sm:bottom-4">
                {title}
              </span>
            )}
          </button>
        )}
      </div>
      <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-mono text-[0.68rem] text-kemik/50">
        <span>Oynatınca YouTube&apos;a bağlanır.</span>
        <a href={youTubeWatchUrl(id)} target="_blank" rel="noopener noreferrer" className="text-krom underline-offset-4 hover:text-kemik hover:underline">
          YouTube&apos;da aç ↗
        </a>
      </figcaption>
    </figure>
  );
}
