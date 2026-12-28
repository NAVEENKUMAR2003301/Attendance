import { ref, get, set, update, onValue } from "firebase/database";
import { db } from "../firebase";
import { DEFAULT_EMPLOYEES } from "../data/employees";
import { computeDay } from "./hours";

// ============ FIREBASE-SAFE KEY ENCODING ============
// Firebase keys can't contain: . # $ [ ]
// Encode them as placeholder tokens and decode on read.

export const encodeKey = (str) => {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/\./g, "__DOT__")
    .replace(/#/g, "__HASH__")
    .replace(/\$/g, "__DOLLAR__")
    .replace(/\[/g, "__LBRACK__")
    .replace(/\]/g, "__RBRACK__");
};

export const decodeKey = (str) => {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/__DOT__/g, ".")
    .replace(/__HASH__/g, "#")
    .replace(/__DOLLAR__/g, "$")
    .replace(/__LBRACK__/g, "[")
    .replace(/__RBRACK__/g, "]");
};

// ============ DEFAULT CONFIG ============
export const DEFAULT_CONFIG = {
  checkInStart: "09:15",
  checkInEnd: "09:45",
  checkOutStart: "18:15",
  checkOutEnd: "18:45",
};

// ============ DATES ============
// Local calendar date. toISOString() would give yesterday before 5:30 am in India.
export const localDateKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const getAllAttendance = async () => {
  const snap = await get(ref(db, "attendance"));
  const val = snap.val() || {};
  const decoded = {};
  Object.entries(val).forEach(([dateKey, dayData]) => {
    decoded[dateKey] = {};
    Object.entries(dayData || {}).forEach(([empKey, rec]) => {
      decoded[dateKey][decodeKey(empKey)] = rec;
    });
  });
  return decoded;
};

// ============ CONFIG ============
export const seedConfigIfEmpty = async () => {
  const snap = await get(ref(db, "config"));
  if (!snap.exists()) {
    await set(ref(db, "config"), DEFAULT_CONFIG);
    console.log("✅ Seeded default config");
  }
};

export const subscribeConfig = (callback) => {
  const r = ref(db, "config");
  return onValue(
    r,
    (snap) => {
      const val = snap.val();
      callback(val ? { ...DEFAULT_CONFIG, ...val } : DEFAULT_CONFIG);
    },
    (err) => {
      console.error("❌ subscribeConfig error:", err);
      callback(DEFAULT_CONFIG);
    }
  );
};

export const getConfig = async () => {
  const snap = await get(ref(db, "config"));
  const val = snap.val();
  return val ? { ...DEFAULT_CONFIG, ...val } : DEFAULT_CONFIG;
};

export const saveConfig = async (config) => {
  await set(ref(db, "config"), config);
  console.log("✅ Config saved:", config);
};

// ============ EMPLOYEES ============
export const seedEmployeesIfEmpty = async () => {
  const snap = await get(ref(db, "employees"));
  if (snap.exists()) return;
  const payload = {};
  DEFAULT_EMPLOYEES.forEach((emp, idx) => {
    const id = String(Date.now() + idx);
    payload[id] = {
      name: emp.name,
      empId: emp.empId,
      poc: emp.poc || "",
      passkey: newPasskey(),
    };
  });
  await set(ref(db, "employees"), payload);
  console.log("✅ Seeded", DEFAULT_EMPLOYEES.length, "employees");
};

export const subscribeEmployees = (callback) => {
  const r = ref(db, "employees");
  return onValue(
    r,
    (snap) => {
      const val = snap.val();
      if (!val) return callback([]);
      const arr = Object.entries(val).map(([id, data]) => ({
        id,
        name: data.name,
        empId: data.empId,
        poc: data.poc || "",
        passkey: data.passkey || "",
        photoUrl: data.photoUrl || "",
      }));
      callback(arr);
    },
    (err) => {
      console.error("❌ subscribeEmployees:", err);
      callback([]);
    }
  );
};

export const getEmployeeNames = async () => {
  const snap = await get(ref(db, "employees"));
  const val = snap.val();
  return val ? Object.values(val).map((e) => e.name) : [];
};

export const addEmployee = async (name, empId, poc) => {
  const trimmed = name.trim();
  if (!trimmed) return;
  const snap = await get(ref(db, "employees"));
  const val = snap.val() || {};
  const exists = Object.values(val).some(
    (e) => e.name.toLowerCase() === trimmed.toLowerCase()
  );
  if (exists) return;

  const nextId = empId?.trim() || generateNextEmpId(val);

  const id = String(Date.now());
  await set(ref(db, `employees/${id}`), {
    name: trimmed,
    empId: nextId,
    poc: (poc || "").trim(),
    passkey: newPasskey(),
  });
};

export const deleteEmployee = async (id) => {
  await set(ref(db, `employees/${id}`), null);
};

