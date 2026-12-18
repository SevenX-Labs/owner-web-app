"use client";
import React from "react";
import {
  Sunrise,
  Sun,
  Sunset,
  Moon,
  Users,
  Flame,
  Zap,
  Lock,
  CheckCircle,
  Clock,
  Sparkles,
} from "lucide-react";
import type { TimelineSlot } from "@/types";

interface VisualSlotGridProps {
  slots: TimelineSlot[];
  selectedSlotId: string | null;
  onSelectSlot: (slot: TimelineSlot) => void;
  onOpenWaitlistForSlot: (slotTime: string) => void;
}

interface TimeBand {
  id: string;
  label: string;
  timeRange: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  accentColor: string;
  startH: number;
  endH: number;
}

const TIME_BANDS: TimeBand[] = [
  {
    id: "morning",
    label: "Morning Energy",
    timeRange: "06:00 AM - 12:00 PM",
    icon: Sunrise,
    accentColor: "text-amber-400 bg-amber-400/10 border-amber-400/20",
    startH: 6,
    endH: 12,
  },
  {
    id: "afternoon",
    label: "Afternoon Leisure",
    timeRange: "12:00 PM - 06:00 PM",
    icon: Sun,
    accentColor: "text-orange-400 bg-orange-400/10 border-orange-400/20",
    startH: 12,
    endH: 18,
  },
  {
    id: "evening",
    label: "Prime Evening (Surge Zone)",
    timeRange: "06:00 PM - 12:00 AM",
    icon: Sunset,
    accentColor: "text-lime-400 bg-lime-400/10 border-lime-400/25",
    startH: 18,
    endH: 24,
  },
  {
    id: "latenight",
    label: "Late Night Floodlights",
    timeRange: "12:00 AM - 06:00 AM",
    icon: Moon,
    accentColor: "text-indigo-400 bg-indigo-400/10 border-indigo-400/20",
    startH: 0,
    endH: 6,
  },
];

