'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import {
  ArrowLeftIcon,
  ArrowUpTrayIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';

const FLOAT_CARD_SPOTS: {
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  rotate: string;
  delay: string;
}[] = [
  { top: '9%', left: '3%', rotate: '-7deg', delay: '0s' },
  { top: '52%', left: '1.5%', rotate: '5deg', delay: '1.4s' },
  { top: '12%', right: '4%', rotate: '6deg', delay: '0.7s' },
  { top: '55%', right: '2%', rotate: '-5deg', delay: '2s' },
  { bottom: '10%', left: '9%', rotate: '4deg', delay: '1s' },
  { bottom: '8%', right: '7%', rotate: '-6deg', delay: '1.7s' },
];

const GLOW_SPOTS: {
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  size: number;
  dur: string;
  delay: string;
}[] = [
  { top: '-12%', left: '14%', size: 440, dur: '7s', delay: '0s' },
  { top: '28%', left: '-9%', size: 380, dur: '9s', delay: '2.2s' },
  { bottom: '-14%', right: '8%', size: 500, dur: '8s', delay: '1.1s' },
  { top: '18%', right: '-7%', size: 360, dur: '6.5s', delay: '3.4s' },
  { bottom: '12%', left: '32%', size: 320, dur: '10s', delay: '0.6s' },
  { top: '45%', left: '55%', size: 280, dur: '8.5s', delay: '4s' },
];

export default function AiMultipageWebsitePage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-neutral-500">Loading AI Multipage Website…</p>
      </div>
    );
  }

  return createPortal(
    <div className="fixed inset-0 z-[6200] flex flex-col bg-[#eef1f6]">
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
        <style>{`
          @keyframes aiGlowPulse {
            0%, 100% { opacity: 0.15; transform: scale(1); }
            50% { opacity: 0.55; transform: scale(1.15); }
          }
          @keyframes aiFloatCard {
            0%, 100% { transform: translateY(0) rotate(var(--ai-rotate, 0deg)); }
            50% { transform: translateY(-14px) rotate(var(--ai-rotate, 0deg)); }
          }
        `}</style>
        {GLOW_SPOTS.map((g, i) => (
          <div
            key={`glow-${i}`}
            className="absolute rounded-full"
            style={{
              width: g.size,
              height: g.size,
              top: g.top,
              bottom: g.bottom,
              left: g.left,
              right: g.right,
              background:
                'radial-gradient(circle, rgba(0,137,111,0.4) 0%, rgba(0,137,111,0) 70%)',
              filter: 'blur(60px)',
              animation: `aiGlowPulse ${g.dur} ease-in-out ${g.delay} infinite`,
            }}
          />
        ))}
        {FLOAT_CARD_SPOTS.map((spot, i) => (
          <div
            key={`card-${i}`}
            className="absolute hidden overflow-hidden rounded-xl shadow-xl ring-1 ring-black/10 lg:block"
            style={
              {
                top: spot.top,
                bottom: spot.bottom,
                left: spot.left,
                right: spot.right,
                width: 190,
                '--ai-rotate': spot.rotate,
                animation: `aiFloatCard ${6 + i * 0.8}s ease-in-out ${spot.delay} infinite`,
              } as React.CSSProperties
            }
          >
            <div className="h-[132px] w-full bg-gradient-to-br from-[#00896F]/25 via-white to-slate-200" />
          </div>
        ))}
      </div>

      <div className="relative z-10 flex-1 overflow-hidden">
        <div className="flex h-full flex-col">
          <div className="flex justify-between px-8 pt-6">
            <button
              type="button"
              onClick={() => router.push('/client/themes')}
              className="inline-flex items-center gap-1 text-[14px] font-medium text-slate-600 hover:text-slate-900"
            >
              <ArrowLeftIcon className="h-4 w-4" /> Back to Themes
            </button>
            <button
              type="button"
              onClick={() => router.push('/client/themes')}
              className="text-[14px] font-medium text-slate-600 underline-offset-2 hover:underline"
            >
              Skip
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center px-6">
            <div className="w-full max-w-[560px] rounded-2xl bg-white px-10 py-12 text-center shadow-lg ring-1 ring-slate-200/70">
              <div className="mx-auto mb-5 flex h-8 w-8 items-center justify-center">
                <SparklesIcon className="h-7 w-7 text-[#00896F]" />
              </div>
              <h1 className="text-[30px] font-semibold tracking-tight text-slate-900">
                Bring your multipage sites here
              </h1>
              <p className="mx-auto mt-3 max-w-[380px] text-[15px] leading-relaxed text-slate-600">
                Describe your business in your own words and get a site that fits your needs.
              </p>
              <div className="mt-8 flex items-center justify-center gap-4">
                <button
                  type="button"
                  className="rounded-full bg-[#00896F] px-8 py-2.5 text-[15px] font-semibold text-white transition hover:bg-[#00705c]"
                >
                  Let&apos;s Go
                </button>
                <button
                  type="button"
                  className="text-[15px] font-medium text-slate-700 underline-offset-2 hover:underline"
                >
                  Skip the Chat
                </button>
              </div>
              <div className="mt-5">
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#00896F]">
                  <ArrowUpTrayIcon className="h-4 w-4" /> Have a theme file? Upload it — AI makes it editable
                  <input type="file" accept=".json,.html,.htm" className="hidden" />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="relative z-10 pb-4 text-center text-[11px] text-slate-400">
        AI can make mistakes. Always double-check the results.
      </p>
    </div>,
    document.body
  );
}
