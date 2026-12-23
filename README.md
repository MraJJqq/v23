# VEGAS V23 · Gate

V23 is a standalone Gate-based application. Its presentation and interaction modules retain proven implementations; the market adapter and native candle periods are Gate-specific.

- Instruments: BTC, HYPE, XAU, CL, SKHYNIX, MU, OPENAI, MSFT, GOOGL, SPCX, NVDA.
- Selectable periods: 30m, 1H, 2H, 4H, 8H.
- 2H is derived from Gate 1H REST/WS candles; UTC+8 even-hour alignment, no fabricated bars.
- Presentation and interaction: established K-line/EMA view, drawing tools, logo, rolling cards, page lifecycle, symbol rotation and timeframe transitions.
- Market adapter: Gate USDT perpetual futures REST + WebSocket.
- Data lifecycle: cache-first rendering, IndexedDB persistence, independent background history repair, real-time candle ingestion, and non-blocking EMA preparation.

Run validation with `npm test`.
