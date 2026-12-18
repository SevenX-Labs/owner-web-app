"use client";
import React from "react";
import { Zap, Flame, Users, ChevronRight, TrendingUp, ShieldAlert, Sparkles } from "lucide-react";
import type { TimelineSlot } from "@/types";

interface RadarBannerProps {
  clusterOccupancyPercent: number;
  eveningBookedCount: number;
  eveningTotalCount: number;
  maxSurgeMultiplier: number;
  totalWaitlistCount: number;
  onOpenWaitlist: () => void;
}

export function RadarBanner({
  clusterOccupancyPercent,
  eveningBookedCount,
  eveningTotalCount,
  maxSurgeMultiplier,
  totalWaitlistCount,
  onOpenWaitlist,
}: RadarBannerProps) {
  // Occupancy classification
  const isHighDemand = clusterOccupancyPercent > 75;
  const isModerateDemand = clusterOccupancyPercent >= 40 && clusterOccupancyPercent <= 75;

  const occupancyColor = isHighDemand
    ? "text-red-400 bg-red-500/10 border-red-500/25"
    : isModerateDemand
    ? "text-amber-400 bg-amber-500/10 border-amber-500/25"
    : "text-emerald-400 bg-emerald-500/10 border-emerald-500/25";

  const dotColor = isHighDemand
    ? "bg-red-400 shadow-red-400/50"
    : isModerateDemand
    ? "bg-amber-400 shadow-amber-400/50"
    : "bg-emerald-400 shadow-emerald-400/50";

  const demandLabel = isHighDemand
    ? "⚡ High Demand (>75%)"
    : isModerateDemand
    ? "🔥 Filling Fast (40-75%)"
    : "🟢 Standard Rates (<40%)";

  const isSurged = maxSurgeMultiplier > 1.0;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-zinc-800/90 bg-gradient-to-r from-zinc-900/90 via-zinc-950/90 to-zinc-900/90 p-5 shadow-xl backdrop-blur-xl">
      {/* Background Glow */}
      <div
        className={`pointer-events-none absolute -right-10 -top-10 size-48 rounded-full blur-3xl opacity-20 ${
          isSurged ? "bg-amber-500" : "bg-lime-500"
        }`}
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Cluster Occupancy Gauge */}
        <div className="flex items-center gap-4">
          <div className="relative flex size-12 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 border border-zinc-800 shadow-inner">
            {isSurged ? (
              <Flame size={22} className="text-amber-400 animate-pulse" />
            ) : (
              <Zap size={22} className="text-lime-400" />
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                Live Demand Radar
              </span>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-black border ${occupancyColor}`}>
                <span className={`size-2 rounded-full animate-ping ${dotColor}`} />
                {demandLabel}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <h3 className="text-lg font-black text-white">
                ⚡ Prime Evening: {clusterOccupancyPercent}% Booked
              </h3>
              <span className="text-xs font-bold text-zinc-400">
                ({eveningBookedCount}/{eveningTotalCount || 6} Slots)
              </span>
            </div>

            {/* Micro Progress Bar */}
            <div className="h-1.5 w-48 sm:w-64 overflow-hidden rounded-full bg-zinc-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isHighDemand
                    ? "bg-red-500"
                    : isModerateDemand
                    ? "bg-amber-400"
                    : "bg-emerald-400"
                }`}
                style={{ width: `${Math.min(clusterOccupancyPercent, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center / Right: Active Surge Badge & Daily Waitlist Radar Pill */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Active Surge Multiplier Badge */}
          <div
            className={`flex items-center gap-2 rounded-2xl border px-3.5 py-2 transition ${
              isSurged
                ? "border-amber-500/40 bg-amber-500/10 text-amber-300 shadow-lg shadow-amber-500/10"
                : "border-zinc-800 bg-zinc-900/50 text-zinc-400"
            }`}
          >
            {isSurged ? (
              <Flame size={16} className="text-amber-400 shrink-0" />
            ) : (
              <TrendingUp size={16} className="text-zinc-500 shrink-0" />
            )}
            <div className="text-xs">
              <span className="font-semibold block text-[10px] uppercase tracking-wider text-zinc-500">
                Pricing Multiplier
              </span>
              <span className="font-extrabold text-white text-xs">
                {isSurged ? `🔥 ${maxSurgeMultiplier}x Live Surge Active` : "Standard Rates (1.0x)"}
              </span>
            </div>
          </div>

          {/* Daily Waitlist Radar Pill */}
          <button
            onClick={onOpenWaitlist}
            className={`group flex items-center gap-2.5 rounded-2xl border px-4 py-2 transition text-left ${
              totalWaitlistCount > 0
                ? "border-amber-400/50 bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 shadow-md shadow-amber-400/10"
                : "border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800/60 text-zinc-400"
            }`}
          >
            <div className="flex size-7 items-center justify-center rounded-xl bg-zinc-800/80 text-amber-400">
              <Users size={14} />
            </div>
            <div>
              <span className="font-semibold block text-[10px] uppercase tracking-wider text-zinc-500">
                Customer Inquiries
              </span>
              <span className="font-black text-xs text-white">
                👥 {totalWaitlistCount} Waitlisted
              </span>
            </div>
            <div className="flex items-center gap-0.5 text-xs font-black text-amber-400 group-hover:translate-x-0.5 transition-transform ml-1">
              <span>View</span>
              <ChevronRight size={13} />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
