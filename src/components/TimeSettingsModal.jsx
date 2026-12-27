import React, { useEffect, useState } from "react";
import Icon from "./Icon";

export default function TimeSettingsModal({ config, onClose, onSave }) {
  const [local, setLocal] = useState(config);

  useEffect(() => setLocal(config), [config]);

  const update = (key, value) => setLocal((c) => ({ ...c, [key]: value }));

  const handleSave = () => {
    const toMin = (t) => {
      const [h, m] = t.split(":").map(Number);
      return h * 60 + m;
    };
    if (toMin(local.checkInStart) >= toMin(local.checkInEnd)) {
      alert("Check-In start must be before end");
      return;
    }
    if (toMin(local.checkOutStart) >= toMin(local.checkOutEnd)) {
      alert("Check-Out start must be before end");
      return;
    }
    onSave(local);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-panel bg-surface/90 backdrop-blur-md border border-line rounded-3xl shadow-2xl p-6 w-full max-w-md">
        <h3 className="text-xl font-bold text-ink mb-5">
          Attendance Time Settings
        </h3>

        <div className="space-y-4">
          {/* Check-In */}
          <div className="bg-subtle/70 border border-line rounded-2xl p-4">
            <div className="text-xs uppercase font-semibold text-muted mb-2">
              Check-In Window
            </div>
            <div className="grid grid-cols-[auto_1fr] gap-3 items-center">
              <label className="text-sm font-semibold text-ink w-14">
                Start
              </label>
              <input
                type="time"
                value={local.checkInStart}
                onChange={(e) => update("checkInStart", e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-gold/25"
              />
              <label className="text-sm font-semibold text-ink w-14">
                End
              </label>
              <input
                type="time"
                value={local.checkInEnd}
                onChange={(e) => update("checkInEnd", e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-gold/25"
              />
            </div>
          </div>

          {/* Check-Out */}
          <div className="bg-subtle/70 border border-line rounded-2xl p-4">
            <div className="text-xs uppercase font-semibold text-muted mb-2">
              Check-Out Window
            </div>
            <div className="grid grid-cols-[auto_1fr] gap-3 items-center">
              <label className="text-sm font-semibold text-ink w-14">
                Start
              </label>
              <input
                type="time"
                value={local.checkOutStart}
                onChange={(e) => update("checkOutStart", e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-gold/25"
              />
              <label className="text-sm font-semibold text-ink w-14">
                End
              </label>
              <input
                type="time"
                value={local.checkOutEnd}
                onChange={(e) => update("checkOutEnd", e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-gold/25"
              />
            </div>
          </div>
        </div>

        <p className="text-xs text-muted mt-4">
          Employees can only check-in/out within these windows. Admin can
          always edit attendance manually.
        </p>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-subtle text-ink font-semibold hover:bg-brand"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="ripple-btn flex-1 py-3 rounded-xl btn-primary text-white font-bold shadow-lg hover:scale-[1.02] transition"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}