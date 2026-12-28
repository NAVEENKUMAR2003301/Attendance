import React from "react";
import Icon from "./Icon";
import { prettyTime } from "../utils/timeUtils";

export default function UpdateList({ list }) {
  return (
    <ul className="space-y-2">
      {list.map((u, i) => (
        <li key={i} className="rounded-xl bg-subtle px-3 py-2.5">
          <div className="text-xs text-muted">{prettyTime(u.time)}</div>
          {u.text && <p className="text-sm text-ink whitespace-pre-wrap break-words">{u.text}</p>}
          {u.files?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {u.files.map((f) => (
                <a key={f.publicId} href={f.url} target="_blank" rel="noopener noreferrer" className="block hover:scale-105 transition" title={f.name}>
                  {f.type === "image" ? (
                    <img src={f.url} alt={f.name} loading="lazy" className="w-16 h-16 rounded-lg object-cover border border-line" />
                  ) : (
                    <span className="flex items-center gap-1.5 rounded-lg border border-gold/50 bg-surface px-3 py-2 text-xs font-semibold text-ink max-w-[12rem]">
                      <Icon name="download" /> <span className="truncate">{f.name}</span>
                    </span>
                  )}
                </a>
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
