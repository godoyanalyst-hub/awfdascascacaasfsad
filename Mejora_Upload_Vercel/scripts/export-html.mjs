import { build } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readFileSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';

// La compilación normal de Vercel sigue sirviendo los archivos por separado.
const bundle = await build({
  plugins: [viteSingleFile()],
  build: { write: false },
});
const index = bundle.output.find(item => item.fileName === 'index.html');
if (!index) throw new Error('No se generó index.html');

// El plugin incrusta los módulos y las fuentes. Las fotos en public conservan
// sus rutas estables y se incluyen también en la versión para abrir sin servidor.
const mime = { '.png': 'png', '.svg': 'svg+xml', '.webp': 'webp', '.avif': 'avif', '.jpg': 'jpeg', '.jpeg': 'jpeg' };
const assets = /(?<=["'(])\.?\/(mejora\.svg|imagenes\/[\w-]+\.(?:avif|webp|jpe?g|png|svg))(?=["')])/g;
// La copia local ya lleva estos recursos integrados. Evita duplicarlos en la cabecera.
const html = index.source.replace(/<link rel="preload"[^>]*>/g, '').replace(assets, (_, file) => {
  const bytes = readFileSync('public/' + file);
  return 'data:image/' + mime[extname(file)] + ';base64,' + bytes.toString('base64');
});
writeFileSync('WebMejora.html', html);
console.log('WebMejora.html listo para abrir en el navegador.');
