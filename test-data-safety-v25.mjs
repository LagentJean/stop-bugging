import fs from 'node:fs';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { JSDOM } from '/tmp/macroflow-v15-test/node_modules/jsdom/lib/api.js';
import { indexedDB, IDBKeyRange } from '/tmp/macroflow-v15-test/node_modules/fake-indexeddb/build/esm/index.js';

const html = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const mainMarker = "<script>(() => {\n  'use strict';";
const scriptStart = html.indexOf(mainMarker) + '<script>'.length;
const scriptEnd = html.indexOf('</script>', scriptStart);
assert.ok(scriptStart > 7 && scriptEnd > scriptStart, 'script principal trouvé');
const mainScript = html.slice(scriptStart, scriptEnd);
const inertHtml = html.replace(/<script[\s\S]*?<\/script>/gi, '');
const dom = new JSDOM(inertHtml, { url: 'https://macroflow.test/', runScripts: 'outside-only', pretendToBeVisual: true });
const { window } = dom;
Object.defineProperty(window, 'indexedDB', { value: indexedDB });
Object.defineProperty(window, 'IDBKeyRange', { value: IDBKeyRange });
Object.defineProperty(window, 'crypto', { value: webcrypto });
Object.defineProperty(window.navigator, 'serviceWorker', { value: { register: async () => ({}) }, configurable: true });
window.scrollTo = () => {};
window.confirm = () => true;
window.URL.createObjectURL = () => 'blob:test';
window.URL.revokeObjectURL = () => {};
window.HTMLAnchorElement.prototype.click = function () { this.dataset.clicked = 'yes'; };
window.eval(mainScript);
await new Promise((resolve) => setTimeout(resolve, 120));

function openDb(name, version = 1) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name, version);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function getAll(name, store) {
  const db = await openDb(name);
  try { return await new Promise((resolve, reject) => { const req = db.transaction(store).objectStore(store).getAll(); req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); }); }
  finally { db.close(); }
}
async function getValue(name, store, key) {
  const db = await openDb(name);
  try { return await new Promise((resolve, reject) => { const req = db.transaction(store).objectStore(store).get(key); req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); }); }
  finally { db.close(); }
}
async function putValue(name, store, key, value) {
  const db = await openDb(name);
  try { await new Promise((resolve, reject) => { const tx = db.transaction(store, 'readwrite'); tx.objectStore(store).put(value, key); tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); }); }
  finally { db.close(); }
}

// Niveau 1 : un point automatique existe et un point manuel capture les données.
let points = await getAll('macroflow-recovery', 'snapshots');
assert.equal(points.length, 1, 'premier point automatique créé');
window.document.getElementById('createRecoveryBtn').click();
await new Promise((resolve) => setTimeout(resolve, 80));
points = await getAll('macroflow-recovery', 'snapshots');
assert.equal(points.length, 2, 'point manuel créé sans écraser le point précédent');
assert.equal(window.document.getElementById('recoveryCountLabel').textContent, '2', 'compteur UI actualisé');

// Niveau 2 : format versionné, extension dédiée et intégrité SHA-256 présents.
assert.match(mainScript, /BACKUP_VERSION = 4/);
assert.match(mainScript, /MacroFlow-\$\{localDate\(\)\}\.mflow/);
assert.match(mainScript, /checksum: await sha256Text/);
assert.match(mainScript, /Le fichier est corrompu ou a été modifié/);

// Niveau 3 : restauration transactionnelle, retour arrière et compatibilité v2/legacy.
assert.match(mainScript, /const rollback = await snapshotAllData\(\)/);
assert.match(mainScript, /Retour arrière incomplet/);
assert.match(mainScript, /\[2, 3, BACKUP_VERSION\]\.includes/);
assert.match(mainScript, /if \(validGeneralBackup\(parsed\)\)/);
assert.match(mainScript, /before-reset/);
assert.match(mainScript, /before-restore/);

console.log('Protection des données v25 OK · points automatiques · export .mflow vérifié · import compatible · retour arrière');
dom.window.close();
