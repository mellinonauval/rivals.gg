/** Phones with very little memory, or visitors who asked their browser to save data. */
export const lite = () => {
  if (typeof navigator === "undefined") return false;
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return !!n.connection?.saveData || (n.deviceMemory ?? 8) <= 2;
};

/** Screens above 75 Hz get every second frame: the scenes look the same and the GPU does half the work. */
export const MIN_FRAME = 12;

/** Feed it frame times. On a slow GPU it tries a lower resolution, and keeps it only if that really is faster. */
export function pace(set: (quality: number) => void) {
  let n = 0, sum = 0, full = 0, done = false;
  return (ms: number) => {
    if (done || ms > 250 || ++n <= 20) return; // skip start-up frames
    sum += ms;
    if (n < 80) return;
    const avg = sum / 60;
    n = sum = 0;
    if (!full) {
      if (avg < 24) done = true;
      else { full = avg; set(0.62); }
    } else {
      if (avg > full * 0.8) set(1);
      done = true;
    }
  };
}
