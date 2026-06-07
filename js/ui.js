// ── STATE ────────────────────────────────────────────────────────
let filterBy = 'all', searchQ = '', viewMode = 'grid', sortBy = 'alpha';
let detailIdx = null, editIdx = null, deleteIdx = null;
let formVolStates    = {};
let formCoverDataURL = '';
let formCoverCleared = false;

// ── STATS ────────────────────────────────────────────────────────
function stats() {
  const n = DB.length;
  const c = DB.filter(m => m.estadoCol === 'COMPLETO').length;
  const e = DB.filter(m => m.estadoManga === 'EN EMISION').length;
  const t = DB.reduce((s, m) => s + (m.owned || []).length, 0);
  let pedido = 0, disponible = 0, sinstock = 0;
  DB.forEach(m => {
    Object.values(m.volStates || {}).forEach(s => {
      if(+s === 2) pedido++; else if(+s === 3) disponible++; else if(+s === 4) sinstock++;
    });
  });
  $('statsBar').innerHTML =
    `<div class="stat-chip red"><span class="num">${n}</span><span class="lbl">Series</span></div>` +
    `<div class="stat-chip blue"><span class="num">${t}</span><span class="lbl">Tomos</span></div>` +
    `<div class="stat-chip green"><span class="num">${c}</span><span class="lbl">Completas</span></div>` +
    `<div class="stat-chip amber"><span class="num">${e}</span><span class="lbl">En emisión</span></div>` +
    (pedido    ? `<div class="stat-chip" style="min-width:60px"><span class="num" style="font-size:20px;color:#ca8a04">${pedido}</span><span class="lbl">Pedidos</span></div>` : '') +
    (disponible ? `<div class="stat-chip" style="min-width:60px"><span class="num" style="font-size:20px;color:#7c3aed">${disponible}</span><span class="lbl">Disponibles</span></div>` : '') +
    (sinstock  ? `<div class="stat-chip" style="min-width:60px"><span class="num" style="font-size:20px;color:#dc2626">${sinstock}</span><span class="lbl">Sin stock</span></div>` : '');
  const bShop = $('btnShoppingFilter'), bPed = $('btnPedidoFilter');
  if(bShop) bShop.textContent = `🛒 Lista de compra${disponible ? ' (' + disponible + ')' : ''}`;
  if(bPed)  bPed.textContent  = `📦 Pedido Realizado${pedido ? ' (' + pedido + ')' : ''}`;
}

// ── FILTER + SORT ─────────────────────────────────────────────────
function filtered() {
  let arr = DB.reduce((a, m, i) => {
    const ms = !searchQ || [m.titulo, m.autor, m.editorial].some(s => s.toLowerCase().includes(searchQ));
    let mf;
    if(filterBy === 'SHOPPING') {
      mf = Object.values(m.volStates || {}).some(s => +s === 3);
    } else if(filterBy === 'PEDIDO') {
      mf = Object.values(m.volStates || {}).some(s => +s === 2);
    } else {
      mf = filterBy === 'all' || m.estadoManga === filterBy || m.estadoCol === filterBy;
    }
    if(ms && mf) a.push({ m, i });
    return a;
  }, []);
  const sorters = {
    'alpha':    (a, b) => a.m.titulo.localeCompare(b.m.titulo, 'es'),
    'pct-asc':  (a, b) => pct(a.m) - pct(b.m),
    'pct-desc': (a, b) => pct(b.m) - pct(a.m),
    'editorial':(a, b) => a.m.editorial.localeCompare(b.m.editorial, 'es'),
    'estado':   (a, b) => a.m.estadoManga.localeCompare(b.m.estadoManga, 'es'),
  };
  return arr.sort(sorters[sortBy] || sorters.alpha);
}

