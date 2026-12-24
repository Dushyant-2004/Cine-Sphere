const windows = new Map<string, { end: number; count: number }>();
export function limit(key: string, max: number) {
  const now = Date.now();
  if (windows.size > 5000)
    for (const [k, v] of windows) if (v.end <= now) windows.delete(k);
  let w = windows.get(key);
  if (!w || w.end <= now) {
    w = { end: now + 60000, count: 0 };
    windows.set(key, w);
  }
  if (++w.count > max) throw Error("Too many requests. Try again in a minute.");
}
