'use client';

import React from 'react';
import { Layers } from '@/components/layout/DashboardIconPacks';
import {
  adminContentColumnClass,
  dashboardPageSubtitleClass,
  dashboardPageTitleClass,
  dashboardSectionWrap,
} from '@/components/layout/dashboard-ui';

export default function AiMultipageWebsitePage() {
  return (
    <div className={`${adminContentColumnClass} space-y-4`}>
      <div className="flex items-center gap-2.5">
        <Layers className="h-5 w-5 shrink-0 text-[#0f766e]" aria-hidden />
        <div>
          <h1 className={dashboardPageTitleClass}>AI Multipage Website</h1>
          <p className={dashboardPageSubtitleClass}>
            Build complete multi-page websites with AI.
          </p>
        </div>
      </div>

      <div className={dashboardSectionWrap}>
        <p className="text-[14px] font-medium text-[#101828]">AI Multipage Website Builder</p>
        <p className="mt-1 text-[13px] text-[#6b7a74]">
          This workspace is ready for your AI multipage website builder experience.
        </p>
      </div>
    </div>
  );
}