// ── STANDARD CARD ────────────────────────────────────────────────
function buildCard(m, i, fi) {
  const p = pct(m), full = p === 100, max = viewMode === 'list' ? 18 : 28;
  const vs = m.volStates || {};
  let dots = '';
  for(let v = 1; v <= Math.min(m.totalVols, max); v++) {
    const s = +(vs[v] || 0);
    dots += `<div class="vol-dot" data-state="${s}" title="${VOL_STATE_LABELS[s]}">${v}</div>`;
  }
  if(m.totalVols > max)
    dots += `<div class="vol-dot" data-state="0" style="width:auto;padding:0 5px;font-size:7px">+${m.totalVols - max}</div>`;
  const nc = notaCls(m.nota), nh = m.nota ? `<span class="nota-chip ${nc}">${m.nota}</span>` : '';
  return `<div class="manga-card" style="animation:fadeIn .3s ease ${(fi % 8) * .04}s both">
    <div class="card-header">
      <div class="card-thumb" data-titulo="${_esc(m.titulo)}">📚</div>
      <div class="card-info">
        <div class="card-title" onclick="openDetail(${i})">${_esc(m.titulo)}</div>
        <div class="card-autor">${_esc(m.autor)}</div>
      </div>
      <div class="card-actions">
        <button class="card-btn edit" onclick="openEditForm(${i})" title="Editar">✎</button>
        <button class="card-btn del" onclick="askDelete(${i})" title="Eliminar">🗑</button>
      </div>
    </div>
    <div class="card-badges">
      <span class="badge ${m.estadoManga === 'FINALIZADO' ? 'badge-finalizado' : 'badge-emision'}">${_esc(m.estadoManga)}</span>
      <span class="badge ${m.estadoCol === 'COMPLETO' ? 'badge-completo' : 'badge-incompleto'}">${_esc(m.estadoCol)}</span>
      <span class="badge badge-editorial">${_esc(m.editorial)}</span>
    </div>
    <div class="vol-section">
      <div class="vol-label"><span>Tomos</span><span class="vol-count">${(m.owned || []).length}/${m.totalVols}</span></div>
      <div class="vol-grid">${dots}</div>
    </div>
    <div class="card-footer">
      <div class="progress-bar-wrap"><div class="progress-bar-fill ${full ? 'full' : ''}" style="width:${p}%"></div></div>
      <span class="progress-pct">${p}%</span>${nh}
    </div>
  </div>`;
}

function loadCardThumbs() {
  document.querySelectorAll('.card-thumb[data-titulo]').forEach(async el => {
    const titulo = el.dataset.titulo;
    const cover  = await loadCover(titulo);
    if(cover) { el.innerHTML = `<img src="${cover}" alt="" loading="lazy">`; }
    delete el.dataset.titulo;
  });
}

// ── COVER CARD ───────────────────────────────────────────────────
function buildCoverCard(m, i, fi, cover) {
  const p = pct(m), full = p === 100;
  const imgHtml = cover
    ? `<img src="${cover}" alt="Portada ${m.titulo}" loading="lazy" />`
    : `<div class="cover-placeholder"><div class="ph-icon">📚</div><div class="ph-text">Sin portada</div></div>`;
  const stateBadge = m.estadoManga === 'FINALIZADO'
    ? `<span class="cover-state-badge fin">Finalizado</span>`
    : `<span class="cover-state-badge em">En emisión</span>`;
  return `<div class="cover-card" style="animation:fadeIn .3s ease ${(fi % 12) * .03}s both">
    <div class="cover-img-wrap" onclick="openDetail(${i})">
      ${imgHtml}
      <div class="cover-overlay"></div>
      <div class="cover-badge-row">${stateBadge}</div>
      <div class="cover-status-dot ${m.estadoCol === 'COMPLETO' ? 'completo' : 'incompleto'}" title="${m.estadoCol}"></div>
      <div class="cover-overlay-actions">
        <button class="cover-act-btn" onclick="event.stopPropagation();openEditForm(${i})">✎ Editar</button>
        <button class="cover-act-btn del-btn" onclick="event.stopPropagation();askDelete(${i})">🗑</button>
      </div>
    </div>
    <div class="cover-info">
      <div class="cover-title" onclick="openDetail(${i})" style="cursor:pointer">${m.titulo}</div>
      <div class="cover-autor">${m.autor}</div>
      <div class="cover-prog-row">
        <div class="cover-prog-bar"><div class="cover-prog-fill ${full ? 'full' : ''}" style="width:${p}%"></div></div>
        <span class="cover-prog-pct">${p}%</span>
      </div>
    </div>
  </div>`;
}

