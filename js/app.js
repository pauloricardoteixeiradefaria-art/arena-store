// =====================================================================
// ARENA STORE — loja
// =====================================================================
(() => {
const D = window.ArenaData, CFG = window.ARENA_CONFIG || {};
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nl = s => esc(s).replace(/\n/g, '<br>');
const brl = n => 'R$ ' + Number(n || 0).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const num = v => (v === '' || v == null || isNaN(Number(v))) ? null : Number(v);
const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const slugify = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'camisa';
const siteBase = () => (CFG.siteUrl || (location.origin + location.pathname.replace(/index\.html$/, ''))).replace(/\/?$/, '/');

let all = [], products = [], S = D.DEFAULT_SETTINGS, reviews = [];
let cart = LS.get('arena.cart2', []), coupon = LS.get('arena.coupon', null);
let buyer = LS.get('arena.buyer', { nome: '', cep: '' });

/* ---------------- desenho da camisa (até ter foto) ---------------- */
let uid = 0;
const TEE = 'M140 40 L98 54 L36 102 L68 170 L106 152 L106 412 L294 412 L294 152 L332 170 L364 102 L302 54 L260 40 Q200 86 140 40 Z';
const TANK = 'M148 38 Q128 38 124 60 Q118 124 92 152 L92 412 L308 412 L308 152 Q282 124 276 60 Q272 38 252 38 Q200 104 148 38 Z';
const okColor = c => /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#888888';
function jersey(p, view, cls) {
  const u = 'j' + (++uid), bb = p.cat === 'basquete', path = bb ? TANK : TEE, c1 = okColor(p.c1), c2 = okColor(p.c2), n = esc(p.num || '10');
  const C = cls ? ` class="${cls}"` : '';
  if (view === 'detail') return `<svg${C} viewBox="0 0 400 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Detalhe"><defs><pattern id="${u}m" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.6" fill="#000" opacity=".18"/></pattern><radialGradient id="${u}g"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient></defs><rect x="20" y="20" width="360" height="400" rx="30" fill="${c1}"/>${p.pat === 'stripes' ? `<rect x="20" y="20" width="120" height="400" fill="${c2}"/>` : ''}<rect x="20" y="20" width="360" height="400" rx="30" fill="url(#${u}m)"/><circle cx="200" cy="220" r="90" fill="${c2}"/><circle cx="200" cy="220" r="70" fill="none" stroke="${c1}" stroke-width="4" stroke-dasharray="6 6"/><text x="200" y="236" text-anchor="middle" font-family="Archivo" font-stretch="125%" font-weight="900" font-size="44" fill="${c1}">${esc(p.ano || '')}</text><rect x="20" y="20" width="360" height="400" rx="30" fill="url(#${u}g)"/></svg>`;
  let pat = '';
  if (p.pat === 'stripes') for (let x = 110; x < 300; x += 44) pat += `<rect x="${x}" y="0" width="22" height="440" fill="${c2}"/>`;
  if (p.pat === 'hoops') for (let y = 120; y < 420; y += 46) pat += `<rect x="0" y="${y}" width="400" height="23" fill="${c2}"/>`;
  if (p.pat === 'sash') pat = `<polygon points="70,120 130,120 340,420 280,420" fill="${c2}" opacity=".9"/>`;
  if (p.pat === 'half') pat = `<rect x="200" y="0" width="200" height="440" fill="${c2}"/>`;
  const trim = bb ? `<path d="M148 38 Q200 104 252 38" fill="none" stroke="${c2}" stroke-width="9"/><path d="M124 60 Q118 124 92 152 M276 60 Q282 124 308 152" fill="none" stroke="${c2}" stroke-width="9"/>` : `<path d="M36 102 L68 170 M364 102 L332 170" stroke="${c2}" stroke-width="10"/>`;
  let face = '';
  if (view === 'front') face = bb ? `<text x="200" y="300" text-anchor="middle" font-family="Archivo" font-stretch="125%" font-weight="900" font-size="110" fill="${c2}">${n}</text>` : `<circle cx="250" cy="140" r="15" fill="${c2}" opacity=".9"/>`;
  if (view === 'back') face = `<text x="200" y="150" text-anchor="middle" font-family="Archivo" font-stretch="125%" font-weight="800" font-size="30" letter-spacing="4" fill="${c2}">ARENA</text><text x="200" y="320" text-anchor="middle" font-family="Archivo" font-stretch="125%" font-weight="900" font-size="150" fill="${c2}">${n}</text>`;
  return `<svg${C} viewBox="0 0 400 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(p.nome)}"><defs><clipPath id="${u}c"><path d="${path}"/></clipPath><linearGradient id="${u}s" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient></defs><g clip-path="url(#${u}c)"><rect width="400" height="440" fill="${c1}"/>${pat}${trim}${face}<rect width="400" height="440" fill="url(#${u}s)"/></g><path d="${path}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2"/></svg>`;
}
const mUrl = (p, slot) => D.url(p.midia && p.midia[slot]);
const img = (p, slot, cls = '') => { const u = mUrl(p, slot); return u ? `<img${cls ? ` class="${cls}"` : ''} src="${esc(u)}" alt="${esc(p.nome)}" loading="lazy" decoding="async">` : jersey(p, slot, cls); };

/* ---------------- regras de preço e estoque ---------------- */
const pct = (de, por) => de && de > por ? Math.round((1 - por / de) * 100) : 0;
const offOf = p => pct(num(p.preco_t_de), num(p.preco_t));
const tracks = p => p.entrega === 'pronta' && p.estoque && Object.keys(p.estoque).length > 0;
const qtyIn = (p, s) => tracks(p) ? Number(p.estoque[s] || 0) : Infinity;
const deliveryFor = (p, s) => p.entrega === 'encomenda' ? 'encomenda' : (s && qtyIn(p, s) <= 0 ? 'encomenda' : 'pronta');
const anyStock = p => !tracks(p) || Object.values(p.estoque).some(v => Number(v) > 0);
const isReady = p => p.entrega === 'pronta' && anyStock(p);
const delivLabel = p => isReady(p) ? 'Pronta entrega' : '20–30 dias';
const priceHTML = (por, de) => `${de && de > por ? `<span class="strike">${brl(de)}</span>` : ''}${brl(por)}`;

/* ---------------- analytics (Google e Meta) ---------------- */
function loadTrackers() {
  try {
    if (S.ga && /^G-[A-Z0-9]+$/i.test(S.ga) && !window.gtag) {
      const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + S.ga; document.head.appendChild(s);
      window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', S.ga);
    }
    if (S.pixel && /^\d{6,20}$/.test(S.pixel) && !window.fbq) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', S.pixel); fbq('track', 'PageView');
    }
  } catch (e) {}
}
function track(ga, fb, data) { try { window.gtag && gtag('event', ga, data); window.fbq && fbq('track', fb, data); } catch (e) {} }

/* ---------------- vitrine / catálogo ---------------- */
let fCat = 'all', fDel = 'all', fPromo = false, fSort = 'rel', q = '';
function card(p) {
  const o = offOf(p), meta = [p.cat === 'basquete' ? 'Basquete' : 'Futebol', p.retro ? 'Retrô ' + esc(p.ano) : '', (p.tam_inf || []).length ? 'Adulto e infantil' : ''].filter(Boolean).join(' · ');
  const flags = [p.novo ? '<span class="flag dk">Novo</span>' : '', p.mais_vendida ? '<span class="flag">Mais vendida</span>' : ''].join('');
  return `<a class="card" href="?camisa=${encodeURIComponent(p.slug)}" data-open="${esc(p.id)}"><div class="ph">${img(p, 'front', 'a')}${img(p, 'back', 'b')}<span class="pill ${isReady(p) ? '' : 'enc'}">${delivLabel(p)}</span>${o ? `<span class="off">-${o}%</span>` : ''}</div>${flags ? `<div class="flags">${flags}</div>` : ''}<h3>${esc(p.nome)}</h3><div class="meta">${meta}</div><div class="pr"><small>a partir de</small> ${priceHTML(num(p.preco_t), num(p.preco_t_de))}</div></a>`;
}
function sortList(list) {
  const L = list.slice();
  if (fSort === 'menor') L.sort((a, b) => a.preco_t - b.preco_t);
  else if (fSort === 'maior') L.sort((a, b) => b.preco_t - a.preco_t);
  else if (fSort === 'novo') L.sort((a, b) => (b.novo - a.novo) || String(b.created_at || '').localeCompare(String(a.created_at || '')));
  else L.sort((a, b) => (b.destaque - a.destaque) || (b.mais_vendida - a.mais_vendida) || (a.ordem || 0) - (b.ordem || 0));
  return L;
}
function renderGrid() {
  const list = sortList(products.filter(p =>
    (q ? true : !p.retro) &&
    (fCat === 'all' || (fCat === 'infantil' ? (p.tam_inf || []).length : p.cat === fCat)) &&
    (fDel === 'all' || (fDel === 'pronta' ? isReady(p) : !isReady(p))) &&
    (!fPromo || offOf(p) > 0) &&
    (!q || (p.nome + ' ' + p.time + ' ' + p.ano).toLowerCase().includes(q))));
  $('#grid').innerHTML = list.length ? list.map(card).join('') : `<div class="empty" style="grid-column:1/-1">Nenhuma camisa com esses filtros.</div>`;
  $('#count').textContent = list.length + (list.length === 1 ? ' camisa' : ' camisas');
  const rail = (sel, sec, L) => { $(sel).innerHTML = L.map(card).join(''); if (sec) $(sec).hidden = !L.length; };
  rail('#railNovos', '#novidades', products.filter(p => p.novo));
  rail('#railTop', '#maisvendidas', products.filter(p => p.mais_vendida));
  const R = products.filter(p => p.retro && (fDel === 'all' || (fDel === 'pronta' ? isReady(p) : !isReady(p))));
  $('#rail').innerHTML = R.length ? R.map(card).join('') : `<div class="empty">Nenhuma retrô por aqui ainda.</div>`;
}
function renderReviews() {
  const R = reviews.filter(r => r.ativo !== false);
  $('#avaliacoes').hidden = !R.length;
  $('#railRev').innerHTML = R.map(r => `<div class="rv">${r.foto ? `<img src="${esc(D.url(r.foto))}" alt="Foto de ${esc(r.nome)}" loading="lazy">` : ''}<div class="stars" aria-label="${r.nota} de 5">${'★'.repeat(r.nota)}${'☆'.repeat(5 - r.nota)}</div><p>${nl(r.texto)}</p><div><b>${esc(r.nome)}</b>${r.produto ? `<small><br>${esc(r.produto)}</small>` : ''}</div></div>`).join('');
}
function renderStoreInfo() {
  $('#infoPag').textContent = S.pagamento; $('#infoFrete').textContent = S.frete;
  const h = String(S.instagram || '').replace(/^@/, '').trim(), url = 'https://instagram.com/' + encodeURIComponent(h);
  ['#igTop', '#igFoot'].forEach(s => { $(s).hidden = !h; $(s).href = url; });
  $('#instaBand').hidden = !h; $('#igBtn').href = url; $('#igTitle').textContent = '@' + h;
  $('#fab').href = waUrl('Olá, Arena Store! Tenho uma dúvida sobre as camisas.');
}
function seg(id, cb) { $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $(id).querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); cb(b.dataset.v); renderGrid(); }); }
const setSeg = (id, v) => $(id).querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.v === v));
seg('#fCat', v => fCat = v); seg('#fDel', v => fDel = v);
$('#fPromo').onclick = () => { fPromo = !fPromo; $('#fPromo').classList.toggle('on', fPromo); $('#fPromo').setAttribute('aria-pressed', fPromo); renderGrid(); };
$('#fSort').onchange = e => { fSort = e.target.value; renderGrid(); };
$('#q').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); renderGrid(); });
$$('[data-go]').forEach(b => b.addEventListener('click', () => {
  const g = b.dataset.go;
  if (g === 'retro') { $('#retro').scrollIntoView(); return; }
  if (g === 'promo') { fPromo = true; $('#fPromo').classList.add('on'); }
  else if (g === 'futebol' || g === 'basquete') { fCat = g; setSeg('#fCat', g); }
  else { fDel = g; setSeg('#fDel', g); }
  renderGrid(); $('#catalogo').scrollIntoView();
}));
document.addEventListener('click', e => {
  const r = e.target.closest('[data-rail]'); if (r) { $('#' + r.dataset.rail).scrollBy({ left: 340 * r.dataset.dir, behavior: 'smooth' }); return; }
  const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openP(o.dataset.open); }
  const i = e.target.closest('[data-info]'); if (i) openInfo(i.dataset.info);
});

