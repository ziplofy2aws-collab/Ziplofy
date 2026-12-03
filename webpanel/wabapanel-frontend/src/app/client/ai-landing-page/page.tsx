'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const AiLandingPageBuilder = dynamic(
  () => import('@/create-theme/ai/AiLandingPageBuilder'),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-neutral-500">Loading AI Landing Page Builder…</p>
      </div>
    ),
  }
);

export default function AiLandingPagePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-sm text-neutral-500">Loading AI Landing Page Builder…</p>
        </div>
      }
    >
      <AiLandingPageBuilder />
    </Suspense>
  );
}