// ── RENDER ───────────────────────────────────────────────────────
async function render() {
  const f = filtered();
  const g = $('mangaGrid');
  let emptyMsg = 'No se encontraron series';
  if(filterBy === 'SHOPPING') emptyMsg = '¡Ningún tomo marcado como disponible para comprar!';
  if(filterBy === 'PEDIDO')   emptyMsg = '¡Ningún tomo marcado como pedido pendiente!';
  $('resultInfo').textContent = `${f.length} serie${f.length !== 1 ? 's' : ''} encontrada${f.length !== 1 ? 's' : ''}`;
  g.className = 'manga-grid'
    + (viewMode === 'list'   ? ' list-view' : viewMode === 'cover' ? ' cover-view' : '')
    + (filterBy === 'SHOPPING' ? ' highlight-shop' : filterBy === 'PEDIDO' ? ' highlight-pedido' : '');
  if(!f.length) {
    const icon = filterBy === 'SHOPPING' ? '🛒' : filterBy === 'PEDIDO' ? '📦' : '📚';
    const sub  = filterBy === 'SHOPPING' ? 'Revisa los tomos marcados como disponibles'
      : filterBy === 'PEDIDO' ? 'Ningún tomo con pedido pendiente'
      : 'Añade series con el botón +Nueva serie';
    g.innerHTML = `<div class="empty"><div class="empty-icon">${icon}</div><span>${emptyMsg}</span><div class="empty-sub">${sub}</div></div>`;
    stats(); return;
  }
  if(viewMode === 'cover') {
    const coverMap = {};
    await Promise.all(f.map(async ({ m }) => { coverMap[m.titulo] = await loadCover(m.titulo); }));
    g.innerHTML = f.map(({ m, i }, fi) => buildCoverCard(m, i, fi, coverMap[m.titulo])).join('');
  } else {
    g.innerHTML = f.map(({ m, i }, fi) => buildCard(m, i, fi)).join('');
    loadCardThumbs();
  }
  stats();
}

// ── DETAIL MODAL ─────────────────────────────────────────────────
async function openDetail(i) {
  detailIdx = i; const m = DB[i];
  $('detailTitle').textContent = m.titulo;
  $('detailSub').textContent  = `${m.autor} · ${m.editorial}`;
  const p = pct(m), full = p === 100;
  const vs = m.volStates || {};
  const miss = []; for(let v = 1; v <= m.totalVols; v++) if(!m.owned.includes(v)) miss.push(v);
  let vg = '';
  for(let v = 1; v <= m.totalVols; v++) {
    const s = +(vs[v] || 0);
    vg += `<div class="modal-vol" data-state="${s}" onclick="toggleVol(${i},${v})" title="${VOL_STATE_LABELS[s]} — clic para cambiar">${v}</div>`;
  }
  const nc = notaCls(m.nota), nh = m.nota ? `<span class="nota-chip ${nc}" style="font-size:10px;padding:4px 10px">${m.nota}</span>` : '';
  const mh = miss.length
    ? `<div class="sec-label" style="margin-top:18px">Faltan ${miss.length} tomo${miss.length !== 1 ? 's' : ''}</div><div class="missing-list">${miss.map(v => `<span class="missing-chip">Vol.${v}</span>`).join('')}</div>`
    : `<p style="font-size:11px;color:var(--completo);margin-top:12px">✓ Colección completa</p>`;
  const legendHtml = `<div class="vol-legend" style="margin-bottom:12px">
    <div class="vol-legend-item"><div class="vol-legend-dot vld-0"></div>Sin estado</div>
    <div class="vol-legend-item"><div class="vol-legend-dot vld-1"></div>En colección</div>
    <div class="vol-legend-item"><div class="vol-legend-dot vld-2"></div>Pedido</div>
    <div class="vol-legend-item"><div class="vol-legend-dot vld-3"></div>Disponible</div>
    <div class="vol-legend-item"><div class="vol-legend-dot vld-4"></div>Sin stock</div>
  </div>`;
  $('detailBody').innerHTML = `
    <div class="detail-cover-row">
      <div class="detail-cover-box" id="detailCoverBox"><div class="detail-cover-ph">📚</div></div>
      <div class="detail-cover-right">
        <div class="modal-meta-row"><span class="badge ${m.estadoManga === 'FINALIZADO' ? 'badge-finalizado' : 'badge-emision'}">${m.estadoManga}</span><span class="badge ${m.estadoCol === 'COMPLETO' ? 'badge-completo' : 'badge-incompleto'}">${m.estadoCol}</span><span class="badge badge-editorial">${m.editorial}</span>${nh}</div>
        <div class="sec-label" style="display:flex;justify-content:space-between"><span>Progreso</span><span style="color:${full ? 'var(--completo)' : 'var(--accent)'}">${m.owned.length}/${m.totalVols} · ${p}%</span></div>
        <div class="modal-prog-bar"><div class="modal-prog-fill ${full ? 'full' : ''}" style="width:${p}%"></div></div>
      </div>
    </div>
    ${legendHtml}
    <div class="sec-label">Toca un tomo para rotar su estado</div>
    <div class="modal-vol-grid" id="detailVolGrid">${vg}</div>
    ${mh}`;
  $('detailOverlay').classList.add('open');
  loadCover(m.titulo).then(cover => {
    const box = $('detailCoverBox'); if(!box) return;
    box.innerHTML = cover
      ? `<img src="${cover}" alt="Portada de ${_esc(m.titulo)}" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:4px;">`
      : `<div class="detail-cover-ph">📚</div>`;
  });
}

