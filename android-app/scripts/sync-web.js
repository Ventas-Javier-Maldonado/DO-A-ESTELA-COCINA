const fs = require('node:fs');
const path = require('node:path');

const appRoot = path.resolve(__dirname, '..');
const webRoot = path.resolve(appRoot, '..');
const destination = path.join(appRoot, 'www');

const files = [
  'index.html',
  'styles.css',
  'app.js',
  'bd-config.js',
  'bd-connect.js',
  'bd-init.js',
  'service.js',
  'sw.js',
  'manifest.webmanifest'
];

fs.rmSync(destination, { recursive: true, force: true });
fs.mkdirSync(destination, { recursive: true });

for (const file of files) {
  const source = path.join(webRoot, file);
  if (!fs.existsSync(source)) {
    throw new Error('Falta el archivo web requerido: ' + source);
  }
  fs.copyFileSync(source, path.join(destination, file));
}

const sourceAssets = path.join(webRoot, 'assets');
const destinationAssets = path.join(destination, 'assets');

if (!fs.existsSync(sourceAssets)) {
  throw new Error('No existe la carpeta de imágenes del menú: ' + sourceAssets);
}

fs.cpSync(sourceAssets, destinationAssets, { recursive: true });

console.log('Menú web copiado a android-app/www.');
console.log('La APK conservará la identidad y el identificador Android de Doña Estela.');
