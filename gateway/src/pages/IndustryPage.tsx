import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import Shell from '../components/Shell';
import { FlowButton, FlowButtonLoading } from '../components/ui/flow-button';
import type { IndustryKind } from '../types';

const ECOMMERCE = [
  { id: 'fashion', label: 'Fashion & Apparel' },
  { id: 'electronics', label: 'Electronics' },
  { id: 'beauty', label: 'Beauty & Personal Care' },
  { id: 'home', label: 'Home & Decor' },
  { id: 'food', label: 'Food & Grocery' },
  { id: 'jewelry', label: 'Jewelry' },
  { id: 'sports', label: 'Sports' },
  { id: 'other_ecommerce', label: 'Other ecommerce' },
];

const LIVE_SERVICE = new Set(['healthcare', 'education', 'tour_travel']);

const SERVICE = [
  { id: 'tour_travel', label: 'Tour & travel' },
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'education', label: 'Education' },
  { id: 'real_estate', label: 'Real estate' },
  { id: 'agency', label: 'Agency / consulting' },
  { id: 'legal', label: 'Legal' },
  { id: 'hospitality', label: 'Hospitality' },
  { id: 'salon', label: 'Salon / spa' },
  { id: 'other_service', label: 'Other service' },
];

export default function IndustryPage() {
  const navigate = useNavigate();
  const [kind, setKind] = useState<IndustryKind | null>(null);
  const [industry, setIndustry] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function continueNext() {
    if (!kind || !industry) return;
    setLoading(true);
    setError('');
    try {
      const data = await api.saveIndustry(kind, industry);
      navigate(data.nextPath || '/business-name');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save industry');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Shell
      wide
      title="Select your industry"
      subtitle="This decides your dashboard. Next you name the business and launch with Dashboard and Store."
      step={1}
      totalSteps={2}
    >
      {error ? <div className="err">{error}</div> : null}
      <div className="choice-grid two">
        <div className="bucket">
          <h3>Ecommerce → Codiic</h3>
          <div className="pills">
            {ECOMMERCE.map((item) => (
              <button
                key={item.id}
                type="button"
                className={kind === 'ecommerce' && industry === item.id ? 'pill active' : 'pill'}
                onClick={() => {
                  setKind('ecommerce');
                  setIndustry(item.id);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="bucket">
          <h3>Service sector → Webpanel</h3>
          <div className="pills">
            {SERVICE.map((item) => {
              const live = LIVE_SERVICE.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!live}
                  className={`${kind === 'service' && industry === item.id ? 'pill active' : 'pill'} ${live ? '' : 'opacity-50 cursor-not-allowed'}`}
                  onClick={
                    live
                      ? () => {
                          setKind('service');
                          setIndustry(item.id);
                        }
                      : undefined
                  }
                >
                  {item.label}
                  {!live && (
                    <span className="ml-1 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                      Soon
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div style={{ height: 16 }} />
      {loading ? (
        <FlowButtonLoading text="Saving…" />
      ) : (
        <FlowButton
          text="Continue"
          className="w-full"
          disabled={!kind || !industry}
          onClick={continueNext}
        />
      )}
    </Shell>
  );
}