/* ---------------- destaque (hero) ---------------- */
let hi = 0, hTimer;
const heroList = () => { const d = products.filter(p => p.destaque); return d.length ? d : products.slice(0, 3); };
function renderHero() {
  const L = heroList(); if (!L.length) return; hi %= L.length; const p = L[hi];
  const f = $('#heroFlip').children; f[0].innerHTML = img(p, 'front'); f[1].innerHTML = img(p, 'back');
  $('#heroTag').innerHTML = `<b>${esc(p.nome)}</b><span>a partir de ${brl(p.preco_t)} · ${delivLabel(p).toLowerCase()}</span>`;
  $('#heroTag').dataset.open = p.id;
  $('#heroDots').innerHTML = L.length > 1 ? L.map((_, i) => `<button class="${i === hi ? 'on' : ''}" data-i="${i}" aria-label="Destaque ${i + 1}"></button>`).join('') : '';
}
$('#heroDots').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { hi = +b.dataset.i; renderHero(); restartHero(); } });
function restartHero() { clearInterval(hTimer); hTimer = setInterval(() => { hi++; renderHero(); }, 9000); }

/* ---------------- página da camisa ---------------- */
let cur = null, sel = {};
const baseTitle = document.title, baseDesc = $('meta[name=description]').content;
function setUrl(u, replace) { try { history[replace ? 'replaceState' : 'pushState']({}, '', u); } catch (e) { try { location.hash = u.includes('camisa=') ? 'camisa-' + u.split('camisa=')[1] : ''; } catch (_) {} } }
function openP(id, push = true) {
  cur = all.find(p => p.id === id); if (!cur) return;
  sel = { v: 'T', size: null, kid: false, perso: false, nome: '', num: '', patches: [], qty: 1 };
  renderP(); open('#pOv'); $('#pOv .sheet').scrollTop = 0;
  if (push) setUrl('?camisa=' + encodeURIComponent(cur.slug));
  document.title = cur.nome + ' | Arena Store';
  $('meta[name=description]').content = (cur.descricao || cur.nome).slice(0, 160);
  $('#ldjson').textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: cur.nome, description: cur.descricao || cur.nome, image: mUrl(cur, 'front') || undefined, brand: { '@type': 'Brand', name: cur.time || 'Arena Store' }, offers: { '@type': 'AggregateOffer', priceCurrency: 'BRL', lowPrice: cur.preco_inf && cur.tam_inf?.length ? Math.min(cur.preco_inf, cur.preco_t) : cur.preco_t, highPrice: cur.preco_j, availability: 'https://schema.org/' + (isReady(cur) ? 'InStock' : 'PreOrder'), url: siteBase() + '?camisa=' + cur.slug } });
  track('view_item', 'ViewContent', { content_name: cur.nome, value: cur.preco_t, currency: 'BRL' });
}
function closedP() {
  document.title = baseTitle; $('meta[name=description]').content = baseDesc;
  if (/[?&]camisa=/.test(location.search) || location.hash.startsWith('#camisa-')) setUrl(location.pathname, true);
}
const patchSum = () => sel.patches.reduce((s, n) => s + Number((S.patches.find(x => x.nome === n) || {}).preco || 0), 0);
const unit = () => (sel.kid ? (num(cur.preco_inf) ?? cur.preco_t) : (sel.v === 'J' ? cur.preco_j : cur.preco_t)) + (sel.perso ? Number(S.perso) : 0) + patchSum();
function sizeBtns(list) { return list.map(s => `<button data-z="${esc(s)}" class="${qtyIn(cur, s) <= 0 && cur.entrega === 'pronta' ? 'enc' : ''}" ${qtyIn(cur, s) <= 0 && cur.entrega === 'pronta' ? 'title="Sob encomenda"' : ''}>${esc(s)}</button>`).join(''); }
function renderP() {
  const p = cur, m = p.midia || {}, kids = (p.tam_inf || []).length, vUrl = D.url(m.video);
  const vid = vUrl ? `<video src="${esc(vUrl)}" muted loop playsinline controls preload="metadata"></video>` : `<div class="vidph"><div><div class="play"><svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg></div><b>Vídeo em breve</b><small>Em breve o vídeo desta camisa em campo.</small></div></div>`;
  const pts = p.patches && S.patches.length && p.cat === 'futebol' ? S.patches : [];
  $('#pd').innerHTML = `
  <div class="gal">
    <div class="slides" id="slides"><figure>${img(p, 'front')}</figure><figure>${img(p, 'back')}</figure><figure>${img(p, 'detail')}</figure><figure>${vid}</figure></div>
    <div class="thumbs" id="thumbs"><button class="on" data-s="0">Frente</button><button data-s="1">Verso</button><button data-s="2">Detalhe</button><button data-s="3">Vídeo</button></div>
  </div>
  <div class="buy">
    <div class="topline"><div class="crumb">${p.cat === 'basquete' ? 'Basquete' : 'Futebol'}${p.retro ? ' · Retrô' : ''}${p.time ? ' · ' + esc(p.time) : ''}</div><button class="linkbtn share" id="shareBtn"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>Compartilhar</button></div>
    <h2 class="x">${esc(p.nome)}</h2>
    <div class="price" id="pPrice"></div>
    <div class="deliv" id="pDeliv"></div>
    <div class="lab">Versão <span id="vLab"></span></div>
    <div class="vers" id="vers">
      <button class="opt" data-v="T"><b>Torcedor</b><span>${priceHTML(p.preco_t, num(p.preco_t_de))} · tecido leve, corte confortável</span></button>
      <button class="opt" data-v="J"><b>Jogador</b><span>${priceHTML(p.preco_j, num(p.preco_j_de))} · tecido tecnológico, corte justo</span></button>
    </div>
    <div class="lab">Tamanho <button class="linkbtn" id="medBtn">Tabela de medidas</button></div>
    ${kids ? '<div class="sizes-lab">Adulto</div>' : ''}
    <div class="sizes" id="sizes">${sizeBtns(p.tam || [])}</div>
    ${kids ? `<div class="sizes-lab">Infantil${num(p.preco_inf) != null ? ' · ' + brl(p.preco_inf) : ''} · só versão torcedor</div><div class="sizes" id="sizesK">${sizeBtns(p.tam_inf)}</div>` : ''}
    <div class="stock" id="stock"></div>
    <label class="tog"><span><b>Personalizar com nome e número</b><br><small style="color:var(--g)">+ ${brl(S.perso)}</small></span><input type="checkbox" id="pers"></label>
    <div class="perso" id="persF" hidden>
      <input class="field" id="pNome" maxlength="14" placeholder="Nome" aria-label="Nome na camisa" autocomplete="off">
      <input class="field" id="pNum" maxlength="2" inputmode="numeric" placeholder="Nº" aria-label="Número">
    </div>
    ${pts.length ? `<div class="lab">Patches <span>opcional</span></div><div class="patches" id="patches">${pts.map(x => `<label><span><input type="checkbox" value="${esc(x.nome)}">${esc(x.nome)}</span><b>+ ${brl(x.preco)}</b></label>`).join('')}</div>` : ''}
    <div class="lab">Quantidade</div>
    <div class="qty"><button id="qm" aria-label="Menos">−</button><b id="qv">1</b><button id="qp" aria-label="Mais">+</button></div>
    <div class="err" id="pErr"></div>
    <div class="cta">
      <button class="btn" id="add">Adicionar à sacola</button>
      <a class="btn ghost" id="buyNow" target="_blank" rel="noopener">Pedir no WhatsApp</a>
    </div>
    ${p.descricao ? `<div class="desc">${nl(p.descricao)}</div>` : ''}
    <div class="acc">
      <details><summary>Frete e envio</summary><p>${nl(S.frete)}</p></details>
      <details><summary>Pagamento</summary><p>${nl(S.pagamento)}</p></details>
      <details><summary>Trocas e devoluções</summary><p>${nl(S.trocas)}</p></details>
    </div>
  </div>`;
  const sl = $('#slides');
  $('#thumbs').onclick = e => { const b = e.target.closest('button'); if (b) sl.children[+b.dataset.s].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' }); };
  sl.addEventListener('scroll', () => { const i = Math.round(sl.scrollLeft / sl.clientWidth); $$('#thumbs button').forEach((b, j) => b.classList.toggle('on', j === i)); const v = sl.querySelector('video'); if (v) { i === 3 ? v.play().catch(() => {}) : v.pause(); } }, { passive: true });
  $('#vers').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { sel.v = b.dataset.v; upd(); } };
  const pick = kid => e => { const b = e.target.closest('button'); if (b) { sel.size = b.dataset.z; sel.kid = kid; if (kid) sel.v = 'T'; upd(); } };
  $('#sizes').onclick = pick(false); if ($('#sizesK')) $('#sizesK').onclick = pick(true);
  $('#medBtn').onclick = () => openInfo('medidas', p.cat === 'basquete' ? 'basquete' : sel.kid ? 'infantil' : sel.v === 'J' ? 'jogador' : 'torcedor');
  $('#pers').onchange = e => { sel.perso = e.target.checked; $('#persF').hidden = !sel.perso; upd(); if (sel.perso) $('#pNome').focus(); };
  $('#pNome').oninput = e => { sel.nome = e.target.value.toUpperCase(); upd(); };
  $('#pNum').oninput = e => { e.target.value = e.target.value.replace(/\D/g, ''); sel.num = e.target.value; upd(); };
  if ($('#patches')) $('#patches').onchange = () => { sel.patches = $$('#patches input:checked').map(i => i.value); upd(); };
  $('#qm').onclick = () => { sel.qty = Math.max(1, sel.qty - 1); upd(); };
  $('#qp').onclick = () => { sel.qty = Math.min(20, sel.qty + 1); upd(); };
  $('#add').onclick = () => { const it = item(); if (!it) return; cart.push(it); saveCart(); track('add_to_cart', 'AddToCart', { content_name: it.nome, value: it.unit * it.qty, currency: 'BRL' }); toast('Adicionado à sacola'); close('#pOv'); open('#cOv'); };
  $('#buyNow').onclick = e => { const it = item(); if (!it) { e.preventDefault(); return; } track('begin_checkout', 'Contact', { value: it.unit * it.qty, currency: 'BRL' }); };
  $('#shareBtn').onclick = async () => {
    const url = siteBase() + '?camisa=' + encodeURIComponent(p.slug);
    try { if (navigator.share) { await navigator.share({ title: p.nome + ' | Arena Store', url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast('Link copiado'); } catch (e) { toast(url); }
  };
  upd();
}
function valid() {
  if (!sel.size) return 'Escolha um tamanho.';
  if (sel.perso && (!sel.nome.trim() || !sel.num)) return 'Preencha nome e número da personalização.';
  return '';
}
function draft() { return { pid: cur.id, slug: cur.slug, nome: cur.nome, v: sel.v, size: sel.size || '—', kid: sel.kid, perso: sel.perso, pn: sel.nome.trim(), pnum: sel.num, patches: sel.patches.slice(), qty: sel.qty, unit: unit(), entrega: deliveryFor(cur, sel.size) }; }
function item() { const v = valid(); $('#pErr').textContent = v; return v ? null : draft(); }
function upd() {
  const p = cur;
  $$('#vers button').forEach(b => { b.classList.toggle('on', b.dataset.v === sel.v); b.disabled = sel.kid && b.dataset.v === 'J'; });
  $$('#sizes button').forEach(b => b.classList.toggle('on', !sel.kid && b.dataset.z === sel.size));
  $$('#sizesK button').forEach(b => b.classList.toggle('on', sel.kid && b.dataset.z === sel.size));
  $('#vLab').textContent = sel.kid ? 'Infantil (torcedor)' : sel.v === 'J' ? 'Jogador' : 'Torcedor';
  $('#qv').textContent = sel.qty;
  const de = !sel.kid && (sel.v === 'J' ? num(p.preco_j_de) : num(p.preco_t_de));
  const extras = unit() - (sel.kid ? (num(p.preco_inf) ?? p.preco_t) : (sel.v === 'J' ? p.preco_j : p.preco_t));
  $('#pPrice').innerHTML = `${de ? `<span class="strike">${brl((de + extras) * sel.qty)}</span>` : ''}${brl(unit() * sel.qty)} ${sel.qty > 1 ? `<small>${sel.qty} × ${brl(unit())}</small>` : ''}${de ? ` <small style="color:#ff6b6b">-${pct(de, sel.v === 'J' ? p.preco_j : p.preco_t)}%</small>` : ''}`;
  const d = sel.size ? deliveryFor(p, sel.size) : (isReady(p) ? 'pronta' : 'encomenda');
  $('#pDeliv').innerHTML = `<i class="${d === 'encomenda' ? 'enc' : ''}"></i><div>${d === 'pronta' ? '<b>Pronta entrega.</b> Enviamos em até 48h após a confirmação.' : '<b>Encomenda.</b> Prazo de 20 a 30 dias para chegar.'}</div>`;
  const st = $('#stock'); st.className = 'stock'; st.textContent = '';
  if (sel.size && p.entrega === 'pronta' && tracks(p)) {
    const n = qtyIn(p, sel.size);
    if (n <= 0) st.textContent = 'Esgotado na pronta entrega. Este tamanho sai como encomenda (20 a 30 dias).';
    else if (n <= 2) { st.textContent = n === 1 ? 'Última unidade a pronta entrega.' : `Últimas ${n} unidades a pronta entrega.`; st.classList.add('low'); }
  }
  $('#buyNow').href = waLink([draft()]);
  if ($('#pErr').textContent) $('#pErr').textContent = valid();
}

/* ---------------- sacola + WhatsApp ---------------- */
const waUrl = msg => `https://wa.me/${String(S.wa).replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
const lineTxt = (it, i) => `*${i + 1}) ${it.nome}*\n• Versão: ${it.kid ? 'Infantil (torcedor)' : it.v === 'J' ? 'Jogador' : 'Torcedor'}\n• Tamanho: ${it.size}\n` +
  (it.perso ? `• Personalização: ${it.pn} ${it.pnum}\n` : '') + ((it.patches || []).length ? `• Patches: ${it.patches.join(', ')}\n` : '') +
  `• Entrega: ${it.entrega === 'pronta' ? 'Pronta entrega' : 'Encomenda (20 a 30 dias)'}\n• Qtd: ${it.qty} × ${brl(it.unit)} = ${brl(it.qty * it.unit)}` + (it.slug ? `\n${siteBase()}?camisa=${it.slug}` : '');
const subtotal = list => list.reduce((s, i) => s + i.qty * i.unit, 0);
const discount = sub => !coupon ? 0 : coupon.tipo === 'percent' ? Math.round(sub * coupon.valor) / 100 : Math.min(coupon.valor, sub);
function waLink(list, withCoupon) {
  const sub = subtotal(list), dsc = withCoupon ? discount(sub) : 0;
  let msg = `Olá, Arena Store! Quero fazer este pedido:\n\n${list.map(lineTxt).join('\n\n')}\n\n`;
  if (dsc) msg += `Subtotal: ${brl(sub)}\nCupom ${coupon.codigo}: -${brl(dsc)}\n`;
  msg += `*Total: ${brl(sub - dsc)}* (sem frete)`;
  if (buyer.nome) msg += `\n\nNome: ${buyer.nome}`;
  if (buyer.cep) msg += `${buyer.nome ? '\n' : '\n\n'}CEP para o frete: ${buyer.cep}`;
  return waUrl(msg);
}
function saveCart() { LS.set('arena.cart2', cart); renderCart(); }
function renderCart() {
  const n = cart.reduce((s, i) => s + i.qty, 0);
  ['#cartN', '#cartN2'].forEach(id => { $(id).hidden = !n; $(id).textContent = n; });
  $('#items').innerHTML = cart.length ? cart.map((it, i) => {
    const p = all.find(x => x.id === it.pid) || { id: '', nome: it.nome, cat: 'futebol', c1: '#ddd', c2: '#999', pat: 'solid', midia: {} };
    return `<div class="it"><div class="th">${img(p, 'front')}</div><div><b>${esc(it.nome)}</b><small>${it.kid ? 'Infantil' : it.v === 'J' ? 'Jogador' : 'Torcedor'} · ${esc(it.size)} · Qtd ${it.qty}${it.perso ? `<br>${esc(it.pn)} ${esc(it.pnum)}` : ''}${(it.patches || []).length ? `<br>${esc(it.patches.join(', '))}` : ''}<br>${it.entrega === 'pronta' ? 'Pronta entrega' : '20–30 dias'}</small><button class="rm" data-rm="${i}">Remover</button></div><div class="v">${brl(it.qty * it.unit)}</div></div>`;
  }).join('') : `<div class="empty" style="margin-top:20px;border-color:#333">Sua sacola está vazia.</div>`;
  const sub = subtotal(cart), dsc = discount(sub);
  $('#sums').innerHTML = dsc ? `<div><span>Subtotal</span><span>${brl(sub)}</span></div><div><span>Cupom ${esc(coupon.codigo)}</span><span>-${brl(dsc)}</span></div>` : '';
  $('#total').textContent = brl(sub - dsc);
  $('#cpMsg').innerHTML = coupon ? `<span class="ok">Cupom ${esc(coupon.codigo)} aplicado: ${coupon.tipo === 'percent' ? coupon.valor + '% de desconto' : brl(coupon.valor) + ' de desconto'}. <button class="linkbtn" id="cpRm" style="color:inherit">Remover</button></span>` : '';
  $('#cartFoot').hidden = !cart.length;
  const c = $('#checkout'); if (cart.length) c.href = waLink(cart, true); else c.removeAttribute('href');
  $('#waNote').textContent = 'A mensagem com todos os itens abre no WhatsApp da loja. O frete é calculado pelo CEP.';
}
$('#items').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { cart.splice(+b.dataset.rm, 1); saveCart(); } });
$('#cartBtn').onclick = () => { renderCart(); open('#cOv'); };
$('#cName').value = buyer.nome; $('#cCep').value = buyer.cep;
$('#cName').oninput = e => { buyer.nome = e.target.value.trim(); LS.set('arena.buyer', buyer); renderCart(); };
$('#cCep').oninput = e => { let v = e.target.value.replace(/\D/g, '').slice(0, 8); if (v.length > 5) v = v.slice(0, 5) + '-' + v.slice(5); e.target.value = v; buyer.cep = v; LS.set('arena.buyer', buyer); renderCart(); };
async function applyCoupon() {
  const code = $('#cpIn').value.trim(); if (!code) return;
  $('#cpBtn').classList.add('busy');
  try { const c = await D.validateCoupon(code); if (c) { coupon = c; LS.set('arena.coupon', c); $('#cpIn').value = ''; renderCart(); } else $('#cpMsg').innerHTML = '<span class="bad">Cupom inválido ou vencido.</span>'; }
  catch (e) { $('#cpMsg').innerHTML = '<span class="bad">Não foi possível validar o cupom agora.</span>'; }
  $('#cpBtn').classList.remove('busy');
}
$('#cpBtn').onclick = applyCoupon; $('#cpIn').onkeydown = e => { if (e.key === 'Enter') applyCoupon(); };
$('#cpMsg').addEventListener('click', e => { if (e.target.id === 'cpRm') { coupon = null; LS.set('arena.coupon', null); renderCart(); } });
$('#checkout').addEventListener('click', e => { if (!cart.length) { e.preventDefault(); return; } track('begin_checkout', 'Contact', { value: subtotal(cart) - discount(subtotal(cart)), currency: 'BRL' }); });

/* ---------------- informações: medidas, trocas, frete ---------------- */
const MED = [['torcedor', 'Torcedor'], ['jogador', 'Jogador'], ['basquete', 'Basquete'], ['infantil', 'Infantil']];
function medTable(k) {
  const rows = String(S.medidas[k] || '').split('\n').map(l => l.split(':')).filter(a => a.length > 1).map(([t, v]) => [t.trim(), ...v.split(/x|×/i).map(x => x.trim())]);
  return rows.length ? `<table class="med"><thead><tr><th>Tamanho</th><th>Largura (cm)</th><th>Altura (cm)</th></tr></thead><tbody>${rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1] || '')}</td><td>${esc(r[2] || '')}</td></tr>`).join('')}</tbody></table>` : '<p>Tabela ainda não cadastrada.</p>';
}
function openInfo(kind, tab) {
  const M = $('#modal'), x = '<button class="icon" data-close aria-label="Fechar" style="float:right">✕</button>';
  if (kind === 'medidas') {
    const t = tab || 'torcedor';
    M.innerHTML = `${x}<h3 class="x">Tabela de medidas</h3><div class="mtabs">${MED.map(([k, l]) => `<button data-m="${k}" class="${k === t ? 'on' : ''}">${l}</button>`).join('')}</div><div id="medT">${medTable(t)}</div><p class="note">Meça uma camisa que você já tem, deitada: largura de axila a axila e altura da gola até a barra.</p>`;
    M.querySelector('.mtabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; M.querySelectorAll('.mtabs button').forEach(y => y.classList.toggle('on', y === b)); $('#medT').innerHTML = medTable(b.dataset.m); };
  } else if (kind === 'trocas') M.innerHTML = `${x}<h3 class="x">Trocas e devoluções</h3><p>${esc(S.trocas)}</p>`;
  else M.innerHTML = `${x}<h3 class="x">Frete e pagamento</h3><p><b>Envio</b><br>${esc(S.frete)}</p><p><b>Pagamento</b><br>${esc(S.pagamento)}</p>`;
  open('#mOv');
}

/* ---------------- janelas ---------------- */
function open(s) { $(s).classList.add('open'); document.body.style.overflow = 'hidden'; }
function close(s) {
  $(s).classList.remove('open'); $(s).querySelectorAll('video').forEach(v => v.pause());
  if (!$('.ov.open')) document.body.style.overflow = '';
  if (s === '#pOv') closedP();
}
$$('.ov').forEach(o => o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-close]')) close('#' + o.id); }));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { const o = $$('.ov.open').pop(); if (o) close('#' + o.id); }
  if ($('#pOv').classList.contains('open') && !$('#mOv').classList.contains('open') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { const sl = $('#slides'); sl.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * sl.clientWidth, behavior: 'smooth' }); }
});
let tt; function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2400); }
function route() {
  const sp = new URLSearchParams(location.search);
  let slug = sp.get('camisa'); if (!slug && location.hash.startsWith('#camisa-')) slug = decodeURIComponent(location.hash.slice(8));
  if (slug) { const p = products.find(x => x.slug === slug); if (p) openP(p.id, false); }
  else if ($('#pOv').classList.contains('open')) { $('#pOv').classList.remove('open'); if (!$('.ov.open')) document.body.style.overflow = ''; document.title = baseTitle; }
  if (sp.has('admin')) openAdmin();
}
window.addEventListener('popstate', route);