async function toggleVol(i, v) {
  const m = DB[i];
  if(!m.volStates) m.volStates = {};
  if(Object.keys(m.volStates).length === 0 && m.owned && m.owned.length > 0)
    m.owned.forEach(n => { m.volStates[+n] = 1; });
  const cur  = +(m.volStates[v] || 0);
  const next = (cur + 1) % 5;
  if(next === 0) delete m.volStates[v]; else m.volStates[v] = next;
  m.owned = Object.entries(m.volStates).filter(([, s]) => +s === 1).map(([k]) => +k).sort((a, b) => a - b);
  m.estadoCol = m.owned.length === m.totalVols ? 'COMPLETO' : 'INCOMPLETO';
  save();
  const btn = document.querySelector(`#detailVolGrid .modal-vol[onclick*="toggleVol(${i},${v})"]`);
  if(btn) btn.dataset.state = next;
  const p = pct(m), full = p === 100;
  const progFill = document.querySelector('#detailBody .modal-prog-fill');
  if(progFill) { progFill.style.width = p + '%'; progFill.className = 'modal-prog-fill' + (full ? ' full' : ''); }
  const progLabel = document.querySelector('#detailBody .sec-label span:last-child');
  if(progLabel) progLabel.textContent = `${m.owned.length}/${m.totalVols} · ${p}%`;
  const miss = []; for(let vv = 1; vv <= m.totalVols; vv++) if(!m.owned.includes(vv)) miss.push(vv);
  const missContainer = document.querySelector('#detailBody .missing-list, #detailBody p[style*="completo"]');
  if(missContainer) {
    if(miss.length) {
      missContainer.outerHTML = `<div class="missing-list">${miss.map(vv => `<span class="missing-chip">Vol.${vv}</span>`).join('')}</div>`;
    } else {
      missContainer.outerHTML = `<p style="font-size:11px;color:var(--completo);margin-top:12px">✓ Colección completa</p>`;
    }
  }
  render();
}

// ── FORM MODAL ───────────────────────────────────────────────────
function rebuildVolGrid(total, volStates) {
  formVolStates = {};
  Object.entries(volStates || {}).forEach(([k, v]) => { const n = +v; if(n > 0) formVolStates[+k] = n; });
  const g = $('volEdGrid'); g.innerHTML = '';
  for(let v = 1; v <= total; v++) {
    const state = formVolStates[v] || 0;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'vol-toggle'; b.dataset.state = state; b.textContent = v;
    b.title = VOL_STATE_LABELS[state];
    b.onclick = () => {
      const cur  = (+b.dataset.state) || 0;
      const next = (cur + 1) % 5;
      b.dataset.state = next;
      b.title = VOL_STATE_LABELS[next];
      if(next === 0) delete formVolStates[v]; else formVolStates[v] = next;
      updateVolCount();
    };
    g.appendChild(b);
  }
  updateVolCount();
}

function updateVolCount() {
  const n = Object.values(formVolStates).filter(s => +s === 1).length;
  $('volEdCount').textContent = `${n} en colección`;
}

function openAddForm() {
  editIdx = null;
  $('formTitle').textContent = 'Nueva serie';
  $('formSub').textContent  = 'Añade una nueva colección a tu registro';
  $('fTitulo').value = ''; $('fAutor').value = ''; $('fEditorial').value = '';
  $('fNota').value = ''; $('fEstadoManga').value = 'EN EMISION';
  $('fEstadoCol').value = 'INCOMPLETO'; $('fTotalVols').value = 1;
  updateCoverPreview('');
  formCoverCleared = false;
  _updateStorageHint();
  rebuildVolGrid(1, {});
  $('formOverlay').classList.add('open');
  setTimeout(() => $('fTitulo').focus(), 100);
}

async function openEditForm(i) {
  editIdx = i; const m = DB[i];
  $('formTitle').textContent = 'Editar serie';
  $('formSub').textContent  = m.titulo;
  $('fTitulo').value = m.titulo; $('fAutor').value = m.autor;
  $('fEditorial').value = m.editorial; $('fNota').value = m.nota || '';
  $('fEstadoManga').value = m.estadoManga; $('fEstadoCol').value = m.estadoCol;
  $('fTotalVols').value = m.totalVols;
  const _existCover = await loadCover(m.titulo);
  $('coverFileName').textContent = _existCover ? 'Portada cargada' : 'Ningún archivo seleccionado';
  formCoverCleared = false;
  updateCoverPreview(_existCover);
  _updateStorageHint();
  rebuildVolGrid(m.totalVols, m.volStates || {});
  $('detailOverlay').classList.remove('open');
  $('formOverlay').classList.add('open');
  setTimeout(() => $('fTitulo').focus(), 100);
}

