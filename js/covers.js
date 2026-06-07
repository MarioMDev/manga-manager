// ── IndexedDB cover store ─────────────────────────────────────────
const COVER_PFX   = 'mf_cov__';
const IDB_NAME    = 'mangas_feten_covers';
const IDB_STORE   = 'covers';
const IDB_VERSION = 1;
let   _idb        = null;

const COVER_MAX_W = 240;
const COVER_MAX_H = 360;
const COVER_QUALITY = 0.78;

function _openIDB() {
  if(_idb) return Promise.resolve(_idb);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = e => { e.target.result.createObjectStore(IDB_STORE); };
    req.onsuccess = e => { _idb = e.target.result; resolve(_idb); };
    req.onerror   = () => reject(req.error);
  });
}

function saveCoverIDB(titulo, dataURL) {
  return _openIDB().then(db => new Promise((resolve, reject) => {
    const tx  = db.transaction(IDB_STORE, 'readwrite');
    const st  = tx.objectStore(IDB_STORE);
    const req = dataURL ? st.put(dataURL, titulo) : st.delete(titulo);
    req.onsuccess = () => resolve();
    req.onerror   = () => reject(req.error);
  }));
}

function loadCoverIDB(titulo) {
  return _openIDB().then(db => new Promise((resolve) => {
    const tx  = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get(titulo);
    req.onsuccess = () => resolve(req.result || '');
    req.onerror   = () => resolve('');
  }));
}

function deleteCoverIDB(titulo) {
  return saveCoverIDB(titulo, null).catch(() => {});
}

function _lsKey(titulo) {
  return COVER_PFX + titulo.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 80);
}

function _lsSave(titulo, dataURL) {
  try {
    if(dataURL) localStorage.setItem(_lsKey(titulo), dataURL);
    else        localStorage.removeItem(_lsKey(titulo));
  } catch(e) { return false; }
  return true;
}

function _lsLoad(titulo) {
  try { return localStorage.getItem(_lsKey(titulo)) || ''; } catch(e) { return ''; }
}

function _lsDelete(titulo) {
  try { localStorage.removeItem(_lsKey(titulo)); } catch(e) {}
}

async function saveCover(titulo, dataURL) {
  try {
    await saveCoverIDB(titulo, dataURL);
    _lsDelete(titulo);
  } catch(e) {
    const ok = _lsSave(titulo, dataURL);
    if(!ok) {
      const kb = Math.round((dataURL || '').length * 0.75 / 1024);
      toast(`Sin espacio (${kb} KB). Intenta una imagen más pequeña.`, 'error');
    }
  }
}

async function loadCover(titulo) {
  try {
    const idbVal = await loadCoverIDB(titulo);
    if(idbVal) return idbVal;
  } catch(e) {}
  return _lsLoad(titulo);
}

async function deleteCover(titulo) {
  try { await deleteCoverIDB(titulo); } catch(e) {}
  _lsDelete(titulo);
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let w = img.naturalWidth, h = img.naturalHeight;
      const ratio = Math.min(COVER_MAX_W / w, COVER_MAX_H / h, 1);
      w = Math.round(w * ratio);
      h = Math.round(h * ratio);
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', COVER_QUALITY));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('No se pudo leer la imagen')); };
    img.src = url;
  });
}

async function _updateStorageHint() {
  const hint = $('coverStorageHint'); if(!hint) return;
  try {
    const db    = await _openIDB();
    const count = await new Promise(res => {
      const tx  = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).count();
      req.onsuccess = () => res(req.result);
      req.onerror   = () => res(0);
    });
    hint.textContent = `${count} portada${count !== 1 ? 's' : ''} guardada${count !== 1 ? 's' : ''} en IndexedDB · se comprime automáticamente`;
  } catch(e) {
    let n = 0;
    try { for(const k of Object.keys(localStorage)) if(k.startsWith(COVER_PFX)) n++; } catch(_) {}
    hint.textContent = `${n} portada${n !== 1 ? 's' : ''} guardada${n !== 1 ? 's' : ''} · se comprime automáticamente`;
  }
}
