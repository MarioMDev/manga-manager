const $ = id => document.getElementById(id);
const _esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

const VOL_STATE_LABELS = ['Sin estado','En colección','Pedido (pendiente)','Disponible para comprar','Sin stock'];

function notaCls(n) {
  if(!n) return '';
  const u = n.toUpperCase();
  if(u.includes('COMPRADO'))   return 'nota-comprado';
  if(u.includes('PEDIDO'))     return 'nota-pedido';
  if(u.includes('SIN STOCK'))  return 'nota-sinstock';
  if(u.includes('DISPONIBLE')) return 'nota-disponible';
  if(u === 'COMPLETO')         return 'nota-completo';
  return '';
}

function toast(msg, type = 'success', undoFn = null) {
  const t = $('toast'), tm = $('toastMsg');
  tm.textContent = msg;
  const old = t.querySelector('.toast-undo'); if(old) old.remove();
  if(undoFn) {
    const btn = document.createElement('button');
    btn.className = 'toast-undo'; btn.textContent = 'Deshacer';
    btn.onclick = () => { undoFn(); t.classList.remove('show'); };
    t.appendChild(btn);
  }
  t.className = `toast ${type} show`;
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('show'), undoFn ? 5000 : 2800);
}

function closeAll() {
  document.querySelectorAll('.modal-overlay').forEach(o => o.classList.remove('open'));
}

function pct(m) {
  return m.totalVols > 0 ? Math.round((m.owned || []).length / m.totalVols * 100) : 0;
}

function _normaliseVS(raw) {
  const out = {};
  if(!raw) return out;
  Object.entries(raw).forEach(([k, v]) => { const n = +v; if(n > 0) out[+k] = n; });
  return out;
}
