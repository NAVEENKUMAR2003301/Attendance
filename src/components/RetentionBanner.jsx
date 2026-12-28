import React, { useEffect, useState } from "react";
import Icon from "./Icon";
import { subscribeCycle, deleteCycleData } from "../utils/storage";
import { downloadBackup, deleteUploadedFiles } from "../utils/backup";

// Shown to the admin every day: when data is deleted, and how to save it first
export default function RetentionBanner({ password }) {
  const [cycle, setCycle] = useState(null);
  const [busy, setBusy] = useState("");
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => subscribeCycle(setCycle), []);
  if (!cycle) return null;

  const date = cycle.deleteOn.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const urgent = cycle.daysLeft <= 7;

  const run = async (label, job) => {
    setBusy(label);
    setMessage("");
    try {
      await job();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy("");
    }
  };

  const backup = () =>
    run("Preparing backup", async () => {
      await downloadBackup(setBusy);
      setSaved(true);
      setMessage("Backup downloaded. Open the ZIP and check it before deleting.");
    });

  const remove = () => {
    if (!window.confirm("Permanently delete all attendance, breaks, work updates and uploaded files? This cannot be undone.")) return;
    run("Deleting", async () => {
      await deleteUploadedFiles(password);
      await deleteCycleData();
      setSaved(false);
      setMessage("Old data deleted. A new 3-month cycle started today.");
    });
  };

  return (
    <div role="status" className={`mb-4 rounded-2xl border p-4 flex flex-wrap items-center gap-3 animate-rise ${urgent ? "bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-500/40" : "bg-surface border-gold/50"}`}>
      <Icon name={urgent ? "alert" : "calendar"} className="w-6 h-6 text-goldink" />
      <div className="flex-1 min-w-[220px]">
        <div className="text-sm font-bold text-ink">
          {cycle.due
            ? "The 3-month cycle has ended. Download your backup, then delete."
            : `Data deletion date: ${date} (${cycle.daysLeft} day${cycle.daysLeft === 1 ? "" : "s"} left)`}
        </div>
        <div className="text-xs text-muted">
          {message || "Covers attendance, breaks, work updates and their files. Employees and settings are kept."}
        </div>
      </div>
      <button onClick={backup} disabled={!!busy} className="btn-primary rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-60">
        {busy || "Download backup"}
      </button>
      {cycle.due && (
        <button onClick={remove} disabled={!saved || !!busy} title={saved ? "" : "Download the backup first"} className="rounded-xl px-4 py-2 text-sm font-bold bg-rose-600 text-white disabled:opacity-40 disabled:cursor-not-allowed">
          Delete old data
        </button>
      )}
    </div>
  );
}