/* ---------------- barra de baixo (celular) ---------------- */
$('#tabbar').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t === 'cart') { renderCart(); open('#cOv'); return; } document.getElementById(b.dataset.t).scrollIntoView(); });
const so = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) $$('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.t === en.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
['top', 'catalogo', 'retro'].forEach(id => so.observe(document.getElementById(id)));

/* ---------------- instalar como app ---------------- */
const ua = navigator.userAgent;
const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isMobile = /android|iphone|ipad|ipod|mobile/i.test(ua) || isIOS;
let deferred = null;
function showInstall() { if (isStandalone()) return; $('#installBtn').hidden = false; if (isMobile && !LS.get('arena.bannerX', false)) $('#banner').hidden = false; }
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; showInstall(); });
window.addEventListener('appinstalled', () => { $('#installBtn').hidden = true; $('#banner').hidden = true; toast('App instalado'); });
if (isMobile) showInstall();
const shareIco = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>';
async function doInstall() {
  if (deferred) { deferred.prompt(); const r = await deferred.userChoice.catch(() => null); deferred = null; if (r && r.outcome === 'accepted') $('#banner').hidden = true; return; }
  const inApp = /FBAN|FBAV|Instagram|WhatsApp/i.test(ua);
  $('#isheet').innerHTML = isIOS ? `<h3 class="x">Instalar no iPhone</h3><p class="note" style="margin:0">${inApp ? 'Primeiro abra este site no Safari (toque em ⋯ e “Abrir no Safari”).' : 'Use o Safari para instalar.'}</p><ol><li><span>Toque no botão Compartilhar ${shareIco} na barra do Safari</span></li><li><span>Role e toque em <b>Adicionar à Tela de Início</b></span></li><li><span>Toque em <b>Adicionar</b>. O ícone da Arena aparece junto aos seus apps.</span></li></ol><button class="btn full" data-close>Entendi</button>`
    : `<h3 class="x">Instalar no Android</h3><p class="note" style="margin:0">${inApp ? 'Primeiro abra este site no Chrome (menu ⋮ e “Abrir no Chrome”).' : 'Use o Google Chrome.'}</p><ol><li><span>Toque no menu <b>⋮</b> no canto superior do Chrome</span></li><li><span>Toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b></span></li><li><span>Confirme. O ícone da Arena aparece junto aos seus apps.</span></li></ol><button class="btn full" data-close>Entendi</button>`;
  open('#iOv');
}
$('#installBtn').onclick = doInstall; $('#bInst').onclick = doInstall;
$('#bX').onclick = () => { $('#banner').hidden = true; LS.set('arena.bannerX', true); };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

