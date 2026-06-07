// ── EXPORT ────────────────────────────────────────────────────────
$('btnExport').onclick = async () => {
  toast('Preparando exportación…', 'info');
  const payload = { version: 2, data: [], covers: {} };
  for(const m of DB) {
    payload.data.push(m);
    const c = await loadCover(m.titulo);
    if(c) payload.covers[m.titulo] = c;
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `mangas_david_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('Exportación descargada', 'success');
};

// ── IMPORT ────────────────────────────────────────────────────────
$('btnImport').onclick = () => $('importFileInput').click();
$('importFileInput').onchange = async (e) => {
  const file = e.target.files[0]; if(!file) return;
  try {
    const text    = await file.text();
    const payload = JSON.parse(text);
    if(!payload.data || !Array.isArray(payload.data)) throw new Error('Formato inválido');
    const count = payload.data.length;
    if(!confirm(`¿Importar ${count} series? Esto reemplazará tu colección actual.`)) { e.target.value = ''; return; }
    DB = payload.data.map(m => {
      const vs    = _normaliseVS(m.volStates || (() => { const r = {}; (m.owned || []).forEach(v => { r[+v] = 1; }); return r; })());
      const owned = Object.entries(vs).filter(([, s]) => s === 1).map(([k]) => +k).sort((a, b) => a - b);
      return { ...m, volStates: vs, owned };
    });
    DB.sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
    if(payload.covers) {
      for(const [titulo, dataURL] of Object.entries(payload.covers)) {
        await saveCover(titulo, dataURL);
      }
    }
    save(); render();
    toast(`${count} series importadas correctamente`, 'success');
  } catch(err) {
    toast('Error al importar: archivo inválido', 'error');
    console.error('Import error:', err);
  }
  e.target.value = '';
};

// ── EVENTS ────────────────────────────────────────────────────────
$('btnAddNew').onclick = openAddForm;

// Detail
$('detailClose').onclick = () => $('detailOverlay').classList.remove('open');
$('detailOverlay').onclick = e => { if(e.target === e.currentTarget) e.currentTarget.classList.remove('open'); };
$('detailEditBtn').onclick = () => { if(detailIdx !== null) openEditForm(detailIdx); };
$('detailDelBtn').onclick  = () => { if(detailIdx !== null) askDelete(detailIdx); };

// Form
$('formClose').onclick   = () => $('formOverlay').classList.remove('open');
$('formCancel').onclick  = () => $('formOverlay').classList.remove('open');
$('formOverlay').onclick = e => { if(e.target === e.currentTarget) e.currentTarget.classList.remove('open'); };
$('formSave').onclick    = saveForm;
$('fTotalVols').onchange = () => {
  const t = Math.max(1, Math.min(300, parseInt($('fTotalVols').value) || 1));
  $('fTotalVols').value = t;
  rebuildVolGrid(t, formVolStates);
};
$('btnSelAll').onclick = () => {
  const t = parseInt($('fTotalVols').value) || 1;
  const vs = {}; for(let v = 1; v <= t; v++) vs[v] = 1;
  rebuildVolGrid(t, vs);
};
$('btnClrAll').onclick = () => { const t = parseInt($('fTotalVols').value) || 1; rebuildVolGrid(t, {}); };

// Cover file input
$('coverFileInput').onchange = async (e) => {
  const file = e.target.files[0]; if(!file) return;
  if(file.size > 25 * 1024 * 1024) { toast('Archivo demasiado grande (máx. 25 MB)', 'error'); e.target.value = ''; return; }
  $('coverFileName').textContent = 'Comprimiendo imagen…';
  try {
    const dataURL = await compressImage(file);
    const kb     = Math.round(dataURL.length * 0.75 / 1024);
    $('coverFileName').textContent = `${file.name} → ${kb} KB`;
    updateCoverPreview(dataURL);
    toast(`Portada lista (${kb} KB)`, 'success');
  } catch(err) {
    $('coverFileName').textContent = 'Error al procesar la imagen';
    toast('No se pudo procesar la imagen', 'error');
  }
  e.target.value = '';
};
$('coverFileBtn').onclick    = () => $('coverFileInput').click();
$('coverPreviewBox').onclick = () => $('coverFileInput').click();
$('coverClearBtn').onclick   = () => { $('coverFileName').textContent = 'Portada eliminada'; updateCoverPreview('', true); };

// Confirm
$('confirmCancel').onclick  = () => $('confirmOverlay').classList.remove('open');
$('confirmOverlay').onclick = e => { if(e.target === e.currentTarget) e.currentTarget.classList.remove('open'); };
$('confirmOk').onclick      = doDelete;

// Sort
$('sortSelect').onchange = e => { sortBy = e.target.value; render(); };

// Drag & drop on cover preview box
const _cpb = $('coverPreviewBox');
_cpb.addEventListener('dragover', e => { e.preventDefault(); _cpb.classList.add('drag-over'); });
_cpb.addEventListener('dragleave', () => _cpb.classList.remove('drag-over'));
_cpb.addEventListener('drop', async e => {
  e.preventDefault(); _cpb.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if(!file || !file.type.startsWith('image/')) return;
  $('coverFileName').textContent = 'Comprimiendo…';
  try {
    const dataURL = await compressImage(file);
    const kb     = Math.round(dataURL.length * .75 / 1024);
    $('coverFileName').textContent = `${file.name} → ${kb} KB`;
    updateCoverPreview(dataURL);
    toast(`Portada lista (${kb} KB)`, 'success');
  } catch(err) { toast('No se pudo procesar la imagen', 'error'); }
});

// Search
$('searchInput').oninput = e => { searchQ = e.target.value.toLowerCase().trim(); render(); };

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(b => {
  b.onclick = () => {
    document.querySelectorAll('.filter-btn').forEach(x => x.classList.remove('active', 'active-blue', 'active-amber', 'active-green'));
    filterBy = b.dataset.filter;
    const map = { 'FINALIZADO': 'active-blue', 'EN EMISION': 'active-amber', 'COMPLETO': 'active-green', 'INCOMPLETO': 'active', 'all': 'active', 'SHOPPING': 'active-blue', 'PEDIDO': 'active-amber' };
    b.classList.add(map[filterBy] || 'active'); render();
  };
});

// View toggle
$('gridViewBtn').onclick  = () => setView('grid');
$('listViewBtn').onclick  = () => setView('list');
$('coverViewBtn').onclick = () => setView('cover');

// Keyboard
document.addEventListener('keydown', e => {
  if(e.key === 'Escape') closeAll();
  if(e.key === '/' && document.activeElement !== $('searchInput')) { e.preventDefault(); $('searchInput').focus(); }
  if(e.key === 'Enter' && $('formOverlay').classList.contains('open')) saveForm();
  if(e.key === 'n' && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA' && document.activeElement.tagName !== 'SELECT') {
    if(!document.querySelector('.modal-overlay.open')) openAddForm();
  }
});

// ── BOOT ─────────────────────────────────────────────────────────
stats(); render();