export const updateEmployeeEmpId = async (id, newEmpId) => {
  await update(ref(db, `employees/${id}`), { empId: newEmpId });
};

export const updateEmployeePoc = async (id, newPoc) => {
  await update(ref(db, `employees/${id}`), { poc: (newPoc || "").trim() });
};

export function newPasskey() {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
  return String(n).padStart(6, "0");
}

// Gives every existing employee a 6-digit passkey the first time
export const ensurePasskeys = async () => {
  const snap = await get(ref(db, "employees"));
  const patch = {};
  Object.entries(snap.val() || {}).forEach(([id, e]) => {
    if (!/^\d{6}$/.test(e.passkey || "")) patch[`${id}/passkey`] = newPasskey();
  });
  if (Object.keys(patch).length) await update(ref(db, "employees"), patch);
};

export const updatePasskey = async (id, passkey) => {
  await update(ref(db, `employees/${id}`), { passkey });
};

export const setEmployeePhoto = async (id, photoUrl) => {
  await update(ref(db, `employees/${id}`), { photoUrl });
};

export const verifyPasskey = async (name, entered) => {
  const snap = await get(ref(db, "employees"));
  return Object.values(snap.val() || {}).some(
    (e) => e.name === name && e.passkey && e.passkey === String(entered)
  );
};

export const generateNextEmpId = (existingVal) => {
  let max = 1000;
  Object.values(existingVal || {}).forEach((e) => {
    if (e.empId && /^\d+$/.test(e.empId)) {
      const n = parseInt(e.empId, 10);
      if (!isNaN(n) && n > max) max = n;
    }
  });
  return String(max + 1);
};

export const getUniquePocs = (employees) => {
  const map = new Map();
  for (const e of employees || []) {
    const poc = (e.poc || "").trim();
    if (!poc) continue;
    const key = poc.toLowerCase();
    if (map.has(key)) {
      map.get(key).count += 1;
    } else {
      map.set(key, { display: poc, count: 1 });
    }
  }
  return Array.from(map.values()).sort((a, b) =>
    a.display.localeCompare(b.display)
  );
};

// ============ DUPLICATE HANDLING ============
export const dedupeEmployees = (employees) => {
  const seen = new Map();
  const duplicates = [];

  for (const emp of employees) {
    const key = (emp.name || "").trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key)) {
      duplicates.push(emp);
    } else {
      seen.set(key, emp);
    }
  }

  return {
    unique: Array.from(seen.values()),
    duplicates,
  };
};

export const removeDuplicateEmployees = async () => {
  const snap = await get(ref(db, "employees"));
  const val = snap.val() || {};

  const seen = new Map();
  const toDelete = [];
  const sortedIds = Object.keys(val).sort();

  for (const id of sortedIds) {
    const emp = val[id];
    const key = (emp.name || "").trim().toLowerCase();
    if (!key) {
      toDelete.push(id);
      continue;
    }
    if (seen.has(key)) {
      toDelete.push(id);
    } else {
      seen.set(key, id);
    }
  }

  for (const id of toDelete) {
    await set(ref(db, `employees/${id}`), null);
  }

  console.log(`🧹 Removed ${toDelete.length} duplicate employee(s)`);
  return { removed: toDelete.length };
};

// ============ ATTENDANCE ============
export const getTodayKey = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const setRecord = async (dateKey, employee, patch) => {
  const safeEmp = encodeKey(employee);
  await update(ref(db, `attendance/${dateKey}/${safeEmp}`), patch);
  console.log("✅ Attendance updated:", dateKey, employee, patch);
};

export const subscribeAttendance = (dateKey, callback) => {
  const r = ref(db, `attendance/${dateKey}`);
  return onValue(
    r,
    (snap) => {
      const val = snap.val() || {};
      const decoded = {};
      Object.entries(val).forEach(([k, v]) => {
        decoded[decodeKey(k)] = v;
      });
      callback(decoded);
    },
    (err) => {
      console.error("❌ subscribeAttendance:", err);
      callback({});
    }
  );
};

export const getRecord = async (dateKey, employee) => {
  const safeEmp = encodeKey(employee);
  const snap = await get(ref(db, `attendance/${dateKey}/${safeEmp}`));
  return snap.val() || { checkIn: null, checkOut: null };
};

export const subscribeRecord = (dateKey, employee, callback) =>
  onValue(ref(db, `attendance/${dateKey}/${encodeKey(employee)}`), (snap) =>
    callback(snap.val() || {})
  );

export const subscribeAllAttendance = (callback) => {
  const r = ref(db, "attendance");
  return onValue(
    r,
    (snap) => {
      const val = snap.val() || {};
      const decoded = {};
      Object.entries(val).forEach(([dateKey, dayData]) => {
        decoded[dateKey] = {};
        Object.entries(dayData || {}).forEach(([empKey, rec]) => {
          decoded[dateKey][decodeKey(empKey)] = rec;
        });
      });
      callback(decoded);
    },
    (err) => {
      console.error("❌ subscribeAllAttendance:", err);
      callback({});
    }
  );
};

