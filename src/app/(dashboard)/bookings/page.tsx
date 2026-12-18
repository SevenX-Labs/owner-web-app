"use client";
import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  CalendarDays,
  Clock3,
  Search,
  SlidersHorizontal,
  UserX,
  XCircle,
  Zap,
  LayoutGrid,
  List,
  Calendar,
  RotateCw,
  Building2,
  ChevronDown,
} from "lucide-react";
import { ownerService } from "@/services/owner.service";
import type {
  Booking,
  Turf,
  TurfAvailability,
  WaitlistEntry,
  TimelineSlot,
} from "@/types";
import { BookingTable } from "@/components/booking/booking-table";
import { StatCard } from "@/components/dashboard/stat-card";
import { ErrorState, Skeleton } from "@/components/ui/states";
import { RadarBanner } from "@/components/booking/radar-banner";
import { VisualSlotGrid } from "@/components/booking/visual-slot-grid";
import { SlotActionDock } from "@/components/booking/slot-action-dock";
import { WaitlistQueueModal } from "@/components/booking/waitlist-queue-modal";
import { WalkInModal } from "@/components/booking/walk-in-modal";
import { BlockSlotModal } from "@/components/booking/block-slot-modal";
import { toast } from "sonner";

function getLocalDateISO(d = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatTime12H(time24: string): string {
  if (!time24) return "";
  const [hStr, mStr = "00"] = time24.split(":");
  let h = parseInt(hStr, 10);
  const ampm = h >= 12 ? "PM" : "AM";
  if (h === 0) h = 12;
  else if (h > 12) h -= 12;
  return `${h}:${mStr} ${ampm}`;
}

export default function Bookings() {
  // Top View Toggle: "cockpit" (Visual Schedule & Surge Cockpit) or "list" (Traditional Reservations Table)
  const [viewMode, setViewMode] = useState<"cockpit" | "list">("cockpit");

  // Traditional Bookings State
  const [items, setItems] = useState<Booking[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState("");

  // Cockpit State
  const [turfs, setTurfs] = useState<Turf[]>([]);
  const [selectedTurfId, setSelectedTurfId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>(getLocalDateISO());
  const [availability, setAvailability] = useState<TurfAvailability | null>(null);
  const [ownerBookings, setOwnerBookings] = useState<Booking[]>([]);
  const [waitlistEntries, setWaitlistEntries] = useState<WaitlistEntry[]>([]);
  const [loadingCockpit, setLoadingCockpit] = useState(true);
  const [cockpitError, setCockpitError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Slot Selection & Modals
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [walkInModalOpen, setWalkInModalOpen] = useState(false);
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [waitlistModalOpen, setWaitlistModalOpen] = useState(false);
  const [waitlistFilterSlot, setWaitlistFilterSlot] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  // 1. Fetch Owner Turfs & All Bookings List
  useEffect(() => {
    // Fetch all bookings for the table
    ownerService
      .bookings()
      .then((r) => setItems((r.data || r || []) as Booking[]))
      .catch((e) => setListError(e.message))
      .finally(() => setLoadingList(false));

    // Fetch turfs for cockpit dropdown
    ownerService
      .turfs()
      .then((r) => {
        const list = (r.data || r || []) as Turf[];
        setTurfs(list);
        if (list.length > 0 && !selectedTurfId) {
          setSelectedTurfId(list[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const selectedTurf = useMemo(() => {
    return turfs.find((t) => t.id === selectedTurfId) || turfs[0] || null;
  }, [turfs, selectedTurfId]);

  // 2. Fetch Availability, Filtered Bookings, and Waitlist for Selected Turf & Date
  const fetchCockpitData = useCallback(
    async (isManualRefresh = false) => {
      if (!selectedTurfId) return;

      if (!isManualRefresh) {
        setLoadingCockpit(true);
      } else {
        setRefreshing(true);
      }
      setCockpitError("");

      try {
        const [availRes, bookingsRes, waitlistRes] = await Promise.all([
          ownerService.availability(selectedTurfId, selectedDate).catch((e) => {
            console.warn("Availability API error:", e);
            return null;
          }),
          ownerService
            .bookingsFiltered({ date: selectedDate })
            .catch(() => ({ data: [] })),
          ownerService
            .waitlist(selectedTurfId, selectedDate)
            .catch(() => ({ data: [] })),
        ]);

        if (availRes) {
          const availData = (availRes.data || availRes) as TurfAvailability;
          setAvailability(availData);
        }

        const bList = (bookingsRes.data || bookingsRes || []) as Booking[];
        setOwnerBookings(bList);

        const wList = (waitlistRes.data || waitlistRes || []) as WaitlistEntry[];
        setWaitlistEntries(wList);
      } catch (err: any) {
        setCockpitError(err.message || "Failed to load operational schedule");
      } finally {
        setLoadingCockpit(false);
        setRefreshing(false);
      }
    },
    [selectedTurfId, selectedDate]
  );

  useEffect(() => {
    if (selectedTurfId) {
      fetchCockpitData();
    }
  }, [selectedTurfId, selectedDate, fetchCockpitData]);

  // 3. Compute Hourly Slots for Visual Grid
  const allSlots: TimelineSlot[] = useMemo(() => {
    if (!availability && loadingCockpit) return [];

    const openTime = availability?.openTime || (selectedTurf as any)?.openTime || "06:00";
    const closeTime = availability?.closeTime || (selectedTurf as any)?.closeTime || "24:00";

    const [openH] = openTime.split(":").map((v: string) => parseInt(v, 10));
    let [closeH] = closeTime.split(":").map((v: string) => parseInt(v, 10));
    if (closeH === 0 || closeH < openH) closeH = 24;

    const dayPrice =
      availability?.pricing?.dayPrice || (selectedTurf as any)?.weekdayDayPrice || 800;
    const nightPrice =
      availability?.pricing?.nightPrice || (selectedTurf as any)?.weekdayNightPrice || 1200;

    const list: TimelineSlot[] = [];

    for (let h = openH; h < closeH; h++) {
      const startStr = `${String(h).padStart(2, "0")}:00`;
      const endStr = `${String(h + 1).padStart(2, "0")}:00`;
      const slotId = `slot_${startStr.replace(":", "")}_${endStr.replace(":", "")}`;

      let slotPrice = dayPrice;
      if (h >= 17 && h < 21) {
        slotPrice = Math.round(nightPrice * 1.1);
      } else if (h >= 21) {
        slotPrice = nightPrice;
      } else if (h >= 12 && h < 17) {
        slotPrice = Math.round(dayPrice * 0.9);
      }

      const isNight = h >= 18;

      // Match dynamic pricing from backend
      const matchedPricing = availability?.slotPricing?.find(
        (sp) => sp.startTime === startStr
      );
      const finalSlotPrice = matchedPricing?.finalPrice ?? slotPrice;
      const baseSlotPrice = matchedPricing?.basePrice ?? slotPrice;
      const surgeMultiplier = matchedPricing?.surgeMultiplier ?? 1.0;
      const surgeBadge = matchedPricing?.badge ?? null;
      const waitlistCount = matchedPricing?.waitlistCount ?? 0;
      const isWaitlistAvailable = matchedPricing?.isWaitlistAvailable ?? false;

      // Match reservations
      const matchedBooking = ownerBookings.find((b) => {
        if (!b.startTime || !b.endTime) return false;
        return b.startTime < endStr && b.endTime > startStr;
      });

      const matchedAvail = availability?.bookedSlots?.find((s) => {
        return s.startTime < endStr && s.endTime > startStr;
      });

      if (availability?.underMaintenance) {
        list.push({
          id: slotId,
          startTime: startStr,
          endTime: endStr,
          formattedTime: `${formatTime12H(startStr)} - ${formatTime12H(endStr)}`,
          status: "blocked",
          price: finalSlotPrice,
          basePrice: baseSlotPrice,
          surgeMultiplier,
          surgeBadge,
          waitlistCount,
          isWaitlistAvailable,
          isNight,
          blockReason: availability?.maintenanceReason || "MAINTENANCE",
        });
      } else if (matchedBooking) {
        const bStatus = String(
          matchedBooking.bookingStatus || matchedBooking.status || ""
        ).toUpperCase();
        const isPending =
          bStatus === "PENDING_APPROVAL" ||
          bStatus === "PENDING" ||
          (matchedBooking.paymentMethod === "PAY_AT_TURF" && bStatus !== "CONFIRMED");

        list.push({
          id: slotId,
          startTime: startStr,
          endTime: endStr,
          formattedTime: `${formatTime12H(startStr)} - ${formatTime12H(endStr)}`,
          status: isPending ? "pending" : "booked",
          price: finalSlotPrice,
          basePrice: baseSlotPrice,
          surgeMultiplier,
          surgeBadge,
          waitlistCount,
          isWaitlistAvailable,
          isNight,
          bookingId: matchedBooking.id,
          bookingDisplayId: matchedBooking.displayId,
          customerName: matchedBooking.userName || "Customer",
          customerPhone: matchedBooking.userPhone,
          sport: matchedBooking.sport || "Turf",
          amount: matchedBooking.totalAmount || matchedBooking.amount || finalSlotPrice,
          paymentStatus: matchedBooking.paymentStatus,
          paymentMethod: matchedBooking.paymentMethod,
          bookingStatus: matchedBooking.bookingStatus || matchedBooking.status,
          notes: (matchedBooking as any).notes,
        });
      } else if (matchedAvail) {
        if (matchedAvail.isExpired) {
          list.push({
            id: slotId,
            startTime: startStr,
            endTime: endStr,
            formattedTime: `${formatTime12H(startStr)} - ${formatTime12H(endStr)}`,
            status: "blocked",
            price: slotPrice,
            isNight,
            blockReason: "CLOSED",
          });
        } else {
          list.push({
            id: slotId,
            startTime: startStr,
            endTime: endStr,
            formattedTime: `${formatTime12H(startStr)} - ${formatTime12H(endStr)}`,
            status: "booked",
            price: slotPrice,
            isNight,
            customerName: "Reserved Slot",
            bookingDisplayId: "#TRF-RES",
            amount: slotPrice,
            paymentStatus: "PAID",
          });
        }
      } else {
        list.push({
          id: slotId,
          startTime: startStr,
          endTime: endStr,
          formattedTime: `${formatTime12H(startStr)} - ${formatTime12H(endStr)}`,
          status: "available",
          price: finalSlotPrice,
          basePrice: baseSlotPrice,
          surgeMultiplier,
          surgeBadge,
          waitlistCount,
          isWaitlistAvailable,
          isNight,
        });
      }
    }

    return list;
  }, [availability, loadingCockpit, selectedTurf, ownerBookings]);

  // Selected slot object
  const selectedSlot = useMemo(() => {
    return allSlots.find((s) => s.id === selectedSlotId) || null;
  }, [allSlots, selectedSlotId]);

  // Compute Cockpit Radar KPIs
  const cockpitKpis = useMemo(() => {
    const eveningSlots = allSlots.filter((s) => {
      const h = parseInt(s.startTime.split(":")[0], 10);
      return h >= 18 && h < 24;
    });

    const eveningBooked = eveningSlots.filter((s) => s.status !== "available").length;
    const eveningTotal = eveningSlots.length || 6;
    const computedClusterPercent =
      availability?.clusterOccupancyPercent ??
      (eveningTotal > 0 ? Math.round((eveningBooked / eveningTotal) * 100) : 0);

    const maxSurge = Math.max(
      1.0,
      ...allSlots.map((s) => s.surgeMultiplier || 1.0)
    );

    return {
      clusterOccupancyPercent: computedClusterPercent,
      eveningBookedCount: eveningBooked,
      eveningTotalCount: eveningTotal,
      maxSurgeMultiplier: maxSurge,
      totalWaitlistCount: waitlistEntries.length,
    };
  }, [allSlots, availability, waitlistEntries]);

  // Handle Approve / Reject Booking from Dock
  const handleApprove = async (id: string) => {
    try {
      setActionBusy(true);
      await ownerService.approve(id);
      toast.success("Booking approved successfully!");
      fetchCockpitData(true);
    } catch (e: any) {
      toast.error(e.response?.data?.message || e.message || "Failed to approve booking");
    } finally {
      setActionBusy(false);
    }
  };

  const handleReject = async (id: string) => {
    try {
      setActionBusy(true);
      await ownerService.reject(id);
      toast.success("Booking rejected");
      fetchCockpitData(true);
    } catch (e: any) {
      toast.error(e.response?.data?.message || e.message || "Failed to reject booking");
    } finally {
      setActionBusy(false);
    }
  };

  // Traditional List Stats
  const stats = useMemo(() => {
    const total = items.length;
    const noShow = items.filter((b) => {
      const s = (b.status || b.bookingStatus || "").toLowerCase();
      return s.includes("no_show") || s.includes("no show");
    }).length;
    const pending = items.filter((b) => {
      const s = (b.status || b.bookingStatus || "").toLowerCase();
      return s.includes("pending");
    }).length;
    const cancelled = items.filter((b) => {
      const s = (b.status || b.bookingStatus || "").toLowerCase();
      return s.includes("cancel") || s.includes("reject");
    }).length;

    return { total, noShow, pending, cancelled };
  }, [items]);

  const listResult = useMemo(
    () =>
      items.filter((b) => {
        const text =
          `${b.userName || ""} ${b.userPhone || ""} ${b.id} ${b.turf?.name || ""}`.toLowerCase();
        return (
          text.includes(q.toLowerCase()) &&
          (!status ||
            (b.status || b.bookingStatus || "").toLowerCase() === status)
        );
      }),
    [items, q, status]
  );

  // Quick Date Chips
  const dateChips = useMemo(() => {
    const today = new Date();
    const list = [];
    for (let i = 0; i < 4; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const iso = getLocalDateISO(d);
      let label = "Today";
      if (i === 1) label = "Tomorrow";
      else if (i === 2) label = "+2 Days";
      else if (i === 3) label = "+3 Days";

      const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
      const dayNum = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      list.push({ iso, label, display: `${label} (${dayName}, ${dayNum})` });
    }
    return list;
  }, []);

  return (
    <div className="space-y-6 pb-28">
      {/* Top Header & View Mode Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-widest text-lime-400 uppercase">
            OPERATIONAL COCKPIT & BOOKINGS
          </p>
          <h1 className="mt-1 text-3xl font-black text-white">Turf Operations</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Monitor real-time demand surge, inspect waitlists, and manage reservations.
          </p>
        </div>

        {/* View Mode Segmented Pill */}
        <div className="flex items-center rounded-2xl border border-zinc-800 bg-zinc-900/90 p-1.5 shadow-lg">
          <button
            onClick={() => setViewMode("cockpit")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition ${
              viewMode === "cockpit"
                ? "bg-lime-400 text-zinc-950 shadow-md shadow-lime-400/20"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Zap size={15} />
            <span>Operational Cockpit</span>
          </button>

          <button
            onClick={() => setViewMode("list")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition ${
              viewMode === "list"
                ? "bg-lime-400 text-zinc-950 shadow-md shadow-lime-400/20"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <List size={15} />
            <span>Reservations Table ({items.length})</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: OPERATIONAL COCKPIT (VISUAL GRID & SURGE) */}
      {viewMode === "cockpit" && (
        <div className="space-y-6">
          {/* Cockpit Filter Bar: Venue Selector, Date Picker, Refresh Button */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between rounded-3xl border border-zinc-800/80 bg-zinc-950/60 p-4">
            {/* Left: Venue Selector */}
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-300">
                <Building2 size={18} />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
                  ACTIVE VENUE
                </span>
                {turfs.length > 1 ? (
                  <select
                    value={selectedTurfId}
                    onChange={(e) => {
                      setSelectedSlotId(null);
                      setSelectedTurfId(e.target.value);
                    }}
                    className="bg-transparent text-sm font-bold text-white outline-none cursor-pointer hover:text-lime-400 transition"
                  >
                    {turfs.map((t) => (
                      <option key={t.id} value={t.id} className="bg-zinc-900 text-white">
                        {t.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="text-sm font-bold text-white truncate block">
                    {selectedTurf?.name || "Greenfield Arena"}
                  </span>
                )}
              </div>
            </div>

            {/* Middle: Date Selection Chips + Date Picker */}
            <div className="flex flex-wrap items-center gap-2">
              {dateChips.map((chip) => (
                <button
                  key={chip.iso}
                  onClick={() => {
                    setSelectedSlotId(null);
                    setSelectedDate(chip.iso);
                  }}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition border ${
                    selectedDate === chip.iso
                      ? "border-lime-400 bg-lime-400 text-zinc-950 shadow-md shadow-lime-400/20"
                      : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-white hover:border-zinc-700"
                  }`}
                >
                  {chip.label}
                </button>
              ))}

              {/* Native Date Input */}
              <label className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-xs font-bold text-zinc-300 hover:border-zinc-700 cursor-pointer transition">
                <Calendar size={14} className="text-zinc-500" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    if (e.target.value) {
                      setSelectedSlotId(null);
                      setSelectedDate(e.target.value);
                    }
                  }}
                  className="bg-transparent text-xs text-white outline-none cursor-pointer"
                />
              </label>

              {/* Refresh Button */}
              <button
                onClick={() => fetchCockpitData(true)}
                disabled={refreshing}
                className="flex size-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/80 text-zinc-400 hover:text-white hover:border-zinc-700 transition"
                title="Refresh live availability"
              >
                <RotateCw size={15} className={refreshing ? "animate-spin text-lime-400" : ""} />
              </button>
            </div>
          </div>

          {/* Dynamic Surge & Occupancy Radar Banner */}
          <RadarBanner
            clusterOccupancyPercent={cockpitKpis.clusterOccupancyPercent}
            eveningBookedCount={cockpitKpis.eveningBookedCount}
            eveningTotalCount={cockpitKpis.eveningTotalCount}
            maxSurgeMultiplier={cockpitKpis.maxSurgeMultiplier}
            totalWaitlistCount={cockpitKpis.totalWaitlistCount}
            onOpenWaitlist={() => {
              setWaitlistFilterSlot(null);
              setWaitlistModalOpen(true);
            }}
          />

          {cockpitError && <ErrorState message={cockpitError} />}

          {/* BookMyShow-Style Visual Slot Grid */}
          {loadingCockpit ? (
            <div className="space-y-4">
              <Skeleton className="h-44 rounded-3xl" />
              <Skeleton className="h-44 rounded-3xl" />
            </div>
          ) : (
            <VisualSlotGrid
              slots={allSlots}
              selectedSlotId={selectedSlotId}
              onSelectSlot={(slot) => setSelectedSlotId(slot.id)}
              onOpenWaitlistForSlot={(slotTime) => {
                setWaitlistFilterSlot(slotTime);
                setWaitlistModalOpen(true);
              }}
            />
          )}

          {/* Sticky Bottom Action Dock for Selected Slot */}
          <SlotActionDock
            slot={selectedSlot}
            turfName={selectedTurf?.name || "Turf"}
            selectedDate={selectedDate}
            onClose={() => setSelectedSlotId(null)}
            onOpenWalkIn={() => setWalkInModalOpen(true)}
            onOpenBlock={() => setBlockModalOpen(true)}
            onOpenWaitlist={(slotTime) => {
              setWaitlistFilterSlot(slotTime);
              setWaitlistModalOpen(true);
            }}
            onApproveBooking={handleApprove}
            onRejectBooking={handleReject}
            actionBusy={actionBusy}
          />

          {/* Modals */}
          <WaitlistQueueModal
            open={waitlistModalOpen}
            turfName={selectedTurf?.name || "Turf"}
            selectedDate={selectedDate}
            selectedSlotTime={waitlistFilterSlot}
            entries={waitlistEntries}
            onClose={() => setWaitlistModalOpen(false)}
            onRefresh={() => fetchCockpitData(true)}
          />

          <WalkInModal
            open={walkInModalOpen}
            slot={selectedSlot}
            selectedDate={selectedDate}
            turfId={selectedTurf?.id || ""}
            turfName={selectedTurf?.name || "Turf"}
            onClose={() => setWalkInModalOpen(false)}
            onSuccess={() => fetchCockpitData(true)}
          />

          <BlockSlotModal
            open={blockModalOpen}
            slot={selectedSlot}
            selectedDate={selectedDate}
            turfId={selectedTurf?.id || ""}
            turfName={selectedTurf?.name || "Turf"}
            onClose={() => setBlockModalOpen(false)}
            onSuccess={() => fetchCockpitData(true)}
          />
        </div>
      )}

      {/* VIEW 2: TRADITIONAL RESERVATIONS TABLE */}
      {viewMode === "list" && (
        <div className="space-y-6">
          {/* Stat Cards Section */}
          {loadingList ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((x) => (
                <Skeleton key={x} className="h-28 rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Total Bookings"
                value={String(stats.total)}
                icon={CalendarDays}
                detail="All-time reservations"
              />
              <StatCard
                label="No Shows"
                value={String(stats.noShow)}
                icon={UserX}
                detail="Did not check in"
              />
              <StatCard
                label="Pending Approval"
                value={String(stats.pending)}
                icon={Clock3}
                detail="Requires action"
              />
              <StatCard
                label="Cancelled Bookings"
                value={String(stats.cancelled)}
                icon={XCircle}
                detail="Cancelled or rejected"
              />
            </div>
          )}

          {/* Search and Filters */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="flex flex-1 items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900 px-3.5">
              <Search size={18} className="text-zinc-500" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search customer, booking ID or venue"
                className="w-full bg-transparent py-3 text-sm text-white placeholder-zinc-500 outline-none"
              />
            </label>
            <label className="flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900 px-3.5 text-sm text-zinc-400">
              <SlidersHorizontal size={17} />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="bg-transparent py-3 outline-none text-white cursor-pointer"
              >
                <option value="" className="bg-zinc-900">All statuses</option>
                <option value="pending_approval" className="bg-zinc-900">Pending approval</option>
                <option value="confirmed" className="bg-zinc-900">Confirmed</option>
                <option value="completed" className="bg-zinc-900">Completed</option>
                <option value="cancelled" className="bg-zinc-900">Cancelled</option>
              </select>
            </label>
          </div>

          {listError && <ErrorState message={listError} />}

          {loadingList ? (
            <Skeleton className="h-96 rounded-3xl" />
          ) : (
            <div className="overflow-x-auto min-w-0 pb-4">
              <BookingTable bookings={listResult} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
