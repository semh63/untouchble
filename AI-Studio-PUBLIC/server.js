const http = require("node:http"),
  fs = require("node:fs"),
  path = require("node:path");
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const name = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  const type = {
    ".webmanifest":"application/manifest+json", ".gif": "image/gif",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".html": "text/html",
    ".css": "text/css",
    ".js": "text/javascript",
    ".woff2": "font/woff2",
  }[path.extname(name)];
  if (!type || !/^[a-zA-Z0-9_.-]+$/.test(name)) {
    res.writeHead(404);
    return res.end();
  }
  fs.readFile(path.join(__dirname, name==="index.html" ? "." : "public", name), (err, b) => {
    if (err) {
      res.writeHead(404);
      return res.end();
    }
    res.setHeader("Content-Type", type);
    res.end(b);
  });
});

server.listen(Number(process.env.PORT||3000),"0.0.0.0");
