# 🧬 Receita para recriar: 🗺 SK Mapa

_Gerada sem IA, lendo 40 arquivo(s). Serve para remontar este app como HTML modular — com qualquer IA, um arquivo por vez._

## 1. O que é

- **Nome:** 🗺 SK Mapa
- **Partes de código:** 15 (2 tela, 12 logica, 0 servidor, 0 dados, 1 estilo)
- **Tem servidor (rotas /api):** não — dá para ser só HTML
- **Peças de fora (bibliotecas):** nenhuma

## 2. Estrutura modular proposta

```
index.html            ← a página; chama os módulos NA ORDEM
css/app.css           ← o visual
js/00-core.js         ← a "locomotiva": cria window.APP (registrar, guardar, avisar)
js/10-base.js         ← SK Mapa — 00-base.js · estado, salvar sozinho (IndexedDB), avisos, bai (era js/00-base.js)
js/15-importar.js     ← SK Mapa — 10-importar.js · 📦 zip · 📁 pasta · 🐙 repositório do GitHu (era js/10-importar.js)
js/20-mapa.js         ← SK Mapa — 20-mapa.js · lê o projeto: funções (com a linha), quem impor (era js/20-mapa.js)
js/25-ia.js           ← SK Mapa — 30-ia.js · IA econômica, qualquer modelo. Para a IA vai SÓ:  (era js/30-ia.js)
js/30-chave-voz.js    ← SK Mapa — 35-chave-voz.js 🔑 Cole a chave: descobre sozinho de qual IA (era js/35-chave-voz.js)
js/35-conversas.js    ← SK Mapa — 36-conversas.js 💬 As conversas NÃO dependem de projeto: fic (era js/36-conversas.js)
js/40-criar.js        ← SK Mapa — 37-criar.js · ✨ CRIAR DO ZERO Você descreve (ou fala) o que  (era js/37-criar.js)
js/45-notas.js        ← SK Mapa — 40-notas.js · 📒 notas (cada resposta da IA fica guardada) e (era js/40-notas.js)
js/50-previa.js       ← SK Mapa — 50-previa.js · 👁 prévia que roda a página com o CSS e o JS  (era js/50-previa.js)
js/55-terminal.js     ← SK Mapa — 60-terminal.js · ⌨ mini terminal (o mesmo jeito do Um por Um (era js/60-terminal.js)
js/60-voz-francisco.js← !/usr/bin/env python3 -*- coding: utf-8 -*- (era voz-francisco.py)
js/65-hub.js          ← SK-Mapa-27-12-E (2) — SK-Mapa-27-12-E (2) (era hub.html)
js/70-inicio.js       ← 🗺 SK Mapa (era index.html)
js/99-app.js          ← o último: monta a tela com o que embarcou
```

## 3. As partes, uma por uma

