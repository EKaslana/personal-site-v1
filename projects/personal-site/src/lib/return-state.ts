export interface ReturnStateSnapshot {
  path: string;
  scrollY: number;
  createdAt: number;
}

const RETURN_STATE_KEY = "personal-site:return-state";
const MAX_RETURN_STATE_AGE_MS = 30 * 60 * 1000;

function canUseStorage() {
  return typeof window !== "undefined";
}

export function saveReturnState(snapshot: Omit<ReturnStateSnapshot, "createdAt">) {
  if (!canUseStorage()) {
    return;
  }

  const payload: ReturnStateSnapshot = {
    ...snapshot,
    createdAt: Date.now(),
  };

  window.sessionStorage.setItem(RETURN_STATE_KEY, JSON.stringify(payload));
}

export function readReturnState() {
  if (!canUseStorage()) {
    return null;
  }

  const raw = window.sessionStorage.getItem(RETURN_STATE_KEY);

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<ReturnStateSnapshot>;

    if (
      typeof parsed.path !== "string" ||
      typeof parsed.scrollY !== "number" ||
      typeof parsed.createdAt !== "number"
    ) {
      window.sessionStorage.removeItem(RETURN_STATE_KEY);
      return null;
    }

    if (Date.now() - parsed.createdAt > MAX_RETURN_STATE_AGE_MS) {
      window.sessionStorage.removeItem(RETURN_STATE_KEY);
      return null;
    }

    return parsed as ReturnStateSnapshot;
  } catch {
    window.sessionStorage.removeItem(RETURN_STATE_KEY);
    return null;
  }
}

export function clearReturnState() {
  if (!canUseStorage()) {
    return;
  }

  window.sessionStorage.removeItem(RETURN_STATE_KEY);
}
