"use client";
import React, { useState, useEffect } from "react";
import { X, UserPlus, Zap, Flame, Phone, User, Activity, FileText } from "lucide-react";
import type { TimelineSlot } from "@/types";
import { ownerService } from "@/services/owner.service";
import { toast } from "sonner";

interface WalkInModalProps {
  open: boolean;
  slot: TimelineSlot | null;
  selectedDate: string;
  turfId: string;
  turfName: string;
  onClose: () => void;
  onSuccess: () => void;
}

const SPORTS_OPTIONS = ["Football", "Cricket", "Badminton", "Tennis", "Basketball", "Pickleball"];

export function WalkInModal({
  open,
  slot,
  selectedDate,
  turfId,
  turfName,
  onClose,
  onSuccess,
}: WalkInModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [selectedSport, setSelectedSport] = useState("Football");
  const [amount, setAmount] = useState(String(slot?.price || 800));
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && slot) {
      setCustomerName("");
      setCustomerPhone("");
      setSelectedSport(slot.sport || "Football");
      setAmount(String(slot.price || 800));
      setNotes("");
      setSubmitting(false);
    }
  }, [open, slot]);

  if (!open || !slot) return null;

  const isSurged = !!(slot.surgeMultiplier && slot.surgeMultiplier > 1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      toast.error("Please enter the customer name.");
      return;
    }
    const cleanPhone = customerPhone.replace(/[^0-9]/g, "");
    if (cleanPhone.length < 10) {
      toast.error("Please enter a valid 10-digit customer mobile number.");
      return;
    }

    try {
      setSubmitting(true);
      await ownerService.createWalkIn({
        turfId,
        bookingDate: selectedDate,
        startTime: slot.startTime,
        endTime: slot.endTime,
        durationMins: 60,
        paymentType: "FULL_CASH",
        notes: `Walk-in: ${customerName.trim()} (${cleanPhone}). Sport: ${selectedSport}. ${notes.trim()}`.trim(),
      });
      toast.success(`Walk-in confirmed for ${customerName.trim()}!`);
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || "Failed to create walk-in reservation");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-6 py-5 bg-zinc-900/40">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-lime-400/10 text-lime-400 border border-lime-400/20">
              <UserPlus size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Create Walk-in Booking</h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {turfName} • {selectedDate}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Dynamic Surge Banner Notice */}
        {isSurged && (
          <div className="border-b border-amber-500/30 bg-amber-950/25 px-6 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Flame size={16} className="text-amber-400 shrink-0" />
              <p className="text-xs font-semibold text-amber-300 truncate">
                ⚡ Dynamic Surge Active ({slot.surgeMultiplier}x): Standard rate is ₹{slot.basePrice || 800} • {slot.surgeBadge || "High Demand"}
              </p>
            </div>
            <span className="shrink-0 text-xs text-zinc-400 line-through">
              ₹{slot.basePrice}
            </span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Slot Highlight */}
          <div className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                RESERVED TIME WINDOW
              </span>
              <p className="text-base font-bold text-white mt-0.5">
                {slot.formattedTime}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                LIVE SURGE RATE
              </span>
              <p className="text-lg font-black text-lime-400 mt-0.5">
                ₹{amount}
              </p>
            </div>
          </div>

          {/* Customer Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <User size={14} /> Customer Full Name *
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Ramesh Kumar"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-lime-400/60 transition"
            />
          </div>

          {/* Customer Phone */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Phone size={14} /> Mobile Number (10 digits) *
            </label>
            <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 focus-within:border-lime-400/60 transition">
              <span className="text-sm font-semibold text-zinc-500 mr-2">+91</span>
              <input
                type="tel"
                required
                maxLength={10}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value.replace(/[^0-9]/g, ""))}
                placeholder="9876543210"
                className="w-full bg-transparent text-sm text-white placeholder-zinc-500 outline-none"
              />
            </div>
          </div>

          {/* Sport Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Activity size={14} /> Select Sport
            </label>
            <div className="flex flex-wrap gap-2">
              {SPORTS_OPTIONS.map((sport) => (
                <button
                  type="button"
                  key={sport}
                  onClick={() => setSelectedSport(sport)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    selectedSport === sport
                      ? "bg-lime-400 text-zinc-950 shadow-md shadow-lime-400/20"
                      : "bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
                  }`}
                >
                  {sport}
                </button>
              ))}
            </div>
          </div>

          {/* Optional Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <FileText size={14} /> Optional Booking Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Paid full cash advance at venue desk"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-lime-400/60 transition"
            />
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-2xl bg-lime-400 hover:bg-lime-300 py-3.5 text-sm font-black text-zinc-950 transition shadow-lg shadow-lime-400/20 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <div className="size-4 animate-spin rounded-full border-2 border-zinc-950 border-t-transparent" />
                  <span>Locking in Booking...</span>
                </>
              ) : (
                <>
                  <UserPlus size={16} />
                  <span>Confirm Walk-in Booking (₹{amount})</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
