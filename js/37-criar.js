/* SK Mapa — 37-criar.js · ✨ CRIAR DO ZERO
   Você descreve (ou fala) o que quer → a IA faz UM arquivo HTML completo → prévia na hora.
   Pede mudanças em cima dele, volta versão, conserta os erros da prévia, baixa ou vira projeto.
   Tudo salvo sozinho (não depende de projeto). */
(function (M) {
  'use strict';
  const D = { nome: 'meu-app', versoes: [], atual: -1, erros: [] };
  const REGRAS = 'Você cria apps para celular num ÚNICO arquivo HTML completo (CSS e JavaScript dentro do arquivo; sem bibliotecas de fora, sem CDN; sem servidor). ' +
    'Tema claro e simples, botões grandes, textos em português do Brasil, funciona no celular Android. Salve os dados do usuário em localStorage quando fizer sentido. ' +
    'Não use alert/confirm em excesso. Devolva o arquivo INTEIRO num único bloco ```html … ``` e depois, em no máximo 3 linhas, o que fez.';
  function salvar() { try { M.db.put('criacao', JSON.parse(JSON.stringify(D))); } catch (e) {} }
  async function carregar() { try { const x = await M.db.get('criacao'); if (x) Object.assign(D, x); } catch (e) {} }
  const html = () => D.versoes[D.atual] ? D.versoes[D.atual].html : '';
  function extrair(r) {
    const bl = [...String(r).matchAll(/```(?:html|HTML)?\s*\n([\s\S]*?)```/g)].map((m) => m[1]).sort((a, b) => b.length - a.length);
    let h = bl[0] || ''; if (!h) { const i = r.search(/<!doctype html|<html/i); if (i >= 0) h = r.slice(i); }
    if (!/<(html|body|div|script|!doctype)/i.test(h)) return null;
    const fim = r.replace(/```[\s\S]*?```/g, '').trim();
    return { html: h.trim() + '\n', nota: fim.slice(0, 600) };
  }
  async function pedir(texto) {
    const atual = html();
    const msg = atual ? 'Este é o meu app atual:\n```html\n' + atual + '\n```\n\nMUDE assim (mantenha tudo o que já funciona): ' + texto : 'CRIE: ' + texto;
    const sis = M.cfg.prompt; M.cfg.prompt = (sis ? sis + '\n\n' : '') + REGRAS; // o seu prompt + as regras do HTML único (aparecem no 👁 último pedido)
    let r; try { r = await M.ia.chamar([{ role: 'user', content: msg }], { max: 16000 }); } finally { M.cfg.prompt = sis; }
    const x = extrair(r); if (!x) throw new Error('A IA não devolveu um HTML. Resposta: ' + r.slice(0, 200));
    D.versoes = D.versoes.slice(0, D.atual + 1); D.versoes.push({ html: x.html, pedido: texto, nota: x.nota, quando: Date.now() }); D.atual = D.versoes.length - 1; D.erros = [];
    if (D.versoes.length > 30) { D.versoes.shift(); D.atual--; }
    salvar(); return x;
  }
  function voltar() { if (D.atual > 0) { D.atual--; D.erros = []; salvar(); return true; } return false; }
  function avancar() { if (D.atual < D.versoes.length - 1) { D.atual++; D.erros = []; salvar(); return true; } return false; }
  function comecarDeNovo() { D.versoes = []; D.atual = -1; D.erros = []; salvar(); }
  function usarArquivo(nome, texto) { D.versoes.push({ html: texto, pedido: '(arquivo ' + nome + ')', nota: '', quando: Date.now() }); D.atual = D.versoes.length - 1; D.nome = nome.replace(/\.html?$/i, '').split('/').pop(); D.erros = []; salvar(); }
  // prévia: pega os erros e manda para cá
  const PEGA = '<script>(function(){function m(t){try{parent.postMessage({skCriar:String(t).slice(0,400)},"*")}catch(e){}}window.addEventListener("error",function(e){m((e.message||"erro")+(e.lineno?" (linha "+e.lineno+")":""))});window.addEventListener("unhandledrejection",function(e){m("Promessa: "+(e.reason&&e.reason.message||e.reason))});var ce=console.error;console.error=function(){m([].join.call(arguments," "));ce.apply(console,arguments)}})()<\/script>';
  function previa() { const h = html(); if (!h) return ''; return /<head[^>]*>/i.test(h) ? h.replace(/<head[^>]*>/i, (x) => x + PEGA) : PEGA + h; }
  window.addEventListener('message', (e) => { if (e.data && e.data.skCriar) { D.erros.push(e.data.skCriar); D.erros = D.erros.slice(-30); M.emitir('criarErro'); } });
  M.criar = { D, carregar, pedir, voltar, avancar, comecarDeNovo, usarArquivo, html, previa, salvar };
})(window.M);