/* =====================================================================
   PAINEL DO LOJISTA
   ===================================================================== */
let admin = null, aTab = 'camisas', edit = null, recovery = false, coupons = [];
const A = () => $('#adm');
async function openAdmin() { open('#aOv'); A().innerHTML = '<p class="loadmsg">Carregando…</p>'; try { admin = await D.session(); } catch (e) { admin = null; } if (admin) await reloadAdmin(); renderAdm(); }
$('#admBtn').onclick = openAdmin;
D.onRecovery(() => { recovery = true; openAdmin(); });
async function reloadAdmin() { all = await D.listProducts(true); products = all.filter(p => p.ativo !== false); reviews = await D.listReviews(); try { coupons = await D.listCoupons(); } catch (e) { coupons = []; } }
function renderAdm() {
  const X = '<button class="icon x-close" data-close aria-label="Fechar">✕</button>';
  if (recovery) {
    A().innerHTML = `${X}<form class="login" id="rf"><h3 class="x" style="margin:0 0 6px">Nova senha</h3><label>Digite a nova senha<input type="password" id="np" minlength="8" required autocomplete="new-password"></label><button class="btn full">Salvar senha</button><div class="err" id="rerr"></div></form>`;
    $('#rf').onsubmit = async e => { e.preventDefault(); try { await D.updatePassword($('#np').value); recovery = false; toast('Senha alterada'); openAdmin(); } catch (err) { $('#rerr').textContent = err.message; } };
    return;
  }
  if (!admin) {
    A().innerHTML = `${X}<form class="login" id="lf"><h3 class="x" style="margin:0 0 6px">Área do lojista</h3><p class="note" style="margin:0 0 16px">Entre para cadastrar e editar a loja.</p><label>E-mail<input type="email" id="em" autocomplete="username" ${D.mode === 'demo' ? '' : 'required'}></label><label>Senha<input type="password" id="pw" autocomplete="current-password" required></label><button class="btn full" id="lbtn">Entrar</button><div class="err" id="lerr"></div><button type="button" class="linkbtn" id="forgot">Esqueci a senha</button>${D.mode === 'demo' ? '<p class="note">Modo demonstração: senha arena123.</p>' : ''}</form>`;
    $('#lf').onsubmit = async e => { e.preventDefault(); $('#lbtn').classList.add('busy'); try { admin = await D.signIn($('#em').value.trim(), $('#pw').value); await reloadAdmin(); edit = all[0]?.id || null; renderAdm(); } catch (err) { $('#lerr').textContent = err.message || 'Não foi possível entrar.'; } $('#lbtn')?.classList.remove('busy'); };
    $('#forgot').onclick = async () => { const em = $('#em').value.trim(); if (!em) { $('#lerr').textContent = 'Digite seu e-mail acima e toque de novo em “Esqueci a senha”.'; return; } try { await D.resetPassword(em); $('#lerr').textContent = ''; toast('Enviamos um link para o seu e-mail'); } catch (err) { $('#lerr').textContent = err.message; } };
    setTimeout(() => $('#em')?.focus(), 60); return;
  }
  const tabs = [['camisas', 'Camisas'], ['avaliacoes', 'Avaliações'], ['cupons', 'Cupons'], ['config', 'Configurações']];
  A().innerHTML = `${X}<div class="atop"><div class="atabs" id="atabs">${tabs.map(([k, l]) => `<button data-a="${k}" class="${k === aTab ? 'on' : ''}">${l}</button>`).join('')}</div><span class="mode ${D.mode === 'demo' ? 'demo' : ''}">${D.mode === 'demo' ? 'Demonstração' : 'Online'}</span><button class="linkbtn" id="logout">Sair</button></div><div id="apane"></div>`;
  $('#atabs').onclick = e => { const b = e.target.closest('button'); if (b) { aTab = b.dataset.a; renderAdm(); } };
  $('#logout').onclick = async () => { await D.signOut(); admin = null; renderAdm(); };
  ({ camisas: paneProducts, avaliacoes: paneReviews, cupons: paneCoupons, config: paneConfig })[aTab]();
}
const demoAlert = () => D.mode === 'demo' ? '<div class="alert">Modo demonstração: o que você cadastrar aqui fica salvo só neste aparelho. Para os clientes verem, conecte o banco de dados (veja o arquivo LEIA-ME).</div>' : '';
async function refreshStore() { products = all.filter(p => p.ativo !== false); renderGrid(); renderHero(); renderReviews(); renderStoreInfo(); renderCart(); }

