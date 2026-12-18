"use client";
import React from "react";
import {
  X,
  UserPlus,
  Lock,
  Phone,
  MessageSquare,
  Users,
  Check,
  ChevronRight,
  ShieldAlert,
  Flame,
  Zap,
} from "lucide-react";
import type { TimelineSlot } from "@/types";

interface SlotActionDockProps {
  slot: TimelineSlot | null;
  turfName: string;
  selectedDate: string;
  onClose: () => void;
  onOpenWalkIn: () => void;
  onOpenBlock: () => void;
  onOpenWaitlist: (slotTime: string) => void;
  onApproveBooking?: (bookingId: string) => void;
  onRejectBooking?: (bookingId: string) => void;
  actionBusy?: boolean;
}

export function SlotActionDock({
  slot,
  turfName,
  selectedDate,
  onClose,
  onOpenWalkIn,
  onOpenBlock,
  onOpenWaitlist,
  onApproveBooking,
  onRejectBooking,
  actionBusy = false,
}: SlotActionDockProps) {
  if (!slot) return null;

  const isVacant = slot.status === "available";
  const isBooked = slot.status === "booked";
  const isPending = slot.status === "pending";
  const isBlocked = slot.status === "blocked";
  const hasWaitlist = !!(slot.waitlistCount && slot.waitlistCount > 0);
  const isSurged = !!(slot.surgeMultiplier && slot.surgeMultiplier > 1);

  const getWhatsAppLink = (phone?: string, name?: string) => {
    let clean = (phone || "").replace(/[^0-9]/g, "");
    if (clean.length === 10) clean = "91" + clean;
    const msg = encodeURIComponent(
      `Hello ${name || "Customer"}, regarding your reservation for ${turfName} on ${selectedDate} at ${slot.formattedTime}, please let us know if you need any assistance!`
    );
    return `https://wa.me/${clean}?text=${msg}`;
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 lg:pl-72 animate-in slide-in-from-bottom-6 duration-200">
      <div className="mx-auto max-w-7xl px-4 pb-4">
        <div className="relative overflow-hidden rounded-3xl border border-zinc-700/80 bg-zinc-950/95 p-4 sm:p-5 shadow-2xl backdrop-blur-2xl">
          {/* Top highlight bar */}
          <div
            className={`absolute inset-x-0 top-0 h-1 ${
              isVacant
                ? "bg-gradient-to-r from-lime-400 to-emerald-400"
                : isBooked
                ? "bg-gradient-to-r from-sky-400 to-blue-500"
                : isPending
                ? "bg-gradient-to-r from-amber-400 to-orange-400"
                : "bg-zinc-700"
            }`}
          />

          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {/* Slot Info Section */}
            <div className="flex items-start gap-4">
              <div
                className={`flex size-12 shrink-0 items-center justify-center rounded-2xl border text-sm font-black ${
                  isVacant
                    ? "bg-lime-400/10 text-lime-400 border-lime-400/30"
                    : isBooked
                    ? "bg-sky-400/10 text-sky-400 border-sky-400/30"
                    : isPending
                    ? "bg-amber-400/10 text-amber-400 border-amber-400/30"
                    : "bg-zinc-800 text-zinc-400 border-zinc-700"
                }`}
              >
                {slot.startTime}
              </div>

              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-black text-white">
                    {slot.formattedTime}
                  </h3>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-black uppercase tracking-wider border ${
                      isVacant
                        ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/25"
                        : isBooked
                        ? "text-sky-400 bg-sky-500/10 border-sky-500/25"
                        : isPending
                        ? "text-amber-400 bg-amber-500/10 border-amber-500/25"
                        : "text-zinc-400 bg-zinc-800 border-zinc-700"
                    }`}
                  >
                    {isVacant
                      ? "VACANT & BOOKABLE"
                      : isBooked
                      ? "CONFIRMED RESERVATION"
                      : isPending
                      ? "PENDING REVIEW"
                      : "MAINTENANCE BLOCKED"}
                  </span>
                </div>

                {/* Subtitle Details */}
                <p className="text-xs text-zinc-400 truncate">
                  {isVacant ? (
                    isSurged ? (
                      <>
                        <strong className="text-lime-400">₹{slot.price}/hr</strong> • Base ₹{slot.basePrice || slot.price} × {slot.surgeMultiplier}x Surge ({slot.surgeBadge || "High Demand"})
                      </>
                    ) : (
                      <>
                        <strong className="text-lime-400">₹{slot.price}/hr</strong> • Open for walk-in or online customer booking
                      </>
                    )
                  ) : isBooked ? (
                    <>
                      <strong className="text-white">{slot.customerName || "Customer"}</strong> ({slot.sport || "Turf"}) • ID: {slot.bookingDisplayId || slot.bookingId?.slice(-6) || "PAID"}
                    </>
                  ) : isPending ? (
                    <>
                      <strong className="text-amber-300">{slot.customerName || "Customer"}</strong> ({slot.sport || "Turf"}) • Pay at Venue (₹{slot.amount || slot.price})
                    </>
                  ) : (
                    <>Reason: {slot.blockReason || "Maintenance"}</>
                  )}
                </p>
              </div>
            </div>

            {/* Waitlist Alert Bar if Booked Slot has Waitlist */}
            {hasWaitlist && (
              <button
                onClick={() => onOpenWaitlist(slot.startTime)}
                className="flex items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-400/10 hover:bg-amber-400/20 px-4 py-2.5 text-xs text-amber-300 transition shadow-md shadow-amber-400/5 text-left"
              >
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-amber-400" />
                  <span className="font-extrabold">
                    👥 {slot.waitlistCount} Customer(s) Waiting for this Slot
                  </span>
                </div>
                <div className="flex items-center gap-1 font-black text-amber-400">
                  <span>View Queue</span>
                  <ChevronRight size={14} />
                </div>
              </button>
            )}

            {/* Action Buttons Row */}
            <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
              {isVacant && (
                <>
                  <button
                    onClick={onOpenWalkIn}
                    className="flex items-center gap-2 rounded-2xl bg-lime-400 hover:bg-lime-300 px-5 py-2.5 text-xs font-black text-zinc-950 transition shadow-lg shadow-lime-400/20"
                  >
                    <UserPlus size={15} />
                    <span>+ Book Walk-in (₹{slot.price})</span>
                  </button>

                  <button
                    onClick={onOpenBlock}
                    className="flex items-center gap-2 rounded-2xl border border-zinc-700 bg-zinc-800/80 hover:bg-zinc-700 px-4 py-2.5 text-xs font-bold text-zinc-300 hover:text-white transition"
                  >
                    <Lock size={14} />
                    <span>Block Slot</span>
                  </button>
                </>
              )}

              {isBooked && slot.customerPhone && (
                <>
                  <a
                    href={`tel:${slot.customerPhone.replace(/[^0-9+]/g, "")}`}
                    className="flex items-center gap-1.5 rounded-2xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-zinc-700 transition shadow-sm"
                  >
                    <Phone size={14} className="text-zinc-300" />
                    <span>Call Customer</span>
                  </a>

                  <a
                    href={getWhatsAppLink(slot.customerPhone, slot.customerName)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-xs font-bold transition shadow-md shadow-emerald-600/20"
                  >
                    <MessageSquare size={14} />
                    <span>WhatsApp</span>
                  </a>
                </>
              )}

              {isPending && slot.bookingId && (
                <>
                  <button
                    onClick={() => onApproveBooking && onApproveBooking(slot.bookingId!)}
                    disabled={actionBusy}
                    className="flex items-center gap-1.5 rounded-2xl bg-lime-400 hover:bg-lime-300 px-4 py-2.5 text-xs font-black text-zinc-950 transition shadow-md shadow-lime-400/20 disabled:opacity-50"
                  >
                    <Check size={15} />
                    <span>Accept</span>
                  </button>

                  <button
                    onClick={() => onRejectBooking && onRejectBooking(slot.bookingId!)}
                    disabled={actionBusy}
                    className="flex items-center gap-1.5 rounded-2xl bg-red-500 hover:bg-red-600 text-white px-4 py-2.5 text-xs font-bold transition disabled:opacity-50"
                  >
                    <X size={15} />
                    <span>Reject</span>
                  </button>

                  {slot.customerPhone && (
                    <a
                      href={`tel:${slot.customerPhone.replace(/[^0-9+]/g, "")}`}
                      className="rounded-2xl border border-zinc-700 bg-zinc-800 p-2.5 text-zinc-300 hover:text-white transition"
                      title="Call Customer"
                    >
                      <Phone size={14} />
                    </a>
                  )}
                </>
              )}

              {/* Close Button */}
              <button
                onClick={onClose}
                className="rounded-2xl border border-zinc-800 bg-zinc-900 p-2.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition"
                title="Dismiss details"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
