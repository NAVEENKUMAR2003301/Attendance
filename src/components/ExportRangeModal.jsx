import React, { useState } from "react";
import Icon from "./Icon";
import { exportRangeToExcel } from "../utils/excelUtils";
import { localDateKey } from "../utils/storage";

export default function ExportRangeModal({ employees, allAttendance, onClose }) {
  const today = localDateKey();
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  const setQuick = (days) => {
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - (days - 1));
    setFromDate(localDateKey(from));
    setToDate(localDateKey(to));
  };

  const setAll = () => {
    const keys = Object.keys(allAttendance || {}).sort();
    if (keys.length === 0) {
      setFromDate(today);
      setToDate(today);
      return;
    }
    setFromDate(keys[0]);
    setToDate(keys[keys.length - 1]);
  };

  const handleExport = () => {
    setError("");
    if (fromDate > toDate) {
      setError("From date must be before To date");
      return;
    }
    setWorking(true);
    try {
      const result = exportRangeToExcel(
        fromDate,
        toDate,
        employees,
        allAttendance
      );
      if (result.rows === 0) {
        setError("No records found in the selected date range");
        setWorking(false);
        return;
      }
      onClose();
    } catch (err) {
      setError("Export failed: " + err.message);
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-panel relative bg-surface/90 backdrop-blur-xl border border-line rounded-[2rem] shadow-2xl p-6 w-full max-w-md overflow-hidden">
        <div className="h-1 w-full absolute top-0 left-0 bg-gradient-to-r from-brand via-gold to-brand2" />

        <div className="flex items-center gap-3 mb-5 mt-1">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand to-brand2 flex items-center justify-center text-white text-xl shadow-lg shadow-black/15">
            <Icon name="chart" className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-ink">Export Attendance</h3>
            <p className="text-xs text-muted">
              Choose a date range to export
            </p>
          </div>
        </div>

        {/* Date inputs */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5">
                From
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => { setFromDate(e.target.value); setError(""); }}
                className="w-full px-3 py-2.5 rounded-xl border-2 border-line bg-surface text-ink font-semibold focus:outline-none focus:border-gold focus:ring-4 focus:ring-gold/25 transition-all text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5">
                To
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => { setToDate(e.target.value); setError(""); }}
                className="w-full px-3 py-2.5 rounded-xl border-2 border-line bg-surface text-ink font-semibold focus:outline-none focus:border-gold focus:ring-4 focus:ring-gold/25 transition-all text-sm"
              />
            </div>
          </div>

          {/* Quick presets */}
          <div>
            <div className="text-xs font-semibold text-ink uppercase tracking-wider mb-2">
              Quick Select
            </div>
            <div className="flex flex-wrap gap-2">
              <QuickBtn label="Today" onClick={() => setQuick(1)} />
              <QuickBtn label="7 Days" onClick={() => setQuick(7)} />
              <QuickBtn label="30 Days" onClick={() => setQuick(30)} />
              <QuickBtn label="90 Days" onClick={() => setQuick(90)} />
              <QuickBtn label="All Time" onClick={setAll} />
            </div>
          </div>

          {error && (
            <p className="text-rose-600 dark:text-rose-300 text-sm font-semibold flex items-center gap-2 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 rounded-xl px-3 py-2">
              {error}
            </p>
          )}
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            disabled={working}
            className="flex-1 py-3 rounded-xl bg-subtle text-ink font-semibold hover:bg-subtle transition"
          >
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={working}
            className="ripple-btn flex-1 py-3 rounded-xl btn-primary text-white font-bold shadow-lg shadow-black/15 hover:scale-[1.02] transition disabled:opacity-60"
          >
            {working ? "Exporting..." : "Download"}
          </button>
        </div>
      </div>
    </div>
  );
}

function QuickBtn({ label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-lg bg-subtle border border-line text-ink text-xs font-semibold hover:bg-subtle hover:border-line transition"
    >
      {label}
    </button>
  );
}