/* SK Mapa — 99-app.js · as abas e os botões */
(function (M) {
  'use strict';
  const $ = M.$, E = M.esc;
  let aberto = null, ocupado = false;
  // ---------- texto da IA (markdown simples) ----------
  function md(t) {
    const partes = String(t || '').split(/```([^\n]*)\n([\s\S]*?)```/g); let h = '';
    for (let i = 0; i < partes.length; i++) {
      if (i % 3 === 0) h += partes[i].split(/\n{2,}/).map((b) => '<p>' + E(b).replace(/^### (.*)$/gm, '<b>$1</b>').replace(/^## (.*)$/gm, '<b>$1</b>').replace(/^# (.*)$/gm, '<b>$1</b>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, '<br>') + '</p>').join('');
      else if (i % 3 === 2) h += '<pre><button class="bt p" data-copia style="position:absolute;right:4px;top:4px">📋</button><code>' + E(partes[i]) + '</code></pre>';
    }
    return '<div class="md">' + h + '</div>';
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-copia]'); if (b) M.copiar(b.nextElementSibling.textContent); });
  function modal(html, fala) { $('#mcx').innerHTML = html + '<div class="lin" style="margin-top:10px">' + (fala ? '<button class="bt f" id="mOuvir">🔊 Ouvir</button>' : '') + '<button class="bt" data-x>Fechar</button></div>'; $('#modal').hidden = false; if (fala) { $('#mOuvir').onclick = () => (M.voz.falando() ? M.voz.parar() : M.voz.falar(fala)); if (M.cfg.lerSozinho) M.voz.falar(fala); } }
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal' || e.target.closest('[data-x]')) { $('#modal').hidden = true; M.voz.parar(); } });
  async function trabalho(rotulo, f) {
    if (ocupado) return M.aviso('Espere terminar o que está fazendo.');
    ocupado = true; M.aviso('⏳ ' + rotulo, '', 60000);
    try { return await f(); } catch (e) { M.aviso('❌ ' + e.message, 'ruim', 7000); } finally { ocupado = false; setTimeout(() => { if (!ocupado) { const a = $('#aviso'); if (/^⏳/.test(a.textContent)) a.style.display = 'none'; } }, 300); }
  }
  // ---------- abas ----------
  const ABAS = { proj: pintarProj, criar: pintarCriar, mapa: pintarMapa, ia: pintarIA, notas: pintarNotas, previa: pintarPrevia, term: pintarTerm, cfg: pintarCfg };
  let aba = 'proj';
  $('#abas').onclick = (e) => { const b = e.target.closest('[data-a]'); if (b) irPara(b.dataset.a); };
  function irPara(a) { aba = a; M.$$('#abas button').forEach((x) => x.classList.toggle('on', x.dataset.a === a)); Object.keys(ABAS).forEach((k) => ($('#a-' + k).hidden = k !== a)); ABAS[a](); M.voz.enfeitar($('#a-' + a)); window.scrollTo(0, 0); try { document.body.scrollTop = 0; } catch (e) {} }
  M.irPara = irPara;
  function cabecalho() { $('#pnome').textContent = M.S.nome ? '📦 ' + M.S.nome + ' · ' + Object.keys(M.S.arquivos).length + ' arquivos' : 'nenhum projeto'; $('#vers').textContent = M.versao; }
  // ======================= 📁 PROJETO =======================
  async function pintarProj() {
    const el = $('#a-proj'); const lista = await M.projetos();
    el.innerHTML = '<div class="card"><h2>Importar</h2><label class="bt f">📦 Projeto .zip<input type="file" id="iZip" accept=".zip,application/zip" hidden></label><label class="bt">📁 Pasta<input type="file" id="iPasta" webkitdirectory multiple hidden></label><button class="bt" id="iGh">🐙 Do repositório (GitHub)</button><div id="ghBox"></div><p class="m" id="iSt">Só os arquivos de texto entram (sem node_modules). Tudo fica salvo sozinho no aparelho.</p></div>' +
      (lista.length ? '<div class="card"><h2>Projetos guardados</h2>' + lista.map((n) => '<div class="it lin"><b style="flex:1">' + E(n) + (n === M.S.nome ? ' ✅' : '') + '</b><button class="bt p" data-abre="' + E(n) + '">Abrir</button><button class="bt p" data-apaga="' + E(n) + '">🗑</button></div>').join('') + '</div>' : '') +
      (M.S.nome ? '<div class="card"><h2>Arquivos de ' + E(M.S.nome) + '</h2><input type="text" id="busca" placeholder="🔎 Procurar arquivo"><div class="arv" id="arv"></div></div><div class="card" id="ver" hidden></div>' : '');
    $('#iZip').onchange = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; await trabalho('abrindo ' + f.name, async () => { const r = await M.importar.deZip(f); M.aviso('✅ ' + r.n + ' arquivos (' + r.pulados + ' que não são texto ficaram de fora)'); pintarProj(); }); };
    $('#iPasta').onchange = async (e) => { const fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return; await trabalho('lendo a pasta', async () => { const r = await M.importar.dePasta(fs); M.aviso('✅ ' + r.n + ' arquivos'); pintarProj(); }); };
    $('#iGh').onclick = () => pintarGh();
    el.querySelectorAll('[data-abre]').forEach((b) => (b.onclick = async () => { await M.abrirProjeto(b.dataset.abre); pintarProj(); }));
    el.querySelectorAll('[data-apaga]').forEach((b) => (b.onclick = async () => { if (!confirm('Apagar o projeto "' + b.dataset.apaga + '" deste aparelho? (as notas dele também)')) return; await M.apagarProjeto(b.dataset.apaga); if (M.S.nome === b.dataset.apaga) M.S = { nome: '', arquivos: {}, notas: [], rascunhos: {}, resumos: {}, chat: [], log: [] }; cabecalho(); pintarProj(); }));
    if (M.S.nome) { arvore(''); $('#busca').oninput = (e) => arvore(e.target.value); if (aberto && M.S.arquivos[aberto] != null) verArq(aberto); }
  }
  function arvore(q) {
    const ps = Object.keys(M.S.arquivos).sort().filter((p) => !q || p.toLowerCase().includes(q.toLowerCase())); let ult = null, h = '';
    for (const p of ps) { const d = p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : ''; if (d !== ult) { h += '<div class="pasta">📁 ' + E(d || '(raiz)') + '</div>'; ult = d; } h += '<div class="arq' + (p === aberto ? ' on' : '') + '" data-p="' + E(p) + '"><span>' + (M.S.rascunhos[p] ? (M.S.rascunhos[p].aplicado ? '✅ ' : '✏️ ') : '') + E(p.split('/').pop()) + '</span><span class="m">' + M.kb(M.S.arquivos[p].length) + (M.S.resumos[p] ? ' · 📝' : '') + '</span></div>'; }
    $('#arv').innerHTML = h || '<p class="m">Nada.</p>';
    $('#arv').onclick = (e) => { const a = e.target.closest('[data-p]'); if (a) { aberto = a.dataset.p; arvore($('#busca').value); verArq(aberto); } };
  }
  function botoesIA(p) { return Object.entries(M.ia.PEDE).map(([k, v]) => '<button class="bt p" data-ia="' + k + '" data-p="' + E(p) + '">' + v[0] + '</button>').join('') + '<button class="bt p" data-ia="chat" data-p="' + E(p) + '">💬 Levar ao chat</button>'; }
  function verArq(p) {
    const el = $('#ver'); if (!el) return; el.hidden = false; const t = M.S.arquivos[p], info = (M.mapaInfo || M.mapa.analisar()).info[p] || { funcoes: [] }, r = M.S.resumos[p];
    el.innerHTML = '<h2>' + E(p) + '</h2><p class="m">' + t.split('\n').length + ' linhas · ' + M.kb(t.length) + (info.usa && info.usa.length ? ' · usa: ' + info.usa.map(E).join(', ') : '') + (info.usadoPor && info.usadoPor.length ? ' · usado por: ' + info.usadoPor.map(E).join(', ') : '') + '</p>' +
      (r ? '<p>📝 ' + E(r.texto) + '</p>' : '') + '<div class="lin">' + botoesIA(p) + '<button class="bt p" id="edita">✏️ Editar</button></div>' +
      '<input type="text" id="extra" placeholder="(opcional) o que você quer — ex.: deixar o botão salvar funcionando" style="margin:6px 0">' +
      (info.funcoes.length ? '<p class="m">Funções: ' + info.funcoes.map((f) => '<a href="#" data-lin="' + f.lin + '">' + E(f.nome) + ':' + f.lin + '</a>').join(' · ') + '</p>' : '') +
      '<pre class="cod" id="cod">' + E(t).split('\n').map((l, i) => '<span id="L' + (i + 1) + '"><span class="m" style="user-select:none">' + String(i + 1).padStart(4) + '  </span>' + l + '</span>').join('\n') + '</pre>';
    el.querySelectorAll('[data-lin]').forEach((a) => (a.onclick = (e) => { e.preventDefault(); const s = $('#L' + a.dataset.lin); if (s) { s.scrollIntoView({ block: 'center' }); s.style.background = '#fef3c7'; } }));
    $('#edita').onclick = () => { el.querySelector('#cod').outerHTML = '<textarea id="txt" rows="22" style="font:13px ui-monospace,monospace">' + E(t) + '</textarea><div class="lin"><button class="bt f" id="grava">💾 Guardar</button><button class="bt" id="cancela">Cancelar</button></div>'; $('#grava').onclick = () => { M.S.arquivos[p] = $('#txt').value; M.mapa.analisar(); M.salvar(); M.aviso('💾 Guardado'); verArq(p); }; $('#cancela').onclick = () => verArq(p); };
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-ia]'); if (!b) return; const p = b.dataset.p, k = b.dataset.ia, extra = ($('#extra') || {}).value || '';
    if (k === 'chat') { chatAnexo = p; irPara('ia'); M.aviso('📎 ' + p + ' vai junto na próxima mensagem do chat'); return; }
    const t = M.S.arquivos[p]; const est = M.tok((M.cfg.prompt || '') + (k === 'refatorar' ? t : t.slice(0, M.cfg.maxArq)));
    await trabalho(M.ia.PEDE[k][0] + ' ' + p + ' (~' + est + ' tokens)…', async () => { const n = await M.ia.acaoArquivo(p, k, extra); modal('<h2>' + E(n.titulo) + '</h2>' + (n.rascunho ? '<p>✏️ <b>Virou rascunho</b> — veja a diferença e aplique em 📒 Notas.</p>' : '') + md(n.texto), n.texto); if (aba === 'proj') pintarProj(); });
  });
  // ---------- GitHub ----------
  async function pintarGh() {
    const box = $('#ghBox');
    if (!M.cfg.ghTok) { box.innerHTML = '<div class="card"><p class="m">Cole o token do GitHub uma vez (fica só neste aparelho):</p><input type="password" id="ghT" placeholder="ghp_… ou github_pat_…"><button class="bt f" id="ghOk">Guardar</button></div>'; $('#ghOk').onclick = () => { M.cfg.ghTok = $('#ghT').value.trim(); M.salvarCfg(); pintarGh(); }; return; }
    box.innerHTML = '<div class="card"><input type="text" id="ghQ" placeholder="🔎 Procurar repositório"><div id="ghL" class="m">⏳ buscando seus repositórios…</div></div>';
    try {
      const rs = await M.importar.repos();
      const pinta = () => { const q = $('#ghQ').value.toLowerCase(); $('#ghL').innerHTML = rs.filter((r) => r.full_name.toLowerCase().includes(q)).slice(0, 60).map((r) => '<div class="it lin"><span style="flex:1">' + (r.private ? '🔒 ' : '') + E(r.full_name) + ' <span class="m">' + new Date(r.pushed_at).toLocaleDateString('pt-BR') + '</span></span><button class="bt p" data-rep="' + E(r.full_name) + '">Puxar</button></div>').join('') || 'Nenhum.'; };
      $('#ghQ').oninput = pinta; pinta();
      $('#ghL').onclick = async (e) => { const b = e.target.closest('[data-rep]'); if (!b) return; await trabalho('puxando ' + b.dataset.rep, async () => { const r = await M.importar.deRepo(b.dataset.rep, '', (i, n, p) => M.aviso('⏳ ' + i + '/' + n + ' ' + p, '', 60000)); M.aviso('✅ ' + r.n + ' arquivos do repositório'); pintarProj(); }); };
    } catch (er) { $('#ghL').innerHTML = '❌ ' + E(er.message) + ' <button class="bt p" id="ghTroca">Trocar token</button>'; $('#ghTroca').onclick = () => { M.cfg.ghTok = ''; M.salvarCfg(); pintarGh(); }; }
  }
  // ======================= ✨ CRIAR DO ZERO =======================
  function pintarCriar() {
    const el = $('#a-criar'), C = M.criar, D = C.D, v = D.versoes[D.atual], temArq = M.S.nome && Object.keys(M.S.arquivos).some((p) => /\.html?$/i.test(p));
    el.innerHTML = '<div class="card"><h2>✨ Criar do zero</h2><p class="m">Diga o que você quer. A IA faz <b>um arquivo HTML só</b>, que já aparece funcionando aqui embaixo. Depois peça mudanças em cima dele. Tudo salva sozinho.</p>' +
      '<textarea id="crP" rows="3" placeholder="' + (v ? 'O que mudar? Ex.: põe um botão para apagar tudo; deixa as letras maiores' : 'Ex.: um app para eu marcar os prazos dos meus processos, com data e aviso dos que vencem esta semana') + '"></textarea>' +
      '<div class="lin"><button class="bt f" id="crGo" style="flex:1;font-size:17px;padding:12px">' + (v ? '🔁 Mudar' : '✨ Criar') + '</button>' + (v ? '<button class="bt p" id="crNovo">🆕 Começar outro</button>' : '') + '</div>' +
      (!v && temArq ? '<div class="lin"><select id="crArq" style="flex:1">' + Object.keys(M.S.arquivos).filter((p) => /\.html?$/i.test(p)).map((p) => '<option>' + E(p) + '</option>').join('') + '</select><button class="bt p" id="crUsa">✏️ Mexer neste HTML do projeto</button></div>' : '') +
      '<p class="m">IA: ' + E((M.PROV[M.cfg.prov] || {}).nome || '?') + ' · ' + E(M.cfg.modelo || '') + ' (troque em 🤖 IA)</p></div>' +
      (v ? '<div class="card"><div class="lin"><b style="flex:1">Versão ' + (D.atual + 1) + ' de ' + D.versoes.length + '</b><button class="bt p" id="crVolta"' + (D.atual > 0 ? '' : ' disabled') + '>↩ Anterior</button><button class="bt p" id="crFrente"' + (D.atual < D.versoes.length - 1 ? '' : ' disabled') + '>↪</button></div><p class="m">Pedido: ' + E(v.pedido) + '</p>' + (v.nota ? '<p>' + E(v.nota) + '</p>' : '') +
        '<iframe id="crPrev" title="prévia" sandbox="allow-scripts allow-forms allow-modals allow-downloads" style="width:100%;height:70vh;border:1px solid #e5e7eb;border-radius:10px;background:#fff"></iframe>' +
        '<div id="crErros"></div>' +
        '<label class="m">Nome</label><input type="text" id="crNome" value="' + E(D.nome) + '">' +
        '<div class="lin"><button class="bt f" id="crBaixa">⬇ Baixar .html</button><button class="bt" id="crProj">📁 Virar projeto</button><button class="bt p" id="crCod">👁 Ver o código</button><button class="bt p" id="crRoda">▶ Rodar de novo</button></div></div>' : '');
    const errosUI = () => { const x = $('#crErros'); if (!x) return; x.innerHTML = D.erros.length ? '<div class="card" style="border-color:#fecaca"><b>🐞 ' + D.erros.length + ' erro(s) na prévia</b>' + D.erros.slice(-5).map((t) => '<div class="log erro">' + E(t) + '</div>').join('') + '<button class="bt f" id="crConserta">🛠 Pedir para consertar</button></div>' : '<p class="m">✅ Nenhum erro na prévia.</p>'; const b = $('#crConserta'); if (b) b.onclick = () => fazer('Conserte estes erros que apareceram ao rodar:\n' + D.erros.slice(-8).join('\n')); };
    const rodar = () => { const f = $('#crPrev'); if (!f) return; D.erros = []; errosUI(); f.srcdoc = C.previa(); };
    async function fazer(t) { await trabalho(v ? 'mudando o app…' : 'criando o app… (pode levar 1 minuto)', async () => { await C.pedir(t); localStorage.removeItem('skmapa:rascunhoCriar'); M.aviso('✅ Versão ' + (C.D.atual + 1) + ' pronta', '', 4000); pintarCriar(); M.voz.enfeitar(el); }); }
    $('#crP').value = localStorage.getItem('skmapa:rascunhoCriar') || ''; $('#crP').oninput = () => { try { localStorage.setItem('skmapa:rascunhoCriar', $('#crP').value); } catch (e) {} };
    $('#crGo').onclick = () => { const t = $('#crP').value.trim(); if (!t) return M.aviso('Diga (🎤) ou escreva o que você quer'); fazer(t); };
    if ($('#crNovo')) $('#crNovo').onclick = () => { if (!confirm('Começar outro app? (este fica no ⬇ se você baixar antes)')) return; C.comecarDeNovo(); pintarCriar(); M.voz.enfeitar(el); };
    if ($('#crUsa')) $('#crUsa').onclick = () => { const p = $('#crArq').value; C.usarArquivo(p, M.S.arquivos[p]); pintarCriar(); M.voz.enfeitar(el); };
    if (!v) return;
    $('#crVolta').onclick = () => { C.voltar(); pintarCriar(); M.voz.enfeitar(el); };
    $('#crFrente').onclick = () => { C.avancar(); pintarCriar(); M.voz.enfeitar(el); };
    $('#crNome').oninput = (e) => { D.nome = e.target.value.trim() || 'meu-app'; C.salvar(); };
    $('#crBaixa').onclick = () => M.baixar(D.nome.replace(/[^\w\-]+/g, '-') + '.html', new Blob([C.html()], { type: 'text/html' }));
    $('#crCod').onclick = () => modal('<h2>👁 ' + E(D.nome) + '.html</h2><p class="m">' + C.html().split('\n').length + ' linhas</p><div class="lin"><button class="bt p" id="crCopia">📋 Copiar</button></div><pre class="cod" style="max-height:60vh">' + E(C.html()) + '</pre>');
    document.addEventListener('click', function cp(e) { if (e.target.id === 'crCopia') { M.copiar(C.html()); document.removeEventListener('click', cp); } });
    $('#crProj').onclick = () => { const n = D.nome.replace(/[^\w\-]+/g, '-') || 'meu-app'; M.novoProjeto(n, { 'index.html': C.html() }); M.aviso('📁 Virou o projeto "' + n + '" — veja em 📁 Projeto, 🗺 Mapa, 👁 Prévia.'); };
    $('#crRoda').onclick = rodar;
    M.on('criarErro', () => { if (aba === 'criar') errosUI(); });
    rodar();
  }
  // ======================= 🗺 MAPA =======================
  let modoDes = 'arquivos';
  function pintarMapa() {
    const el = $('#a-mapa'); if (!M.S.nome) { el.innerHTML = '<div class="card">Importe um projeto em 📁 Projeto.</div>'; return; }
    const { info, rotas } = M.mapa.analisar(); const vs = Object.values(info); const nF = vs.reduce((a, i) => a + i.funcoes.length, 0);
    const d = M.mapa.desenho(modoDes);
    el.innerHTML = '<div class="card"><h2>🗺 Desenho do projeto</h2><p class="m">' + vs.length + ' arquivos · ' + nF + ' funções · ' + rotas.length + ' rotas · as setas mostram quem usa quem. Toque numa caixa para ver o arquivo.</p>' +
      '<div class="lin"><button class="bt p" data-des="arquivos">Por arquivo</button><button class="bt p" data-des="pastas">Por pasta</button><button class="bt p" id="bSvg">⬇ Desenho (.svg)</button></div>' + (d.porPasta && modoDes === 'arquivos' ? '<p class="m">Muitos arquivos: mostrando por pasta.</p>' : '') + '<div class="svgbox" id="svg">' + d.svg + '</div></div>' +
      '<div class="card"><h2>📋 Plano de funções</h2><div class="lin"><button class="bt p" id="bPlano">📋 Copiar o plano (para a IA)</button><button class="bt p" id="bPlanoMd">⬇ Plano (.md)</button></div><input type="text" id="pq" placeholder="🔎 Procurar arquivo ou função (ex.: salvar, login, fetch)" style="margin:6px 0"><div id="plano"></div></div>';
    el.querySelectorAll('[data-des]').forEach((b) => (b.onclick = () => { modoDes = b.dataset.des; pintarMapa(); }));
    $('#svg').onclick = (e) => { const g = e.target.closest('.no'); if (!g) return; const p = g.dataset.p; if (M.S.arquivos[p] != null) { aberto = p; irPara('proj'); } else { $('#pq').value = p; plano(p); } };
    $('#bSvg').onclick = () => M.baixar((M.S.nome || 'projeto') + '-desenho.svg', new Blob([d.svg], { type: 'image/svg+xml' }));
    $('#bPlano').onclick = () => M.copiar(M.mapa.planoTexto(true));
    $('#bPlanoMd').onclick = () => M.baixar((M.S.nome || 'projeto') + '-plano.md', new Blob(['```\n' + M.mapa.planoTexto(true) + '\n```\n'], { type: 'text/markdown' }));
    $('#pq').oninput = (e) => plano(e.target.value); plano('');
  }
  function plano(q) {
    const { info, rotas } = M.mapaInfo; q = (q || '').toLowerCase();
    const vs = Object.values(info).filter((i) => i.tipo !== 'outro').sort((a, b) => a.p.localeCompare(b.p)).filter((i) => !q || i.p.toLowerCase().includes(q) || i.funcoes.some((f) => f.nome.toLowerCase().includes(q) || (f.tags || []).join(' ').toLowerCase().includes(q)) || (M.S.resumos[i.p] && M.S.resumos[i.p].texto.toLowerCase().includes(q)));
    $('#plano').innerHTML = (rotas.length && !q ? '<div class="it"><b>🚪 Rotas</b><br>' + rotas.map((r) => '<span class="tag">' + r.met + ' ' + E(r.cam) + '</span> <span class="m">' + E(r.p) + ':' + r.lin + '</span>').join('<br>') + '</div>' : '') +
      vs.slice(0, 150).map((i) => '<div class="it"><b data-vai="' + E(i.p) + '" style="cursor:pointer;color:#1d4ed8">' + E(i.p) + '</b> <span class="m">' + i.tipo + ' · ' + i.linhas + ' linhas</span> ' + i.tags.map((t) => '<span class="tag">' + E(t) + '</span>').join('') +
        (M.S.resumos[i.p] ? '<div>📝 ' + E(M.S.resumos[i.p].texto.slice(0, 300)) + '</div>' : '') +
        (i.funcoes.length ? '<div class="m" style="margin-top:3px">' + i.funcoes.filter((f) => !q || i.p.toLowerCase().includes(q) || f.nome.toLowerCase().includes(q) || (f.tags || []).join(' ').toLowerCase().includes(q)).slice(0, 40).map((f) => '<b>' + E(f.nome) + '</b>:' + f.lin + ((f.tags || []).length ? ' ' + f.tags.join(' ') : '')).join(' · ') + '</div>' : '') + '</div>').join('') || '<p class="m">Nada com isso.</p>';
    $('#plano').onclick = (e) => { const v = e.target.closest('[data-vai]'); if (v) { aberto = v.dataset.vai; irPara('proj'); } };
  }
  // ======================= 🤖 IA =======================
  let chatAnexo = '';
  function pintarIA() {
    const el = $('#a-ia'), P = M.PROV[M.cfg.prov] || {}, u = M.ia.ultimo();
    const nRes = Object.keys(M.S.resumos).length, nCod = M.S.nome ? Object.values(M.mapa.analisar().info).filter((i) => ['componente', 'código', 'página', 'python', 'estilo'].includes(i.tipo) && i.linhas > 3).length : 0;
    const salvas = M.chave.salvas(), mods = (M.cfg.modelos || {})[M.cfg.prov] || [];
    el.innerHTML = '<div class="card"><h2>🔑 Chave da IA</h2><p class="m">Cole a chave de qualquer IA (Gemini, Groq, OpenRouter, Claude, OpenAI, DeepSeek) ou escreva <b>ollama</b>. Eu descubro qual é e busco os modelos que ela libera. Fica só neste aparelho.</p>' +
      '<div class="lin"><input type="password" id="kNova" placeholder="cole a chave aqui" style="flex:1"><button class="bt p" id="kColar">📋 Colar</button><button class="bt f" id="kUsar">✅ Usar</button></div>' +
      (salvas.length ? '<div class="lin" style="margin-top:6px">' + salvas.map((p) => '<button class="bt p' + (p === M.cfg.prov ? ' f' : '') + '" data-prov="' + p + '">' + (p === M.cfg.prov ? '✅ ' : '') + E(M.PROV[p].nome) + '</button>').join('') + '</div>' +
        '<label class="m">Modelo da ' + E(P.nome || '') + (mods.length ? ' (' + mods.length + ' que a sua chave libera)' : '') + '</label><div class="lin"><select id="kMod" style="flex:1">' + (mods.length ? mods : [M.cfg.modelo || P.modelo]).map((m) => '<option' + (m === (M.cfg.modelo || P.modelo) ? ' selected' : '') + '>' + E(m) + '</option>').join('') + '</select><button class="bt p" id="kAtualiza">🔄</button></div>' : '<p><b>Nenhuma chave ainda.</b></p>') +
      '<div class="lin" style="margin-top:6px"><label class="m" style="flex:1"><input type="checkbox" id="kLer"' + (M.cfg.lerSozinho ? ' checked' : '') + '> 🔊 ler as respostas em voz alta (' + (M.cfg.motorVoz === 'aparelho' ? E((M.voz.vozBoa() || {}).name || 'voz do aparelho') : '🗣 Francisco') + ')</label>' + (u ? '<button class="bt p" id="bUlt">👁 último pedido: ' + u.letras + ' letras</button>' : '') + '</div></div>' +
      '<div class="card">' +
      '<label class="m">Seu prompt (vai junto em tudo; pode ficar vazio — nada mais vai escondido)</label><textarea id="pr" rows="2" placeholder="Ex.: Responda em português do Brasil, direto e simples.">' + E(M.cfg.prompt) + '</textarea></div>' +
      (M.S.nome ? '<div class="card"><h2>🗺 Perguntar com o plano</h2><p class="m">Manda o PLANO do projeto (arquivos + funções, sem o código) e a sua pergunta. A IA diz <b>onde ir</b>.</p><textarea id="pq2" rows="2" placeholder="Ex.: onde fica o salvar no banco? por que o botão de login não faz nada?"></textarea><label class="m"><input type="checkbox" id="cRes"' + (nRes ? ' checked' : '') + '> mandar junto os resumos (' + nRes + ')</label> <span class="m" id="estP"></span><br><button class="bt f" id="bPlanoIA">🗺 Perguntar</button></div>' +
        '<div class="card"><h2>📝 Resumo curtinho de cada arquivo</h2><p class="m">Uma chamada pequena por arquivo (só uma vez; só refaz o que mudou). Depois a IA sabe onde ir sem ler tudo. ' + nRes + ' de ' + nCod + ' já resumidos.</p><button class="bt f" id="bRes">📝 Resumir os que faltam</button><button class="bt" id="bPara">⏹ Parar</button></div>' : '') +
      '<div class="card"><h2>💬 Conversa</h2><p class="m">💾 Salva sozinha a cada mensagem — com ou sem projeto, não some ao trocar de aba ou puxar repositório.</p>' + '<div class="it" style="background:' + (M.cfg.fio ? '#eff6ff' : '#fff') + '"><label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="cFio"' + (M.cfg.fio ? ' checked' : '') + ' style="width:24px;height:24px"> 🧵 Fio da meada ' + (M.cfg.fio ? '(LIGADO)' : '(desligado — não gasta nada)') + '</label><p class="m">Ligado: quando as mensagens antigas saem das últimas ' + M.cfg.msgs + ', ela faz um resumo curtinho (checkpoint) e manda junto, para não perder o fio.</p>' +
      (M.cfg.fio ? (M.conv.atual().resumo ? '<div class="md" style="white-space:pre-wrap;font-size:14px;max-height:30vh;overflow:auto">' + E(M.conv.atual().resumo) + '</div>' : '<p class="m">Ainda sem resumo (começa quando a conversa passar de ' + M.cfg.msgs + ' mensagens).</p>') + '<div class="lin"><button class="bt p" id="cFioJa">🔄 Fazer o resumo agora</button>' + (M.conv.atual().resumo ? '<button class="bt p" id="cFioNova">🧵➕ Conversa nova levando o resumo</button><button class="bt p" id="cFioOuve">🔊</button>' : '') + '</div>' : '') + '</div>' +
      '<div class="lin"><select id="cConv" style="flex:1">' + M.conv.lista().map((c) => '<option value="' + c.id + '"' + (c.id === M.conv.atual().id ? ' selected' : '') + '>' + E(c.titulo) + ' (' + c.msgs.length + ')</option>').join('') + '</select><button class="bt f" id="cNova">➕ Nova</button></div><button class="bt ' + (M.voz.emConversa() ? '' : 'f') + '" id="cVoz" style="width:100%;font-size:17px;padding:14px">' + (M.voz.emConversa() ? '⏹ Parar a conversa por voz' : '🎙 Conversar por voz (fale; ela responde falando)') + '</button><p class="m">Vão só as últimas ' + M.cfg.msgs + ' mensagens + o seu prompt.' + (chatAnexo ? ' 📎 <b>' + E(chatAnexo) + '</b> vai junto <a href="#" id="tiraAnexo">(tirar)</a>' : '') + '</p><div id="msgs"></div><textarea id="cIn" rows="3" placeholder="Pergunte o que quiser"></textarea><div class="lin"><button class="bt f" id="cEnv">Enviar</button>' + (M.S.nome ? '<select id="cArq" style="width:auto;flex:1"><option value="">📎 levar um arquivo junto…</option>' + Object.keys(M.S.arquivos).sort().map((p) => '<option' + (p === chatAnexo ? ' selected' : '') + '>' + E(p) + '</option>').join('') + '</select>' : '') + '<button class="bt p" id="cCopia">📋 Copiar a conversa</button><button class="bt p" id="cLimpa">🗑 Apagar esta conversa</button></div>' +
      (M.conv.notas().length ? '<p class="m" style="margin-top:8px">📌 Notas gerais para levar junto (aparecem no campo, você vê o que vai):</p><div>' + M.conv.notas().slice(0, 12).map((n) => '<button class="bt p" data-leva="' + n.id + '">📌 ' + E(n.texto.replace(/\s+/g, ' ').slice(0, 40)) + '…</button>').join('') + '</div>' : '') + '</div>';
    $('#pr').oninput = (e) => { M.cfg.prompt = e.target.value; M.salvarCfg(); };
    const usarChave = async () => { const k = $('#kNova').value.trim(); if (!k) return M.aviso('Cole a chave primeiro'); await trabalho('reconhecendo a chave…', async () => { const r = await M.chave.usar(k); M.aviso('✅ Chave da ' + M.PROV[r.prov].nome + ' · ' + r.modelos.length + ' modelos · usando ' + r.modelo, '', 6000); pintarIA(); M.voz.enfeitar($('#a-ia')); }); };
    $('#kUsar').onclick = usarChave;
    $('#kColar').onclick = async () => { try { $('#kNova').value = (await navigator.clipboard.readText()).trim(); usarChave(); } catch (e) { M.aviso('Não consegui ler a área de transferência: segure no campo e toque Colar.'); } };
    el.querySelectorAll('[data-prov]').forEach((b) => (b.onclick = async () => { await M.chave.trocarPara(b.dataset.prov); pintarIA(); M.voz.enfeitar($('#a-ia')); }));
    if ($('#kMod')) $('#kMod').onchange = (e) => { M.cfg.modelo = e.target.value; M.salvarCfg(); M.aviso('🤖 ' + e.target.value); };
    if ($('#kAtualiza')) $('#kAtualiza').onclick = async () => { await trabalho('buscando os modelos…', async () => { M.cfg.modelos[M.cfg.prov] = await M.chave.listar(M.cfg.prov, M.cfg.chaves[M.cfg.prov] || ''); M.salvarCfg(); pintarIA(); M.voz.enfeitar($('#a-ia')); }); };
    $('#kLer').onchange = (e) => { M.cfg.lerSozinho = e.target.checked; M.salvarCfg(); if (!e.target.checked) M.voz.parar(); };
    el.querySelectorAll('[data-ir]').forEach((b) => (b.onclick = () => irPara(b.dataset.ir)));
    if ($('#bUlt')) $('#bUlt').onclick = () => modal('<h2>👁 O que foi para a IA</h2><p class="m">' + E(u.prov) + ' · ' + E(u.modelo) + ' · ' + u.letras + ' letras (~' + M.tok('x'.repeat(u.letras)) + ' tokens)</p><b>Seu prompt:</b><pre class="cod" style="white-space:pre-wrap">' + E(u.sistema || '(vazio)') + '</pre>' + u.msgs.map((m) => '<b>' + (m.role === 'user' ? 'Você' : 'IA') + ':</b><pre class="cod" style="white-space:pre-wrap;max-height:30vh">' + E(m.content) + '</pre>').join(''));
    if (M.S.nome) {
      const est = () => { $('#estP').textContent = '~' + M.tok(M.mapa.planoTexto($('#cRes').checked) + $('#pq2').value) + ' tokens'; };
      $('#pq2').oninput = est; $('#cRes').onchange = est; est();
      $('#bPlanoIA').onclick = async () => { const q = $('#pq2').value.trim(); if (!q) return M.aviso('Escreva a pergunta'); await trabalho('perguntando com o plano…', async () => { const n = await M.ia.perguntarPlano(q, $('#cRes').checked); modal('<h2>' + E(n.titulo) + '</h2>' + md(n.texto) + '<p class="m">Guardado em 📒 Notas.</p>', n.texto); pintarIA(); }); };
      $('#bRes').onclick = async () => { await trabalho('resumindo…', async () => { const r = await M.ia.resumirTodos((i, n, p) => M.aviso('📝 ' + i + '/' + n + ' ' + p, '', 60000)); M.aviso('✅ ' + r.feitos + ' resumidos, ' + r.pulados + ' já estavam' + (r.parado ? ' (parado)' : ''), '', 6000); pintarIA(); }); };
      $('#bPara').onclick = () => M.ia.parar();
    }
    const tira = $('#tiraAnexo'); if (tira) tira.onclick = (e) => { e.preventDefault(); chatAnexo = ''; pintarIA(); };
    if ($('#cArq')) $('#cArq').onchange = (e) => { chatAnexo = e.target.value; };
    const cv = M.conv.atual().msgs;
    $('#msgs').innerHTML = cv.slice(-30).map((m, i) => '<div class="msg ' + (m.role === 'user' ? 'u' : 'a') + '">' + (m.role === 'user' ? E(m.content.length > 600 ? m.content.slice(0, 600) + '…' : m.content).replace(/\n/g, '<br>') : md(m.content) + '<button class="bt p" data-ouve="' + i + '">🔊</button><button class="bt p" data-guarda="' + i + '">📌 Guardar</button>') + '</div>').join('');
    const ult30 = cv.slice(-30); $('#msgs').onclick = (e) => { const b = e.target.closest('[data-ouve]'); if (b) M.voz.falando() ? M.voz.parar() : M.voz.falar(ult30[+b.dataset.ouve].content); const g = e.target.closest('[data-guarda]'); if (g) { M.conv.guardarNota(ult30[+g.dataset.guarda].content, M.conv.atual().titulo); M.aviso('📌 Guardado nas notas gerais (📒 Notas) — não some.'); } };
    $('#cFio').onchange = (e) => { M.cfg.fio = e.target.checked; M.salvarCfg(); pintarIA(); M.voz.enfeitar($('#a-ia')); };
    if ($('#cFioJa')) $('#cFioJa').onclick = async () => { if (!cv.length) return M.aviso('A conversa ainda está vazia'); await trabalho('resumindo a conversa…', async () => { await M.ia.fioAgora(); pintarIA(); M.voz.enfeitar($('#a-ia')); }); };
    if ($('#cFioNova')) $('#cFioNova').onclick = () => { M.conv.nova(true); pintarIA(); M.voz.enfeitar($('#a-ia')); M.aviso('🧵 Conversa nova, já com o resumo da outra. A outra continua na lista.'); };
    if ($('#cFioOuve')) $('#cFioOuve').onclick = () => M.voz.falar(M.conv.atual().resumo);
    $('#cConv').onchange = (e) => { M.conv.abrir(e.target.value); pintarIA(); M.voz.enfeitar($('#a-ia')); };
    $('#cNova').onclick = () => { M.conv.nova(); pintarIA(); M.voz.enfeitar($('#a-ia')); M.aviso('➕ Conversa nova. As outras continuam guardadas na lista.'); };
    $('#cCopia').onclick = () => M.copiar(M.conv.texto(M.conv.atual()));
    el.querySelectorAll('[data-leva]').forEach((b) => (b.onclick = () => { const n = M.conv.notas().find((x) => x.id === b.dataset.leva); $('#cIn').value = 'Contexto (minha nota):\n' + n.texto + '\n\n' + $('#cIn').value; $('#cIn').dispatchEvent(new Event('input')); $('#cIn').focus(); }));
    $('#cIn').value = localStorage.getItem('skmapa:rascunhoChat') || ''; $('#cIn').oninput = () => { try { localStorage.setItem('skmapa:rascunhoChat', $('#cIn').value); } catch (e) {} };
    $('#cVoz').onclick = () => M.voz.conversar(() => { if (aba === 'ia') { pintarIA(); M.voz.enfeitar($('#a-ia')); } });
    $('#cEnv').onclick = async () => { const t = $('#cIn').value.trim(); if (!t) return; await trabalho('perguntando…', async () => { const r = await M.ia.chat(t, chatAnexo); chatAnexo = ''; localStorage.removeItem('skmapa:rascunhoChat'); pintarIA(); M.voz.enfeitar($('#a-ia')); if (M.cfg.lerSozinho) M.voz.falar(r); }); };
    $('#cLimpa').onclick = () => { if (!cv.length) return; if (!confirm('Apagar a conversa "' + M.conv.atual().titulo + '"? (as notas 📌 que você guardou ficam)')) return; M.conv.apagar(M.conv.atual().id); pintarIA(); M.voz.enfeitar($('#a-ia')); };
  }
  // ======================= 📒 NOTAS =======================
  function pintarNotas() {
    const el = $('#a-notas'), rs = Object.entries(M.S.rascunhos);
    el.innerHTML = '<div class="card"><div class="lin"><button class="bt f" id="bZip">⬇ Baixar a versão funcional (.zip)</button><button class="bt" id="bMd">⬇ Notas (.md)</button></div><p class="m">A versão funcional leva os arquivos do projeto com os rascunhos que você ✅ aplicou, e as notas.</p></div>' +
      '<div class="card"><h2>📌 Notas gerais (' + M.conv.notas().length + ')</h2><p class="m">Guardadas do chat. Não dependem de projeto nem de conversa — não somem. Toque 💬 para levar a uma conversa.</p>' + (M.conv.notas().length ? M.conv.notas().map((n) => '<div class="it"><div class="lin"><span style="flex:1;cursor:pointer" data-gv="' + n.id + '">' + E(n.texto.replace(/\s+/g, ' ').slice(0, 90)) + '…<br><span class="m">' + E(n.de) + ' · ' + new Date(n.quando).toLocaleString('pt-BR').slice(0, 16) + '</span></span><button class="bt p" data-gl="' + n.id + '">💬</button><button class="bt p" data-gc="' + n.id + '">📋</button><button class="bt p" data-ga="' + n.id + '">🗑</button></div></div>').join('') + '<button class="bt p" id="bGerais">⬇ Notas gerais (.md)</button>' : '<p class="m">No chat, toque 📌 Guardar numa resposta.</p>') + '</div>' +
      '<div class="card"><h2>✏️ Rascunhos (' + rs.length + ')</h2>' + (rs.length ? rs.map(([p, r]) => '<div class="it"><b>' + E(p) + '</b> ' + (r.aplicado ? '<span class="tag">✅ aplicado</span>' : '<span class="tag">esperando</span>') + '<div class="lin"><button class="bt p" data-df="' + E(p) + '">👁 Diferença</button>' + (r.aplicado ? '<button class="bt p" data-des="' + E(p) + '">↩ Desfazer</button>' : '<button class="bt p f" data-ap="' + E(p) + '">✅ Aplicar</button>') + '<button class="bt p" data-jf="' + E(p) + '">🗑</button></div></div>').join('') : '<p class="m">Quando você pede 🛠 Refatorar, o arquivo novo vem para cá. Só muda o projeto quando você toca ✅ Aplicar.</p>') + '</div>' +
      '<div class="card"><h2>📒 Notas (' + M.S.notas.length + ')</h2>' + (M.S.notas.length ? M.S.notas.map((n) => '<div class="it"><div class="lin"><b style="flex:1;cursor:pointer" data-nv="' + n.id + '">' + E(n.titulo) + '</b><span class="m">' + new Date(n.quando).toLocaleString('pt-BR').slice(0, 16) + '</span><button class="bt p" data-nc="' + n.id + '">📋</button><button class="bt p" data-na="' + n.id + '">🗑</button></div></div>').join('') : '<p class="m">Cada resposta da IA (plano, análise, explicação…) fica aqui.</p>') + '</div>';
    $('#bZip').onclick = async () => { if (!M.S.nome) return; M.baixar(M.S.nome + '-funcional.zip', await M.notas.zipProjeto()); };
    $('#bMd').onclick = () => M.baixar((M.S.nome || 'projeto') + '-notas.md', new Blob([M.notas.notasMD()], { type: 'text/markdown' }));
    if ($('#bGerais')) $('#bGerais').onclick = () => M.baixar('notas-gerais-sk-mapa.md', new Blob([M.conv.notas().map((n) => '## ' + new Date(n.quando).toLocaleString('pt-BR') + ' — ' + n.de + '\n\n' + n.texto).join('\n\n---\n\n')], { type: 'text/markdown' }));
    el.onclick = (e) => {
      const t = e.target.closest('[data-df],[data-ap],[data-des],[data-jf],[data-nv],[data-nc],[data-na],[data-gv],[data-gl],[data-gc],[data-ga]'); if (!t) return; const d = t.dataset;
      const gn = (id) => M.conv.notas().find((x) => x.id === id);
      if (d.gv) modal('<h2>📌 Nota</h2>' + md(gn(d.gv).texto), gn(d.gv).texto);
      if (d.gl) { try { localStorage.setItem('skmapa:rascunhoChat', 'Contexto (minha nota):\n' + gn(d.gl).texto + '\n\n'); } catch (er) {} irPara('ia'); }
      if (d.gc) M.copiar(gn(d.gc).texto);
      if (d.ga) { if (confirm('Apagar esta nota?')) { M.conv.apagarNota(d.ga); pintarNotas(); } }
      if (d.df) { const r = M.S.rascunhos[d.df]; modal('<h2>👁 ' + E(d.df) + '</h2><p class="m">verde = entra · vermelho = sai</p>' + M.notas.diff(r.aplicado ? r.original : M.S.arquivos[d.df], r.texto)); }
      if (d.ap) { if (confirm('Aplicar o rascunho em ' + d.ap + '? (o original fica guardado para desfazer)')) { M.notas.aplicar(d.ap); M.aviso('✅ Aplicado'); pintarNotas(); } }
      if (d.des) { M.notas.desfazer(d.des); M.aviso('↩ Voltou o original'); pintarNotas(); }
      if (d.jf) { if (confirm('Jogar fora este rascunho?')) { M.notas.jogarFora(d.jf); pintarNotas(); } }
      if (d.nv) { const n = M.S.notas.find((x) => x.id === d.nv); modal('<h2>' + E(n.titulo) + '</h2>' + (n.pergunta ? '<p class="m">Pedido: ' + E(n.pergunta) + '</p>' : '') + md(n.texto), n.texto); }
      if (d.nc) { const n = M.S.notas.find((x) => x.id === d.nc); M.copiar(n.texto); }
      if (d.na) { if (confirm('Apagar esta nota?')) { M.S.notas = M.S.notas.filter((x) => x.id !== d.na); M.salvar(); pintarNotas(); } }
    };
  }
  // ======================= 👁 PRÉVIA =======================
  function pintarPrevia() {
    const el = $('#a-previa'); const hs = Object.keys(M.S.arquivos).filter((p) => /\.html?$/i.test(p)).sort((a, b) => (a.endsWith('index.html') ? -1 : 0) - (b.endsWith('index.html') ? -1 : 0) || a.length - b.length);
    el.innerHTML = '<div class="card"><h2>👁 Prévia</h2>' + (hs.length ? '<div class="lin"><select id="pv" style="flex:1">' + hs.map((p) => '<option>' + E(p) + '</option>').join('') + '</select><button class="bt f" id="pvR">▶ Rodar</button></div><p class="m" id="pvSt">Roda a página com o CSS e o JS do projeto dentro. Os erros aparecem embaixo.</p><iframe id="previa" title="prévia"></iframe>' : '<p class="m">Este projeto não tem página HTML.</p>') + '</div>' +
      '<div class="card"><h2>🐞 Erros e avisos (' + M.S.log.length + ')</h2><div class="lin"><button class="bt p" id="lgC">💬 Mandar os erros para o chat</button><button class="bt p" id="lgL">🧹 Limpar</button></div><div id="lg"></div></div>';
    const pintaLog = () => { const l = $('#lg'); if (l) l.innerHTML = M.S.log.slice(-80).reverse().map((x) => '<div class="log ' + x.tipo + '">' + (x.tipo === 'erro' ? '❌ ' : '⚠ ') + E(x.texto) + '</div>').join('') || '<p class="m">Nenhum.</p>'; };
    pintaLog(); M.on('log', () => { if (aba === 'previa') pintaLog(); });
    if (hs.length) $('#pvR').onclick = () => { const r = M.previa.montar($('#pv').value); M.S.log = []; pintaLog(); $('#previa').srcdoc = r.html; $('#pvSt').innerHTML = (r.tsx ? '⚠ Esta página usa TSX/Vite: precisa montar antes (⌨ Terminal: <code>npm run build</code>). ' : '') + (r.faltam.length ? '⚠ Não achei: ' + r.faltam.map(E).join(', ') : '▶ Rodando.'); };
    $('#lgC').onclick = () => { if (!M.S.log.length) return M.aviso('Nenhum erro'); irPara('ia'); $('#cIn').value = 'A prévia deu estes erros. Onde está o problema e como conserto?\n\n' + M.S.log.slice(-20).map((x) => '- ' + x.tipo + ': ' + x.texto).join('\n'); };
    $('#lgL').onclick = () => { M.S.log = []; M.salvar(); pintaLog(); };
  }
  // ======================= ⌨ TERMINAL =======================
  let saida = '';
  const PRONTOS = ['pwd', 'ls -la', 'node -v && npm -v', 'npm install', 'npm run build', 'npm run dev', 'git status'];
  function pintarTerm() {
    const el = $('#a-term');
    el.innerHTML = '<div class="card"><div class="lin"><b style="flex:1">⌨ Terminal <span class="m" id="tSt">' + (M.terminal.ligado() ? '🟢 ligado' : '⚪ desligado') + '</span></b><button class="bt f" id="tLiga">🔌 Ligar</button><button class="bt" id="tDes">Desligar</button></div>' +
      '<p class="m">Liga no ttyd do Termux (ou do PC). Primeira vez no Termux: <code>pkg install ttyd</code> e depois <code id="tCmd">ttyd -W -i 127.0.0.1 -p 7681 bash</code> <button class="bt p" id="tCop">📋</button></p>' +
      '<div id="term-out">' + E(saida) + '</div><div class="lin" style="margin-top:6px"><input type="text" id="tIn" placeholder="comando e Enter" style="flex:1"><button class="bt f" id="tEnv">▶</button></div>' +
      '<h3>⚡ Prontos</h3><div>' + PRONTOS.map((c) => '<button class="bt p" data-c="' + E(c) + '">' + E(c) + '</button>').join('') + '</div>' +
      '<h3>📒 Minhas receitas</h3><div id="rc">' + M.cfg.receitas.map((r, i) => '<span><button class="bt p" data-c="' + E(r.cmd) + '">' + E(r.nome) + '</button><button class="bt p" data-rx="' + i + '">×</button></span>').join('') + '</div><div class="lin"><input type="text" id="rNome" placeholder="nome" style="flex:1"><input type="text" id="rCmd" placeholder="comando" style="flex:2"><button class="bt p" id="rAdd">+ Guardar</button></div></div>';
    const out = $('#term-out'); out.scrollTop = out.scrollHeight;
    const mostrar = (t) => { saida = (saida + t).slice(-60000); const o = $('#term-out'); if (o) { o.textContent = saida; o.scrollTop = o.scrollHeight; } };
    const estado = (s) => { const x = $('#tSt'); if (x) x.textContent = s; };
    $('#tLiga').onclick = () => M.terminal.ligar(mostrar, estado);
    $('#tDes').onclick = () => M.terminal.desligar();
    $('#tCop').onclick = () => M.copiar($('#tCmd').textContent);
    const manda = (c) => { if (!c) return; if (!M.terminal.mandar(c)) return M.aviso('Ligue o terminal primeiro (🔌)'); $('#tIn').value = ''; };
    $('#tEnv').onclick = () => manda($('#tIn').value); $('#tIn').onkeydown = (e) => { if (e.key === 'Enter') manda($('#tIn').value); };
    el.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => manda(b.dataset.c)));
    el.querySelectorAll('[data-rx]').forEach((b) => (b.onclick = () => { M.cfg.receitas.splice(+b.dataset.rx, 1); M.salvarCfg(); pintarTerm(); }));
    $('#rAdd').onclick = () => { const n = $('#rNome').value.trim(), c = $('#rCmd').value.trim(); if (!c) return; M.cfg.receitas.push({ nome: n || c.slice(0, 20), cmd: c }); M.salvarCfg(); pintarTerm(); };
  }
  // ======================= ⚙️ =======================
  function pintarCfg() {
    const el = $('#a-cfg'), c = M.cfg;
    el.innerHTML = '<div class="card"><h2>🤖 IA</h2><label class="m">Qual IA</label><select id="gProv">' + Object.entries(M.PROV).map(([k, p]) => '<option value="' + k + '"' + (k === c.prov ? ' selected' : '') + '>' + E(p.nome) + '</option>').join('') + '</select>' +
      '<label class="m">Modelo (vazio = ' + E((M.PROV[c.prov] || {}).modelo || '') + ')</label><input type="text" id="gMod" value="' + E(c.modelo) + '">' +
      '<label class="m">Chave da ' + E((M.PROV[c.prov] || {}).nome || '') + ' (fica só neste aparelho)</label><input type="password" id="gKey" value="' + E(c.chaves[c.prov] || '') + '">' +
      (c.prov === 'ollama' ? '<label class="m">Endereço do Ollama</label><input type="text" id="gOll" value="' + E(c.ollama) + '">' : '') +
      '<label class="m">Mensagens que o chat livre manda (as últimas)</label><input type="number" id="gMsg" min="2" max="40" value="' + c.msgs + '">' +
      '<label class="m">Tamanho máximo de um arquivo mandado para analisar (letras)</label><input type="number" id="gMax" min="2000" max="200000" step="1000" value="' + c.maxArq + '"></div>' +
      '<div class="card"><h2>🗣 Voz Francisco</h2><p class="m">A mesma dos outros apps: o programinha <b>voz-francisco.py</b> (grátis, sem chave) ligado no Termux ou no PC. Com ele ligado, o SK Mapa fala com a Francisco sozinho.</p>' +
      '<select id="gMotor"><option value="">🗣 Francisco (se estiver ligada) — senão a voz do aparelho</option><option value="aparelho"' + (c.motorVoz === 'aparelho' ? ' selected' : '') + '>📱 Só a voz do aparelho</option></select>' +
      '<label class="m">Voz do Francisco</label><select id="gVozFr">' + [['pt-BR-FranciscoNeural', 'Francisco'], ['pt-BR-AntonioNeural', 'Antonio'], ['pt-BR-ThalitaMultilingualNeural', 'Thalita'], ['pt-BR-FranciscaNeural', 'Francisca']].map(([v, n]) => '<option value="' + v + '"' + ((c.vozFr || 'pt-BR-FranciscoNeural') === v ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>' +
      '<p id="frSt" class="m">⏳ vendo se a Francisco está ligada…</p><div class="lin"><button class="bt f" id="frTesta">▶ Testar</button><button class="bt p" id="frBaixa">⬇ voz-francisco.py</button><button class="bt p" id="frCmd">📋 Comando do Termux</button></div>' +
      '<p class="m">Primeira vez: toque ⬇ (vai para Downloads), depois 📋 e cole no Termux. Deixe o Termux aberto.</p></div>' +
      '<div class="card"><h2>🔊 Voz do aparelho (reserva)</h2>' + (!M.voz.temVoz ? '<p>❌ Este navegador não tem voz. Abra o SK Mapa no <b>Chrome</b> do celular (ou no Edge do PC).</p>' : '<select id="gVoz"><option value="">Automática (Francisco, pte ou a do sistema)</option>' + (M.voz.ANDROID ? '<option value="' + M.voz.SISTEMA + '"' + (c.voz === M.voz.SISTEMA ? ' selected' : '') + '>📱 Voz do sistema do Android (a das configurações)</option>' : '') + (() => { const pt = M.voz.vozesPt(), todas = M.voz.todas(), l = pt.length ? pt : todas; return l.map((v) => '<option value="' + E(v.name) + '"' + (c.voz === v.name ? ' selected' : '') + '>' + E(v.name + ' — ' + v.lang) + '</option>').join(''); })() + '</select><p class="m">Usando agora: <b>' + E((M.voz.vozBoa() || {}).name || 'nenhuma') + '</b> · ' + M.voz.todas().length + ' vozes no aparelho</p><label class="m">Velocidade</label><input type="range" id="gVel" min="0.7" max="1.5" step="0.05" value="' + (c.vozVel || 1) + '"><div class="lin"><button class="bt f" id="gTesta">▶ Testar a voz</button><button class="bt p" id="gVozR">🔄 Procurar vozes de novo</button></div>' + (M.voz.ANDROID ? '<p class="m">No celular, o Chrome usa a voz escolhida em <b>Configurações → Acessibilidade (ou Sistema) → Saída de texto para fala → Google → ⚙️ → Idioma: Português (Brasil) → Instalar dados de voz</b>; ali você escolhe a voz (a pte é uma delas).</p>' : '') + '') + '</div>' +
      '<div class="card"><h2>🐙 GitHub e ⌨ terminal</h2><label class="m">Token do GitHub (fica só neste aparelho)</label><input type="password" id="gGh" value="' + E(c.ghTok) + '"><label class="m">Endereço do terminal (ttyd)</label><input type="text" id="gT" value="' + E(c.termUrl) + '"></div>' +
      '<div class="card"><button class="bt f" id="gOk">💾 Guardar</button><p class="m">Nunca cole chave ou token numa conversa com IA. Aqui elas ficam só no aparelho e não vão no ⬇ zip.</p></div>';
    $('#gMotor').onchange = (e) => { c.motorVoz = e.target.value; M.salvarCfg(); };
    $('#gVozFr').onchange = (e) => { c.vozFr = e.target.value; M.salvarCfg(); };
    $('#frTesta').onclick = () => M.voz.falar('Olá, Maikon. Esta é a voz que vai ler as respostas para você.');
    $('#frBaixa').onclick = async () => { const t = await (await fetch('voz-francisco.py')).text().catch(() => ''); if (!t) return M.aviso('Não achei o voz-francisco.py dentro da pasta do SK Mapa.'); M.baixar('voz-francisco.py', new Blob([t], { type: 'text/x-python' })); };
    $('#frCmd').onclick = () => M.copiar('pip install edge-tts; python ~/storage/downloads/voz-francisco.py');
    M.voz.testarFr().then((ok) => { const x = $('#frSt'); if (x) x.innerHTML = ok ? '✅ <b>A Francisco está ligada.</b>' : '⚪ A Francisco está desligada — ligue o voz-francisco.py no Termux.'; });
    if ($('#gVoz')) {
      $('#gVoz').onchange = (e) => { c.voz = e.target.value; M.salvarCfg(); pintarCfg(); };
      $('#gVel').onchange = (e) => { c.vozVel = +e.target.value; M.salvarCfg(); };
      $('#gTesta').onclick = () => M.voz.falar('Olá, Maikon. Esta é a voz que vai ler as respostas para você.');
      $('#gVozR').onclick = () => { M.voz.falar(' '); setTimeout(pintarCfg, 800); };
    }
    $('#gProv').onchange = (e) => { c.prov = e.target.value; c.modelo = ''; M.salvarCfg(); pintarCfg(); };
    $('#gOk').onclick = () => { c.modelo = $('#gMod').value.trim(); c.chaves[c.prov] = $('#gKey').value.trim(); if ($('#gOll')) c.ollama = $('#gOll').value.trim(); c.msgs = +$('#gMsg').value || 6; c.maxArq = +$('#gMax').value || 12000; c.ghTok = $('#gGh').value.trim(); c.termUrl = $('#gT').value.trim(); M.salvarCfg(); M.aviso('💾 Guardado'); };
  }
  // ---------- começo ----------
  M.on('vozes', () => { if (aba === 'cfg') pintarCfg(); });
  M.on('projeto', () => { M.mapa.analisar(); aberto = null; cabecalho(); });
  (async () => { cabecalho(); await M.conv.carregar(); await M.criar.carregar(); const u = localStorage.getItem('skmapa:ultimo'); if (u) { try { await M.abrirProjeto(u); } catch (e) {} } irPara('proj'); })();
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
})(window.M);
