import React, { useState } from "react";
import { callApi } from "../utils/api";
import Icon from "./Icon";

export default function AdminLogin({ onSuccess, onBack }) {
  const [pwd, setPwd] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await callApi("admin-login", { password: pwd });
      onSuccess(pwd);
    } catch (err) {
      setError(err.message);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setPwd("");
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center px-4 pt-20 pb-8">
      <div className="w-full max-w-md animate-rise">
        <form onSubmit={handleSubmit} className={`card framed p-8 sm:p-10 ${shake ? "animate-shake" : ""}`}>
          <button
            type="button"
            onClick={onBack}
            className="relative inline-flex items-center gap-2 text-muted hover:text-ink font-semibold text-sm mb-4"
          >
            <Icon name="arrow" /> Back
          </button>

          <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-brand to-brand2 border-2 border-gold text-white flex items-center justify-center">
              <Icon name="lock" className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-semibold text-ink">Admin access</h2>
            <p className="text-muted text-sm mt-1">Enter your password to continue</p>
          </div>

          <input
            type="password"
            value={pwd}
            onChange={(e) => {
              setPwd(e.target.value);
              setError("");
            }}
            placeholder="Password"
            aria-label="Password"
            autoFocus
            className="relative w-full px-4 py-3 rounded-xl border border-line bg-surface text-ink focus:outline-none focus:border-gold focus:ring-4 focus:ring-gold/20"
          />

          {error && <p className="text-rose-600 dark:text-rose-300 text-sm mt-2 font-semibold">{error}</p>}

          <button type="submit" className="btn-primary relative w-full mt-5 py-3 rounded-xl font-bold">
            Unlock dashboard
          </button>
        </form>
      </div>
    </div>
  );
}
