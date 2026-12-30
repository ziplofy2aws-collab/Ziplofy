"use client";

import * as React from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Megaphone,
  MessageCircle,
  ClipboardList,
  Store,
  Bot,
  KanbanSquare,
  IndianRupee,
  Send,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Side of the hub where an integration node is placed.
 */
export type AutomationNodeSide = "trigger" | "action";

/**
 * Integration node displayed along the left trigger tracks or right action tracks.
 */
export interface AutomationAppNode {
  id: string;
  name: string;
  side: AutomationNodeSide;
  icon?: React.ReactNode | React.ComponentType<{ className?: string }>;
}

/**
 * Paired trigger and action automation route connecting left and right tracks.
 */
export interface AutomationRule {
  id: string;
  name: string;
  description: string;
  triggerId: string;
  actionId: string;
}

/**
 * Configuration props for the AutomationHubHero block.
 */
export interface AutomationHubHeroProps {
  badge?: string;
  badgeHref?: string;
  headline?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  onCtaClick?: () => void;
  triggers?: AutomationAppNode[];
  actions?: AutomationAppNode[];
  rules?: AutomationRule[];
  defaultActiveRuleId?: string;
  /** Externally controlled active rule (e.g. synced with step cards). */
  activeRuleId?: string;
  showActiveRule?: boolean;
  autoCycle?: boolean;
  cycleIntervalMs?: number;
  pulseDuration?: number;
  showCornerGlow?: boolean;
  className?: string;
  onRuleChange?: (rule: AutomationRule) => void;
}

interface TrackGeometry {
  nodeX: number;
  nodeY: number;
  tailPath: string;
  tailStart: { x: number; y: number };
  mainPath: string;
}

const LEFT_TRACKS: TrackGeometry[] = [
  {
    nodeX: 168,
    nodeY: 88,
    tailStart: { x: 72, y: 32 },
    tailPath: "M 72 32 L 168 88",
    mainPath: "M 168 88 L 204 109 C 234 126.5, 256 186, 296 186 L 335 186",
  },
  {
    nodeX: 204,
    nodeY: 174,
    tailStart: { x: 138, y: 174 },
    tailPath: "M 138 174 L 204 174",
    mainPath: "M 204 174 C 248 174, 258 208, 298 208 L 335 208",
  },
  {
    nodeX: 204,
    nodeY: 266,
    tailStart: { x: 138, y: 266 },
    tailPath: "M 138 266 L 204 266",
    mainPath: "M 204 266 C 248 266, 258 232, 298 232 L 335 232",
  },
  {
    nodeX: 168,
    nodeY: 352,
    tailStart: { x: 72, y: 408 },
    tailPath: "M 72 408 L 168 352",
    mainPath: "M 168 352 L 204 331 C 234 313.5, 256 254, 296 254 L 335 254",
  },
];

const RIGHT_TRACKS: TrackGeometry[] = [
  {
    nodeX: 952,
    nodeY: 88,
    tailStart: { x: 1048, y: 32 },
    tailPath: "M 952 88 L 1048 32",
    mainPath: "M 785 186 L 824 186 C 864 186, 886 126.5, 916 109 L 952 88",
  },
  {
    nodeX: 916,
    nodeY: 174,
    tailStart: { x: 982, y: 174 },
    tailPath: "M 916 174 L 982 174",
    mainPath: "M 785 208 L 822 208 C 862 208, 872 174, 916 174",
  },
  {
    nodeX: 916,
    nodeY: 266,
    tailStart: { x: 982, y: 266 },
    tailPath: "M 916 266 L 982 266",
    mainPath: "M 785 232 L 822 232 C 862 232, 872 266, 916 266",
  },
  {
    nodeX: 952,
    nodeY: 352,
    tailStart: { x: 1048, y: 408 },
    tailPath: "M 952 352 L 1048 408",
    mainPath: "M 785 254 L 824 254 C 864 254, 886 313.5, 916 331 L 952 352",
  },
];