| # | Era | Vira | Tipo | O que faz | Usa |
|---|---|---|---|---|---|
| 1 | `js/00-base.js` | `js/10-base.js` | logica | SK Mapa — 00-base.js · estado, salvar sozinho (IndexedDB), avisos, baixar/compartilhar | — |
| 2 | `js/10-importar.js` | `js/15-importar.js` | logica | SK Mapa — 10-importar.js · 📦 zip · 📁 pasta · 🐙 repositório do GitHub (token fica só no  | — |
| 3 | `js/20-mapa.js` | `js/20-mapa.js` | logica | SK Mapa — 20-mapa.js · lê o projeto: funções (com a linha), quem importa quem, rotas, e o  | — |
| 4 | `js/30-ia.js` | `js/25-ia.js` | logica | SK Mapa — 30-ia.js · IA econômica, qualquer modelo. Para a IA vai SÓ: o seu prompt (campin | — |
| 5 | `js/35-chave-voz.js` | `js/30-chave-voz.js` | logica | SK Mapa — 35-chave-voz.js 🔑 Cole a chave: descobre sozinho de qual IA ela é e busca os mo | — |
| 6 | `js/36-conversas.js` | `js/35-conversas.js` | logica | SK Mapa — 36-conversas.js 💬 As conversas NÃO dependem de projeto: ficam salvas sozinhas a | — |
| 7 | `js/37-criar.js` | `js/40-criar.js` | logica | SK Mapa — 37-criar.js · ✨ CRIAR DO ZERO Você descreve (ou fala) o que quer → a IA faz UM a | — |
| 8 | `js/40-notas.js` | `js/45-notas.js` | logica | SK Mapa — 40-notas.js · 📒 notas (cada resposta da IA fica guardada) e ✏️ rascunhos (códig | — |
| 9 | `js/50-previa.js` | `js/50-previa.js` | logica | SK Mapa — 50-previa.js · 👁 prévia que roda a página com o CSS e o JS do projeto dentro, e | — |
| 10 | `js/60-terminal.js` | `js/55-terminal.js` | logica | SK Mapa — 60-terminal.js · ⌨ mini terminal (o mesmo jeito do Um por Um): conversa com o tt | — |
| 11 | `js/99-app.js` | css/app.css | logica | SK Mapa — 99-app.js · as abas e os botões | — |
| 12 | `voz-francisco.py` | `js/60-voz-francisco.js` | logica | !/usr/bin/env python3 -*- coding: utf-8 -*- | — |
| 13 | `hub.html` | `js/65-hub.js` | tela | SK-Mapa-27-12-E (2) — SK-Mapa-27-12-E (2) | hub.webmanifest, favicon.ico, icon.svg, apple-touch-icon.png |
| 14 | `css/app.css` | css/app.css | estilo | — | — |
| 15 | `index.html` | `js/70-inicio.js` | tela | 🗺 SK Mapa | app.css, manifest.json, favicon.ico, icon.svg |

## 4. Montar passo a passo (cada bloco é um pedido pronto: 📋 Copiar → colar na IA)

### Passo 0 — combinar as regras com a IA

```text
Vamos recriar o app "🗺 SK Mapa" como HTML MODULAR, que abre pelo index.html, sem servidor e sem nada da Replit.
Regras: (1) index.html chama os arquivos js/ na ordem, antes do </body>; (2) js/00-core.js cria window.APP com APP.registrar(modulo), APP.guardar(chave, valor) em IndexedDB/localStorage e APP.avisar(texto); (3) cada arquivo js/NN-nome.js cuida de UM assunto, começa com (function (APP) { e termina com })(window.APP); (4) js/99-app.js vem por último e monta a tela com os módulos registrados; (5) textos em português do Brasil.
Vou pedir UM arquivo por vez. Responda só com o arquivo completo, sem cortar nada. Primeiro: crie index.html, css/app.css e js/00-core.js.
```

### Passo 1 — `js/10-base.js` (era `js/00-base.js`, 50 linhas)

```text
Crie js/10-base.js. Ele faz: SK Mapa — 00-base.js · estado, salvar sozinho (IndexedDB), avisos, baixar/compartilhar.
No app original ele tinha estas funções/partes: abrirDB, put, get, keys, del.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 2 — `js/15-importar.js` (era `js/10-importar.js`, 35 linhas)

```text
Crie js/15-importar.js. Ele faz: SK Mapa — 10-importar.js · 📦 zip · 📁 pasta · 🐙 repositório do GitHub (token fica só no aparelho).
No app original ele tinha estas funções/partes: deZip, dePasta, repos, b64, deRepo.
Ele chamava estes endereços: https://api.github.com. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 3 — `js/20-mapa.js` (era `js/20-mapa.js`, 87 linhas)

```text
Crie js/20-mapa.js. Ele faz: SK Mapa — 20-mapa.js · lê o projeto: funções (com a linha), quem importa quem, rotas, e o que cada parte faz. Desenha o projeto (SVG) e faz o PLANO DE FUNÇÕES — e um plano curtinho em texto para a IA saber onde ir.
No app original ele tinha estas funções/partes: tipoDe, funcoesJS, funcoesPy, normal, resolver, analisar, desenho, dirDe, pasta, planoTexto.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 4 — `js/25-ia.js` (era `js/30-ia.js`, 111 linhas)

```text
Crie js/25-ia.js. Ele faz: SK Mapa — 30-ia.js · IA econômica, qualquer modelo. Para a IA vai SÓ: o seu prompt (campinho, pode ficar vazio) + o que o botão manda (o plano, ou UM arquivo). Nada escondido, sem histórico nos botões. O chat livre manda só as últimas mensagens.
No app original ele tinha estas funções/partes: chamar, nota, corta, lang, resumirTodos, perguntarPlano, acaoArquivo, atualizarFio, chat, fioAgora.
Ele chamava estes endereços: https://generativelanguage.googleapis.com/v1beta/models/, https://api.anthropic.com/v1/messages. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 5 — `js/30-chave-voz.js` (era `js/35-chave-voz.js`, 203 linhas)

```text
Crie js/30-chave-voz.js. Ele faz: SK Mapa — 35-chave-voz.js 🔑 Cole a chave: descobre sozinho de qual IA ela é e busca os modelos que ELA libera (igual ao AI Studio). 🎤 Falar em vez de digitar (em todo campo) · 🔊 voz natural (Francisco / pt-br-x-pte) lendo as respostas 🎙 Conversa por voz: você fala, ela responde falando e volta a escutar ("pode parar" encerra).
No app original ele tinha estas funções/partes: detectar, listar, melhor, usar, tenta, trocarPara, carregar, vozBoa, limparFala, audioFr, off, tocar, pedacos, falarAparelho, prox, fimFala, falar, parar.
Ele chamava estes endereços: https://generativelanguage.googleapis.com/v1beta/models?pageSize=200, https://api.anthropic.com/v1/models?limit=100, https://api.groq.com/openai/v1/audio/transcriptions, https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 6 — `js/35-conversas.js` (era `js/36-conversas.js`, 45 linhas)

```text
Crie js/35-conversas.js. Ele faz: SK Mapa — 36-conversas.js 💬 As conversas NÃO dependem de projeto: ficam salvas sozinhas a cada mensagem (no aparelho), com ou sem projeto aberto, e não somem ao trocar de aba, puxar repositório ou fechar o app. 📌 Notas gerais: o que você guardar da conversa fica num lugar só, para levar a qualquer conversa nova.
No app original ele tinha estas funções/partes: nova0, salvarJa, atual, nova, abrir, apagar, guardarNota, apagarNota, texto, trazerDosProjetos, carregar.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 7 — `js/40-criar.js` (era `js/37-criar.js`, 41 linhas)

```text
Crie js/40-criar.js. Ele faz: SK Mapa — 37-criar.js · ✨ CRIAR DO ZERO Você descreve (ou fala) o que quer → a IA faz UM arquivo HTML completo → prévia na hora. Pede mudanças em cima dele, volta versão, conserta os erros da prévia, baixa ou vira projeto. Tudo salvo sozinho (não depende de projeto).
No app original ele tinha estas funções/partes: salvar, carregar, html, extrair, pedir, voltar, avancar, comecarDeNovo, usarArquivo, previa.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 8 — `js/45-notas.js` (era `js/40-notas.js`, 30 linhas)

```text
Crie js/45-notas.js. Ele faz: SK Mapa — 40-notas.js · 📒 notas (cada resposta da IA fica guardada) e ✏️ rascunhos (código refatorado): ver a diferença, ✅ aplicar no projeto (guarda o original), ↩ desfazer, ⬇ baixar notas e a versão funcional (.zip).
No app original ele tinha estas funções/partes: diff, aplicar, desfazer, jogarFora, notasMD, zipProjeto.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 9 — `js/50-previa.js` (era `js/50-previa.js`, 22 linhas)

```text
Crie js/50-previa.js. Ele faz: SK Mapa — 50-previa.js · 👁 prévia que roda a página com o CSS e o JS do projeto dentro, e 🐞 registro de erros.
No app original ele tinha estas funções/partes: normal, externo, montar.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 10 — `js/55-terminal.js` (era `js/60-terminal.js`, 20 linhas)

```text
Crie js/55-terminal.js. Ele faz: SK Mapa — 60-terminal.js · ⌨ mini terminal (o mesmo jeito do Um por Um): conversa com o ttyd do Termux ou do PC. No Termux:  pkg install ttyd  →  ttyd -W -i 127.0.0.1 -p 7681 bash    (o 📋 copia esse comando).
No app original ele tinha estas funções/partes: ligar, mandar, desligar.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 11 — `js/60-voz-francisco.js` (era `voz-francisco.py`, 134 linhas)

```text
Crie js/60-voz-francisco.js. Ele faz: !/usr/bin/env python3 -*- coding: utf-8 -*-.
No app original ele tinha estas funções/partes: _listar, _falar, Voz, _cabecalhos, do_OPTIONS, _json, _pedido, do_GET, do_POST, _tratar, log_message.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 12 — `js/65-hub.js` (era `hub.html`, 81 linhas)

```text
Crie js/65-hub.js. Ele faz: SK-Mapa-27-12-E (2) — SK-Mapa-27-12-E (2).
No app original ele tinha estas funções/partes: rec, esc, card, show.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 13 — `js/70-inicio.js` (era `index.html`, 46 linhas)

```text
Crie js/70-inicio.js. Ele faz: 🗺 SK Mapa.
No app original ele tinha estas funções/partes: desligar, rol.
Ele usa o que já foi criado em: js/10-base.js, js/15-importar.js, js/20-mapa.js, js/25-ia.js, js/30-chave-voz.js, js/35-conversas.js, js/40-criar.js, js/45-notas.js, js/50-previa.js, js/55-terminal.js (pelo APP).
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 14 — `js/99-app.js` e conferir

```text
Crie js/99-app.js: ele olha APP.modulos e monta o menu/abas com um botão para cada módulo. Depois, me mande o index.html atualizado com todos os <script src="js/…"> na ordem certa: js/00-core.js, js/10-base.js, js/15-importar.js, js/20-mapa.js, js/25-ia.js, js/30-chave-voz.js, js/35-conversas.js, js/40-criar.js, js/45-notas.js, js/50-previa.js, js/55-terminal.js, js/60-voz-francisco.js, js/65-hub.js, js/70-inicio.js, js/99-app.js.
```

## 5. Conferir no final

- [ ] Abrir o index.html na prévia: aparece a tela sem erro (▤ console vazio)?
- [ ] Cada botão abre a sua parte?
- [ ] Fechar e abrir de novo: os dados continuam?
- [ ] Nada com "replit", "REPL_", "@workspace" no código (🏗️ Preparar confere).
- [ ] 📱 PWA → deixar instalável; 📦 APK ou 🖥️ .exe.
