"use client";
import { useEffect, useState } from "react";
import {
  CalendarClock,
  Check,
  Flame,
  RefreshCw,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { ownerService } from "@/services/owner.service";
import type { TurfSurgeConfig } from "@/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const DEFAULT_SURGE_CONFIG: Omit<TurfSurgeConfig, "turfId"> = {
  surgeEnabled: true,
  maxMultiplier: 1.3,
  calendarSurgeEnabled: true,
  primeEveningsEnabled: true,
  fridayPrimeEnabled: true,
  weekendSurgeEnabled: true,
  specialEventsEnabled: true,
  occupancySurgeEnabled: true,
  cancellationSurgeEnabled: true,
  surgeRequireApproval: false,
};

const CAP_OPTIONS = [1.2, 1.3, 1.4, 1.5];

const CALENDAR_WINDOWS = [
  {
    key: "primeEveningsEnabled" as const,
    title: "Mon–Thu Nights",
    detail: "6 PM – 12 AM · ₹1,000 → ₹1,300 (+30%)",
  },
  {
    key: "fridayPrimeEnabled" as const,
    title: "Friday Night",
    detail: "6 PM – 12 AM · ₹1,000 → ₹1,400 (+40%)",
  },
  {
    key: "weekendSurgeEnabled" as const,
    title: "Saturday & Sunday",
    detail: "Day ₹1,200 (+20%) · Night ₹1,500 (+50%)",
  },
  {
    key: "specialEventsEnabled" as const,
    title: "Holidays & Big Matches",
    detail: "Festival days & tournament dates",
  },
];

function SwitchButton({
  checked,
  onChange,
  disabled = false,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
        checked
          ? "border-lime-500 bg-lime-400"
          : "border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-800",
      )}
    >
      <span
        className={cn(
          "inline-block h-4 w-4 rounded-full bg-zinc-950 transition-transform duration-200",
          checked ? "translate-x-6" : "translate-x-1 bg-white dark:bg-zinc-300",
        )}
      />
    </button>
  );
}