export function VisualSlotGrid({
  slots,
  selectedSlotId,
  onSelectSlot,
  onOpenWaitlistForSlot,
}: VisualSlotGridProps) {
  return (
    <div className="space-y-6">
      {/* Legend Bar */}
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-3 text-xs">
        <span className="font-bold uppercase tracking-wider text-zinc-500">
          Slot Status:
        </span>
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-emerald-400" />
          <span className="text-zinc-300 font-medium">Available (Vacant)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-sky-400" />
          <span className="text-zinc-300 font-medium">Confirmed (Paid)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-amber-400" />
          <span className="text-zinc-300 font-medium">Pending Approval / Pay at Turf</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-zinc-500" />
          <span className="text-zinc-300 font-medium">Blocked / Maintenance</span>
        </div>
      </div>

      {/* Bands Grid */}
      {TIME_BANDS.map((band) => {
        const bandSlots = slots.filter((slot) => {
          const h = parseInt(slot.startTime.split(":")[0], 10);
          return h >= band.startH && h < band.endH;
        });

        if (bandSlots.length === 0) return null;

        const Icon = band.icon;
        const isPrimeEvening = band.id === "evening";

        return (
          <div
            key={band.id}
            className={`rounded-3xl border p-5 transition-all ${
              isPrimeEvening
                ? "border-lime-500/30 bg-gradient-to-b from-zinc-900/60 to-zinc-950/60 shadow-lg shadow-lime-500/5"
                : "border-zinc-800/80 bg-zinc-950/40"
            }`}
          >
            {/* Band Header */}
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`flex size-8 items-center justify-center rounded-xl border ${band.accentColor}`}>
                  <Icon size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-white">{band.label}</h4>
                  <p className="text-[11px] text-zinc-500">{band.timeRange}</p>
                </div>
              </div>

              {isPrimeEvening && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 border border-amber-400/30 px-2.5 py-0.5 text-[11px] font-black text-amber-300">
                  <Flame size={12} className="animate-pulse" /> Live Dynamic Surge Active
                </span>
              )}
            </div>

            {/* Slots Cards Layout */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {bandSlots.map((slot) => {
                const isSelected = selectedSlotId === slot.id;
                const isSurged = !!(slot.surgeMultiplier && slot.surgeMultiplier > 1);
                const isVacant = slot.status === "available";
                const isBooked = slot.status === "booked";
                const isPending = slot.status === "pending";
                const isBlocked = slot.status === "blocked";
                const hasWaitlist = !!(slot.waitlistCount && slot.waitlistCount > 0);

                let statusBadgeColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
                let statusBorder = "border-zinc-800 hover:border-emerald-500/60 bg-zinc-900/40";

                if (isBooked) {
                  statusBadgeColor = "text-sky-400 bg-sky-500/10 border-sky-500/20";
                  statusBorder = "border-sky-500/30 bg-sky-950/15 hover:border-sky-500/60";
                } else if (isPending) {
                  statusBadgeColor = "text-amber-400 bg-amber-500/10 border-amber-500/20";
                  statusBorder = "border-amber-500/30 bg-amber-950/15 hover:border-amber-500/60";
                } else if (isBlocked) {
                  statusBadgeColor = "text-zinc-400 bg-zinc-800/80 border-zinc-700";
                  statusBorder = "border-zinc-800/80 bg-zinc-950/50 opacity-70";
                }

                if (isSelected) {
                  statusBorder = "ring-2 ring-lime-400 border-lime-400 shadow-lg shadow-lime-400/20 bg-zinc-900";
                }

                return (
                  <div
                    key={slot.id}
                    onClick={() => onSelectSlot(slot)}
                    className={`group relative flex flex-col justify-between rounded-2xl border p-3 cursor-pointer transition-all duration-150 ${statusBorder}`}
                  >
                    {/* Top Row: Time & Waitlist Micro-badge */}
                    <div className="flex items-start justify-between gap-1">
                      <span className="font-extrabold text-xs text-white">
                        {slot.startTime} - {slot.endTime}
                      </span>

                      {/* Waitlist Micro-Badge */}
                      {hasWaitlist && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenWaitlistForSlot(slot.startTime);
                          }}
                          className="flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-400/40 px-1.5 py-0.5 text-[10px] font-black text-amber-300 hover:bg-amber-400/30 transition shadow-sm"
                          title="View waitlist queue"
                        >
                          <Users size={10} />
                          <span>{slot.waitlistCount} Wait</span>
                        </button>
                      )}
                    </div>

                    {/* Middle: Details or Customer Name */}
                    <div className="my-2 min-h-[30px] flex flex-col justify-center">
                      {isVacant && (
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-sm font-black text-white">
                            ₹{slot.price}
                          </span>
                          {isSurged && slot.basePrice && (
                            <span className="text-[10px] text-zinc-500 line-through">
                              ₹{slot.basePrice}
                            </span>
                          )}
                          {isSurged && (
                            <span className="rounded bg-amber-400/20 px-1 text-[9px] font-black text-amber-300 border border-amber-400/30">
                              ⚡{slot.surgeMultiplier}x
                            </span>
                          )}
                        </div>
                      )}

                      {isBooked && (
                        <div>
                          <p className="text-xs font-bold text-sky-200 truncate">
                            {slot.customerName || "Paid Customer"}
                          </p>
                          <p className="text-[10px] text-zinc-400 truncate">
                            {slot.sport || "Turf"} • ₹{slot.amount || slot.price}
                          </p>
                        </div>
                      )}

                      {isPending && (
                        <div>
                          <p className="text-xs font-bold text-amber-200 truncate">
                            {slot.customerName || "Pending Player"}
                          </p>
                          <p className="text-[10px] text-amber-400/80 truncate">
                            Pay at Venue • ₹{slot.amount || slot.price}
                          </p>
                        </div>
                      )}

                      {isBlocked && (
                        <div>
                          <p className="text-xs font-bold text-zinc-400 flex items-center gap-1">
                            <Lock size={11} /> Blocked
                          </p>
                          <p className="text-[10px] text-zinc-500 truncate">
                            {slot.blockReason || "Maintenance"}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Bottom Status Pill */}
                    <div className="mt-auto pt-1 flex items-center justify-between">
                      <span className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold border uppercase tracking-wider ${statusBadgeColor}`}>
                        {isVacant ? "Vacant" : isBooked ? "Confirmed" : isPending ? "Pending" : "Closed"}
                      </span>

                      {isVacant && (
                        <span className="text-[10px] font-bold text-lime-400 opacity-0 group-hover:opacity-100 transition-opacity">
                          + Book
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