// ============ EMPLOYEE REPORT HELPERS ============
export const getEmployeeReport = (
  allAttendance,
  employeeName,
  fromDate,
  toDate
) => {
  const rows = [];

  Object.entries(allAttendance || {}).forEach(([dateKey, dayData]) => {
    if (dateKey < fromDate || dateKey > toDate) return;
    const rec = dayData?.[employeeName];
    if (!rec) return;

    const day = computeDay(rec);
    rows.push({
      date: dateKey,
      checkIn: rec.checkIn,
      checkOut: rec.checkOut,
      hours: +(day.net / 60).toFixed(2),
      breakMins: day.breakMins,
      status:
        rec.checkIn && rec.checkOut
          ? "Present"
          : rec.checkIn
          ? "Working"
          : "Absent",
    });
  });

  rows.sort((a, b) => a.date.localeCompare(b.date));
  return rows;
};

export const getWeekRange = () => {
  const now = new Date();
  const day = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((day + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return {
    from: localDateKey(monday),
    to: localDateKey(sunday),
  };
};

export const getMonthRange = () => {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    from: localDateKey(first),
    to: localDateKey(last),
  };
};

export const getLast30DaysRange = () => {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 29);
  return {
    from: localDateKey(from),
    to: localDateKey(to),
  };
};
// ============ BREAKS ============
const DEFAULT_BREAKS = {
  beforeLunch: { name: "Break before lunch", minutes: 15, order: 1 },
  afterLunch: { name: "Break after lunch", minutes: 15, order: 2 },
};

export const seedBreaksIfNeeded = async () => {
  const flag = await get(ref(db, "meta/breaksSeeded"));
  if (flag.exists()) return; // admin may delete every break, so seed only once
  await set(ref(db, "breakTypes"), DEFAULT_BREAKS);
  await set(ref(db, "meta/breaksSeeded"), true);
};

export const subscribeBreakTypes = (callback) =>
  onValue(ref(db, "breakTypes"), (snap) =>
    callback(
      Object.entries(snap.val() || {})
        .map(([id, b]) => ({ id, ...b }))
        .sort((a, b) => (a.order || 0) - (b.order || 0))
    )
  );

export const saveBreakType = async (id, { name, minutes, order }) => {
  const key = id || String(Date.now());
  await set(ref(db, `breakTypes/${key}`), { name, minutes, order: order || Date.now() });
};

export const deleteBreakType = async (id) => set(ref(db, `breakTypes/${id}`), null);

const breakPath = (date, employee, id) =>
  `attendance/${date}/${encodeKey(employee)}/breaks/${id}`;

export const startBreak = async (date, employee, type, time) =>
  set(ref(db, breakPath(date, employee, type.id)), {
    name: type.name,
    limit: type.minutes,
    start: time,
  });

export const endBreak = async (date, employee, id, time) =>
  update(ref(db, breakPath(date, employee, id)), { end: time });

// ============ DAILY WORK UPDATES ============
export const addUpdate = async (date, employee, entry) =>
  set(ref(db, `updates/${date}/${encodeKey(employee)}/${Date.now()}`), entry);

const decodeDay = (day) => {
  const out = {};
  Object.entries(day || {}).forEach(([k, v]) => {
    out[decodeKey(k)] = Object.values(v);
  });
  return out;
};

export const subscribeUpdates = (date, callback) =>
  onValue(ref(db, `updates/${date}`), (snap) => callback(decodeDay(snap.val())));

export const getAllUpdates = async () => {
  const val = (await get(ref(db, "updates"))).val() || {};
  return Object.fromEntries(Object.entries(val).map(([d, day]) => [d, decodeDay(day)]));
};

// ============ 3-MONTH DELETE CYCLE ============
export const CYCLE_DAYS = 90;

export const ensureCycle = async () => {
  const snap = await get(ref(db, "meta/cycleStart"));
  if (snap.exists()) return;
  const dates = Object.keys((await get(ref(db, "attendance"))).val() || {}).sort();
  await set(ref(db, "meta/cycleStart"), dates[0] || localDateKey());
};

export const subscribeCycle = (callback) =>
  onValue(ref(db, "meta/cycleStart"), (snap) => {
    if (!snap.val()) return;
    const [y, m, d] = snap.val().split("-").map(Number);
    const deleteOn = new Date(y, m - 1, d + CYCLE_DAYS);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysLeft = Math.round((deleteOn - today) / 86400000);
    callback({ start: snap.val(), deleteOn, daysLeft, due: daysLeft <= 0 });
  });

// Keeps employees, photos, break settings and time windows
export const deleteCycleData = async () => {
  await set(ref(db, "attendance"), null);
  await set(ref(db, "updates"), null);
  await set(ref(db, "meta/cycleStart"), localDateKey());
};
