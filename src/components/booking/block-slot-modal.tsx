"use client";
import React, { useState } from "react";
import { X, Lock, AlertTriangle, ShieldCheck } from "lucide-react";
import type { TimelineSlot } from "@/types";
import { ownerService } from "@/services/owner.service";
import { toast } from "sonner";

interface BlockSlotModalProps {
  open: boolean;
  slot: TimelineSlot | null;
  selectedDate: string;
  turfId: string;
  turfName: string;
  onClose: () => void;
  onSuccess: () => void;
}

const DEFAULT_REASONS = [
  "Rain / Wet Turf",
  "Floodlight Repair",
  "Pitch Maintenance",
  "Owner Practice",
  "Private Tournament",
  "Other",
];

export function BlockSlotModal({
  open,
  slot,
  selectedDate,
  turfId,
  turfName,
  onClose,
  onSuccess,
}: BlockSlotModalProps) {
  const [selectedReason, setSelectedReason] = useState(DEFAULT_REASONS[0]);
  const [customReason, setCustomReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open || !slot) return null;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalReason =
      selectedReason === "Other" && customReason.trim()
        ? customReason.trim()
        : selectedReason;

    try {
      setSubmitting(true);
      await ownerService.createMaintenanceBlock({
        turfId,
        startDate: selectedDate,
        endDate: selectedDate,
        reason: `${finalReason} (${slot.formattedTime})`,
      });
      toast.success(`Slot blocked for maintenance (${finalReason})`);
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || "Failed to block slot");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-6 py-5 bg-zinc-900/40">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Lock size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Block Slot for Maintenance</h2>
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

        {/* Form */}
        <form onSubmit={handleConfirm} className="p-6 space-y-4">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              TARGET SLOT WINDOW
            </span>
            <p className="text-base font-bold text-white mt-0.5">
              {slot.formattedTime}
            </p>
            <p className="text-xs text-zinc-400 mt-1">
              Blocking will prevent customers and online players from reserving this slot.
            </p>
          </div>

          {/* Reason Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Select Maintenance Reason
            </label>
            <div className="space-y-1.5">
              {DEFAULT_REASONS.map((reason) => (
                <button
                  type="button"
                  key={reason}
                  onClick={() => setSelectedReason(reason)}
                  className={`w-full flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-semibold transition border text-left ${
                    selectedReason === reason
                      ? "border-amber-400/50 bg-amber-400/10 text-amber-300"
                      : "border-zinc-800/80 bg-zinc-900/30 text-zinc-400 hover:text-white hover:border-zinc-700"
                  }`}
                >
                  <span>{reason}</span>
                  {selectedReason === reason && (
                    <span className="size-2 rounded-full bg-amber-400" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {selectedReason === "Other" && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Custom Reason Details
              </label>
              <input
                type="text"
                required
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="e.g. Grass reseeding / turf inspection"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-400/60 transition"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-2xl border border-zinc-700 bg-zinc-800 py-3 text-sm font-semibold text-zinc-300 hover:text-white transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-2xl bg-amber-400 hover:bg-amber-300 py-3 text-sm font-black text-zinc-950 transition shadow-lg shadow-amber-400/20 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <div className="size-4 animate-spin rounded-full border-2 border-zinc-950 border-t-transparent" />
                  <span>Applying Block...</span>
                </>
              ) : (
                <>
                  <Lock size={15} />
                  <span>Confirm Block</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
