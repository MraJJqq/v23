import { withKlineNamedLock } from "./cross-tab-locks.js";

export async function withKlineSeriesLock(key, work, options = {}) {
  return withKlineNamedLock("vegas-v23-kline:" + String(key), work, { ...options, failClosed: false });
}
