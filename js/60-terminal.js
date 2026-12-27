/* SK Mapa — 60-terminal.js · ⌨ mini terminal (o mesmo jeito do Um por Um): conversa com o ttyd do Termux ou do PC.
   No Termux:  pkg install ttyd  →  ttyd -W -i 127.0.0.1 -p 7681 bash    (o 📋 copia esse comando) */
(function (M) {
  'use strict';
  let ws = null, aoSair = null;
  const ANSI = /\x1b\[[0-9;?]*[ -/]*[@-~]|\x1b\][^\x07]*\x07|\x1b[()][A-Z0-9]|\r/g;
  function ligar(aoTexto, aoEstado) {
    desligar();
    try { ws = new WebSocket(M.cfg.termUrl || 'ws://127.0.0.1:7681/ws', ['tty']); } catch (e) { aoEstado('❌ ' + e.message); return; }
    ws.binaryType = 'arraybuffer';
    ws.onopen = () => { ws.send(JSON.stringify({ AuthToken: '', columns: 100, rows: 30 })); aoEstado('🟢 ligado'); };
    ws.onmessage = (e) => { const d = typeof e.data === 'string' ? e.data : new TextDecoder().decode(new Uint8Array(e.data)); if (d[0] === '0') aoTexto(d.slice(1).replace(ANSI, '')); };
    ws.onclose = () => { aoEstado('⚪ desligado'); ws = null; };
    ws.onerror = () => aoEstado('❌ não conectou — o ttyd está ligado? (veja o comando em ⚙️)');
  }
  function mandar(cmd) { if (!ws || ws.readyState !== 1) return false; ws.send('0' + cmd + '\r'); return true; }
  function desligar() { try { if (ws) ws.close(); } catch (e) {} ws = null; }
  M.terminal = { ligar, mandar, desligar, ligado: () => !!(ws && ws.readyState === 1) };
})(window.M);
