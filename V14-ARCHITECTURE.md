# V23 architecture

## Template contract

V23 is an independent Gate-based application. It retains proven presentation and interaction implementations while using Gate REST/WebSocket market data. Selectable periods are 30m, 1H, 2H, 4H and 8H; 2H is derived from the 1H source.

The following established implementations remain active: K-line view and viewport, EMA engine and overlay, drawing tools, logo module, rolling cards, timeframe wheel, lifecycle handling, symbol rotation, transition timing, pause behavior, cache-first rendering and background EMA preparation.

## Gate adapter

- REST base: `https://api.gateio.ws/api/v4/futures/usdt`
- WebSocket: `wss://fx-ws.gateio.ws/v4/ws/usdt`
- Native WebSocket intervals: `30m`, `1h`, `4h`, `8h`.
- `2H` is synthesized from two consecutive Gate `1h` candles, aligned to UTC+8 even hours (equivalent to epoch 7200-second boundaries).
- 2H Open/High/Low/Close/Volume/turnover: first open, max high, min low, second close, and sum of both volumes/turnovers.
- A 2H bar is emitted only when both 1H halves exist, except a provisional first-half-only bar while that first 1H candle is still forming. A missing first or second half is never fabricated.
- 2H history/backfill reads 1H REST candles and aggregates them; 2H realtime updates are derived from 1H WebSocket pushes. 2H EMA is computed independently from closed 2H bars.
- Contract mapping: the V23 catalog symbols map to Gate `*_USDT` contract identifiers.
- Futures candle history uses Gate's object response fields `t/o/h/l/c/v/sum`; WebSocket candles use the same OHLCV fields.
- Historical requests use `from/to` Unix seconds without `limit`; request windows are bounded below Gate's 2,000-candle maximum.

## K-line and EMA lifecycle

1. Read the selected Gate series from the V23-specific IndexedDB cache.
2. Render available K-line cache immediately; do not block chart display on history or EMA validation.
3. Reconcile latest REST candles and backfill historical ranges in the background.
4. Subscribe to every configured instrument and all five native Gate intervals.
5. Persist real-time candle updates asynchronously; detect gaps and trigger targeted repair.
6. Build EMA only from closed candles. Prepare/rebuild EMA in the background and carry the last closed EMA value across the forming candle for display.
7. Keep bounded in-memory K-line, metadata and EMA hot caches; invalidate them on writes and cross-tab updates.
8. Suspend/resume REST repair and WebSocket subscriptions with page lifecycle events.

## Storage isolation

V23 uses its own Gate cache database and V23 local-storage namespaces. Legacy viewport state is read only through explicit migration paths: the V23 legacy viewport record is normalized and migrated once, and per-series V23 legacy viewport keys are removed only after the V23 record is successfully persisted. Market data, drawing data and coordination remain in their V23-specific storage namespaces. The full-screen layout uses V23-prefixed CSS custom properties.