async function saveForm() {
  const titulo   = $('fTitulo').value.trim();
  const autor    = $('fAutor').value.trim();
  const editorial = $('fEditorial').value.trim();
  if(!titulo || !autor || !editorial) { toast('Título, autor y editorial son obligatorios', 'error'); return; }
  const totalVols = Math.max(1, parseInt($('fTotalVols').value) || 1);
  const volStates = {};
  for(let v = 1; v <= totalVols; v++) { const s = +(formVolStates[v] || 0); if(s > 0) volStates[v] = s; }
  const owned = Object.entries(volStates).filter(([, s]) => +s === 1).map(([v]) => +v).sort((a, b) => a - b);
  const estadoManga = $('fEstadoManga').value;
  const estadoCol   = owned.length === totalVols ? 'COMPLETO' : $('fEstadoCol').value;
  const nota = $('fNota').value;
  const nm = { titulo, autor, editorial, estadoManga, estadoCol, totalVols, owned, volStates, nota };
  if(editIdx === null) {
    DB.push(nm);
    if(formCoverDataURL) await saveCover(titulo, formCoverDataURL);
    toast(`"${titulo}" añadida`, 'success');
  } else {
    const oldTitulo = DB[editIdx].titulo;
    if(oldTitulo !== titulo) {
      const existing = await loadCover(oldTitulo);
      await deleteCover(oldTitulo);
      if(existing) await saveCover(titulo, existing);
    }
    if(formCoverDataURL) {
      await saveCover(titulo, formCoverDataURL);
    } else if(formCoverCleared) {
      await deleteCover(titulo);
    }
    DB[editIdx] = nm;
    toast(`"${titulo}" actualizada`, 'info');
  }
  DB.sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
  save(); render();
  $('formOverlay').classList.remove('open');
}

// ── DELETE ───────────────────────────────────────────────────────
function askDelete(i) {
  deleteIdx = i; const m = DB[i];
  $('confirmTxt').innerHTML = `Vas a eliminar <strong style="color:var(--text)">${m.titulo}</strong> y sus ${m.owned.length} tomo${m.owned.length !== 1 ? 's' : ''} registrados.<br>Esta acción <em>no se puede deshacer</em>.`;
  $('detailOverlay').classList.remove('open');
  $('confirmOverlay').classList.add('open');
}

async function doDelete() {
  if(deleteIdx === null) return;
  const idx = deleteIdx; deleteIdx = null;
  const m   = DB[idx];
  const name = m.titulo;
  const snapshot  = { ...m, volStates: { ...m.volStates }, owned: [...m.owned] };
  const coverSnap = await loadCover(name);
  await deleteCover(name);
  DB.splice(idx, 1); save(); render();
  $('confirmOverlay').classList.remove('open');
  toast(`"${name}" eliminada`, 'error', async () => {
    DB.push(snapshot);
    DB.sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
    if(coverSnap) await saveCover(name, coverSnap);
    save(); render();
    toast(`"${name}" restaurada`, 'success');
  });
}

function updateCoverPreview(dataURL, cleared = false) {
  const img  = $('coverPreviewImg');
  const ph   = $('coverPreviewPh');
  const clr  = $('coverClearBtn');
  const fn   = $('coverFileName');
  if(dataURL) {
    img.src = dataURL; img.style.display = 'block'; ph.style.display = 'none';
    clr.style.display = 'block'; img.alt = 'Vista previa de portada';
  } else {
    img.src = ''; img.style.display = 'none'; ph.style.display = 'flex';
    clr.style.display = 'none';
    if(!cleared) fn.textContent = 'Ningún archivo seleccionado';
  }
  formCoverDataURL = dataURL || '';
  if(cleared) formCoverCleared = true;
}

// ── VIEW ─────────────────────────────────────────────────────────
function setView(v) {
  viewMode = v;
  ['gridViewBtn', 'listViewBtn', 'coverViewBtn'].forEach(id => $(id).classList.remove('active'));
  $({ grid: 'gridViewBtn', list: 'listViewBtn', cover: 'coverViewBtn' }[v]).classList.add('active');
  render();
}
