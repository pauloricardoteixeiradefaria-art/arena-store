// =====================================================================
// ARENA STORE — camada de dados
// Online: Supabase (banco, login e fotos). Sem configuração: modo
// demonstração (dados salvos só neste navegador).
// =====================================================================
(function () {
  const C = window.ARENA_CONFIG || {};
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2));

  const DEFAULT_SETTINGS = {
    wa: '5511999999999',
    perso: 25,
    instagram: '',
    frete: 'Enviamos para todo o Brasil. O frete é calculado pelo seu CEP e informado no WhatsApp antes do pagamento.',
    pagamento: 'Pix ou cartão de crédito. As condições são confirmadas no WhatsApp.',
    trocas: 'Você pode trocar o tamanho em até 7 dias após o recebimento, com a camisa sem uso e com etiqueta. Camisas personalizadas com nome e número não têm troca.',
    medidas: {
      torcedor: 'P: 50 x 70\nM: 53 x 72\nG: 56 x 74\nGG: 59 x 76\n2GG: 62 x 78',
      jogador:  'P: 47 x 68\nM: 50 x 70\nG: 53 x 72\nGG: 56 x 74\n2GG: 58 x 76',
      basquete: 'P: 52 x 74\nM: 55 x 77\nG: 58 x 80\nGG: 61 x 83',
      infantil: '2: 31 x 42\n4: 34 x 46\n6: 37 x 50\n8: 40 x 54\n10: 43 x 58\n12: 46 x 62\n14: 48 x 65\n16: 50 x 68'
    },
    patches: [{ nome: 'Patch Libertadores', preco: 30 }, { nome: 'Patch Brasileirão', preco: 25 }],
    pixel: '',
    ga: ''
  };
  const mergeSettings = s => {
    const o = Object.assign({}, DEFAULT_SETTINGS, s || {});
    o.medidas = Object.assign({}, DEFAULT_SETTINGS.medidas, (s && s.medidas) || {});
    if (!Array.isArray(o.patches)) o.patches = [];
    return o;
  };

  const F = ['P', 'M', 'G', 'GG', '2GG'], B = ['P', 'M', 'G', 'GG'], INF = ['2', '4', '6', '8', '10', '12', '14', '16'];
  const base = { time: '', retro: false, ano: '2026', entrega: 'pronta', preco_t_de: null, preco_j_de: null, estoque: {}, tam_inf: [], preco_inf: null, patches: false, destaque: false, novo: false, mais_vendida: false, ativo: true, descricao: '', pat: 'solid', num: '10', midia: {}, ordem: 0 };
  const P = o => Object.assign({}, base, o);
  const SAMPLE = [
    P({ id: 's1', slug: 'brasil-home-2026', nome: 'Brasil Home 2026', time: 'Seleção Brasileira', cat: 'futebol', preco_t: 249.9, preco_j: 349.9, tam: F, estoque: { P: 3, M: 5, G: 2, GG: 0, '2GG': 1, '4': 2, '8': 3, '12': 0 }, tam_inf: INF, preco_inf: 179.9, c1: '#f6d20f', c2: '#0b7a3b', destaque: true, novo: true, mais_vendida: true, descricao: 'Amarela clássica com detalhes verdes. Versão jogador com tecido de microperfuração.' }),
    P({ id: 's2', slug: 'flamengo-home-2026', nome: 'Flamengo Home 2026', time: 'Flamengo', cat: 'futebol', preco_t: 199.9, preco_t_de: 229.9, preco_j: 299.9, preco_j_de: 329.9, tam: F, c1: '#c8102e', c2: '#111111', pat: 'hoops', num: '9', patches: true, destaque: true, mais_vendida: true, descricao: 'Listras horizontais rubro-negras.' }),
    P({ id: 's3', slug: 'corinthians-home-2026', nome: 'Corinthians Home 2026', time: 'Corinthians', cat: 'futebol', entrega: 'encomenda', preco_t: 219.9, preco_j: 319.9, tam: F, c1: '#f4f4f4', c2: '#111111', num: '7', patches: true, novo: true, descricao: 'Branca com detalhes pretos.' }),
    P({ id: 's4', slug: 'palmeiras-home-2026', nome: 'Palmeiras Home 2026', time: 'Palmeiras', cat: 'futebol', entrega: 'encomenda', preco_t: 219.9, preco_j: 319.9, tam: F, c1: '#0d6b3a', c2: '#ffffff', num: '11', patches: true, descricao: 'Verde com detalhes brancos.' }),
    P({ id: 's5', slug: 'lakers-icon', nome: 'Lakers Icon Edition', time: 'Los Angeles Lakers', cat: 'basquete', preco_t: 259.9, preco_j: 389.9, tam: B, estoque: { P: 0, M: 2, G: 4, GG: 1 }, c1: '#f2b51b', c2: '#552583', num: '23', destaque: true, novo: true, descricao: 'Regata amarela com número roxo.' }),
    P({ id: 's6', slug: 'celtics-association', nome: 'Celtics Association', time: 'Boston Celtics', cat: 'basquete', entrega: 'encomenda', preco_t: 259.9, preco_j: 389.9, tam: B, c1: '#ffffff', c2: '#007a33', num: '0', descricao: 'Regata branca com detalhes verdes.' }),
    P({ id: 's7', slug: 'brasil-1970', nome: 'Brasil 1970', time: 'Seleção Brasileira', cat: 'futebol', retro: true, ano: '1970', preco_t: 239.9, preco_j: 299.9, tam: F, c1: '#f3cc1d', c2: '#0b7a3b', destaque: true, mais_vendida: true, descricao: 'A camisa do tri, com gola careca verde.' }),
    P({ id: 's8', slug: 'milan-1989', nome: 'Milan 1989', time: 'AC Milan', cat: 'futebol', retro: true, ano: '1989', entrega: 'encomenda', preco_t: 239.9, preco_j: 299.9, tam: F, c1: '#c8102e', c2: '#111111', pat: 'stripes', num: '9', descricao: 'Listras verticais rossoneras.' }),
    P({ id: 's9', slug: 'argentina-1986', nome: 'Argentina 1986', time: 'Seleção Argentina', cat: 'futebol', retro: true, ano: '1986', preco_t: 239.9, preco_j: 299.9, tam: F, c1: '#ffffff', c2: '#75aadb', pat: 'stripes', descricao: 'Listras celestes e brancas.' }),
    P({ id: 's10', slug: 'bulls-1996', nome: 'Bulls 1996', time: 'Chicago Bulls', cat: 'basquete', retro: true, ano: '1996', entrega: 'encomenda', preco_t: 269.9, preco_j: 399.9, tam: B, c1: '#ce1141', c2: '#111111', num: '23', descricao: 'Regata vermelha da temporada 95-96.' }),
    P({ id: 's11', slug: 'holanda-1988', nome: 'Holanda 1988', time: 'Seleção Holandesa', cat: 'futebol', retro: true, ano: '1988', entrega: 'encomenda', preco_t: 239.9, preco_j: 299.9, tam: F, c1: '#ff6a13', c2: '#ffffff', pat: 'sash', descricao: 'Laranja com grafismo geométrico.' })
  ];

  // ------------------------------------------------------------------
  // Modo ONLINE (Supabase)
  // ------------------------------------------------------------------
  let sb = null;
  if (C.supabaseUrl && C.supabaseAnonKey && window.supabase) {
    try { sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey); } catch (e) { console.error(e); }
  }
  const chk = r => { if (r.error) throw r.error; return r.data; };
  const numify = p => { for (const k of ['preco_t', 'preco_j', 'preco_t_de', 'preco_j_de', 'preco_inf']) if (p[k] != null) p[k] = Number(p[k]); return p; };
  const PUB = '/storage/v1/object/public/media/';

  const online = {
    mode: 'online',
    async init() {},
    url: ref => ref || '',
    async listProducts(admin) {
      let q = sb.from('products').select('*').order('ordem').order('created_at', { ascending: false });
      if (!admin) q = q.eq('ativo', true);
      return chk(await q).map(numify);
    },
    async saveProduct(p) {
      const row = Object.assign({}, p); delete row.created_at; delete row.updated_at;
      return numify(chk(await sb.from('products').upsert(row).select().single()));
    },
    async deleteProduct(p) {
      const paths = Object.values(p.midia || {}).map(u => String(u).split(PUB)[1]).filter(Boolean);
      if (paths.length) await sb.storage.from('media').remove(paths);
      chk(await sb.from('products').delete().eq('id', p.id));
    },
    async getSettings() {
      const d = chk(await sb.from('settings').select('data').eq('id', 1).maybeSingle());
      return mergeSettings(d && d.data);
    },
    async saveSettings(s) { chk(await sb.from('settings').update({ data: s }).eq('id', 1)); },
    async listReviews() { return chk(await sb.from('reviews').select('*').order('created_at', { ascending: false })); },
    async saveReview(r) { const row = Object.assign({}, r); if (!row.id) delete row.id; return chk(await sb.from('reviews').upsert(row).select().single()); },
    async deleteReview(r) { if (r.foto) await this.removeMedia(r.foto); chk(await sb.from('reviews').delete().eq('id', r.id)); },
    async listCoupons() { return chk(await sb.from('coupons').select('*').order('codigo')); },
    async saveCoupon(c) { chk(await sb.from('coupons').upsert(c)); },
    async deleteCoupon(c) { chk(await sb.from('coupons').delete().eq('codigo', c.codigo)); },
    async validateCoupon(code) { const d = chk(await sb.rpc('validar_cupom', { p_codigo: code })); return d && d[0] ? { codigo: d[0].codigo, tipo: d[0].tipo, valor: Number(d[0].valor) } : null; },
    async uploadMedia(folder, slot, blob) {
      const ext = (blob.type.split('/')[1] || 'bin').replace('quicktime', 'mov').replace('jpeg', 'jpg');
      const path = `${folder}/${slot}-${Date.now()}.${ext}`;
      chk(await sb.storage.from('media').upload(path, blob, { cacheControl: '31536000', contentType: blob.type, upsert: false }));
      return sb.storage.from('media').getPublicUrl(path).data.publicUrl;
    },
    async removeMedia(url) { const p = String(url || '').split(PUB)[1]; if (p) await sb.storage.from('media').remove([p]); },
    async session() { const s = chk(await sb.auth.getSession()); return s.session ? await this._checkAdmin(s.session) : null; },
    async _checkAdmin(session) {
      const ok = chk(await sb.rpc('is_admin'));
      if (!ok) { await sb.auth.signOut(); throw new Error('Este e-mail não está liberado como lojista.'); }
      return { email: session.user.email };
    },
    async signIn(email, password) {
      const r = await sb.auth.signInWithPassword({ email, password });
      if (r.error) throw new Error(r.error.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : r.error.message);
      return this._checkAdmin(r.data.session);
    },
    async signOut() { await sb.auth.signOut(); },
    async resetPassword(email) {
      const r = await sb.auth.resetPasswordForEmail(email, { redirectTo: (C.siteUrl || location.origin + location.pathname.replace(/index\.html$/, '')) + '?admin=1' });
      if (r.error) throw r.error;
    },
    async updatePassword(pw) { const r = await sb.auth.updateUser({ password: pw }); if (r.error) throw r.error; },
    onRecovery(cb) { sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') cb(); }); }
  };

  // ------------------------------------------------------------------
  // Modo DEMONSTRAÇÃO (este navegador)
  // ------------------------------------------------------------------
  const blobs = {};
  let dbp = null;
  const idb = () => dbp || (dbp = new Promise((res, rej) => {
    try { const r = indexedDB.open('arena2', 1); r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); }
  }));
  const idbDo = async (fn) => { const d = await idb(); return new Promise((res, rej) => { const t = d.transaction('m', 'readwrite'); const out = fn(t.objectStore('m')); t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error); }); };
  const K = { p: 'arena2.products', s: 'arena2.settings', r: 'arena2.reviews', c: 'arena2.coupons', a: 'arena2.session' };

  const demo = {
    mode: 'demo',
    async init() {
      try {
        const d = await idb();
        await new Promise(res => { const c = d.transaction('m').objectStore('m').openCursor(); c.onsuccess = () => { const cur = c.result; if (cur) { blobs[cur.key] = URL.createObjectURL(cur.value); cur.continue(); } else res(); }; c.onerror = res; });
      } catch (e) {}
    },
    url: ref => !ref ? '' : String(ref).startsWith('idb:') ? (blobs[String(ref).slice(4)] || '') : ref,
    async listProducts() { return JSON.parse(JSON.stringify(LS.get(K.p, null) || SAMPLE)); },
    async saveProduct(p) {
      const all = await this.listProducts(); const i = all.findIndex(x => x.id === p.id);
      const row = Object.assign({}, p, { id: p.id || uuid() });
      if (i >= 0) all[i] = row; else all.unshift(row);
      LS.set(K.p, all); return row;
    },
    async deleteProduct(p) { for (const u of Object.values(p.midia || {})) await this.removeMedia(u); LS.set(K.p, (await this.listProducts()).filter(x => x.id !== p.id)); },
    async resetSamples() { LS.set(K.p, SAMPLE); },
    async getSettings() { return mergeSettings(LS.get(K.s, {})); },
    async saveSettings(s) { LS.set(K.s, s); },
    async listReviews() { return LS.get(K.r, []); },
    async saveReview(r) { const all = LS.get(K.r, []); const row = Object.assign({ created_at: new Date().toISOString() }, r, { id: r.id || uuid() }); const i = all.findIndex(x => x.id === row.id); if (i >= 0) all[i] = row; else all.unshift(row); LS.set(K.r, all); return row; },
    async deleteReview(r) { if (r.foto) await this.removeMedia(r.foto); LS.set(K.r, LS.get(K.r, []).filter(x => x.id !== r.id)); },
    async listCoupons() { return LS.get(K.c, [{ codigo: 'ARENA10', tipo: 'percent', valor: 10, validade: null, ativo: true }]); },
    async saveCoupon(c) { const all = (await this.listCoupons()).filter(x => x.codigo !== c.codigo); all.push(c); LS.set(K.c, all); },
    async deleteCoupon(c) { LS.set(K.c, (await this.listCoupons()).filter(x => x.codigo !== c.codigo)); },
    async validateCoupon(code) {
      const today = new Date().toISOString().slice(0, 10);
      const c = (await this.listCoupons()).find(x => x.codigo.toUpperCase() === code.trim().toUpperCase() && x.ativo && (!x.validade || x.validade >= today));
      return c ? { codigo: c.codigo, tipo: c.tipo, valor: Number(c.valor) } : null;
    },
    async uploadMedia(folder, slot, blob) {
      const key = `${folder}:${slot}:${Date.now()}`;
      await idbDo(s => s.put(blob, key));
      blobs[key] = URL.createObjectURL(blob); return 'idb:' + key;
    },
    async removeMedia(ref) { if (String(ref || '').startsWith('idb:')) { const k = String(ref).slice(4); try { await idbDo(s => s.delete(k)); } catch (e) {} delete blobs[k]; } },
    async session() { try { return sessionStorage.getItem(K.a) ? { email: 'demo@arena' } : null; } catch (e) { return null; } },
    async signIn(email, password) {
      if (password !== 'arena123') throw new Error('Senha incorreta. Na demonstração a senha é arena123.');
      try { sessionStorage.setItem(K.a, '1'); } catch (e) {}
      return { email: email || 'demo@arena' };
    },
    async signOut() { try { sessionStorage.removeItem(K.a); } catch (e) {} },
    async resetPassword() { throw new Error('Na demonstração não há envio de e-mail. A senha é arena123.'); },
    async updatePassword() {},
    onRecovery() {}
  };

  window.ArenaData = Object.assign(sb ? online : demo, { DEFAULT_SETTINGS, uuid });
})();
