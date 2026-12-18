"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { SlidersHorizontal, Zap } from "lucide-react";
import { ownerService } from "@/services/owner.service";
import type { SurgeSummaryData } from "@/types";
import { currency } from "@/utils/format";
import { Card } from "@/components/ui/card";

export function SurgeEarningsCard({
  compact = false,
  turfId,
}: {
  compact?: boolean;
  turfId?: string;
}) {
  const [summary, setSummary] = useState<SurgeSummaryData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSummary = useCallback(() => {
    setLoading(true);
    ownerService
      .surgeSummary(turfId)
      .then((res) => {
        setSummary((res?.data || res) as SurgeSummaryData);
      })
      .catch(() => {
        setSummary(null);
      })
      .finally(() => setLoading(false));
  }, [turfId]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  if (loading && !summary) {
    return (
      <Card className="p-6 border border-zinc-200 dark:border-zinc-800 dark:bg-zinc-900/20">
        <div className="h-32 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800/50" />
      </Card>
    );
  }

  if (!summary) return null;

  const breakdown = compact
    ? (summary.breakdownBySlot || []).slice(0, 3)
    : summary.breakdownBySlot || [];
  const surgePct = summary.realityCheck?.surgeBookedPercent ?? 0;
  const normalPct = summary.realityCheck?.normalBookedPercent ?? 0;
  const extraPerBooking =
    summary.surgeBookingsCount > 0
      ? Math.round(summary.monthExtraEarned / summary.surgeBookingsCount)
      : 0;

  return (
    <Card className="p-6 border border-lime-500/30 dark:border-lime-400/25 bg-white dark:bg-zinc-900/30">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-widest text-lime-600 dark:text-lime-400 uppercase">
            <Zap size={14} />
            Busy-Hour Extra Earnings
          </p>
          <h2 className="mt-1.5 text-2xl font-bold text-zinc-900 dark:text-white">
            Extra money in {summary.monthLabel}:{" "}
            <span className="text-lime-600 dark:text-lime-400">
              +{currency(summary.monthExtraEarned)}
            </span>
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Money you earned on top of your normal price during busy hours.
          </p>
        </div>

        <Link
          href="/profile/settings#surge-controls"
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3.5 py-2 text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:border-lime-500 transition shrink-0"
        >
          <SlidersHorizontal size={14} />
          Price Rules
        </Link>
      </div>

      {/* 2 Simple Boxes (This Month Only — No Mixed Dates or %) */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-4">
          <p className="text-3xl font-bold text-zinc-900 dark:text-white">
            {summary.surgeBookingsCount}
          </p>
          <p className="mt-1 text-xs font-medium text-zinc-500">
            Booking{summary.surgeBookingsCount === 1 ? "" : "s"} in{" "}
            {summary.monthLabel} with extra price
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-4">
          <p className="text-3xl font-bold text-lime-600 dark:text-lime-400">
            +{currency(extraPerBooking)}
          </p>
          <p className="mt-1 text-xs font-medium text-zinc-500">
            Extra earned per booking
          </p>
        </div>
      </div>

      {/* Separate All-Time Total Line */}
      <div className="mt-3 flex items-center justify-between rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40 px-4 py-2.5 text-xs">
        <span className="font-medium text-zinc-500">
          All-time total ({summary.totalSurgeBookingsCount} booking
          {summary.totalSurgeBookingsCount === 1 ? "" : "s"})
        </span>
        <span className="font-bold text-zinc-900 dark:text-white">
          +{currency(summary.totalExtraEarned)} extra
        </span>
      </div>

      {/* Reality Check & Breakdown Grid */}
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {/* Reality Check */}
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-4 space-y-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
            Did extra price stop players? (Last 30 days)
          </p>
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-zinc-800 dark:text-zinc-200">
                Hours with extra price
              </span>
              <span className="font-bold text-lime-600 dark:text-lime-400">
                {surgePct}% full
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-lime-500 dark:bg-lime-400 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(2, surgePct))}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-zinc-600 dark:text-zinc-400">
                Normal price hours
              </span>
              <span className="font-bold text-zinc-600 dark:text-zinc-400">
                {normalPct}% full
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-zinc-400 dark:bg-zinc-600 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(2, normalPct))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Breakdown by Day & Slot */}
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
            Which times earned most extra
          </p>
          {breakdown.length > 0 ? (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {breakdown.map((slot) => {
                const slotPct = Math.max(0, Math.round((slot.avgMultiplier - 1) * 100));
                return (
                  <div
                    key={slot.key}
                    className="flex items-center justify-between py-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-zinc-900 dark:text-zinc-100">
                        {slot.dayLabel} · {slot.timeLabel}
                      </p>
                      <p className="text-zinc-500">
                        {slot.bookingsCount} booking
                        {slot.bookingsCount > 1 ? "s" : ""} · +{slotPct}% extra
                      </p>
                    </div>
                    <span className="font-bold text-lime-600 dark:text-lime-400">
                      +{currency(slot.extraEarned)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-zinc-500 py-4">
              Slot earnings will show here as soon as busy-hour bookings finish.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
