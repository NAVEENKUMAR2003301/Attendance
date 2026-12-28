import React, { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import {
  subscribeEmployees,
  subscribeAttendance,
  subscribeAllAttendance,
  subscribeConfig,
  addEmployee,
  deleteEmployee,
  setRecord,
  getTodayKey,
  updateEmployeeEmpId,
  updateEmployeePoc,
  generateNextEmpId,
  saveConfig,
  DEFAULT_CONFIG,
  dedupeEmployees,
  removeDuplicateEmployees,
  getUniquePocs,
  subscribeBreakTypes,
  updatePasskey,
  newPasskey,
} from "../utils/storage";
import { prettyTime } from "../utils/timeUtils";
import { exportToExcel, importFromExcel } from "../utils/excelUtils";
import AddEmployeeModal from "./AddEmployeeModal";
import TimeSettingsModal from "./TimeSettingsModal";
import BreakSettingsModal from "./BreakSettingsModal";
import UpdatesModal from "./UpdatesModal";
import RetentionBanner from "./RetentionBanner";
import Avatar from "./Avatar";
import { computeDay, formatMins } from "../utils/hours";
import { formatTime } from "../utils/timeUtils";
import ExportRangeModal from "./ExportRangeModal";
import EmployeeReportModal from "./EmployeeReportModal";
import StatDetailsModal from "./StatDetailsModal";

export default function AdminDashboard({ onBack, password }) {
  const [employees, setEmployees] = useState([]);
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [date, setDate] = useState(getTodayKey());
  const [attendance, setAttendance] = useState({});
  const [allAttendance, setAllAttendance] = useState({});
  const [showAdd, setShowAdd] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showBreaks, setShowBreaks] = useState(false);
  const [showUpdates, setShowUpdates] = useState(false);
  const [breakTypes, setBreakTypes] = useState([]);
  const [showExport, setShowExport] = useState(false);
  const [reportEmployee, setReportEmployee] = useState(null);
  const [statFilter, setStatFilter] = useState(null);
  const [pocFilter, setPocFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const fileRef = useRef();

  useEffect(() => subscribeBreakTypes(setBreakTypes), []);

  useEffect(() => {
    const u1 = subscribeEmployees(setEmployees);
    const u2 = subscribeConfig(setConfig);
    return () => {
      u1();
      u2();
    };
  }, []);

  useEffect(() => {
    const unsub = subscribeAttendance(date, setAttendance);
    return () => unsub();
  }, [date]);

  useEffect(() => {
    const unsub = subscribeAllAttendance(setAllAttendance);
    return () => unsub();
  }, []);

  // ---------- Duplicate handling ----------
  const { unique: uniqueEmployees, duplicates: duplicateList } = useMemo(
    () => dedupeEmployees(employees),
    [employees]
  );

  // ---------- POC list ----------
  const pocList = useMemo(
    () => getUniquePocs(uniqueEmployees),
    [uniqueEmployees]
  );

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const dayData = attendance || {};

  const startEdit = (employee, field) => {
    setEditing({ employee, field });
    setEditValue(dayData[employee]?.[field] || "");
  };

  const saveEdit = async () => {
    if (!editing) return;
    const { employee, field } = editing;
    await setRecord(date, employee, { [field]: editValue || null });
    setEditing(null);
    showToast(`Updated ${employee}'s ${field}`);
  };

  const handleAddEmployee = async (name, empId, poc) => {
    await addEmployee(name, empId, poc);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}?`)) return;
    await deleteEmployee(id);
    showToast(`Deleted ${name}`);
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importFromExcel(file, date);
      showToast("Excel imported");
    } catch {
      showToast("Import failed");
    }
    e.target.value = "";
  };

  const handleSaveSettings = async (newConfig) => {
    await saveConfig(newConfig);
    setShowSettings(false);
    showToast("Settings saved");
  };

  const handleRemoveDupes = async () => {
    if (duplicateList.length === 0) return;
    if (
      !window.confirm(
        `Remove ${duplicateList.length} duplicate employee${
          duplicateList.length !== 1 ? "s" : ""
        }? This cannot be undone.`
      )
    )
      return;
    const result = await removeDuplicateEmployees();
    showToast(`Removed ${result.removed} duplicate(s)`);
  };

  // ---------- POC filtering ----------
  const pocFilteredEmployees = useMemo(() => {
    if (pocFilter === "all") return uniqueEmployees;
    return uniqueEmployees.filter(
      (e) => (e.poc || "").toLowerCase() === pocFilter.toLowerCase()
    );
  }, [uniqueEmployees, pocFilter]);

  // ---------- stats (scoped to selected POC) ----------
  const totalEmp = pocFilteredEmployees.length;
  const presentCount = pocFilteredEmployees.filter((e) => {
    const r = dayData[e.name];
    return r?.checkIn && r?.checkOut;
  }).length;
  const workingCount = pocFilteredEmployees.filter((e) => {
    const r = dayData[e.name];
    return r?.checkIn && !r?.checkOut;
  }).length;
  const absentCount = totalEmp - presentCount - workingCount;

  // ---------- filtered list (search within POC) ----------
  const filtered = pocFilteredEmployees.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 px-3 sm:px-4 py-6 sm:py-8 animate-fade">
      <div className="max-w-7xl mx-auto">
        {/* ============ HEADER ============ */}
        <button
          onClick={onBack}
          className="group mb-6 inline-flex items-center gap-2 text-muted hover:text-ink font-semibold text-sm transition"
        >
          <span className="group-hover:-translate-x-1 transition-transform inline-block">
            ←
          </span>
          Logout
        </button>

        <div className="relative bg-surface/70 backdrop-blur-xl border border-line rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(10,14,50,0.35)] overflow-hidden mb-6">
          <div className="goldbar" />
          <div className="px-5 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand to-brand2 flex items-center justify-center text-white text-2xl shadow-lg shadow-black/15">
                <Icon name="shield" className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-ink tracking-tight">
                  Admin Dashboard
                </h1>
                <p className="text-muted text-sm font-medium">
                  {new Date(date).toLocaleDateString("en-IN", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-surface/70 border border-line rounded-2xl px-4 py-2 shadow-sm">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-ink font-semibold text-sm">
                Live Sync
              </span>
            </div>
          </div>
        </div>

        {/* ============ DUPLICATE WARNING ============ */}
        {duplicateList.length > 0 && (
          <div className="mb-6 bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 rounded-2xl px-5 py-3 flex items-center gap-3 flex-wrap">
            <span className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold shadow">
              !
            </span>
            <div className="flex-1 min-w-[200px]">
              <div className="text-sm font-bold text-amber-900 dark:text-amber-300">
                {duplicateList.length} duplicate employee
                {duplicateList.length !== 1 ? "s" : ""} detected
              </div>
              <div className="text-xs text-amber-700 dark:text-amber-300">
                Duplicate names:{" "}
                {[...new Set(duplicateList.map((d) => d.name))].join(", ")}
              </div>
            </div>
            <button
              onClick={handleRemoveDupes}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-700 text-white font-semibold text-sm shadow-lg hover:scale-105 transition"
            >
              Clean now
            </button>
          </div>
        )}

        <RetentionBanner password={password} />

        {/* ============ STAT CARDS ============ */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-4 [&>*]:animate-rise [&>*:nth-child(2)]:[animation-delay:80ms] [&>*:nth-child(3)]:[animation-delay:160ms] [&>*:nth-child(4)]:[animation-delay:240ms]">
          <StatCard
            label={pocFilter === "all" ? "Total Employees" : `${pocFilter} Team`}
            value={totalEmp}
            icon={<Icon name="users" />}
            color="cyan"
          />
          <StatCard
            label="Present"
            value={presentCount}
            icon={<Icon name="check" />}
            color="emerald"
            onClick={() => setStatFilter("Present")}
          />
          <StatCard
            label="Working"
            value={workingCount}
            icon={<Icon name="clock" />}
            color="amber"
            onClick={() => setStatFilter("Working")}
          />
          <StatCard
            label="Absent"
            value={absentCount}
            icon={<Icon name="cross" />}
            color="rose"
            onClick={() => setStatFilter("Absent")}
          />
        </div>

        {/* ============ POC FILTER CHIPS ============ */}
        {pocList.length > 0 && (
          <div className="bg-surface/70 backdrop-blur-xl border border-line rounded-2xl shadow-lg p-4 mb-4">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs font-bold text-muted uppercase tracking-wider flex items-center gap-1.5">
                <Icon name="users" />
                POC:
              </span>
              <PocChip
                label={`All (${uniqueEmployees.length})`}
                active={pocFilter === "all"}
                onClick={() => setPocFilter("all")}
                color="cyan"
              />
              {pocList.map((p) => (
                <PocChip
                  key={p.display}
                  label={`${p.display} (${p.count})`}
                  active={pocFilter === p.display}
                  onClick={() => setPocFilter(p.display)}
                  color="cyan"
                />
              ))}
            </div>
          </div>
        )}

        {/* ============ TOOLBAR ============ */}
        <div className="bg-surface/70 backdrop-blur-xl border border-line rounded-2xl shadow-lg p-4 mb-4">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-3">
            <div className="col-span-2 flex items-center gap-2 bg-surface/70 border border-line rounded-xl px-3 py-2">
              <span className="text-muted text-sm font-semibold inline-flex items-center gap-1.5"><Icon name="calendar" /> Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-transparent text-ink font-semibold focus:outline-none text-sm"
              />
            </div>

            <div className="col-span-2 flex-1 min-w-[180px] relative">
              <input
                type="text"
                placeholder="Search employee..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-4 py-2 pl-10 rounded-xl border border-line bg-surface/70 text-ink focus:outline-none focus:ring-2 focus:ring-gold/25 focus:border-gold transition-all text-sm"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                <Icon name="search" />
              </span>
            </div>

            <ToolbarButton
              onClick={() => setShowAdd(true)}
              icon={<Icon name="plus" />}
              label="Add"
              color="from-brand to-brand2"
            />
            <ToolbarButton
              onClick={() => setShowSettings(true)}
              icon={<Icon name="gear" />}
              label="Times"
              color="from-amber-500 to-amber-700"
            />
            <ToolbarButton
              onClick={() => fileRef.current?.click()}
              icon={<Icon name="upload" />}
              label="Import"
              color="from-emerald-500 to-emerald-700"
            />
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleImport}
              className="hidden"
            />
            <ToolbarButton
              onClick={() => setShowExport(true)}
              icon={<Icon name="download" />}
              label="Export"
              color="from-brand to-brand2"
            />
            <ToolbarButton onClick={() => setShowBreaks(true)} icon={<Icon name="clock" />} label="Breaks" />
            <ToolbarButton onClick={() => setShowUpdates(true)} icon={<Icon name="chart" />} label="Updates" />
            {duplicateList.length > 0 && (
              <ToolbarButton
                onClick={handleRemoveDupes}
                icon={<Icon name="alert" />}
                label={`Dupes (${duplicateList.length})`}
                color="from-amber-500 to-rose-500"
              />
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-line flex flex-wrap gap-4 text-xs">
            <div className="flex items-center gap-2 text-ink">
              <span className="w-2 h-2 rounded-full bg-brand" />
              <span className="font-semibold uppercase tracking-wider">
                Check-In
              </span>
              <span className="font-bold tabular-nums">
                {prettyTime(config.checkInStart)} –{" "}
                {prettyTime(config.checkInEnd)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-ink">
              <span className="w-2 h-2 rounded-full bg-brand" />
              <span className="font-semibold uppercase tracking-wider">
                Check-Out
              </span>
              <span className="font-bold tabular-nums">
                {prettyTime(config.checkOutStart)} –{" "}
                {prettyTime(config.checkOutEnd)}
              </span>
            </div>
          </div>
        </div>

        {/* ============ TABLE ============ */}
        <div className="bg-surface/70 backdrop-blur-xl border border-line rounded-2xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="rtable w-full text-left">
              <thead>
                <tr className="btn-primary text-white">
                  <th className="px-4 py-4 text-xs font-bold uppercase tracking-wider">
                    #
                  </th>
                  <th className="px-4 py-4 text-xs font-bold uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-4 py-4 text-xs font-bold uppercase tracking-wider">
                    Employee ID
                  </th>
                  <th className="px-4 py-4 text-xs font-bold uppercase tracking-wider">
                    Passkey
                  </th>
                  <th className="px-4 py-4 text-xs font-bold uppercase tracking-wider">
                    POC
                  </th>
                  <th className="px-4 py-4 text-xs font-bold uppercase tracking-wider">
                    Check In
                  </th>
                  <th className="px-4 py-4 text-xs font-bold uppercase tracking-wider">
                    Check Out
                  </th>
                  <th className="px-4 py-4 text-xs font-bold uppercase tracking-wider">
                    Work time
                  </th>
                  <th className="px-4 py-4 text-xs font-bold uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-4 text-xs font-bold uppercase tracking-wider text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((empObj, i) => {
                  const emp = empObj.name;
                  const rec = dayData[emp] || {};
                  const hours = computeDay(rec, date === getTodayKey() ? formatTime() : undefined);
                  const status =
                    rec.checkIn && rec.checkOut
                      ? "Present"
                      : rec.checkIn
                      ? "Working"
                      : "Absent";
                  const badge =
                    status === "Present"
                      ? "bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30"
                      : status === "Working"
                      ? "bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30"
                      : "bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30";

                  return (
                    <tr
                      key={empObj.id || emp}
                      className="border-t border-line hover:bg-subtle/50 transition"
                    >
                      <td className="px-4 py-4 text-muted text-sm tabular-nums hide-sm">
                        {i + 1}
                      </td>
                      <td className="px-4 py-4 wide">
                        <div className="flex items-center gap-3">
                          <Avatar name={emp} src={empObj.photoUrl} />
                          <span className="font-semibold text-ink">
                            {emp}
                          </span>
                        </div>
                      </td>

                      <td data-label="Employee ID" className="px-4 py-4">
                        <button
                          onClick={async () => {
                            const suggested = generateNextEmpId(
                              Object.fromEntries(
                                uniqueEmployees.map((e) => [
                                  e.id,
                                  { empId: e.empId },
                                ])
                              )
                            );
                            const newId = window.prompt(
                              `Set Employee ID for ${emp}:`,
                              empObj.empId || suggested
                            );
                            if (newId && newId.trim()) {
                              await updateEmployeeEmpId(empObj.id, newId.trim());
                              showToast(
                                `Employee ID for ${emp} set to ${newId.trim()}`
                              );
                            }
                          }}
                          className="group px-3 py-1.5 rounded-lg bg-subtle border border-line text-ink font-mono text-xs font-bold hover:bg-subtle hover:border-line transition"
                          title="Click to edit Employee ID"
                        >
                          {empObj.empId || "—"}
                          <span className="ml-1.5 opacity-40 group-hover:opacity-100 transition">
                            <Icon name="edit" className="inline w-3.5 h-3.5" />
                          </span>
                        </button>
                      </td>

                      <td data-label="Passkey" className="px-4 py-4">
                        <span className="inline-flex items-center gap-1.5">
                          <code className="font-mono text-sm font-bold text-ink tracking-wider">{empObj.passkey || "—"}</code>
                          <button
                            title="Create a new passkey"
                            aria-label={`Create a new passkey for ${emp}`}
                            onClick={async () => {
                              if (!window.confirm(`Create a new passkey for ${emp}? The old one stops working.`)) return;
                              await updatePasskey(empObj.id, newPasskey());
                              showToast(`New passkey created for ${emp}`);
                            }}
                            className="w-7 h-7 rounded-lg bg-subtle text-goldink"
                          >
                            <Icon name="edit" />
                          </button>
                        </span>
                      </td>

                      <td data-label="POC" className="px-4 py-4">
                        <button
                          onClick={async () => {
                            const newPoc = window.prompt(
                              `Set POC for ${emp}:`,
                              empObj.poc || ""
                            );
                            if (newPoc !== null) {
                              await updateEmployeePoc(empObj.id, newPoc.trim());
                              showToast(
                                `POC for ${emp} set to ${
                                  newPoc.trim() || "(none)"
                                }`
                              );
                            }
                          }}
                          className={`group px-3 py-1.5 rounded-lg border text-xs font-semibold transition inline-flex items-center gap-1.5 ${
                            empObj.poc
                              ? "bg-subtle border-line text-ink hover:bg-subtle"
                              : "bg-subtle border-dashed border-line text-muted hover:bg-subtle"
                          }`}
                          title="Click to edit POC"
                        >
                          {empObj.poc || "+ POC"}
                          <span className="opacity-40 group-hover:opacity-100 transition">
                            <Icon name="edit" className="inline w-3.5 h-3.5" />
                          </span>
                        </button>
                      </td>

                      <td data-label="Check in" className="px-4 py-4">
                        {editing?.employee === emp &&
                        editing.field === "checkIn" ? (
                          <div className="flex gap-1 items-center">
                            <input
                              type="time"
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="px-2 py-1 border-2 border-line rounded-lg text-sm focus:outline-none focus:border-gold"
                              autoFocus
                            />
                            <button
                              onClick={saveEdit}
                              className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-500/25 font-bold transition"
                            >
                              ✓
                            </button>
                            <button
                              onClick={() => setEditing(null)}
                              className="w-7 h-7 rounded-lg bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 hover:bg-rose-200 dark:hover:bg-rose-500/25 font-bold transition"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => startEdit(emp, "checkIn")}
                            className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition ${
                              rec.checkIn
                                ? "text-ink bg-subtle hover:bg-subtle border border-line"
                                : "text-muted bg-subtle hover:bg-subtle border border-dashed border-line"
                            }`}
                          >
                            {prettyTime(rec.checkIn)}
                          </button>
                        )}
                      </td>

                      <td data-label="Check out" className="px-4 py-4">
                        {editing?.employee === emp &&
                        editing.field === "checkOut" ? (
                          <div className="flex gap-1 items-center">
                            <input
                              type="time"
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="px-2 py-1 border-2 border-line rounded-lg text-sm focus:outline-none focus:border-gold"
                              autoFocus
                            />
                            <button
                              onClick={saveEdit}
                              className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-500/25 font-bold transition"
                            >
                              ✓
                            </button>
                            <button
                              onClick={() => setEditing(null)}
                              className="w-7 h-7 rounded-lg bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 hover:bg-rose-200 dark:hover:bg-rose-500/25 font-bold transition"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => startEdit(emp, "checkOut")}
                            className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition ${
                              rec.checkOut
                                ? "text-ink bg-subtle hover:bg-subtle border border-line"
                                : "text-muted bg-subtle hover:bg-subtle border border-dashed border-line"
                            }`}
                          >
                            {prettyTime(rec.checkOut)}
                          </button>
                        )}
                      </td>

                      <td data-label="Work time" className="px-4 py-4 text-sm tabular-nums">
                        <div className="font-bold text-ink">{rec.checkIn ? formatMins(hours.net) : "—"}</div>
                        {hours.breakMins > 0 && <div className="text-xs text-muted">Break {formatMins(hours.breakMins)}</div>}
                        {hours.overMins > 0 && <div className="text-xs font-semibold text-rose-600 dark:text-rose-300">{formatMins(hours.overMins)} over limit</div>}
                      </td>

                      <td data-label="Status" className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badge}`}
                        >
                          
                          
                          
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {status}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-right wide">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setReportEmployee(emp)}
                            className="px-3 py-1.5 rounded-lg bg-subtle border border-line text-muted hover:bg-subtle text-xs font-semibold transition"
                          >
                            Report
                          </button>
                          <button
                            onClick={() => handleDelete(empObj.id, emp)}
                            className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-500/25 text-xs font-semibold transition"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="10" className="wide text-center py-12 text-muted">
                      <div className="mb-2 opacity-60"><Icon name="search" className="w-10 h-10" /></div>
                      <div className="font-semibold">
                        {uniqueEmployees.length === 0
                          ? "No employees yet. Click 'Add' to begin."
                          : pocFilter !== "all"
                          ? `No employees under "${pocFilter}"`
                          : "No matching employees found."}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-center text-xs text-muted mt-6">
          Live: updates from any device appear here instantly
        </p>
      </div>

      {/* ============ MODALS ============ */}
      {showAdd && (
        <AddEmployeeModal
          onClose={() => setShowAdd(false)}
          onAdd={handleAddEmployee}
          existingEmployees={uniqueEmployees}
        />
      )}

      {showSettings && (
        <TimeSettingsModal
          config={config}
          onClose={() => setShowSettings(false)}
          onSave={handleSaveSettings}
        />
      )}

      {showExport && (
        <ExportRangeModal
          employees={uniqueEmployees}
          allAttendance={allAttendance}
          onClose={() => setShowExport(false)}
        />
      )}

      {reportEmployee && (
        <EmployeeReportModal
          employee={reportEmployee}
          allAttendance={allAttendance}
          onClose={() => setReportEmployee(null)}
        />
      )}

      {statFilter && (
        <StatDetailsModal
          type={statFilter}
          employees={pocFilteredEmployees}
          dayData={dayData}
          date={date}
          onClose={() => setStatFilter(null)}
        />
      )}

      {showBreaks && <BreakSettingsModal types={breakTypes} onClose={() => setShowBreaks(false)} />}

      {showUpdates && (
        <UpdatesModal initialDate={date} employees={uniqueEmployees} onClose={() => setShowUpdates(false)} />
      )}

      {/* ============ TOAST ============ */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-[fadeIn_0.3s_ease]">
          <div className="btn-primary text-white px-6 py-3 rounded-2xl shadow-2xl shadow-black/15 flex items-center gap-3 font-semibold">
            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
              ✓
            </span>
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============ Sub-components ============ */

function StatCard({ label, value, icon, color, onClick }) {
  const palettes = {
    cyan: "from-brand to-brand2",
    emerald: "from-emerald-500 to-emerald-700",
    amber: "from-amber-500 to-amber-700",
    rose: "from-rose-500 to-rose-700",
  };
  const clickable = !!onClick;

  return (
    <button
      onClick={onClick}
      disabled={!clickable}
      className={`group text-left bg-surface/70 backdrop-blur-xl border border-line rounded-2xl shadow-lg p-4 flex items-center gap-3 transition-all w-full ${
        clickable
          ? "hover:shadow-xl hover:-translate-y-1 cursor-pointer hover:border-line active:scale-[0.98]"
          : "cursor-default"
      }`}
    >
      <div
        className={`w-11 h-11 rounded-xl bg-gradient-to-br ${palettes[color]} flex items-center justify-center text-white text-lg shadow-lg ${
          clickable ? "group-hover:scale-110 transition-transform" : ""
        }`}
      >
        {icon}
      </div>
      <div className="flex-1">
        <div className="text-xs text-muted font-semibold uppercase tracking-wider truncate">
          {label}
        </div>
        <div className="text-3xl font-display font-semibold text-ink tabular-nums">
          <CountUp value={value} />
        </div>
      </div>
      {clickable && (
        <span className="text-muted text-xs opacity-0 group-hover:opacity-100 transition-opacity">
          →
        </span>
      )}
    </button>
  );
}

function ToolbarButton({ onClick, icon, label, primary }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2 ${
        primary
          ? "btn-primary"
          : "bg-surface border border-line text-ink hover:border-gold hover:-translate-y-0.5 active:scale-[0.98]"
      }`}
    >
      <span className={`flex ${primary ? "" : "text-goldink"}`}>{icon}</span>
      <span>{label}</span>
    </button>
  );
}

function PocChip({ label, active, onClick, color }) {
  const palettes = {
    cyan: active
      ? "btn-primary text-white shadow-lg shadow-black/15 border-transparent"
      : "bg-surface border-line text-muted hover:bg-subtle hover:border-line",
  };
  return (
    <button
      onClick={onClick}
      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all hover:scale-[1.03] active:scale-[0.97] ${palettes[color]}`}
    >
      {label}
    </button>
  );
}
function CountUp({ value }) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = performance.now();
    const begin = from.current;
    let frame;
    const step = (now) => {
      const p = Math.min((now - start) / 600, 1);
      const next = Math.round(begin + (value - begin) * p);
      from.current = next;
      setShown(next);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return shown;
}
