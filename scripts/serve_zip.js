const http = require('http');
const fs = require('fs');
const path = require('path');

const ZIP_PATH = path.resolve('C:/Users/Admin/Desktop/servicehub_source_code.zip');
const PORT = 5055;

const server = http.createServer((req, res) => {
  if (req.url === '/download' || req.url === '/servicehub_source_code.zip') {
    if (!fs.existsSync(ZIP_PATH)) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('ZIP file not found on Desktop.');
    }
    const stat = fs.statSync(ZIP_PATH);
    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Length': stat.size,
      'Content-Disposition': 'attachment; filename="servicehub_source_code.zip"',
    });
    const readStream = fs.createReadStream(ZIP_PATH);
    readStream.pipe(res);
  } else {
    // Beautiful HTML landing page for 1-click download in browser
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>ServiceHub Source Code Download</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0F172A; color: #F8FAFC; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
    .card { background: #1E293B; border: 1px solid #334155; border-radius: 20px; padding: 40px; text-align: center; max-width: 480px; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
    h1 { margin-top: 0; font-size: 1.6rem; color: #FDA4AF; }
    p { color: #94A3B8; font-size: 0.95rem; line-height: 1.6; }
    .badge { display: inline-block; background: rgba(225, 29, 72, 0.15); color: #FB7185; padding: 6px 14px; border-radius: 999px; font-size: 0.8rem; font-weight: 600; margin-bottom: 16px; }
    .btn { display: inline-flex; align-items: center; justify-content: center; background: #E11D48; color: #FFF; text-decoration: none; font-weight: 700; padding: 14px 28px; border-radius: 12px; margin-top: 20px; transition: 0.2s; box-shadow: 0 4px 14px rgba(225, 29, 72, 0.4); }
    .btn:hover { background: #BE123C; transform: translateY(-2px); }
    .path { margin-top: 24px; font-family: monospace; font-size: 0.8rem; color: #64748B; word-break: break-all; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">ZIP READY FOR DOWNLOAD</div>
    <h1>ServiceHub Complete Project</h1>
    <p>Your full clean project source code archive is ready (includes Backend, Web Frontend, Mobile App, Tests, Documentation, and Configs).</p>
    <a href="/download" class="btn">⬇ Download servicehub_source_code.zip (26.9 MB)</a>
    <div class="path">Saved locally on your Desktop:<br><b>C:\\Users\\Admin\\Desktop\\servicehub_source_code.zip</b></div>
  </div>
</body>
</html>`);
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`ZIP Download server running at http://localhost:${PORT}/`);
  console.log(`Direct download: http://localhost:${PORT}/download`);
});
