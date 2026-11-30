const DAY_MS = 24 * 60 * 60 * 1000;

export function computeStatus({ lastCheckIn, intervalDays, graceDays, now }) {
  const last = new Date(lastCheckIn).getTime();
  const current = new Date(now).getTime();
  const dueAt = last + intervalDays * DAY_MS;
  const releaseAt = dueAt + graceDays * DAY_MS;

  if (current < dueAt) {
    return {
      state: "protected",
      dueAt: new Date(dueAt).toISOString(),
      releaseAt: new Date(releaseAt).toISOString(),
      msUntilDue: dueAt - current,
      msUntilRelease: releaseAt - current,
      progress: Math.max(0, Math.min(1, (current - last) / (dueAt - last)))
    };
  }

  if (current < releaseAt) {
    return {
      state: "grace",
      dueAt: new Date(dueAt).toISOString(),
      releaseAt: new Date(releaseAt).toISOString(),
      msUntilDue: 0,
      msUntilRelease: releaseAt - current,
      progress: 1
    };
  }

  return {
    state: "released",
    dueAt: new Date(dueAt).toISOString(),
    releaseAt: new Date(releaseAt).toISOString(),
    msUntilDue: 0,
    msUntilRelease: 0,
    progress: 1
  };
}

export function formatDuration(ms) {
  if (ms <= 0) return "now";
  const days = Math.floor(ms / DAY_MS);
  const hours = Math.floor((ms % DAY_MS) / (60 * 60 * 1000));
  const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}
