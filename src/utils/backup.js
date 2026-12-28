import * as XLSX from "xlsx";
import JSZip from "jszip";
import { getAllAttendance, getAllUpdates, localDateKey } from "./storage";
import { computeDay, formatMins } from "./hours";
import { prettyTime } from "./timeUtils";
import { callApi } from "./api";

const safe = (s) => String(s).replace(/[^\p{L}\p{N} ._-]/gu, "_");

// One ZIP with an Excel workbook and every uploaded file
export async function downloadBackup(onProgress = () => {}) {
  const [attendance, updates] = await Promise.all([getAllAttendance(), getAllUpdates()]);
  const zip = new JSZip();
  const days = [];
  const breaks = [];
  const notes = [];
  const files = [];

  Object.keys(attendance).sort().forEach((date) => {
    Object.entries(attendance[date]).forEach(([emp, rec]) => {
      const d = computeDay(rec);
      days.push({
        Date: date, Employee: emp,
        "Check In": prettyTime(rec.checkIn), "Check Out": prettyTime(rec.checkOut),
        "Total Time": formatMins(d.gross), "Break Time": formatMins(d.breakMins), "Work Time": formatMins(d.net),
      });
      Object.values(rec.breaks || {}).forEach((b) =>
        breaks.push({ Date: date, Employee: emp, Break: b.name, Start: prettyTime(b.start), End: prettyTime(b.end), "Limit (min)": b.limit })
      );
    });
  });

  Object.keys(updates).sort().forEach((date) => {
    Object.entries(updates[date]).forEach(([emp, list]) => {
      list.forEach((u, i) => {
        const paths = (u.files || []).map((f, j) => {
          const path = `files/${date}/${safe(emp)}/${i + 1}-${j + 1}-${safe(f.name)}`;
          files.push({ path, url: f.url });
          return path;
        });
        notes.push({ Date: date, Employee: emp, Time: prettyTime(u.time), Update: u.text, Files: paths.join(", ") });
      });
    });
  });

  for (let i = 0; i < files.length; i++) {
    onProgress(`Downloading file ${i + 1} of ${files.length}`);
    const res = await fetch(files[i].url);
    if (!res.ok) throw new Error("A file could not be downloaded, so the backup was stopped. For PDFs, allow PDF delivery in Cloudinary security settings.");
    zip.file(files[i].path, await res.arrayBuffer());
  }

  const wb = XLSX.utils.book_new();
  [["Attendance", days], ["Breaks", breaks], ["Daily updates", notes]].forEach(([name, rows]) =>
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), name)
  );
  zip.file("attendance.xlsx", XLSX.write(wb, { type: "array", bookType: "xlsx" }));

  const url = URL.createObjectURL(await zip.generateAsync({ type: "blob" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `attendance-backup-${localDateKey()}.zip`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export async function deleteUploadedFiles(password) {
  const updates = await getAllUpdates();
  const ids = Object.values(updates).flatMap((day) =>
    Object.values(day).flatMap((list) => list.flatMap((u) => (u.files || []).map((f) => f.publicId)))
  );
  for (let i = 0; i < ids.length; i += 20) {
    await callApi("cloudinary-delete", { password, publicIds: ids.slice(i, i + 20) });
  }
}