const CtwaAdIcon = ({ className }: { className?: string }) => (
  <Megaphone className={cn(className, "text-[#25D366]")} />
);
const InstagramDmIcon = ({ className }: { className?: string }) => (
  <MessageCircle className={cn(className, "text-[#E1306C]")} />
);
const LeadFormIcon = ({ className }: { className?: string }) => (
  <ClipboardList className={cn(className, "text-[#38BDF8]")} />
);
const StorefrontIcon = ({ className }: { className?: string }) => (
  <Store className={cn(className, "text-[#F59E0B]")} />
);
const AiReplyIcon = ({ className }: { className?: string }) => (
  <Bot className={cn(className, "text-[#07965D]")} />
);
const CrmDealIcon = ({ className }: { className?: string }) => (
  <KanbanSquare className={cn(className, "text-[#38BDF8]")} />
);
const PaymentIcon = ({ className }: { className?: string }) => (
  <IndianRupee className={cn(className, "text-[#07965D]")} />
);
const DripIcon = ({ className }: { className?: string }) => (
  <Send className={cn(className, "text-[#8B5CF6]")} />
);

const DEFAULT_TRIGGERS: AutomationAppNode[] = [
  { id: "ctwa-ad", name: "CTWA Ad", side: "trigger", icon: CtwaAdIcon },
  { id: "instagram-dm", name: "Instagram DM", side: "trigger", icon: InstagramDmIcon },
  { id: "lead-form", name: "Lead Form", side: "trigger", icon: LeadFormIcon },
  { id: "storefront", name: "Website Order", side: "trigger", icon: StorefrontIcon },
];

const DEFAULT_ACTIONS: AutomationAppNode[] = [
  { id: "ai-reply", name: "AI Auto-Reply", side: "action", icon: AiReplyIcon },
  { id: "crm-deal", name: "CRM 360 Deal", side: "action", icon: CrmDealIcon },
  { id: "payment", name: "Auto Payment", side: "action", icon: PaymentIcon },
  { id: "drip", name: "Drip Campaign", side: "action", icon: DripIcon },
];

const DEFAULT_RULES: AutomationRule[] = [
  {
    id: "rule-capture",
    name: "Lead lands in pipeline",
    description: "A CTWA ad click drops straight into CRM 360.",
    triggerId: "ctwa-ad",
    actionId: "crm-deal",
  },
  {
    id: "rule-engage",
    name: "AI replies in 0.4s",
    description: "Instagram DMs get instant AI answers.",
    triggerId: "instagram-dm",
    actionId: "ai-reply",
  },
  {
    id: "rule-convert",
    name: "Payment link sent",
    description: "Qualified leads pay inside the same chat.",
    triggerId: "lead-form",
    actionId: "payment",
  },
  {
    id: "rule-retain",
    name: "Repeat sale nurtured",
    description: "Every order triggers a drip campaign.",
    triggerId: "storefront",
    actionId: "drip",
  },
];

function renderNodeIcon(
  icon: React.ReactNode | React.ComponentType<{ className?: string }> | undefined,
  className: string
): React.ReactNode {
  if (!icon) return null;
  if (React.isValidElement(icon)) return icon;
  if (typeof icon === "function" || (typeof icon === "object" && icon !== null && "$$typeof" in icon)) {
    const Component = icon as React.ComponentType<{ className?: string }>;
    return <Component className={className} />;
  }
  return null;
}

interface AppNodeButtonProps {
  node: AutomationAppNode;
  isActive: boolean;
  isSelected: boolean;
  pairedRule?: AutomationRule;
  onSelect: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  style?: React.CSSProperties;
  className?: string;
}

function AppNodeButton({
  node,
  isActive,
  isSelected,
  pairedRule,
  onSelect,
  onHoverStart,
  onHoverEnd,
  style,
  className,
}: AppNodeButtonProps) {
  const roleLabel = node.side === "trigger" ? "Trigger" : "Action";
  const ariaLabel = pairedRule
    ? `${roleLabel} ${node.name} for rule ${pairedRule.name}`
    : `${roleLabel} ${node.name}`;

  return (
    <button
      type="button"
      style={style}
      onClick={onSelect}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onFocus={onHoverStart}
      onBlur={onHoverEnd}
      aria-pressed={isSelected}
      aria-label={ariaLabel}
      title={pairedRule ? `${node.name} to ${pairedRule.name}` : node.name}
      className={cn(
        "group relative flex h-12 w-12 items-center justify-center rounded-full border bg-white transition-[transform,border-color,box-shadow] duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07965D] cursor-pointer",
        isActive
          ? "border-[#07965D] shadow-[0_0_18px_rgba(14,122,92,0.25)] ring-4 ring-[#07965D]/15 scale-110"
          : "border-[#DCE9E4] shadow-md hover:border-[#07965D]/50",
        className
      )}
    >
      {renderNodeIcon(node.icon, "h-6 w-6")}
      <span
        className={`pointer-events-none absolute left-1/2 top-full mt-2 hidden -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold sm:block ${
          isActive ? "text-[#07965D]" : "text-slate-500"
        }`}
      >
        {node.name}
      </span>
    </button>
  );
}