/* ---- comprimir fotos antes de enviar ---- */
async function compress(file) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') return file;
  try {
    const bmp = await createImageBitmap(file); const max = 1600, k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    let b = await new Promise(r => c.toBlob(r, 'image/webp', .86));
    if (!b || b.type !== 'image/webp') b = await new Promise(r => c.toBlob(r, 'image/jpeg', .88));
    return b && b.size < file.size ? b : file;
  } catch (e) { return file; }
}

/* ---- aba Camisas ---- */
const blank = () => ({ id: D.uuid(), _new: true, slug: '', nome: '', time: '', cat: 'futebol', retro: false, ano: String(new Date().getFullYear()), entrega: 'pronta', preco_t: 199.9, preco_j: 299.9, preco_t_de: null, preco_j_de: null, tam: ['P', 'M', 'G', 'GG', '2GG'], estoque: {}, tam_inf: [], preco_inf: null, patches: false, destaque: false, novo: true, mais_vendida: false, ativo: true, descricao: '', c1: '#111111', c2: '#ffffff', pat: 'solid', num: '10', midia: {}, ordem: 0 });
let draftP = null;
function paneProducts() {
  if (!draftP || draftP.id !== edit) draftP = edit ? JSON.parse(JSON.stringify(all.find(x => x.id === edit) || blank())) : null;
  const p = draftP;
  $('#apane').innerHTML = `<div class="adm"><aside><button class="btn full" id="new">+ Nova camisa</button>
    <div class="al" id="al">${all.map(x => `<button data-e="${esc(x.id)}" class="${x.id === edit ? 'on' : ''}"><span class="th">${img(x, 'front')}</span><span>${esc(x.nome || 'Sem nome')}<small>${x.cat === 'basquete' ? 'Basquete' : 'Futebol'}${x.retro ? ' · Retrô' : ''} · ${x.entrega === 'pronta' ? (anyStock(x) ? 'Pronta' : 'Pronta, sem estoque') : 'Encomenda'}${x.ativo === false ? ' · <span class="off-tag">oculta</span>' : ''}</small></span></button>`).join('') || '<p class="note">Nenhuma camisa ainda.</p>'}</div></aside>
    <main>${demoAlert()}${p ? editor(p) : '<p class="note">Selecione uma camisa ou crie uma nova.</p>'}</main></div>`;
  $('#al').onclick = e => { const b = e.target.closest('[data-e]'); if (b) { edit = b.dataset.e; draftP = null; paneProducts(); } };
  $('#new').onclick = () => { draftP = blank(); edit = draftP.id; paneProducts(); setTimeout(() => $('#ef [name=nome]')?.focus(), 30); };
  if (p) bindEditor(p);
}
function stockGrid(p, sizes) { return sizes.length ? sizes.map(s => `<label>${esc(s)}<input type="number" min="0" step="1" data-st="${esc(s)}" value="${p.estoque && p.estoque[s] != null ? Number(p.estoque[s]) : ''}" placeholder="—"></label>`).join('') : '<p class="note">Cadastre os tamanhos acima.</p>'; }
const sizesOf = v => String(v || '').split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
function editor(p) {
  const slots = [['front', 'Frente'], ['back', 'Verso'], ['detail', 'Detalhe'], ['video', 'Vídeo']];
  const v = x => x == null ? '' : x;
  return `<h3 class="x" style="margin-bottom:6px">${esc(p.nome || 'Nova camisa')}</h3>${p._new ? '' : `<p class="note" style="margin:0 0 18px">${p.ativo === false ? 'Oculta da loja' : 'Visível na loja'} · <a href="?camisa=${encodeURIComponent(p.slug)}" target="_blank" rel="noopener" style="color:inherit">abrir link da camisa</a></p>`}
  <form class="form" id="ef" novalidate>
    <label class="wide">Nome do produto<input name="nome" value="${esc(p.nome)}" required placeholder="Ex.: Brasil Home 2026"></label>
    <label>Time / seleção<input name="time" value="${esc(p.time)}"></label>
    <label>Ano / temporada<input name="ano" value="${esc(p.ano)}"></label>
    <label>Esporte<select name="cat"><option value="futebol" ${p.cat === 'futebol' ? 'selected' : ''}>Futebol</option><option value="basquete" ${p.cat === 'basquete' ? 'selected' : ''}>Basquete</option></select></label>
    <label>Prazo<select name="entrega"><option value="pronta" ${p.entrega === 'pronta' ? 'selected' : ''}>Pronta entrega</option><option value="encomenda" ${p.entrega === 'encomenda' ? 'selected' : ''}>Encomenda 20–30 dias</option></select></label>
    <div class="sec">Preços</div>
    <label>Torcedor (R$)<input name="preco_t" type="number" step="0.01" min="0" value="${v(p.preco_t)}" required></label>
    <label>Torcedor: preço antigo “de” (opcional)<input name="preco_t_de" type="number" step="0.01" min="0" value="${v(p.preco_t_de)}" placeholder="Para mostrar promoção"></label>
    <label>Jogador (R$)<input name="preco_j" type="number" step="0.01" min="0" value="${v(p.preco_j)}" required></label>
    <label>Jogador: preço antigo “de” (opcional)<input name="preco_j_de" type="number" step="0.01" min="0" value="${v(p.preco_j_de)}"></label>
    <div class="sec">Tamanhos e estoque</div>
    <label class="wide">Tamanhos adulto (separados por vírgula)<input name="tam" value="${esc((p.tam || []).join(', '))}"></label>
    <label>Tamanhos infantis (vazio = não tem)<input name="tam_inf" value="${esc((p.tam_inf || []).join(', '))}" placeholder="Ex.: 2, 4, 6, 8, 10, 12, 14, 16"></label>
    <label>Preço infantil (R$)<input name="preco_inf" type="number" step="0.01" min="0" value="${v(p.preco_inf)}"></label>
    <div class="wide" id="stockWrap" ${p.entrega === 'pronta' ? '' : 'hidden'}><div style="font-size:13px;font-weight:600;color:var(--g2);margin-bottom:8px">Estoque da pronta entrega (unidades por tamanho)</div><div class="stockgrid" id="stockGrid">${stockGrid(p, [...(p.tam || []), ...(p.tam_inf || [])])}</div><p class="note">Deixe tudo vazio se não quiser controlar estoque. Tamanho com 0 aparece como “sob encomenda (20–30 dias)”. Atualize aqui quando vender.</p></div>
    <div class="sec">Vitrine</div>
    <div class="flags-adm">
      <label class="chk"><input type="checkbox" name="ativo" ${p.ativo !== false ? 'checked' : ''}> Visível na loja</label>
      <label class="chk"><input type="checkbox" name="destaque" ${p.destaque ? 'checked' : ''}> Destaque no topo</label>
      <label class="chk"><input type="checkbox" name="novo" ${p.novo ? 'checked' : ''}> Lançamento</label>
      <label class="chk"><input type="checkbox" name="mais_vendida" ${p.mais_vendida ? 'checked' : ''}> Mais vendida</label>
      <label class="chk"><input type="checkbox" name="retro" ${p.retro ? 'checked' : ''}> Retrô</label>
      <label class="chk"><input type="checkbox" name="patches" ${p.patches ? 'checked' : ''}> Aceita patches</label>
    </div>
    <label class="wide">Descrição<textarea name="descricao">${esc(p.descricao)}</textarea></label>
    <label>Link (endereço da camisa)<input name="slug" value="${esc(p.slug)}" placeholder="gerado pelo nome"></label>
    <label>Ordem na vitrine (menor aparece antes)<input name="ordem" type="number" step="1" value="${v(p.ordem)}"></label>
    <div class="sec">Fotos e vídeo</div>
    <div class="wide"><div class="ups">${slots.map(([k, l]) => { const u = mUrl(p, k); return `<div class="up"><b>${l}</b><div class="pv">${u ? (k === 'video' ? `<video src="${esc(u)}" muted loop autoplay playsinline></video>` : `<img src="${esc(u)}" alt="">`) : (k === 'video' ? 'Sem vídeo' : jersey(p, k))}</div><input type="file" data-slot="${k}" accept="${k === 'video' ? 'video/mp4,video/webm,video/quicktime' : 'image/*'}" aria-label="Enviar ${l}">${u ? `<button type="button" data-del="${k}">Remover</button>` : ''}</div>`; }).join('')}</div>
      <p class="note">Fotos são reduzidas automaticamente. Vídeo: até 50 MB, de preferência MP4 curto (10 a 30 s), na vertical ou quadrado. Enquanto não houver foto, a loja mostra o desenho abaixo.</p></div>
    <label>Cor principal (desenho)<input type="color" name="c1" value="${esc(okColor(p.c1))}"></label>
    <label>Cor secundária (desenho)<input type="color" name="c2" value="${esc(okColor(p.c2))}"></label>
    <label>Padrão do desenho<select name="pat">${[['solid', 'Liso'], ['stripes', 'Listras verticais'], ['hoops', 'Listras horizontais'], ['sash', 'Faixa diagonal'], ['half', 'Meio a meio']].map(([k, l]) => `<option value="${k}" ${p.pat === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <label>Número do desenho<input name="num" value="${esc(p.num)}" maxlength="2"></label>
  </form>
  <div class="err" id="eerr"></div>
  <div class="row"><button class="btn" id="save">Salvar camisa</button>${p._new ? '' : `<button class="btn ghost" id="view">Ver na loja</button><button class="btn ghost" id="copyL">Copiar link</button><button class="btn ghost" id="del" style="border-color:#5a1a1a;color:#ff8a8a">Excluir</button>`}</div>`;
}
function readForm(p) {
  const f = $('#ef'), d = new FormData(f), g = k => String(d.get(k) ?? '').trim();
  const tam = sizesOf(g('tam')), tamInf = sizesOf(g('tam_inf')), est = {};
  $$('#stockGrid [data-st]').forEach(i => { if (i.value !== '' && [...tam, ...tamInf].includes(i.dataset.st)) est[i.dataset.st] = Math.max(0, parseInt(i.value, 10) || 0); });
  const out = Object.assign({}, p, {
    nome: g('nome'), time: g('time'), ano: g('ano'), cat: g('cat'), entrega: g('entrega'),
    preco_t: num(g('preco_t')), preco_j: num(g('preco_j')), preco_t_de: num(g('preco_t_de')), preco_j_de: num(g('preco_j_de')),
    tam, tam_inf: tamInf, preco_inf: num(g('preco_inf')), estoque: est,
    ativo: !!d.get('ativo'), destaque: !!d.get('destaque'), novo: !!d.get('novo'), mais_vendida: !!d.get('mais_vendida'), retro: !!d.get('retro'), patches: !!d.get('patches'),
    descricao: g('descricao'), ordem: parseInt(g('ordem'), 10) || 0, c1: g('c1'), c2: g('c2'), pat: g('pat'), num: g('num') || '10'
  });
  let s = slugify(g('slug') || out.nome); const base = s; let i = 2;
  while (all.some(x => x.slug === s && x.id !== p.id)) s = base + '-' + (i++);
  out.slug = s; return out;
}
function formError(p) { if (!p.nome) return 'Dê um nome para a camisa.'; if (p.preco_t == null || p.preco_j == null) return 'Preencha os preços de torcedor e jogador.'; if (!p.tam.length && !p.tam_inf.length) return 'Cadastre pelo menos um tamanho.'; return ''; }
async function saveP(p, quiet) {
  const row = readForm(p), er = formError(row); $('#eerr').textContent = er; if (er) return null;
  delete row._new;
  try { const saved = await D.saveProduct(row); const i = all.findIndex(x => x.id === saved.id); if (i >= 0) all[i] = saved; else all.unshift(saved); edit = saved.id; draftP = JSON.parse(JSON.stringify(saved)); refreshStore(); if (!quiet) toast('Camisa salva'); return saved; }
  catch (e) { $('#eerr').textContent = 'Erro ao salvar: ' + (e.message || e); return null; }
}
function bindEditor(p) {
  const f = $('#ef');
  const regrid = () => { const cur = {}; $$('#stockGrid [data-st]').forEach(i => { if (i.value !== '') cur[i.dataset.st] = i.value; }); const tmp = { estoque: Object.assign({}, p.estoque, cur) }; $('#stockGrid').innerHTML = stockGrid(tmp, [...sizesOf(f.tam.value), ...sizesOf(f.tam_inf.value)]); };
  f.tam.addEventListener('change', regrid); f.tam_inf.addEventListener('change', regrid);
  f.entrega.addEventListener('change', () => { $('#stockWrap').hidden = f.entrega.value !== 'pronta'; });
  $('#save').onclick = async () => { $('#save').classList.add('busy'); const ok = await saveP(p); $('#save').classList.remove('busy'); if (ok) paneProducts(); };
  if ($('#view')) $('#view').onclick = () => { close('#aOv'); openP(p.id); };
  if ($('#copyL')) $('#copyL').onclick = async () => { const u = siteBase() + '?camisa=' + encodeURIComponent(p.slug); try { await navigator.clipboard.writeText(u); toast('Link copiado'); } catch (e) { toast(u); } };
  if ($('#del')) $('#del').onclick = async () => { const b = $('#del'); if (!b.dataset.c) { b.dataset.c = 1; b.textContent = 'Toque de novo para excluir'; return; } try { await D.deleteProduct(p); all = all.filter(x => x.id !== p.id); edit = all[0]?.id || null; draftP = null; refreshStore(); paneProducts(); toast('Camisa excluída'); } catch (e) { $('#eerr').textContent = 'Erro ao excluir: ' + e.message; } };
  f.addEventListener('change', async e => {
    const inp = e.target; if (inp.type !== 'file' || !inp.files[0]) return;
    const k = inp.dataset.slot, file = inp.files[0];
    if (k === 'video' && file.size > 50 * 1024 * 1024) { $('#eerr').textContent = 'Vídeo maior que 50 MB. Diminua o vídeo (ex.: grave em 1080p ou use um app de compressão) e envie de novo.'; inp.value = ''; return; }
    const box = inp.closest('.up'); box.classList.add('busy'); box.querySelector('b').textContent = 'Enviando…';
    try {
      const blob = await compress(file);
      const url = await D.uploadMedia(p.id, k, blob);
      const old = p.midia && p.midia[k];
      Object.assign(p, readForm(p)); p.midia = Object.assign({}, p.midia, { [k]: url });
      if (formError(readForm(p))) { draftP = p; paneProducts(); $('#eerr').textContent = 'Mídia enviada. Preencha nome e preços e toque em Salvar.'; return; }
      const saved = await saveP(p, true); if (saved && old) D.removeMedia(old).catch(() => {});
      paneProducts(); toast('Mídia enviada e salva');
    } catch (err) { box.classList.remove('busy'); box.querySelector('b').textContent = 'Erro'; $('#eerr').textContent = 'Não foi possível enviar: ' + (err.message || err); }
  });
  f.addEventListener('click', async e => {
    const b = e.target.closest('[data-del]'); if (!b) return; const k = b.dataset.del, old = p.midia[k];
    Object.assign(p, readForm(p)); p.midia = Object.assign({}, p.midia); delete p.midia[k];
    if (p._new) { draftP = p; paneProducts(); D.removeMedia(old).catch(() => {}); return; }
    const saved = await saveP(p, true); if (saved) { D.removeMedia(old).catch(() => {}); paneProducts(); toast('Mídia removida'); }
  });
}

/* ---- aba Avaliações ---- */
function paneReviews() {
  $('#apane').innerHTML = `<div class="pane">${demoAlert()}<h3 class="x">Nova avaliação</h3><p class="note" style="margin-top:-6px">Use avaliações reais que os clientes mandaram (print do WhatsApp, comentário no Instagram). Peça permissão para mostrar o nome e a foto.</p>
  <form class="form" id="rvf"><label>Nome do cliente<input name="nome" required placeholder="Ex.: Lucas, de Campinas"></label><label>Nota<select name="nota">${[5, 4, 3, 2, 1].map(n => `<option value="${n}">${n} estrela${n > 1 ? 's' : ''}</option>`).join('')}</select></label>
  <label class="wide">O que o cliente disse<textarea name="texto" required></textarea></label>
  <label>Camisa que comprou (opcional)<select name="produto"><option value="">—</option>${all.map(p => `<option>${esc(p.nome)}</option>`).join('')}</select></label>
  <label>Foto do cliente com a camisa (opcional)<input type="file" name="foto" accept="image/*"></label></form>
  <div class="err" id="rverr"></div><div class="row"><button class="btn" id="rvSave">Publicar avaliação</button></div>
  <h3 class="x" style="margin-top:36px">Publicadas</h3><div class="list">${reviews.map(r => `<div class="li"><div><b>${esc(r.nome)}</b> · ${'★'.repeat(r.nota)}<small>${esc(String(r.texto).slice(0, 120))}${r.ativo === false ? ' · oculta' : ''}</small></div><div class="acts"><button data-rt="${esc(r.id)}">${r.ativo === false ? 'Mostrar' : 'Ocultar'}</button><button data-rd="${esc(r.id)}">Excluir</button></div></div>`).join('') || '<p class="note">Nenhuma avaliação ainda. A seção só aparece na loja quando houver pelo menos uma.</p>'}</div></div>`;
  $('#rvSave').onclick = async () => {
    const f = $('#rvf'), d = new FormData(f), nome = String(d.get('nome')).trim(), texto = String(d.get('texto')).trim();
    if (!nome || !texto) { $('#rverr').textContent = 'Preencha nome e texto.'; return; }
    $('#rvSave').classList.add('busy');
    try { let foto = null; const file = f.foto.files[0]; if (file) foto = await D.uploadMedia('reviews', 'r', await compress(file));
      await D.saveReview({ nome, texto, nota: Number(d.get('nota')), produto: String(d.get('produto')) || null, foto, ativo: true });
      reviews = await D.listReviews(); renderReviews(); paneReviews(); toast('Avaliação publicada'); }
    catch (e) { $('#rverr').textContent = 'Erro: ' + e.message; $('#rvSave').classList.remove('busy'); }
  };
  $('#apane').querySelector('.list').onclick = async e => {
    const t = e.target.closest('[data-rt]'), d = e.target.closest('[data-rd]');
    try {
      if (t) { const r = reviews.find(x => x.id === t.dataset.rt); await D.saveReview(Object.assign({}, r, { ativo: r.ativo === false })); }
      else if (d) { if (!d.dataset.c) { d.dataset.c = 1; d.textContent = 'Confirmar'; return; } await D.deleteReview(reviews.find(x => x.id === d.dataset.rd)); }
      else return;
      reviews = await D.listReviews(); renderReviews(); paneReviews();
    } catch (err) { toast('Erro: ' + err.message); }
  };
}

/* ---- aba Cupons ---- */
function paneCoupons() {
  $('#apane').innerHTML = `<div class="pane">${demoAlert()}<h3 class="x">Novo cupom</h3>
  <form class="form" id="cpf"><label>Código<input name="codigo" required placeholder="Ex.: ARENA10" style="text-transform:uppercase"></label><label>Tipo<select name="tipo"><option value="percent">Porcentagem (%)</option><option value="valor">Valor fixo (R$)</option></select></label>
  <label>Desconto<input name="valor" type="number" step="0.01" min="0.01" required placeholder="Ex.: 10"></label><label>Válido até (opcional)<input name="validade" type="date"></label></form>
  <div class="err" id="cperr"></div><div class="row"><button class="btn" id="cpSave">Criar cupom</button></div>
  <h3 class="x" style="margin-top:36px">Cupons</h3><div class="list">${coupons.map(c => `<div class="li"><div><b>${esc(c.codigo)}</b> · ${c.tipo === 'percent' ? Number(c.valor) + '%' : brl(c.valor)}<small>${c.validade ? 'Até ' + esc(c.validade.split('-').reverse().join('/')) : 'Sem validade'}${c.ativo ? '' : ' · pausado'}</small></div><div class="acts"><button data-ct="${esc(c.codigo)}">${c.ativo ? 'Pausar' : 'Ativar'}</button><button data-cd="${esc(c.codigo)}">Excluir</button></div></div>`).join('') || '<p class="note">Nenhum cupom.</p>'}</div>
  <p class="note">O cliente digita o código na sacola e o desconto já aparece na mensagem do WhatsApp. O desconto não inclui frete.</p></div>`;
  $('#cpSave').onclick = async () => {
    const d = new FormData($('#cpf')), codigo = String(d.get('codigo')).trim().toUpperCase().replace(/\s+/g, ''), valor = num(d.get('valor'));
    if (!codigo || !valor) { $('#cperr').textContent = 'Preencha código e desconto.'; return; }
    if (d.get('tipo') === 'percent' && valor > 90) { $('#cperr').textContent = 'Porcentagem máxima: 90%.'; return; }
    try { await D.saveCoupon({ codigo, tipo: String(d.get('tipo')), valor, validade: String(d.get('validade')) || null, ativo: true }); coupons = await D.listCoupons(); paneCoupons(); toast('Cupom criado'); } catch (e) { $('#cperr').textContent = 'Erro: ' + e.message; }
  };
  $('#apane').querySelector('.list').onclick = async e => {
    const t = e.target.closest('[data-ct]'), d = e.target.closest('[data-cd]');
    try {
      if (t) { const c = coupons.find(x => x.codigo === t.dataset.ct); await D.saveCoupon(Object.assign({}, c, { ativo: !c.ativo })); }
      else if (d) { if (!d.dataset.c) { d.dataset.c = 1; d.textContent = 'Confirmar'; return; } await D.deleteCoupon(coupons.find(x => x.codigo === d.dataset.cd)); }
      else return;
      coupons = await D.listCoupons(); paneCoupons();
    } catch (err) { toast('Erro: ' + err.message); }
  };
}

/* ---- aba Configurações ---- */
function paneConfig() {
  const m = S.medidas;
  $('#apane').innerHTML = `<div class="pane">${demoAlert()}<form class="form" id="sf">
    <div class="sec" style="margin-top:0;border:0;padding-top:0">Contato</div>
    <label>WhatsApp da loja (DDI + DDD + número)<input name="wa" value="${esc(S.wa)}" inputmode="tel" placeholder="5511999999999"></label>
    <label>Instagram (sem @)<input name="instagram" value="${esc(S.instagram)}" placeholder="arenastore"></label>
    <div class="sec">Personalização e patches</div>
    <label>Nome e número (R$)<input name="perso" type="number" step="0.01" min="0" value="${esc(S.perso)}"></label>
    <label>Patches: um por linha, “Nome: preço”<textarea name="patches">${esc(S.patches.map(x => x.nome + ': ' + x.preco).join('\n'))}</textarea></label>
    <div class="sec">Textos da loja</div>
    <label class="wide">Frete e envio<textarea name="frete">${esc(S.frete)}</textarea></label>
    <label class="wide">Pagamento<textarea name="pagamento">${esc(S.pagamento)}</textarea></label>
    <label class="wide">Trocas e devoluções<textarea name="trocas">${esc(S.trocas)}</textarea></label>
    <div class="sec">Tabela de medidas (cm): uma linha por tamanho, “Tamanho: largura x altura”</div>
    ${MED.map(([k, l]) => `<label>${l}<textarea name="med_${k}" style="height:150px">${esc(m[k])}</textarea></label>`).join('')}
    <div class="sec">Divulgação</div>
    <label>Google Analytics (ID G-XXXX)<input name="ga" value="${esc(S.ga)}" placeholder="G-XXXXXXXXXX"></label>
    <label>Pixel do Meta/Instagram (só números)<input name="pixel" value="${esc(S.pixel)}" placeholder="123456789012345"></label>
  </form><div class="err" id="serr"></div><div class="row"><button class="btn" id="sSave">Salvar configurações</button>${D.mode === 'demo' ? '<button class="btn ghost" id="reset">Restaurar camisas de exemplo</button>' : ''}</div>
  ${D.mode === 'online' ? '<p class="note">Para trocar a senha: saia, toque em “Esqueci a senha” e siga o link enviado para o seu e-mail.</p>' : ''}</div>`;
  $('#sSave').onclick = async () => {
    const d = new FormData($('#sf')), g = k => String(d.get(k) ?? '').trim();
    const wa = g('wa').replace(/\D/g, ''); if (wa.length < 12) { $('#serr').textContent = 'WhatsApp inválido. Use 55 + DDD + número, ex.: 5511999999999.'; return; }
    const ns = Object.assign({}, S, { wa, instagram: g('instagram').replace(/^@/, '').replace(/.*instagram\.com\//, '').replace(/\/.*$/, ''), perso: num(g('perso')) || 0, frete: g('frete'), pagamento: g('pagamento'), trocas: g('trocas'), ga: g('ga'), pixel: g('pixel').replace(/\D/g, ''),
      patches: g('patches').split('\n').map(l => l.split(':')).filter(a => a[0].trim()).map(([n, pr]) => ({ nome: n.trim(), preco: num(String(pr || '0').replace(',', '.').replace(/[^\d.]/g, '')) || 0 })),
      medidas: Object.fromEntries(MED.map(([k]) => [k, g('med_' + k)])) });
    try { await D.saveSettings(ns); S = ns; refreshStore(); loadTrackers(); toast('Configurações salvas'); $('#serr').textContent = ''; } catch (e) { $('#serr').textContent = 'Erro: ' + e.message; }
  };
  if ($('#reset')) $('#reset').onclick = async () => { const b = $('#reset'); if (!b.dataset.c) { b.dataset.c = 1; b.textContent = 'Toque de novo para confirmar'; return; } await D.resetSamples(); all = await D.listProducts(true); edit = all[0]?.id; draftP = null; refreshStore(); toast('Exemplos restaurados'); };
}

/* ---------------- iniciar ---------------- */
$('#yr').textContent = new Date().getFullYear();
renderCart();
(async () => {
  try {
    await D.init();
    const [ps, st, rv] = await Promise.all([D.listProducts(false), D.getSettings(), D.listReviews().catch(() => [])]);
    all = ps; products = all.filter(p => p.ativo !== false); S = st; reviews = rv;
  } catch (e) {
    console.error(e);
    $('#grid').innerHTML = '<div class="empty" style="grid-column:1/-1">Não foi possível carregar as camisas. Verifique sua internet e tente de novo.</div>';
    return;
  }
  renderStoreInfo(); renderGrid(); renderHero(); restartHero(); renderReviews(); renderCart(); loadTrackers(); route();
})();
})();