export function SurgeControlsEditor({
  config,
  onChange,
  turfs,
  selectedTurfId,
  onSelectTurf,
  applyToAll,
  onToggleApplyToAll,
}: {
  config: TurfSurgeConfig;
  onChange: (patch: Partial<TurfSurgeConfig>) => void;
  turfs?: Array<{ id: string; name: string }>;
  selectedTurfId?: string;
  onSelectTurf?: (id: string) => void;
  applyToAll?: boolean;
  onToggleApplyToAll?: () => void;
}) {
  const activeEngines: string[] = [];
  const disabledEngines: string[] = [];

  if (!config.surgeEnabled) {
    disabledEngines.push("Extra pricing is OFF (everyone pays normal price)");
  } else {
    if (config.calendarSurgeEnabled) {
      const activeWindows = CALENDAR_WINDOWS.filter((w) => config[w.key]).map(
        (w) => w.title,
      );
      const offWindows = CALENDAR_WINDOWS.filter((w) => !config[w.key]).map(
        (w) => w.title,
      );
      if (activeWindows.length)
        activeEngines.push(`Popular Days (${activeWindows.join(", ")})`);
      if (offWindows.length)
        disabledEngines.push(`Normal price on (${offWindows.join(", ")})`);
    } else {
      disabledEngines.push("Popular Days & Nights");
    }

    if (config.occupancySurgeEnabled) activeEngines.push("Slots Selling Out Fast");
    else disabledEngines.push("Slots Selling Out Fast");

    if (config.cancellationSurgeEnabled)
      activeEngines.push("Cancelled Slots");
    else disabledEngines.push("Cancelled Slots");
  }

  const effectiveCap = config.surgeRequireApproval
    ? Math.min(config.maxMultiplier, 1.2)
    : config.maxMultiplier;
  const maxExtraPct = Math.round((effectiveCap - 1) * 100);
  const maxExamplePrice = Math.round(1000 * effectiveCap);

  return (
    <div className="space-y-5">
      {/* Multi-turf selector */}
      {turfs && turfs.length > 1 && onSelectTurf && (
        <div className="flex flex-wrap gap-2">
          {turfs.map((t) => {
            const selected = t.id === selectedTurfId;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTurf(t.id)}
                className={cn(
                  "rounded-xl px-3.5 py-2 text-xs font-bold border transition cursor-pointer",
                  selected
                    ? "border-lime-400 bg-lime-400 text-zinc-950"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400",
                )}
              >
                {t.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Live Example & Active/Off Summary */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-4 text-xs space-y-2">
        <div>
          <p className="text-[11px] font-extrabold text-lime-600 dark:text-lime-400 uppercase tracking-wider">
            Simple Example (for a ₹1,000 slot)
          </p>
          <p className="text-sm text-zinc-800 dark:text-zinc-200 font-medium mt-0.5">
            {!config.surgeEnabled
              ? "Extra pricing is OFF — players always pay your normal ₹1,000 rate."
              : config.surgeRequireApproval
                ? `Safe Limit is ON — price stops at ₹${maxExamplePrice.toLocaleString("en-IN")} (+${maxExtraPct}%) max.`
                : `Price can go up to ₹${maxExamplePrice.toLocaleString("en-IN")} (+${maxExtraPct}%) max during busy times.`}
          </p>
        </div>
        <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-bold text-lime-600 dark:text-lime-400 uppercase tracking-wider">
              Extra price ON:
            </span>
            <span className="text-zinc-800 dark:text-zinc-200 font-medium">
              {activeEngines.length
                ? activeEngines.join(" · ")
                : "Nothing — all times stay at normal price"}
            </span>
          </div>
          {disabledEngines.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-bold text-zinc-500 uppercase tracking-wider">
                Turned OFF:
              </span>
              <span className="text-zinc-500">{disabledEngines.join(" · ")}</span>
            </div>
          )}
        </div>
      </div>

      {/* Master Toggle */}
      <div className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
        <div className="flex items-start gap-3.5">
          <span
            className={cn(
              "rounded-xl p-2.5 shrink-0",
              config.surgeEnabled
                ? "bg-lime-500/15 text-lime-600 dark:text-lime-400"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400",
            )}
          >
            <Zap size={18} />
          </span>
          <div>
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">
              Turn On Extra Pricing
            </p>
            <p className="text-xs text-zinc-500 mt-0.5">
              Turn OFF so customers always pay your normal fixed rate.
            </p>
          </div>
        </div>
        <SwitchButton
          checked={config.surgeEnabled}
          onChange={() => onChange({ surgeEnabled: !config.surgeEnabled })}
          label="Toggle Extra Pricing"
        />
      </div>

      {config.surgeEnabled && (
        <div className="space-y-4">
          {/* Max Cap Pills */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Highest Extra Price Allowed
                </p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Price will never go above this limit. Example on a ₹1,000 slot (+30% is best for most turfs):
                </p>
              </div>
              <div className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 self-start">
                {CAP_OPTIONS.map((cap) => {
                  const active = Math.abs(config.maxMultiplier - cap) < 0.05;
                  const pct = Math.round((cap - 1) * 100);
                  const exampleAmt = Math.round(1000 * cap);
                  return (
                    <button
                      key={cap}
                      type="button"
                      onClick={() => onChange({ maxMultiplier: cap })}
                      className={cn(
                        "flex flex-col items-center px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer",
                        active
                          ? "bg-lime-400 text-zinc-950 shadow-sm"
                          : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white",
                      )}
                    >
                      <span>+{pct}%{cap === 1.3 ? " ★" : ""}</span>
                      <span className={cn("text-[10px] font-semibold", active ? "text-zinc-900" : "text-zinc-500")}>
                        ₹{exampleAmt.toLocaleString("en-IN")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 1. Popular Days & Nights Control */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
            <div className="flex items-center justify-between gap-4 p-4">
              <div className="flex items-start gap-3.5">
                <span className="rounded-xl p-2.5 bg-zinc-100 dark:bg-zinc-800 text-lime-600 dark:text-lime-400 shrink-0">
                  <CalendarClock size={18} />
                </span>
                <div>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                    Higher Price on Popular Days &amp; Nights
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    More players book on nights and weekends. Turn ON to earn extra during those times.
                  </p>
                </div>
              </div>
              <SwitchButton
                checked={config.calendarSurgeEnabled}
                onChange={() =>
                  onChange({
                    calendarSurgeEnabled: !config.calendarSurgeEnabled,
                  })
                }
                label="Toggle Higher Price on Popular Days & Nights"
              />
            </div>

            {config.calendarSurgeEnabled && (
              <div className="p-4 space-y-3 bg-zinc-50/70 dark:bg-zinc-950/40">
                <div>
                  <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    Choose which days get extra price:
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    Green tick = Extra price ON · Unchecked = Normal price
                  </p>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {CALENDAR_WINDOWS.map((win) => {
                    const enabled = config[win.key];
                    return (
                      <button
                        key={win.key}
                        type="button"
                        onClick={() => onChange({ [win.key]: !enabled })}
                        className={cn(
                          "flex items-start gap-3 rounded-xl border p-3 text-left transition cursor-pointer",
                          enabled
                            ? "border-lime-500/50 bg-lime-500/10 dark:border-lime-400/40 dark:bg-lime-400/10"
                            : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 opacity-75",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs",
                            enabled
                              ? "border-lime-500 bg-lime-400 text-zinc-950"
                              : "border-zinc-300 dark:border-zinc-700 text-transparent",
                          )}
                        >
                          <Check size={12} strokeWidth={3} />
                        </span>
                        <div>
                          <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                            {win.title}
                          </p>
                          <p className="text-[11px] text-zinc-500 mt-0.5">
                            {win.detail}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 2. Slots Selling Out, Cancelled Slots & Safe Limit */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
            <div className="flex items-center justify-between gap-4 p-4">
              <div className="flex items-start gap-3.5">
                <span className="rounded-xl p-2.5 bg-zinc-100 dark:bg-zinc-800 text-orange-500 shrink-0">
                  <Flame size={18} />
                </span>
                <div>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                    Higher Price When Slots Sell Out Fast
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
                    If evening slots (6 PM–12 AM) get booked quickly, charge extra on remaining empty slots:
                  </p>
                  <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-1 font-medium">
                    • 3 of 6 evening slots booked → +20% (₹1,200) &nbsp;·&nbsp; 5 of 6 booked → +30% (₹1,300)
                  </p>
                </div>
              </div>
              <SwitchButton
                checked={config.occupancySurgeEnabled}
                onChange={() =>
                  onChange({
                    occupancySurgeEnabled: !config.occupancySurgeEnabled,
                  })
                }
                label="Toggle Higher Price When Slots Sell Out Fast"
              />
            </div>

            <div className="flex items-center justify-between gap-4 p-4">
              <div className="flex items-start gap-3.5">
                <span className="rounded-xl p-2.5 bg-zinc-100 dark:bg-zinc-800 text-sky-500 shrink-0">
                  <RefreshCw size={18} />
                </span>
                <div>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                    Extra Charge for Re-Opened Cancelled Slots
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    When someone cancels a booked slot and it becomes free again for new players, add +20% (₹1,000 → ₹1,200).
                  </p>
                </div>
              </div>
              <SwitchButton
                checked={config.cancellationSurgeEnabled}
                onChange={() =>
                  onChange({
                    cancellationSurgeEnabled: !config.cancellationSurgeEnabled,
                  })
                }
                label="Toggle Extra Charge for Re-Opened Cancelled Slots"
              />
            </div>

            <div className="flex items-center justify-between gap-4 p-4">
              <div className="flex items-start gap-3.5">
                <span className="rounded-xl p-2.5 bg-zinc-100 dark:bg-zinc-800 text-emerald-500 shrink-0">
                  <ShieldCheck size={18} />
                </span>
                <div>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                    Safe Limit: Max +20% Automatically
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Turn ON to start slow. Turfzy will never add more than +20% (₹1,000 → ₹1,200), even if your limit above is higher.
                  </p>
                </div>
              </div>
              <SwitchButton
                checked={config.surgeRequireApproval}
                onChange={() =>
                  onChange({
                    surgeRequireApproval: !config.surgeRequireApproval,
                  })
                }
                label="Toggle Safe Limit Max +20%"
              />
            </div>

            {turfs && turfs.length > 1 && onToggleApplyToAll && (
              <div className="flex items-center justify-between gap-4 p-4">
                <div>
                  <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    Apply to all {turfs.length} of my turfs
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Use these exact same price rules on all your grounds
                  </p>
                </div>
                <SwitchButton
                  checked={Boolean(applyToAll)}
                  onChange={onToggleApplyToAll}
                  label="Apply price rules to all turfs"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function StandaloneTurfSurgeControls({
  turfId,
  turfName,
}: {
  turfId: string;
  turfName?: string;
}) {
  const [config, setConfig] = useState<TurfSurgeConfig>({
    turfId,
    turfName,
    ...DEFAULT_SURGE_CONFIG,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    ownerService
      .surgeSettings()
      .then((res) => {
        const list = (res?.data || res || []) as TurfSurgeConfig[];
        const found = list.find((c) => c.turfId === turfId);
        if (found) setConfig({ ...DEFAULT_SURGE_CONFIG, ...found });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [turfId]);

  const handleSave = async () => {
    try {
      setSaving(true);
      const { turfId: _id, turfName: _n, ...payload } = config;
      await ownerService.updateSurgeSettings(turfId, payload);
      toast.success("Extra price rules saved!");
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Failed to save price rules",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-32 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800/50" />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <p className="text-xs font-bold tracking-widest text-lime-600 dark:text-lime-400 uppercase">
            Busy-Hour Pricing
          </p>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white mt-0.5">
            Extra Price Controls {turfName ? `· ${turfName}` : ""}
          </h2>
        </div>
        <Button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="font-bold self-start sm:self-auto"
        >
          {saving ? "Saving..." : "Save Price Rules"}
        </Button>
      </div>
      <SurgeControlsEditor
        config={config}
        onChange={(patch) => setConfig((prev) => ({ ...prev, ...patch }))}
      />
    </div>
  );
}
