const http = require("http");
const PORT = Number(process.env.PORT) || 4850;
const hits = [];

const TRACKER_JS = `(function(){fetch("http://127.0.0.1:${PORT}/api/collect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:location.pathname,ref:document.referrer||"direct",lang:navigator.language})}).catch(()=>{});})();`;

const HTML = `<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8"/><title>OPİFEX ANALYTICS</title><style>
*{box-sizing:border-box}body{margin:0;background:#08080d;color:#ececf1;font:13px/1.5 Inter,'Segoe UI',system-ui,sans-serif}
.top{height:46px;display:flex;align-items:center;justify-content:space-between;padding:0 18px;background:#101016;border-bottom:1px solid #23232f}
.brand{display:flex;align-items:center;gap:8px;font-weight:600}.wrap{max-width:1040px;margin:24px auto;padding:0 18px}
.card{background:#101016;border:1px solid #23232f;border-radius:10px;padding:16px;margin-bottom:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:14px}
.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.mono{font-family:'JetBrains Mono',Consolas,monospace}
.muted{color:#9898a6;font-size:12px}.btn{height:34px;padding:0 14px;border-radius:6px;border:1px solid #23232f;background:#16161e;color:#ececf1;cursor:pointer;font:inherit}
.btn.p{background:#7c6cff;border-color:#7c6cff;color:#fff;font-weight:500}.btn.d{border-color:#ff6b81;color:#ff6b81}
.in{background:#16161e;border:1px solid #23232f;color:#ececf1;border-radius:6px;padding:7px 10px;font:inherit;outline:none}
.in:focus{border-color:#7c6cff}.badge{display:inline-block;padding:2px 8px;border-radius:99px;font-size:11px;background:rgba(124,108,255,.15);color:#b9adff}
.badge.ok{background:rgba(61,220,151,.15);color:#3ddc97}.badge.err{background:rgba(255,107,129,.15);color:#ff6b81}
.item{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#16161e;border:1px solid #23232f;border-radius:8px;margin-bottom:8px}
</style></head><body>
<div class="top"><div class="brand"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2l8.66 5v10L12 22l-8.66-5V7L12 2z" fill="rgba(124,108,255,0.2)" stroke="#7c6cff" stroke-width="1.8"/><circle cx="12" cy="12" r="2.5" fill="#7c6cff"/></svg><span>OPİFEX ANALYTICS</span><span class="badge ok">Çerezsiz · GDPR</span></div><a class="muted" href="https://opifex.com.tr/" target="_blank">opifex.com.tr</a></div>
<div class="wrap" id="app"></div>
<script>
async function load(){
  const d=await (await fetch('/api/stats')).json();
  app.innerHTML='<div class="grid"><div class="card"><div class="muted">Toplam Görüntüleme</div><h2 class="mono">'+d.total+'</h2></div><div class="card"><div class="muted">Benzersiz Sayfa</div><h2 class="mono">'+Object.keys(d.pages).length+'</h2></div><div class="card"><div class="muted">Yerleştirme Kodu</div><div class="mono" style="font-size:11px;margin-top:6px">&lt;script src="http://127.0.0.1:4850/tracker.js"&gt;&lt;/script&gt;</div></div></div>'+
  '<div class="card"><h3>En Çok Ziyaret Edilen Sayfalar</h3>'+
  (Object.entries(d.pages).map(([p,c])=>'<div class="item"><span class="mono">'+p+'</span><span class="badge ok">'+c+'</span></div>').join('')||'<p class="muted">Henüz ziyaret kaydı yok.</p>')+'</div>';
}
load(); setInterval(load, 3000);
</script></body></html>`;

http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    if (req.url === "/tracker.js") { res.writeHead(200, { "Content-Type": "application/javascript" }); return res.end(TRACKER_JS); }
    if (req.url === "/api/collect" && req.method === "POST") {
      const d = JSON.parse(body || "{}");
      hits.push({ path: String(d.path || "/"), ref: String(d.ref || "direct"), at: Date.now() });
      res.writeHead(200, { "Content-Type": "application/json" }); return res.end('{"ok":true}');
    }
    if (req.url === "/api/stats") {
      const pages = {};
      for (const h of hits) pages[h.path] = (pages[h.path] || 0) + 1;
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ total: hits.length, pages }));
    }
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(HTML);
  });
}).listen(PORT, "127.0.0.1", () => console.log("OPİFEX ANALYTICS -> http://127.0.0.1:" + PORT));
