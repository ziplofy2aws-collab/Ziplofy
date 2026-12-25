'use client';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { adminContentColumnClass, dashboardCardShell } from '@/components/layout/dashboard-ui';

type BusinessOption = { id: string; label: string };

const BUSINESS_ORDER = ['tour_travel', 'healthcare', 'education'];
const ENABLED_BUSINESS_IDS = new Set(BUSINESS_ORDER);
const businessRank = (id: string) => {
  const i = BUSINESS_ORDER.indexOf(id);
  return i === -1 ? BUSINESS_ORDER.length : i;
};

export default function ChooseBusinessPage() {
  const applyServiceChoices = useAuthStore((s) => s.applyServiceChoices);
  const [options, setOptions] = useState<BusinessOption[]>([]);
  const [industry, setIndustry] = useState('');
  const [savingId, setSavingId] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await authApi.businessOptions();
      const opts: BusinessOption[] = res.data.data.options || [];
      setOptions([...opts].sort((a, b) => businessRank(a.id) - businessRank(b.id)));
      setIndustry(res.data.data.industry || '');
    } catch {
      toast.error('Could not load business options');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const select = async (option: BusinessOption) => {
    if (!ENABLED_BUSINESS_IDS.has(option.id) || savingId) return;
    // Industry locks on first selection — no deselect, no switching.
    if (industry) return;
    setSavingId(option.id);
    try {
      const res = await authApi.updateIndustry(option.id);
      const data = res.data.data;
      const nextIndustry = data.featureOverrides?.industry || option.id;
      setIndustry(nextIndustry);
      applyServiceChoices({
        selectedModules: data.selected || data.featureOverrides?.selectedModules || [],
        features: data.features || {},
        industry: nextIndustry,
      });
      toast.success(`${option.label} added to your sidebar`);
    } catch {
      toast.error('Could not update business');
      await load();
    } finally {
      setSavingId('');
    }
  };

  return (
    <div className={`${adminContentColumnClass} space-y-4`}>
      <div>
        <h1 className="text-[20px] font-semibold text-admin-text">Choose your business</h1>
        <p className="mt-1 text-[13px] text-admin-text-secondary">
          {industry
            ? 'Your business sector is set and locked — it decides your workspace and sidebar.'
            : 'Pick one service sector. Your sidebar updates to match — this choice is permanent.'}
        </p>
      </div>

      {loading ? (
        <div className={`${dashboardCardShell} text-[13px] text-admin-text-secondary`}>Loading…</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {options.map((option) => {
            const selected = industry === option.id;
            const comingSoon = !ENABLED_BUSINESS_IDS.has(option.id);
            const locked = Boolean(industry);
            return (
              <button
                key={option.id}
                type="button"
                disabled={comingSoon || locked || savingId === option.id}
                onClick={() => select(option)}
                className={`${dashboardCardShell} text-left transition ${
                  selected
                    ? 'ring-2 ring-admin-text'
                    : comingSoon || locked
                      ? 'cursor-not-allowed opacity-60'
                      : 'hover:border-admin-text/40'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[15px] font-semibold">{option.label}</h2>
                    <p className="mt-1 text-[12px] text-admin-text-secondary">
                      {selected
                        ? 'Your active business sector — locked'
                        : comingSoon
                          ? 'This sector is not available yet'
                          : locked
                            ? 'Your sector is already locked in'
                            : 'Set this as your business sector — permanent choice'}
                    </p>
                  </div>
                  {comingSoon ? (
                    <span className="mt-1 shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                      Coming soon
                    </span>
                  ) : (
                    <input type="radio" readOnly checked={selected} className="mt-1" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