/**
 * Symmetrical workflow automation visual with curved trigger and action tracks,
 * app nodes, traveling route pulses, and a live rule status indicator.
 */
export function AutomationHubHero({
  badge = "{live crm 360}",
  badgeHref,
  headline = "Lead → Reply → Payment",
  description = "Every message, reply and payment moves through one CRM 360 stream — automatically.",
  ctaLabel,
  ctaHref,
  onCtaClick,
  triggers = DEFAULT_TRIGGERS,
  actions = DEFAULT_ACTIONS,
  rules = DEFAULT_RULES,
  defaultActiveRuleId = "rule-capture",
  activeRuleId: controlledRuleId,
  showActiveRule = true,
  autoCycle = true,
  cycleIntervalMs = 3000,
  pulseDuration = 2.2,
  showCornerGlow = true,
  className,
  onRuleChange,
}: AutomationHubHeroProps) {
  const shouldReduceMotion = useReducedMotion();
  const baseId = React.useId().replace(/:/g, "");

  const visibleTriggers = triggers.slice(0, 4);
  const visibleActions = actions.slice(0, 4);

  const initialRuleId = React.useMemo(() => {
    const matched = rules.find((rule) => rule.id === defaultActiveRuleId);
    return matched?.id ?? rules[0]?.id ?? "";
  }, [rules, defaultActiveRuleId]);

  const [selectedRuleId, setSelectedRuleId] = React.useState<string>(initialRuleId);
  const [hoveredRuleId, setHoveredRuleId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setSelectedRuleId(initialRuleId);
  }, [initialRuleId]);

  React.useEffect(() => {
    if (!autoCycle || hoveredRuleId !== null || rules.length <= 1) return;
    const safeInterval = Math.max(1200, cycleIntervalMs);
    const timer = window.setInterval(() => {
      setSelectedRuleId((current) => {
        const currentIndex = rules.findIndex((rule) => rule.id === current);
        const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % rules.length : 0;
        return rules[nextIndex].id;
      });
    }, safeInterval);
    return () => window.clearInterval(timer);
  }, [autoCycle, cycleIntervalMs, hoveredRuleId, rules]);

  const activeRuleId = hoveredRuleId ?? controlledRuleId ?? selectedRuleId;
  const activeRule = React.useMemo(() => {
    return rules.find((rule) => rule.id === activeRuleId) ?? rules[0];
  }, [rules, activeRuleId]);

  const activeTrigger = React.useMemo(() => {
    if (!activeRule) return undefined;
    return visibleTriggers.find((node) => node.id === activeRule.triggerId);
  }, [visibleTriggers, activeRule]);

  const activeAction = React.useMemo(() => {
    if (!activeRule) return undefined;
    return visibleActions.find((node) => node.id === activeRule.actionId);
  }, [visibleActions, activeRule]);

  const activeTriggerIndex = activeTrigger
    ? visibleTriggers.findIndex((node) => node.id === activeTrigger.id)
    : -1;
  const activeActionIndex = activeAction
    ? visibleActions.findIndex((node) => node.id === activeAction.id)
    : -1;

  const findRuleForNode = React.useCallback(
    (nodeId: string, side: AutomationNodeSide): AutomationRule | undefined => {
      return rules.find((rule) =>
        side === "trigger" ? rule.triggerId === nodeId : rule.actionId === nodeId
      );
    },
    [rules]
  );

  const handleSelectRule = React.useCallback(
    (rule?: AutomationRule) => {
      if (!rule) return;
      setSelectedRuleId(rule.id);
      onRuleChange?.(rule);
    },
    [onRuleChange]
  );

  const safePulseDuration = Math.max(0.8, Math.min(8, pulseDuration));

  const rulePill = showActiveRule && activeRule && (
    <motion.div
      key={activeRule.id}
      aria-live="polite"
      initial={{ opacity: 0, y: 6, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="inline-flex min-h-[28px] max-w-full items-center gap-2 rounded-full border border-[#E2EBE6] bg-[#F4FAF7] px-3 py-1 text-xs text-slate-500 shadow-sm"
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#10B981] animate-pulse" aria-hidden="true" />
      <span className="truncate font-semibold text-[#0B1526]">
        {activeTrigger?.name ?? activeRule.triggerId}
      </span>
      <ArrowRight className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
      <span className="truncate font-semibold text-[#0B1526]">
        {activeAction?.name ?? activeRule.actionId}
      </span>
      <span className="h-3 w-px shrink-0 bg-slate-200" aria-hidden="true" />
      <span className="truncate">{activeRule.name}</span>
    </motion.div>
  );

  const cta = (ctaLabel || onCtaClick) && (
    <div className="mt-5">
      {onCtaClick ? (
        <button
          type="button"
          onClick={onCtaClick}
          className="inline-flex items-center justify-center rounded-lg bg-[#043B2C] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-[background-color,transform] duration-150 hover:bg-[#07965D] active:scale-[0.98] cursor-pointer"
        >
          {ctaLabel ?? "See it in action"}
        </button>
      ) : (
        <a
          href={ctaHref}
          className="inline-flex items-center justify-center rounded-lg bg-[#043B2C] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-[background-color,transform] duration-150 hover:bg-[#07965D] active:scale-[0.98]"
        >
          {ctaLabel}
        </a>
      )}
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        aria-label={headline}
        className={cn("relative flex w-full flex-col justify-center overflow-hidden text-[#0F172A]", className)}
      >
        {showCornerGlow && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="absolute -top-24 -right-20 h-64 w-80 sm:w-96 -rotate-12 rounded-full bg-[#38BDF8]/10 blur-3xl" />
            <div className="absolute -bottom-24 -left-20 h-64 w-80 sm:w-96 -rotate-12 rounded-full bg-[#34D399]/10 blur-3xl" />
          </div>
        )}

        {/* Desktop symmetrical curved-track hub */}
        <div className="relative mx-auto hidden w-full max-w-6xl lg:block">
          <div className="relative aspect-[1120/440] w-full">
            <svg
              viewBox="0 0 1120 440"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs className="text-[#07965D]/20">
                <linearGradient
                  id={`${baseId}-bracket-left`}
                  x1="335"
                  y1="0"
                  x2="425"
                  y2="0"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
                  <stop offset="65%" stopColor="currentColor" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
                <linearGradient
                  id={`${baseId}-bracket-right`}
                  x1="785"
                  y1="0"
                  x2="695"
                  y2="0"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
                  <stop offset="65%" stopColor="currentColor" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>

                {LEFT_TRACKS.map((track, idx) => (
                  <linearGradient
                    key={`lg-left-${idx}`}
                    id={`${baseId}-tail-left-${idx}`}
                    x1={track.tailStart.x}
                    y1={track.tailStart.y}
                    x2={track.nodeX}
                    y2={track.nodeY}
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity="0.85" />
                  </linearGradient>
                ))}

                {RIGHT_TRACKS.map((track, idx) => (
                  <linearGradient
                    key={`lg-right-${idx}`}
                    id={`${baseId}-tail-right-${idx}`}
                    x1={track.nodeX}
                    y1={track.nodeY}
                    x2={track.tailStart.x}
                    y2={track.tailStart.y}
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="currentColor" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                  </linearGradient>
                ))}
              </defs>

              {/* Soft center hub backdrop */}
              <rect
                x="335"
                y="62"
                width="450"
                height="316"
                rx="24"
                className="text-white fill-current"
                stroke="#DCE9E4"
                strokeWidth="1"
              />

              {/* Symmetrical rounded side brackets */}
              <path
                d="M 425 62 L 359 62 A 24 24 0 0 0 335 86 L 335 354 A 24 24 0 0 0 359 378 L 425 378"
                stroke={`url(#${baseId}-bracket-left)`}
                strokeWidth="1.25"
                strokeLinecap="round"
              />
              <path
                d="M 695 62 L 761 62 A 24 24 0 0 1 785 86 L 785 354 A 24 24 0 0 1 761 378 L 695 378"
                stroke={`url(#${baseId}-bracket-right)`}
                strokeWidth="1.25"
                strokeLinecap="round"
              />

              {/* Base left trigger tracks */}
              {visibleTriggers.map((node, idx) => {
                const track = LEFT_TRACKS[idx];
                if (!track) return null;
                return (
                  <g key={`base-left-${node.id}`} className="text-[#07965D]/20">
                    <path
                      d={track.tailPath}
                      stroke={`url(#${baseId}-tail-left-${idx})`}
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                    <path
                      d={track.mainPath}
                      stroke="currentColor"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

              {/* Base right action tracks */}
              {visibleActions.map((node, idx) => {
                const track = RIGHT_TRACKS[idx];
                if (!track) return null;
                return (
                  <g key={`base-right-${node.id}`} className="text-[#07965D]/20">
                    <path
                      d={track.mainPath}
                      stroke="currentColor"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                    <path
                      d={track.tailPath}
                      stroke={`url(#${baseId}-tail-right-${idx})`}
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

              {/* Active route highlight and traveling pulses */}
              {activeTriggerIndex >= 0 && LEFT_TRACKS[activeTriggerIndex] && (
                <g>
                  <path
                    d={LEFT_TRACKS[activeTriggerIndex].mainPath}
                    className="text-[#07965D]/45"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  {!shouldReduceMotion && activeRule && (
                    <motion.path
                      key={`pulse-left-${activeRule.id}`}
                      d={LEFT_TRACKS[activeTriggerIndex].mainPath}
                      className="text-[#10B981]"
                      stroke="currentColor"
                      strokeWidth="2.75"
                      strokeLinecap="round"
                      strokeDasharray="28 280"
                      initial={{ strokeDashoffset: 28 }}
                      animate={{ strokeDashoffset: -260 }}
                      transition={{
                        duration: safePulseDuration,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                  )}
                </g>
              )}

              {activeActionIndex >= 0 && RIGHT_TRACKS[activeActionIndex] && (
                <g>
                  <path
                    d={RIGHT_TRACKS[activeActionIndex].mainPath}
                    className="text-[#07965D]/45"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  {!shouldReduceMotion && activeRule && (
                    <motion.path
                      key={`pulse-right-${activeRule.id}`}
                      d={RIGHT_TRACKS[activeActionIndex].mainPath}
                      className="text-[#10B981]"
                      stroke="currentColor"
                      strokeWidth="2.75"
                      strokeLinecap="round"
                      strokeDasharray="28 280"
                      initial={{ strokeDashoffset: 28 }}
                      animate={{ strokeDashoffset: -260 }}
                      transition={{
                        duration: safePulseDuration,
                        delay: safePulseDuration * 0.42,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                  )}
                </g>
              )}
            </svg>

            {/* Left trigger app nodes */}
            {visibleTriggers.map((node, idx) => {
              const track = LEFT_TRACKS[idx];
              if (!track) return null;
              const pairedRule = findRuleForNode(node.id, "trigger");
              const isActive = activeRule?.triggerId === node.id;
              const isSelected = selectedRuleId === pairedRule?.id;

              return (
                <span
                  key={node.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${(track.nodeX / 1120) * 100}%`,
                    top: `${(track.nodeY / 440) * 100}%`,
                  }}
                >
                  <AppNodeButton
                    node={node}
                    isActive={isActive}
                    isSelected={isSelected}
                    pairedRule={pairedRule}
                    onSelect={() => handleSelectRule(pairedRule)}
                    onHoverStart={() => pairedRule && setHoveredRuleId(pairedRule.id)}
                    onHoverEnd={() => setHoveredRuleId(null)}
                  />
                </span>
              );
            })}

            {/* Right action app nodes */}
            {visibleActions.map((node, idx) => {
              const track = RIGHT_TRACKS[idx];
              if (!track) return null;
              const pairedRule = findRuleForNode(node.id, "action");
              const isActive = activeRule?.actionId === node.id;
              const isSelected = selectedRuleId === pairedRule?.id;

              return (
                <span
                  key={node.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${(track.nodeX / 1120) * 100}%`,
                    top: `${(track.nodeY / 440) * 100}%`,
                  }}
                >
                  <AppNodeButton
                    node={node}
                    isActive={isActive}
                    isSelected={isSelected}
                    pairedRule={pairedRule}
                    onSelect={() => handleSelectRule(pairedRule)}
                    onHoverStart={() => pairedRule && setHoveredRuleId(pairedRule.id)}
                    onHoverEnd={() => setHoveredRuleId(null)}
                  />
                </span>
              );
            })}

            {/* Center hub copy and action */}
            <div className="absolute inset-y-0 left-[31.5%] right-[31.5%] flex flex-col items-center justify-center px-4 text-center">
              {badge &&
                (badgeHref ? (
                  <a
                    href={badgeHref}
                    className="inline-flex items-center rounded-full border border-[#07965D]/25 bg-[#07965D]/10 px-3.5 py-1 font-mono text-xs font-medium text-[#07965D] transition-colors hover:bg-[#07965D]/15"
                  >
                    {badge}
                  </a>
                ) : (
                  <span className="inline-flex items-center rounded-full border border-[#07965D]/25 bg-[#07965D]/10 px-3.5 py-1 font-mono text-xs font-medium text-[#07965D]">
                    {badge}
                  </span>
                ))}

              <h3 className="mt-3.5 whitespace-nowrap text-xl font-bold tracking-tight text-[#0B1526] xl:text-[26px] leading-[1.15]">
                {headline}
              </h3>

              {description && (
                <p className="mt-2.5 max-w-sm text-[13px] leading-relaxed text-slate-500">
                  {description}
                </p>
              )}

              {cta}

              {rulePill && <div className="mt-3.5 max-w-full">{rulePill}</div>}
            </div>
          </div>
        </div>

        {/* Mobile and tablet stacked responsive layout */}
        <div className="relative mx-auto flex w-full max-w-xl flex-col items-center lg:hidden">
          <div className="grid grid-cols-4 gap-3 sm:gap-5">
            {visibleTriggers.map((node) => {
              const pairedRule = findRuleForNode(node.id, "trigger");
              const isActive = activeRule?.triggerId === node.id;
              const isSelected = selectedRuleId === pairedRule?.id;

              return (
                <AppNodeButton
                  key={`mobile-left-${node.id}`}
                  node={node}
                  isActive={isActive}
                  isSelected={isSelected}
                  pairedRule={pairedRule}
                  onSelect={() => handleSelectRule(pairedRule)}
                  onHoverStart={() => pairedRule && setHoveredRuleId(pairedRule.id)}
                  onHoverEnd={() => setHoveredRuleId(null)}
                />
              );
            })}
          </div>

          <svg viewBox="0 0 320 36" fill="none" className="h-9 w-64 text-[#07965D]/20" aria-hidden="true">
            {[40, 120, 200, 280].map((x, idx) => {
              const isLit = idx === activeTriggerIndex;
              return (
                <path
                  key={`mob-top-${x}`}
                  d={`M ${x} 0 C ${x} 18, 160 18, 160 36`}
                  className={isLit ? "text-[#07965D]/80" : "text-[#07965D]/20"}
                  stroke="currentColor"
                  strokeWidth={isLit ? 1.75 : 1.25}
                />
              );
            })}
          </svg>

          <div className="w-full rounded-2xl border border-[#DCE9E4] bg-white shadow-lg px-5 py-6 text-center shadow-sm backdrop-blur-sm sm:px-8">
            {badge && (
              <span className="inline-flex items-center rounded-full border border-[#07965D]/25 bg-[#07965D]/10 px-3.5 py-1 font-mono text-xs font-medium text-[#07965D]">
                {badge}
              </span>
            )}

            <h3 className="mt-3 text-xl font-bold tracking-tight text-white sm:text-2xl leading-tight">
              {headline}
            </h3>

            {description && (
              <p className="mt-2.5 mx-auto max-w-md text-sm leading-relaxed text-slate-500">
                {description}
              </p>
            )}

            {cta}

            {rulePill && <div className="mt-3.5 max-w-full">{rulePill}</div>}
          </div>

          <svg viewBox="0 0 320 36" fill="none" className="h-9 w-64 text-[#07965D]/20" aria-hidden="true">
            {[40, 120, 200, 280].map((x, idx) => {
              const isLit = idx === activeActionIndex;
              return (
                <path
                  key={`mob-bot-${x}`}
                  d={`M 160 0 C 160 18, ${x} 18, ${x} 36`}
                  className={isLit ? "text-[#07965D]/80" : "text-[#07965D]/20"}
                  stroke="currentColor"
                  strokeWidth={isLit ? 1.75 : 1.25}
                />
              );
            })}
          </svg>

          <div className="grid grid-cols-4 gap-3 sm:gap-5">
            {visibleActions.map((node) => {
              const pairedRule = findRuleForNode(node.id, "action");
              const isActive = activeRule?.actionId === node.id;
              const isSelected = selectedRuleId === pairedRule?.id;

              return (
                <AppNodeButton
                  key={`mobile-right-${node.id}`}
                  node={node}
                  isActive={isActive}
                  isSelected={isSelected}
                  pairedRule={pairedRule}
                  onSelect={() => handleSelectRule(pairedRule)}
                  onHoverStart={() => pairedRule && setHoveredRuleId(pairedRule.id)}
                  onHoverEnd={() => setHoveredRuleId(null)}
                />
              );
            })}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

export default AutomationHubHero;
