import type { Deal, Pipeline } from '@/types';

type DealWithDates = Deal & { status?: 'open' | 'won' | 'lost'; createdAt?: string };
export const STAGE_COLORS = ['#5575ec', '#e7a737', '#9464e0', '#0ba891', '#e06b79', '#e58b55'];
export const dealValue = (deal: Deal) => Number.isFinite(Number(deal.value)) ? Number(deal.value) : 0;
export function money(value: number, currency = 'INR', compact = false) {
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: compact ? 1 : 0, ...(compact ? { notation: 'compact' as const } : {}) }).format(value);
  } catch {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  }
}

export function dealOutcome(deal: Deal): 'open' | 'won' | 'lost' {
  const stage = String(deal.stage || '').trim().toLowerCase().replace(/[_-]+/g, ' ');
  if (/^(won|closed won|deal won|converted|successful)$/.test(stage)) return 'won';
  if (/^(lost|closed lost|deal lost|rejected|unsuccessful)$/.test(stage)) return 'lost';
  const status = (deal as DealWithDates).status;
  return status === 'won' || status === 'lost' ? status : 'open';
}

export function dealCreatedInWeek(deal: Deal, week: number, now = new Date()) {
  const created = (deal as DealWithDates).createdAt;
  if (!created) return false;
  const t = new Date(created).getTime();
  const end = new Date(week); end.setDate(end.getDate()+7);
  return Number.isFinite(t) && t >= week && t < end.getTime() && t <= now.getTime();
}

export function getAnalytics(pipeline: Pipeline, deals: Record<string, Deal[]>, now = new Date(), weekCount = 8) {
  const all = Object.values(deals).flat();
  const stages = (pipeline.stages || []).map((stage, i) => ({
    name: stage.name, color: /^#[0-9a-f]{6}$/i.test(stage.color || '') ? stage.color : STAGE_COLORS[i % STAGE_COLORS.length],
    count: (deals[stage.name] || []).length,
    value: (deals[stage.name] || []).reduce((n, d) => n + dealValue(d), 0),
  }));
  // Keep historical deals visible even when their original stage was removed.
  Object.keys(deals).filter(name => !stages.some(s => s.name === name)).forEach(name => stages.push({
    name, color: '#94a3b8', count: deals[name].length, value: deals[name].reduce((n, d) => n + dealValue(d), 0),
  }));
  const categories = { open: { count: 0, value: 0 }, won: { count: 0, value: 0 }, lost: { count: 0, value: 0 } };
  for (const d of all) {
    const group = categories[dealOutcome(d)];
    group.count++;
    group.value += dealValue(d);
  }
  const start = new Date(now); start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const weeks = Array.from({length: weekCount}, (_, i) => {
    const date = new Date(start); date.setDate(date.getDate() - (weekCount - 1 - i) * 7);
    return { date, label: date.toLocaleDateString('en-IN', {day: 'numeric', month: 'short'}), count: 0 };
  });
  let dated = 0;
  for (const d of all) {
    const created = (d as DealWithDates).createdAt;
    if (!created) continue;
    const t = new Date(created);
    if (Number.isNaN(t.getTime()) || t > now) continue;
    dated++;
    for (let i = weeks.length - 1; i >= 0; i--) {
      if (t >= weeks[i].date) { weeks[i].count++; break; }
    }
  }
  const closed = categories.won.count + categories.lost.count;
  return {
    total: all.length, totalValue: all.reduce((n, d) => n + dealValue(d), 0),
    stages, categories, winRate: closed ? (categories.won.count / closed) * 100 : null,
    closed, weeks, dated, createdRecently: weeks.reduce((n,w) => n + w.count, 0),
  };
}
