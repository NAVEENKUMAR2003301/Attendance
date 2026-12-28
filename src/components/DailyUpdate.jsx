import React, { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import UpdateList from "./UpdateList";
import { addUpdate, subscribeUpdates } from "../utils/storage";
import { uploadFile, checkFile } from "../utils/cloudinary";
import { formatTime } from "../utils/timeUtils";

const MAX_FILES = 5;

export default function DailyUpdate({ date, employee, passkey }) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [list, setList] = useState([]);
  const input = useRef(null);

  useEffect(() => subscribeUpdates(date, (day) => setList(day[employee] || [])), [date, employee]);

  const pick = (e) => {
    const next = [...files, ...e.target.files];
    e.target.value = "";
    const problem = next.map(checkFile).find(Boolean) || (next.length > MAX_FILES ? `Up to ${MAX_FILES} files per update` : "");
    setError(problem);
    if (!problem) setFiles(next);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim() && files.length === 0) return setError("Write something or attach a file");
    setError("");
    try {
      const uploaded = [];
      for (let i = 0; i < files.length; i++) {
        setBusy(`Uploading ${i + 1} of ${files.length}`);
        uploaded.push(await uploadFile(files[i], { name: employee, passkey, kind: "update" }));
      }
      setBusy("Saving");
      await addUpdate(date, employee, { text: text.trim(), files: uploaded, time: formatTime() });
      setText("");
      setFiles([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <section className="rounded-2xl border border-line p-4 sm:p-5">
      <h2 className="text-lg font-semibold text-ink">Today's work update</h2>
      <form onSubmit={submit} className="mt-3 space-y-3">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={3000}
          rows={4}
          aria-label="What did you work on today?"
          placeholder="What did you work on today?"
          className="w-full rounded-xl border border-line bg-surface text-ink text-sm px-3 py-2.5 focus:outline-none focus:border-gold focus:ring-4 focus:ring-gold/20"
        />
        {files.map((f, i) => (
          <div key={i} className="flex items-center justify-between gap-2 text-xs text-ink bg-subtle rounded-lg px-3 py-2">
            <span className="truncate">{f.name}</span>
            <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles(files.filter((_, j) => j !== i))}>
              <Icon name="cross" />
            </button>
          </div>
        ))}
        <input ref={input} type="file" multiple accept="image/*,application/pdf" onChange={pick} className="hidden" />
        <div className="flex gap-2">
          <button type="button" onClick={() => input.current.click()} disabled={!!busy} className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-line text-ink text-sm font-semibold py-2.5 hover:border-gold">
            <Icon name="upload" /> Add pictures or PDF
          </button>
          <button type="submit" disabled={!!busy} className="btn-primary flex-1 rounded-xl text-sm font-bold py-2.5 disabled:opacity-60">
            {busy || "Send update"}
          </button>
        </div>
        {error && <p role="alert" className="text-sm font-semibold text-rose-600 dark:text-rose-300">{error}</p>}
      </form>
      {list.length > 0 && (
        <div className="mt-4">
          <UpdateList list={list} />
        </div>
      )}
    </section>
  );
}
