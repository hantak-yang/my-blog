import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT ?? 3000);
const WATCH_DIRS = ['content', 'static', 'src'];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

// 빌드는 별도 프로세스로 돌린다. 그래야 src/의 템플릿을 고쳐도 매번 새 코드로 빌드된다.
function rebuild() {
  spawnSync(process.execPath, [path.join(ROOT, 'src', 'build.js')], { stdio: 'inherit' });
}

let timer = null;
function scheduleRebuild() {
  clearTimeout(timer);
  timer = setTimeout(rebuild, 100); // 저장 한 번에 이벤트가 여러 번 오는 것을 묶는다.
}

function resolveFile(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const file = path.join(OUT_DIR, path.normalize(decoded));
  // dist/ 밖으로 나가는 경로(../)를 막는다.
  if (!file.startsWith(OUT_DIR)) return null;
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) return path.join(file, 'index.html');
  return file;
}

rebuild();
for (const dir of WATCH_DIRS) {
  fs.watch(path.join(ROOT, dir), { recursive: true }, scheduleRebuild);
}

http
  .createServer((req, res) => {
    let file = null;
    try {
      file = resolveFile(req.url);
    } catch {
      file = null;
    }
    if (file && fs.existsSync(file)) {
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] ?? 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
      return;
    }
    res.writeHead(404, { 'Content-Type': MIME['.html'] });
    const notFound = path.join(OUT_DIR, '404.html');
    res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : 'Not Found');
  })
  .listen(PORT, () => {
    console.log(`개발 서버: http://localhost:${PORT}  (content/, static/, src/ 변경 시 자동 재빌드)`);
  });
