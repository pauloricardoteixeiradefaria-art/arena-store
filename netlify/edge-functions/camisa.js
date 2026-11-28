// Prévia bonita ao compartilhar o link de uma camisa (WhatsApp, Instagram, Facebook).
// Roda na Netlify quando o site é publicado pelo GitHub. Precisa das variáveis
// SUPABASE_URL e SUPABASE_ANON_KEY em Site configuration → Environment variables.
export default async (request, context) => {
  const res = await context.next();
  const type = res.headers.get('content-type') || '';
  if (!type.includes('text/html')) return res;

  const url = new URL(request.url);
  const e = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  let html = await res.text();
  const set = (prop, val) => { html = html.replace(new RegExp(`(<meta property="${prop}" content=")[^"]*(")`), `$1${e(val)}$2`); };

  // imagem e endereço sempre completos (o WhatsApp exige)
  set('og:image', `${url.origin}/og.jpg`);
  html = html.replace('<link rel="canonical" href="/">', `<link rel="canonical" href="${e(url.origin + '/')}">`);

  const slug = url.searchParams.get('camisa');
  const SB = Netlify.env.get('SUPABASE_URL'), KEY = Netlify.env.get('SUPABASE_ANON_KEY');
  if (slug && SB && KEY) {
    try {
      const r = await fetch(`${SB}/rest/v1/products?slug=eq.${encodeURIComponent(slug)}&ativo=eq.true&select=nome,descricao,preco_t,midia&limit=1`,
        { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
      const [p] = await r.json();
      if (p) {
        const price = 'R$ ' + Number(p.preco_t).toFixed(2).replace('.', ',');
        const title = `${p.nome} | Arena Store`;
        set('og:title', title);
        set('og:description', `A partir de ${price}. ${p.descricao || 'Versões torcedor e jogador.'}`.slice(0, 200));
        if (p.midia && p.midia.front) {
          set('og:image', p.midia.front);
          html = html.replace(/<meta property="og:image:(width|height)"[^>]*>\n?/g, '');
        }
        html = html.replace(/<title>[^<]*<\/title>/, `<title>${e(title)}</title>`);
        html = html.replace(`href="${e(url.origin + '/')}"`, `href="${e(url.origin + '/?camisa=' + slug)}"`);
      }
    } catch (_) { /* se falhar, mantém a prévia padrão */ }
  }
  const headers = new Headers(res.headers); headers.delete('content-length');
  return new Response(html, { status: res.status, headers });
};

export const config = { path: ['/', '/index.html'] };
