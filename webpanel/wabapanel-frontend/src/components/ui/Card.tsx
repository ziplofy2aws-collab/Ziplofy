'use client';
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: boolean;
}

const glass = 'codiic-surface rounded-2xl border min-w-0';

export default function Card({ children, className = '', padding = true }: CardProps) {
  return (
    <div className={`${glass} ${padding ? 'p-4 sm:p-6' : ''} ${className}`}>
      {children}
    </div>
  );
}

export function StatCard({ title, value, icon, change, color = 'emerald' }: {
  title: string; value: string | number; icon: React.ReactNode; change?: string; color?: string;
}) {
  const colors: Record<string, string> = {
    emerald: 'bg-[#eef8f0] text-[#0f766e]',
    blue: 'bg-[#eef6fb] text-[#2563eb]',
    purple: 'bg-[#f5f0ff] text-[#7c3aed]',
    orange: 'bg-[#fff7ed] text-[#ea580c]',
    red: 'bg-[#fef2f2] text-[#dc2626]',
    yellow: 'bg-[#eef8f0] text-[#0f766e]',
  };
  return (
    <div className={`${glass} codiic-stat-card p-4 sm:p-6`}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="codiic-muted text-sm">{title}</p>
          <p className="mt-1 break-words text-2xl font-bold tabular-nums">{value}</p>
          {change && <p className="codiic-accent mt-1 text-xs">{change}</p>}
        </div>
        <div data-tone={color} className={`codiic-stat-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${colors[color] || colors.emerald}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
