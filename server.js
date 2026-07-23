const express = require('express');
const fs = require('fs');
const path = require('path');
const chokidar = require('chokidar');

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname);
const FOTOS_DIR = path.join(ROOT, 'fotos');

// Serve arquivos estáticos da pasta do projeto (index.html, style.css, script.js, fotos/)
app.use(express.static(ROOT));

function listImages() {
  const exts = /\.(jpe?g|png|gif|webp|svg)$/i;
  try {
    const files = fs.readdirSync(FOTOS_DIR);
    return files.filter((f) => exts.test(f));
  } catch (err) {
    return [];
  }
}

app.get('/api/files', (req, res) => {
  res.json(listImages());
});

// SSE (Server-Sent Events) para notificar mudanças
let clients = [];
app.get('/events', (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive'
  });
  res.flushHeaders();
  res.write('retry: 10000\n\n');
  clients.push(res);
  req.on('close', () => {
    clients = clients.filter((c) => c !== res);
  });
});

function notifyAll() {
  clients.forEach((res) => {
    try {
      res.write(`data: update\n\n`);
    } catch (err) {}
  });
}

// Observa a pasta fotos/ e notifica quando houver add/unlink/change
try {
  const watcher = chokidar.watch(FOTOS_DIR, { ignoreInitial: true, depth: 0 });
  watcher.on('add', () => notifyAll());
  watcher.on('unlink', () => notifyAll());
  watcher.on('change', () => notifyAll());
} catch (err) {
  console.error('Não foi possível iniciar o watcher:', err.message);
}

app.listen(PORT, () => {
  console.log(`Servidor iniciado em http://localhost:${PORT}`);
});
