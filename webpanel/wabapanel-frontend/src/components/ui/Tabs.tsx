'use client';
import React, { useId, useState } from 'react';
interface Tab { key: string; label: string; content: React.ReactNode; icon?: React.ReactNode; }
interface TabsProps { tabs: Tab[]; defaultTab?: string; }
export default function Tabs({ tabs, defaultTab }: TabsProps) {
  const [active, setActive] = useState(defaultTab || tabs[0]?.key);
  const id = useId();
  const selectedIndex = Math.max(0, tabs.findIndex((tab) => tab.key === active));
  if (!tabs.length) return null;
  return (
    <div>
      <div role="tablist" aria-label="Sections" className="codiic-tablist flex gap-1 p-1 rounded-xl overflow-x-auto w-fit max-w-full">
        {tabs.map((tab, index) => (
          <button key={tab.key} type="button" id={`${id}-tab-${index}`} role="tab"
            aria-selected={selectedIndex === index} aria-controls={`${id}-panel-${index}`}
            tabIndex={selectedIndex === index ? 0 : -1} onClick={() => setActive(tab.key)}
            onKeyDown={(event) => {
              const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1;
              if (next < 0) return;
              event.preventDefault(); setActive(tabs[next].key); document.getElementById(`${id}-tab-${next}`)?.focus();
            }} className="codiic-tab flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap">
            {tab.icon}{tab.label}
          </button>
        ))}
      </div>
      <div id={`${id}-panel-${selectedIndex}`} role="tabpanel" aria-labelledby={`${id}-tab-${selectedIndex}`} tabIndex={0} className="mt-4">
        {tabs[selectedIndex]?.content}
      </div>
    </div>
  );
}