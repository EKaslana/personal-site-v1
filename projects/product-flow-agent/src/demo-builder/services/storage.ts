import { HistoryRecord } from "../types";

const STORAGE_KEY = "demo-builder.history.v1";

export function loadHistory(): HistoryRecord[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as HistoryRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveHistory(records: HistoryRecord[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, 20)));
}

export function addHistory(record: HistoryRecord) {
  const records = [record, ...loadHistory().filter((item) => item.id !== record.id)];
  saveHistory(records);
  return records;
}

export function deleteHistory(id: string) {
  const records = loadHistory().filter((item) => item.id !== id);
  saveHistory(records);
  return records;
}
