"use client";
import React, { useState } from "react";
import { X, Users, Phone, MessageSquare, Clock, ShieldCheck, CheckCircle, AlertTriangle } from "lucide-react";
import type { WaitlistEntry } from "@/types";

interface WaitlistQueueModalProps {
  open: boolean;
  turfName: string;
  selectedDate: string;
  selectedSlotTime?: string | null;
  entries: WaitlistEntry[];
  loading?: boolean;
  onClose: () => void;
  onRefresh?: () => void;
}

export function WaitlistQueueModal({
  open,
  turfName,
  selectedDate,
  selectedSlotTime,
  entries,
  loading = false,
  onClose,
  onRefresh,
}: WaitlistQueueModalProps) {
  const [activeFilter, setActiveFilter] = useState<string | null>(selectedSlotTime || null);

  if (!open) return null;

  // Filter slots
  const filtered = activeFilter
    ? entries.filter((e) => e.startTime === activeFilter)
    : entries;

  // Unique slot times in waitlist
  const uniqueSlotTimes = Array.from(new Set(entries.map((e) => e.startTime))).sort();

  const getWhatsAppLink = (entry: WaitlistEntry) => {
    let phone = (entry.customerPhone || "").replace(/[^0-9]/g, "");
    if (phone.length === 10) phone = "91" + phone;
    const msg = encodeURIComponent(
      `Hello ${entry.customerName || "Customer"}, regarding your waitlist request for ${turfName} on ${selectedDate} at ${entry.startTime || "your preferred slot"}, we have an open slot available! Would you like to confirm your booking?`
    );
    return `https://wa.me/${phone}?text=${msg}`;
  };

  const formatJoinedTime = (isoString?: string) => {
    if (!isoString) return "";
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-6 py-5 bg-zinc-900/40">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Users size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">Waitlist Queue Manager</h2>
                <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold text-amber-400 border border-amber-400/30">
                  {entries.length} Waiting
                </span>
              </div>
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

        {/* Operational Notice Banner */}
        <div className="border-b border-zinc-800/50 bg-amber-950/20 px-6 py-3">
          <p className="text-xs text-amber-300/90 leading-relaxed">
            💡 <strong>Pro-Tip:</strong> Contact waiting players to fill alternate vacant hours or claim cancellations. Waitlist position #1 holds priority booking for 10 minutes upon release.
          </p>
        </div>

        {/* Filter Pills */}
        {uniqueSlotTimes.length > 1 && (
          <div className="flex items-center gap-2 border-b border-zinc-800/80 px-6 py-3 overflow-x-auto">
            <button
              onClick={() => setActiveFilter(null)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                !activeFilter
                  ? "bg-amber-400 text-zinc-950 shadow-md shadow-amber-400/20"
                  : "bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
              }`}
            >
              All Slots ({entries.length})
            </button>
            {uniqueSlotTimes.map((time) => {
              const count = entries.filter((e) => e.startTime === time).length;
              return (
                <button
                  key={time}
                  onClick={() => setActiveFilter(time)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    activeFilter === time
                      ? "bg-amber-400 text-zinc-950 shadow-md shadow-amber-400/20"
                      : "bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
                  }`}
                >
                  {time} ({count})
                </button>
              );
            })}
          </div>
        )}

        {/* Queue List Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-zinc-500">
              <div className="size-8 animate-spin rounded-full border-2 border-amber-400 border-t-transparent" />
              <p className="mt-3 text-xs">Fetching live waitlist queue...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex size-14 items-center justify-center rounded-3xl bg-zinc-900 border border-zinc-800 text-zinc-600 mb-3">
                <Users size={24} />
              </div>
              <h3 className="text-sm font-bold text-white">No active waitlist</h3>
              <p className="text-xs text-zinc-500 mt-1 max-w-xs">
                There are no customer waitlist inquiries for the selected slot and date.
              </p>
            </div>
          ) : (
            filtered.map((entry, index) => {
              const pos = entry.position || index + 1;
              const isFirst = pos === 1;
              const isHold = entry.status === "NOTIFIED";
              const isClaimed = entry.status === "CLAIMED";
              const isExpired = entry.status === "EXPIRED";

              return (
                <div
                  key={entry.id || index}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border p-4 transition-all ${
                    isHold
                      ? "border-emerald-500/40 bg-emerald-950/20 shadow-lg shadow-emerald-500/5"
                      : isFirst
                      ? "border-amber-500/40 bg-amber-950/15"
                      : "border-zinc-800/80 bg-zinc-900/40 hover:border-zinc-700"
                  }`}
                >
                  {/* Left: Position & Player Info */}
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-2xl font-black text-sm border ${
                        isFirst
                          ? "bg-amber-400 text-zinc-950 border-amber-300 shadow-md shadow-amber-400/20"
                          : "bg-zinc-800 text-zinc-300 border-zinc-700"
                      }`}
                    >
                      #{pos}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-white text-sm truncate">
                          {entry.customerName || "Customer"}
                        </span>
                        {/* Status Badge */}
                        {isHold ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-bold text-emerald-400 animate-pulse">
                            <Clock size={10} /> 10m Hold Active
                          </span>
                        ) : isClaimed ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 text-[11px] font-bold text-sky-400">
                            <CheckCircle size={10} /> Claimed
                          </span>
                        ) : isExpired ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-[11px] font-bold text-zinc-400">
                            Expired
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[11px] font-bold text-amber-400">
                            Waiting in Queue
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs text-zinc-400 flex-wrap">
                        {entry.customerPhone && (
                          <span className="font-mono text-zinc-300">
                            +91 {entry.customerPhone.slice(-10)}
                          </span>
                        )}
                        <span>•</span>
                        <span className="font-semibold text-lime-400">
                          Slot {entry.startTime} - {entry.endTime}
                        </span>
                        {entry.createdAt && (
                          <>
                            <span>•</span>
                            <span className="text-zinc-500">
                              Joined {formatJoinedTime(entry.createdAt)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Quick Action Buttons */}
                  <div className="flex items-center gap-2 shrink-0">
                    {entry.customerPhone && (
                      <>
                        <a
                          href={`tel:${entry.customerPhone.replace(/[^0-9+]/g, "")}`}
                          className="flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800/80 px-3.5 py-2 text-xs font-bold text-white hover:bg-zinc-700 hover:border-zinc-600 transition shadow-sm"
                          title="Call Player"
                        >
                          <Phone size={14} className="text-zinc-300" />
                          <span>Call</span>
                        </a>

                        <a
                          href={getWhatsAppLink(entry)}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 text-xs font-bold transition shadow-md shadow-emerald-600/20"
                          title="Message on WhatsApp"
                        >
                          <MessageSquare size={14} />
                          <span>WhatsApp</span>
                        </a>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-zinc-800/80 bg-zinc-900/40 px-6 py-4">
          <span className="text-xs text-zinc-500">
            Total Inquiries: <strong className="text-zinc-300">{entries.length}</strong>
          </span>
          <div className="flex items-center gap-2">
            {onRefresh && (
              <button
                onClick={onRefresh}
                className="rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white transition"
              >
                Refresh Queue
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-xl bg-zinc-800 hover:bg-zinc-700 px-4 py-1.5 text-xs font-bold text-white transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
