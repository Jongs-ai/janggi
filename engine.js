// 장기 엔진 워커: Fairy-Stockfish (단일 스레드 빌드). 메시지 {id, cmds:[...]} -> {id, __lines:[...]}
var __lines = [], __queue = [], __ready = false;
var asm = (self.location.search || '').indexOf('asm') >= 0;
self.Module = {
  print: function (l) { __lines.push(l); },
  printErr: function () {},
  onAbort: function (w) { postMessage({ fatal: String(w) }); },
  postRun: [function () {
    __ready = true;
    __job({ id: 0, cmds: ['uci', 'setoption name UCI_Variant value janggimodern', 'isready'] });
    postMessage({ ready: true, asm: asm });
    while (__queue.length) __job(__queue.shift());
  }]
};
function __job(job) {
  __lines = [];
  try {
    for (var i = 0; i < job.cmds.length; i++) Module.ccall('js_command', null, ['string'], [job.cmds[i]]);
  } catch (e) { postMessage({ id: job.id, error: String(e) }); return; }
  if (job.id) postMessage({ id: job.id, lines: __lines });
}
onmessage = function (e) { if (__ready) __job(e.data); else __queue.push(e.data); };
try { importScripts(asm ? 'fsf-asm.js' : 'fsf.js'); }
catch (e) { postMessage({ fatal: String(e) }); }
