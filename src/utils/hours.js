const toMin = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export const minutesBetween = (a, b) => (a && b ? Math.max(0, toMin(b) - toMin(a)) : 0);

// Work time = check-out minus check-in, minus breaks taken
export function computeDay(rec = {}, now) {
  const end = rec.checkOut || now;
  const gross = minutesBetween(rec.checkIn, end);
  let breakMins = 0;
  let overMins = 0;
  Object.values(rec.breaks || {}).forEach((b) => {
    const used = minutesBetween(b.start, b.end || end);
    breakMins += used;
    overMins += Math.max(0, used - (b.limit || 0));
  });
  return { gross, breakMins, overMins, net: Math.max(0, gross - breakMins) };
}

export const formatMins = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`);
