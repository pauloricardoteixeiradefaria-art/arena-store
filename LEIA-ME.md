# Arena Store: como colocar no ar

Leva uns 30 minutos e é tudo gratuito, menos o domínio (cerca de R$ 40 por ano).
Você vai usar três serviços:

- **Supabase**: banco de dados, login do lojista, fotos e vídeos
- **GitHub**: guarda os arquivos do site
- **Netlify**: hospeda o site com https (necessário para instalar o app)

---

## 1. Banco de dados (Supabase)

1. Crie uma conta em **supabase.com** e clique em **New project**.
   - Nome: `arena-store`
   - Senha do banco: gere uma e guarde
   - Região: **South America (São Paulo)**
2. Quando o projeto terminar de criar, abra **SQL Editor → New query**.
3. Abra o arquivo `supabase/schema.sql` desta pasta, copie **tudo**, cole e clique em **Run**.
   Deve aparecer "Success".
4. Crie o login do lojista: **Authentication → Users → Add user → Create new user**.
   - Coloque o e-mail e a senha do seu amigo
   - Marque **Auto Confirm User**
5. Libere esse e-mail como lojista. No **SQL Editor**, rode esta linha trocando o e-mail:
   ```sql
   insert into public.admins (email) values ('email-do-lojista@gmail.com');
   ```
6. Bloqueie cadastros de estranhos: **Authentication → Sign In / Providers → Email**,
   desligue **Allow new users to sign up** e salve.
7. Copie as chaves: **Project Settings → API** (ou **Data API**):
   - **Project URL**, algo como `https://abcdefgh.supabase.co`
   - **anon public key**, uma chave longa que começa com `eyJ...`

## 2. Ligar o site ao banco

Abra `js/config.js` num editor de texto (Bloco de Notas serve) e preencha:

```js
window.ARENA_CONFIG = {
  supabaseUrl: 'https://abcdefgh.supabase.co',
  supabaseAnonKey: 'eyJ...a chave inteira...',
  siteUrl: 'https://arenastore.com.br'   // ou o link da Netlify, até ter domínio
};
```

A chave "anon" é pública e pode ficar no site. A segurança vem das regras do banco:
cliente só lê, lojista escreve. **Nunca** coloque a chave `service_role` aqui.

## 3. Publicar (GitHub + Netlify), o jeito recomendado

1. Crie uma conta em **github.com**, clique em **New repository**, dê o nome `arena-store` e crie.
2. Na página do repositório, clique em **uploading an existing file** e arraste **todo o
   conteúdo desta pasta** (não a pasta em si). Clique em **Commit changes**.
3. Crie uma conta em **netlify.com** entrando com o GitHub.
   **Add new site → Import an existing project → GitHub →** escolha `arena-store` → **Deploy**.
4. Para a prévia de cada camisa no WhatsApp: em **Site configuration → Environment variables**,
   adicione:
   - `SUPABASE_URL` = a Project URL
   - `SUPABASE_ANON_KEY` = a anon public key

   Depois vá em **Deploys → Trigger deploy**.
5. No Supabase, em **Authentication → URL Configuration**, coloque o link do site em
   **Site URL**. É o que faz o "Esqueci a senha" funcionar.

Toda vez que mudar um arquivo no GitHub, a Netlify atualiza o site sozinha.

**Jeito rápido, sem GitHub:** em **app.netlify.com/drop**, arraste esta pasta. Tudo
funciona, menos a prévia individual de cada camisa no WhatsApp (aparece a prévia geral da loja).

## 4. Domínio próprio (arenastore.com.br)

1. Registre o domínio em **registro.br**.
2. Na Netlify: **Domain management → Add a domain** e siga as instruções. A Netlify
   mostra os "servidores DNS" para colocar no registro.br.
3. Atualize o `siteUrl` em `js/config.js` e a **Site URL** no Supabase.

## 5. Primeiro acesso do lojista

1. Abra o site, role até o rodapé e toque em **Área do lojista**.
2. Entre com o e-mail e a senha criados no passo 1.4.
3. Em **Configurações**: coloque o WhatsApp da loja, o @ do Instagram e revise os textos
   de frete, pagamento e trocas e a tabela de medidas. **Os textos que vêm prontos são
   exemplos, ajuste para a realidade da loja.**
4. Em **Camisas → + Nova camisa**: cadastre as camisas, envie as fotos (frente, verso,
   detalhe) e o vídeo.

### Dicas de uso
- **Estoque:** só aparece em camisas de pronta entrega. Tamanho com 0 vira "sob encomenda".
  Quando vender, diminua o número.
- **Promoção:** preencha o preço "de" (antigo). A loja mostra o risco e a % de desconto.
- **Link para o Instagram:** em cada camisa há o botão **Copiar link**. Use nos stories.
- **Ocultar sem apagar:** desmarque "Visível na loja".
- **Avaliações:** só de clientes reais, com permissão para mostrar nome e foto.
- **Vídeos:** até 50 MB. Prefira MP4 curto (10 a 30 segundos).

## 6. Google e Instagram (opcional)

- **Google Analytics:** crie uma propriedade em analytics.google.com, copie o ID `G-XXXX` e
  cole em Configurações.
- **Pixel do Meta:** em business.facebook.com → Gerenciador de Eventos, crie um pixel e cole
  o número em Configurações. É o que permite anunciar no Instagram depois.
- **Google:** cadastre o site em search.google.com/search-console para aparecer nas buscas.

## 7. Atualizar o app nos celulares

Quando mudar arquivos do site, abra `sw.js` e troque `arena-v2` por `arena-v3` (e assim por
diante). Assim os celulares com o app instalado baixam a versão nova.

---

### Arquivos
| Arquivo | O que é |
|---|---|
| `index.html` | página da loja |
| `css/` | visual |
| `js/app.js` | loja e painel do lojista |
| `js/data.js` | conexão com o banco |
| `js/config.js` | **suas chaves do Supabase** |
| `supabase/schema.sql` | estrutura e segurança do banco |
| `netlify/edge-functions/camisa.js` | prévia de cada camisa no WhatsApp |
| `sw.js`, `manifest.webmanifest`, `icons/` | app instalável |
