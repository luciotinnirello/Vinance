// BTC, ETH y BNB: en vivo desde Binance; si no responde, CoinGecko una vez por minuto.
const KEY = 'vinance-real';
const GECKO = { BTC: 'bitcoin', ETH: 'ethereum', BNB: 'binancecoin' };

export function watchReal(cb) {
  let d = {}, ws, last = 0, wait = 3000;
  try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const show = live => cb({ ...d, live });
  if (d.at) show(false);

  function connect() {
    ws = new WebSocket('wss://data-stream.binance.vision/stream?streams=btcusdt@miniTicker/ethusdt@miniTicker/bnbusdt@miniTicker');
    ws.onmessage = e => {
      const m = JSON.parse(e.data).data, k = m.s.replace('USDT', '');
      if (!GECKO[k]) return;
      d = { ...d, [k]: { usd: +m.c, chg: (m.c / m.o - 1) * 100 }, at: Date.now(), src: 'Binance' };
      last = d.at; wait = 3000; show(true);
    };
    ws.onclose = () => { setTimeout(connect, wait); wait = Math.min(wait * 2, 60000); };
  }

  async function backup() {
    if (document.hidden || Date.now() - last < 30000) return;
    try {
      const r = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,binancecoin&vs_currencies=usd&include_24hr_change=true');
      if (!r.ok) throw 0;
      const j = await r.json(), n = {};
      for (const k in GECKO) n[k] = { usd: j[GECKO[k]].usd, chg: j[GECKO[k]].usd_24h_change };
      if (Date.now() - last < 30000) return;
      d = { ...n, at: Date.now(), src: 'CoinGecko' };
    } catch {}
    if (d.at) show(false);
  }

  connect();
  setTimeout(backup, 6000);
  setInterval(backup, 60000);
  setInterval(() => {
    try { if (d.at) localStorage.setItem(KEY, JSON.stringify(d)); } catch {}
    if (last && Date.now() - last > 30000) { show(false); if (ws.readyState === 1) ws.close(); }
  }, 10000);
}
