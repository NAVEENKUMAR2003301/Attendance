import React, { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import {
  subscribeEmployees,
  subscribeRecord,
  subscribeBreakTypes,
  setEmployeePhoto,
  endBreak,
  setRecord,
  getTodayKey,
  verifyPasskey,
  subscribeConfig,
  DEFAULT_CONFIG,
} from "../utils/storage";
import {
  isCheckInWindow,
  isCheckOutWindow,
  formatTime,
  prettyTime,
  prettyWindow,
} from "../utils/timeUtils";
import { uploadFile, checkFile } from "../utils/cloudinary";
import Avatar from "./Avatar";
import BreakPanel from "./BreakPanel";
import DailyUpdate from "./DailyUpdate";

export default function EmployeePortal({ onBack }) {
  const [people, setPeople] = useState([]);
  const [breakTypes, setBreakTypes] = useState([]);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [selected, setSelected] = useState("");
  const [pin, setPin] = useState("");
  const [verified, setVerified] = useState(false);
  const [pinError, setPinError] = useState("");
  const [record, setLocalRecord] = useState({ checkIn: null, checkOut: null });
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(false);
  const [, setTick] = useState(0); // re-render so the clock and break timers move

  const [search, setSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef(null);
  const wrapperRef = useRef(null);

  const todayKey = getTodayKey();
  const employees = useMemo(() => [...new Set(people.map((p) => p.name))], [people]);
  const me = people.find((p) => p.name === selected);
  const photoOf = (name) => people.find((p) => p.name === name)?.photoUrl;

  useEffect(() => subscribeEmployees(setPeople), []);
  useEffect(() => subscribeBreakTypes(setBreakTypes), []);

  useEffect(() => {
    const unsub = subscribeConfig(setConfig);
    return () => unsub();
  }, []);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  // Verification is reset only when a different name is picked (or the day changes)
  useEffect(() => {
    setVerified(false);
    setPin("");
    setPinError("");
    setPhotoError("");
    setLocalRecord({});
    if (!selected) return;
    return subscribeRecord(todayKey, selected, setLocalRecord);
  }, [selected, todayKey]);

  const filteredEmployees = useMemo(() => {
    if (!search.trim()) return employees;
    const q = search.toLowerCase().trim();
    return employees.filter((e) => e.toLowerCase().includes(q));
  }, [employees, search]);

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelectEmployee = (name) => {
    setSelected(name);
    setSearch(name);
    setShowDropdown(false);
  };

  const handleClearSelection = () => {
    setSelected("");
    setSearch("");
    setVerified(false);
    setPin("");
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    const ok = await verifyPasskey(selected, pin);
    setLoading(false);
    if (ok) {
      setVerified(true);
      setPinError("");
    } else {
      setPinError("Incorrect passkey. Try again.");
      setPin("");
    }
  };

  const handleCheckIn = async () => {
    await setRecord(todayKey, selected, { checkIn: formatTime() });
  };

  const handleCheckOut = async () => {
    const time = formatTime();
    for (const [id, b] of Object.entries(record.breaks || {})) {
      if (!b.end) await endBreak(todayKey, selected, id, time);
    }
    await setRecord(todayKey, selected, { checkOut: time });
  };

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const problem = !file.type.startsWith("image/") ? "Choose a picture" : checkFile(file);
    if (problem) return setPhotoError(problem);
    setPhotoBusy(true);
    setPhotoError("");
    try {
      const up = await uploadFile(file, { name: selected, passkey: pin, kind: "profile", maxSide: 512 });
      await setEmployeePhoto(me.id, up.url);
    } catch (err) {
      setPhotoError(err.message);
    } finally {
      setPhotoBusy(false);
    }
  };

  const canCheckIn = isCheckInWindow(config);
  const canCheckOut = isCheckOutWindow(config);
  const now = new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Progress: 0 = not started, 1 = selected, 2 = verified, 3 = checked-in, 4 = completed
  const step = !selected ? 0 : !verified ? 1 : !record.checkIn ? 2 : !record.checkOut ? 3 : 4;

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-3 sm:px-4 pt-20 pb-8 animate-rise">
      <div className="w-full max-w-xl">
        {/* Back */}
        <button
          onClick={onBack}
          className="group mb-6 inline-flex items-center gap-2 text-muted hover:text-ink font-semibold text-sm transition"
        >
          <span className="group-hover:-translate-x-1 transition-transform inline-block">
            ←
          </span>
          Back to Home
        </button>

        {/* Card */}
        <div className="relative bg-surface/75 backdrop-blur-2xl border border-line rounded-[2.25rem] shadow-[0_30px_80px_-30px_rgba(10,14,50,0.6)]">
          {/* Accent bar */}
          <div className="goldbar rounded-t-full mx-8" />

          {/* Header */}
          <div className="px-5 sm:px-8 pt-7 pb-6">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand to-brand2 flex items-center justify-center text-white text-2xl shadow-xl shadow-black/15">
                    <Icon name="crown" className="w-7 h-7" />
                  </div>
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-line flex items-center justify-center">
                    <span className="w-2 h-2 bg-surface rounded-full animate-pulse" />
                  </span>
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-ink tracking-tight">
                    Employee Portal
                  </h1>
                  <p className="text-muted text-sm font-medium mt-0.5">
                    {today}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-surface/80 border border-line rounded-2xl px-3.5 py-2 shadow-sm">
                <span className="text-goldink text-sm"><Icon name="clock" /></span>
                <span className="text-ink font-bold text-sm tabular-nums">
                  {now}
                </span>
              </div>
            </div>

            {/* Step indicator */}
            <div className="mt-6 flex items-center gap-1.5">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`flex-1 h-1.5 rounded-full transition-all duration-500 ${
                    step > i
                      ? "bg-gradient-to-r from-brand to-brand2"
                      : "bg-subtle"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-subtle to-transparent" />

          {/* Body */}
          <div className="p-5 sm:p-8 space-y-6">
            {/* ---------- STEP 1: SEARCH ---------- */}
            <div>
              <label className="flex items-center gap-2 text-ink font-bold mb-3 text-xs uppercase tracking-[0.15em]">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-extrabold transition-colors ${
                    selected
                      ? "bg-emerald-500 text-white"
                      : "bg-subtle text-muted"
                  }`}
                >
                  {selected ? "✓" : "1"}
                </span>
                Select Your Name
              </label>

              <div ref={wrapperRef} className="relative">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
                    <Icon name="search" />
                  </span>
                  <input
                    ref={searchRef}
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setShowDropdown(true);
                      if (selected && e.target.value !== selected) {
                        setSelected("");
                        setVerified(false);
                      }
                    }}
                    onFocus={() => setShowDropdown(true)}
                    placeholder="Start typing your name..."
                    autoComplete="off"
                    className="w-full pl-12 pr-12 py-4 rounded-2xl border-2 border-line bg-surface/90 text-ink font-medium placeholder:text-muted focus:outline-none focus:border-gold focus:ring-4 focus:ring-gold/25 focus:bg-surface transition-all hover:border-line shadow-sm"
                  />
                  {search && (
                    <button
                      onClick={handleClearSelection}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-subtle hover:bg-rose-50 dark:hover:bg-rose-500/25 hover:text-rose-600 dark:hover:text-rose-300 text-muted flex items-center justify-center text-xs font-bold transition"
                      aria-label="Clear"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Dropdown */}
                {showDropdown && (
                  <div className="absolute z-20 left-0 right-0 mt-2 bg-surface/95 backdrop-blur-2xl border border-line rounded-2xl shadow-[0_20px_50px_-15px_rgba(10,14,50,0.4)] max-h-72 overflow-y-auto overflow-hidden">
                    {filteredEmployees.length === 0 ? (
                      <div className="px-4 py-8 text-center text-muted text-sm">
                        <div className="mb-2 opacity-60"><Icon name="search" className="w-8 h-8" /></div>
                        <div className="font-semibold">
                          No employee found
                        </div>
                        <div className="text-xs text-muted mt-1">
                          Try a different name
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="px-4 py-2.5 text-[10px] font-bold text-muted uppercase tracking-wider border-b border-line sticky top-0 bg-surface/95 backdrop-blur z-10">
                          {filteredEmployees.length} result
                          {filteredEmployees.length !== 1 ? "s" : ""}
                        </div>
                        {filteredEmployees.map((name, idx) => {
                          const isSelected = name === selected;
                          return (
                            <button
                              key={name}
                              onClick={() => handleSelectEmployee(name)}
                              className={`w-full text-left px-4 py-3 flex items-center gap-3 transition-all ${
                                isSelected
                                  ? "bg-gradient-to-r from-subtle to-subtle"
                                  : "hover:bg-subtle/60"
                              } ${
                                idx !== filteredEmployees.length - 1
                                  ? "border-b border-line"
                                  : ""
                              }`}
                            >
                              <Avatar name={name} src={photoOf(name)} />
                              <span className="font-semibold text-ink text-sm">
                                {name}
                              </span>
                              {isSelected && (
                                <span className="ml-auto w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                                  ✓
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Selected chip */}
              {selected && !showDropdown && (
                <div className="mt-3 inline-flex items-center gap-2 bg-gradient-to-r from-emerald-50 dark:from-emerald-500/15 to-subtle border border-emerald-200 dark:border-emerald-500/30 rounded-xl px-3 py-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold">
                    ✓
                  </span>
                  <span className="text-xs text-emerald-700 dark:text-emerald-300 font-bold uppercase tracking-wider">
                    {selected}
                  </span>
                  <button
                    onClick={handleClearSelection}
                    className="ml-1 w-5 h-5 rounded-full bg-surface hover:bg-rose-100 dark:hover:bg-rose-500/25 hover:text-rose-600 dark:hover:text-rose-300 text-muted text-[10px] font-bold transition"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>

            {/* ---------- STEP 2: EMPLOYEE ID ---------- */}
            {selected && !verified && (
              <form onSubmit={handleVerify} className="space-y-3 animate-[fadeIn_0.3s_ease]">
                <label className="flex items-center gap-2 text-ink font-bold mb-1 text-xs uppercase tracking-[0.15em]">
                  <span className="w-6 h-6 rounded-full bg-subtle text-muted flex items-center justify-center text-[11px] font-extrabold">
                    2
                  </span>
                  Enter Your Passkey
                </label>

                <div className="flex flex-col min-[420px]:flex-row gap-2.5">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    aria-label="6-digit passkey"
                    value={pin}
                    onChange={(e) => {
                      setPin(e.target.value.replace(/\D/g, ""));
                      setPinError("");
                    }}
                    placeholder="••••••"
                    autoFocus
                    className={`flex-1 min-w-0 px-4 py-4 rounded-2xl border-2 bg-surface/90 text-ink text-center tracking-[0.6em] text-2xl font-extrabold focus:outline-none focus:ring-4 transition-all placeholder:tracking-normal placeholder:text-muted placeholder:font-normal ${
                      pinError
                        ? "border-rose-300 dark:border-rose-500/30 focus:border-rose-500 focus:ring-rose-500/15 bg-rose-50/50 dark:bg-rose-500/15"
                        : "border-line focus:border-gold focus:ring-gold/25"
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={pin.length !== 6 || loading}
                    className={`px-7 py-4 rounded-2xl font-bold shadow-lg transition-all ${
                      pin.length === 6
                        ? "btn-primary text-white shadow-black/15 hover:shadow-black/15 hover:scale-[1.03] active:scale-[0.98]"
                        : "bg-subtle text-muted cursor-not-allowed"
                    }`}
                  >
                    {loading ? (
                      <span className="inline-block animate-spin"><Icon name="clock" /></span>
                    ) : (
                      "Verify"
                    )}
                  </button>
                </div>

                {pinError && (
                  <div className="flex items-center gap-2 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-sm font-semibold rounded-xl px-3.5 py-2.5 animate-[fadeIn_0.2s_ease]">
                    <span className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                      !
                    </span>
                    {pinError}
                  </div>
                )}

                <p className="text-[11px] text-muted pt-1">
                  Enter your <b>6-digit passkey</b>. Your admin can give it to you.
                </p>
              </form>
            )}

            {/* ---------- STEP 3: VERIFIED ---------- */}
            {selected && verified && (
              <div className="space-y-6 animate-[fadeIn_0.3s_ease]">
                {/* Verified badge */}
                <div className="relative overflow-hidden rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-gradient-to-r from-emerald-50 dark:from-emerald-500/15 via-subtle to-emerald-50 dark:to-emerald-500/15 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <label className="relative shrink-0 cursor-pointer group focus-within:ring-2 focus-within:ring-gold rounded-full" title="Change profile photo">
                      <Avatar name={selected} src={me?.photoUrl} size="w-16 h-16 text-lg" />
                      <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-gold text-white flex items-center justify-center group-hover:scale-110 transition">
                        <Icon name={photoBusy ? "clock" : "upload"} className={`w-4 h-4 ${photoBusy ? "animate-spin" : ""}`} />
                      </span>
                      <input type="file" accept="image/*" onChange={handlePhoto} disabled={photoBusy} className="sr-only" aria-label="Upload profile photo" />
                    </label>
                    <div className="min-w-0">
                      <div className="text-[10px] text-emerald-700 dark:text-emerald-300 font-bold uppercase tracking-[0.15em]">
                        Verified Identity
                      </div>
                      <div className="text-emerald-900 dark:text-emerald-300 font-bold text-lg truncate">
                        {selected}
                      </div>
                    </div>
                  </div>
                </div>

                {photoError && <p role="alert" className="text-sm font-semibold text-rose-600 dark:text-rose-300">{photoError}</p>}

                {/* Status cards */}
                <div className="grid grid-cols-2 gap-3">
                  <StatusCard
                    icon={<Icon name="sun" />}
                    label="Check In"
                    time={prettyTime(record.checkIn)}
                    color="cyan"
                    done={!!record.checkIn}
                  />
                  <StatusCard
                    icon={<Icon name="moon" />}
                    label="Check Out"
                    time={prettyTime(record.checkOut)}
                    color="blue"
                    done={!!record.checkOut}
                  />
                </div>

                {/* Action */}
                {!record.checkIn && (
                  <ActionButton
                    onClick={handleCheckIn}
                    disabled={!canCheckIn}
                    gradient="from-brand to-brand2"
                    icon={<Icon name="check" />}
                    label="Check In Now"
                    helper={
                      canCheckIn
                        ? null
                        : `Opens at ${prettyTime(config.checkInStart)}`
                    }
                  />
                )}

                {record.checkIn && !record.checkOut && (
                  <ActionButton
                    onClick={handleCheckOut}
                    disabled={!canCheckOut}
                    gradient="from-brand to-brand2"
                    icon={<Icon name="exit" />}
                    label="Check Out Now"
                    helper={
                      canCheckOut
                        ? null
                        : `Opens at ${prettyTime(config.checkOutStart)}`
                    }
                  />
                )}

                {record.checkIn && record.checkOut && (
                  <div className="relative overflow-hidden text-center bg-gradient-to-r from-emerald-500 via-gold to-brand2 text-white font-bold rounded-2xl py-5 shadow-xl shadow-emerald-500/30">
                    <div className="absolute inset-0 opacity-20">
                      <div className="absolute -top-10 -left-10 w-40 h-40 bg-surface rounded-full blur-3xl" />
                      <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-surface rounded-full blur-3xl" />
                    </div>
                    <div className="relative flex items-center justify-center gap-3">
                      <span className="text-2xl"><Icon name="crown" /></span>
                      <span>Day Complete — See you tomorrow!</span>
                    </div>
                  </div>
                )}

                <BreakPanel date={todayKey} employee={selected} record={record} types={breakTypes} />
                <DailyUpdate date={todayKey} employee={selected} passkey={pin} />

                {/* Windows */}
                <div className="bg-subtle/50 border border-line rounded-2xl p-5">
                  <div className="text-[10px] font-bold text-ink uppercase tracking-[0.15em] mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand" />
                    Attendance Windows
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <WindowRow
                      label="Check-In"
                      value={prettyWindow(
                        config.checkInStart,
                        config.checkInEnd
                      )}
                      active={canCheckIn}
                    />
                    <WindowRow
                      label="Check-Out"
                      value={prettyWindow(
                        config.checkOutStart,
                        config.checkOutEnd
                      )}
                      active={canCheckOut}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ---------- EMPTY ---------- */}
            {!selected && (
              <div className="text-center py-8 text-muted">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-subtle border border-line flex items-center justify-center text-2xl mb-3">
                  <Icon name="user" className="w-7 h-7" />
                </div>
                <p className="text-sm font-semibold">
                  Start typing to search for your name
                </p>
                <p className="text-xs text-muted mt-1">
                  {employees.length} employees available
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted mt-6 flex items-center justify-center gap-1.5">
          <Icon name="lock" />
          Verified with your 6-digit passkey
        </p>
      </div>
    </div>
  );
}

/* ============ Sub-components ============ */

function StatusCard({ icon, label, time, color, done }) {
  const styles =
    color === "cyan"
      ? {
          bg: "bg-gradient-to-br from-subtle to-subtle",
          border: "border-line",
          text: "text-ink",
          label: "text-muted",
        }
      : {
          bg: "bg-gradient-to-br from-subtle to-subtle",
          border: "border-line",
          text: "text-ink",
          label: "text-muted",
        };

  return (
    <div
      className={`relative rounded-2xl border ${styles.border} ${styles.bg} p-4 transition-all ${
        done ? "shadow-lg shadow-black/15" : ""
      }`}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-base">{icon}</span>
        <span
          className={`text-[10px] font-bold uppercase tracking-[0.12em] ${styles.label}`}
        >
          {label}
        </span>
        {done && (
          <span className="ml-auto w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold shadow-sm">
            ✓
          </span>
        )}
      </div>
      <div
        className={`text-xl font-extrabold tabular-nums ${styles.text} leading-none`}
      >
        {time}
      </div>
    </div>
  );
}

function ActionButton({ onClick, disabled, gradient, icon, label, helper }) {
  return (
    <div>
      <button
        onClick={onClick}
        disabled={disabled}
        className={`w-full py-5 rounded-2xl font-bold text-lg tracking-wide transition-all ${
          disabled
            ? "bg-subtle text-muted cursor-not-allowed border-2 border-dashed border-line"
            : `ripple-btn bg-gradient-to-r ${gradient} text-white shadow-xl shadow-black/15 hover:shadow-2xl hover:shadow-black/15 hover:scale-[1.02] active:scale-[0.99]`
        }`}
      >
        <span className="flex items-center justify-center gap-3">
          <span className="text-2xl">{icon}</span>
          {label}
        </span>
      </button>
      {helper && (
        <p className="text-center text-xs text-rose-500 dark:text-rose-300 font-semibold mt-2 flex items-center justify-center gap-1.5">
          <Icon name="lock" />
          {helper}
        </p>
      )}
    </div>
  );
}

function WindowRow({ label, value, active }) {
  return (
    <div
      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 border transition-all ${
        active
          ? "bg-gradient-to-r from-emerald-50 dark:from-emerald-500/15 to-subtle border-emerald-200 dark:border-emerald-500/30"
          : "bg-surface/80 border-line"
      }`}
    >
      <span className="text-muted font-semibold text-[10px] uppercase tracking-[0.12em]">
        {label}
      </span>
      <span
        className={`font-bold text-xs tabular-nums flex items-center gap-1.5 ${
          active ? "text-emerald-700 dark:text-emerald-300" : "text-ink"
        }`}
      >
        {active && (
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
        )}
        {value}
      </span>
    </div>
  );
}