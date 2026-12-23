// Layout da mesa: monta os chips, a gaveta e a barra, e muda para lá os controles que já existem (os ids e as funções continuam os mesmos).
(() => {
  const $ = id => document.getElementById(id), B = document.body, sem = /[#&]ui=0/.test(location.hash);
  const el = (t, o = {}, ...k) => { const e = document.createElement(t); for (const a in o) if (a === 'on') e.onclick = o.on; else if (a in e && a !== 'class') e[a] = o[a]; else e.setAttribute(a, o[a]); e.append(...k.filter(Boolean)); return e; };
  const ic = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 20 20'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`; return s; };
  const G = { menu: 'M3 5.5h14M3 10h14M3 14.5h14', fecha: 'M5 5l10 10M15 5L5 15', olho: 'M2 10s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5zM10 7.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z', mapa: 'M3 5l4.5-1.6 5 2L17 3.8V15l-4.500 1.600-5-2L3 16.200zM7.500 3.400v11.200M12.500 5.400v11.200', sol: 'M10 6.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM10 2v1.600M10 16.400V18M2 10h1.600M16.400 10H18M4.300 4.300l1.200 1.200M14.500 14.500l1.200 1.200M4.300 15.700l1.200-1.200M14.500 5.500l1.200-1.200', lua: 'M15.500 12.300A6.500 6.500 0 0 1 7.700 4.500a6.500 6.500 0 1 0 7.800 7.800z', nublado: 'M6 15h8.500a3 3 0 0 0 .3-6A4.500 4.500 0 0 0 6.200 8 3.500 3.500 0 0 0 6 15z', chuva: 'M6 12h8.500a3 3 0 0 0 .3-6A4.500 4.500 0 0 0 6.200 5 3.500 3.500 0 0 0 6 12zM7 14.500l-1 2.500M10.500 14.500l-1 2.500M14 14.500l-1 2.500', tempestade: 'M6 11h8.500a3 3 0 0 0 .3-6A4.500 4.500 0 0 0 6.200 4 3.500 3.500 0 0 0 6 11zM11 11.500l-2.500 3.500h3L9 18.500', neve: 'M10 2.500v15M3.500 6.200l13 7.600M16.500 6.200l-13 7.600M8 3.500l2 2 2-2M8 16.500l2-2 2 2', neblina: 'M3 6.500h11M6 10h11M3 13.500h9M15 13.500h2' };
  const mem = (() => { try { return JSON.parse(localStorage.getItem('mvila:hud') || '{}') || {}; } catch (e) { return {}; } })(), grava = () => { try { localStorage.setItem('mvila:hud', JSON.stringify(mem)); } catch (e) {} };
  const digita = e => /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '');

  // ---------- chips de cima ----------
  const bMenu = el('button', { type: 'button', class: 'hBt', id: 'hMenu', title: 'Ferramentas (G)', 'aria-label': 'Ferramentas', 'aria-expanded': 'false', 'aria-controls': 'tl', on: () => gaveta() }, ic(G.menu));
  const tempoIc = el('span', { id: 'hClima' }), bHora = el('button', { type: 'button', class: 'hBt', id: 'hHora', title: 'Hora, clima e lugar', 'aria-expanded': 'false', on: () => pop('hTempo') }, tempoIc, $('clock'), $('lugar'));
  B.append(el('div', { id: 'hTopo', class: 'ui' }, bMenu, bHora, $('tatLiga')));
  const cara = el('canvas', { width: 32, height: 32 }), olho = el('span', { class: 'olho' }, ic(G.olho)), quem = el('b', {}, 'Câmera livre'), vit = el('span', { class: 'hBarra vit' }, el('i')), cha = el('span', { class: 'hBarra cha' }, el('i'));
  B.append(el('div', { id: 'hEu', class: 'ui' }, el('button', { type: 'button', class: 'hBt', id: 'hQuemBt', title: 'Personagem', 'aria-expanded': 'false', on: () => pop('hQuem') }, olho, cara, el('span', { class: 'tx' }, quem, vit, cha))));

  // ---------- balões ----------
  B.append(el('div', { id: 'hTempo', class: 'hPop', hidden: true, role: 'group', 'aria-label': 'Hora, clima e lugar' }, $('phase'), $('tempo'), $('tempoMestre'), $('tprow'), $('lugarrow')));
  for (const [r, n] of [[$('tempo').querySelector('.lbl'), 'Relógio'], [$('tprow').querySelector('.lbl'), 'Clima']]) if (r) r.textContent = n;
  { const q = $('tempo').querySelector('[data-sp="0"]'); if (q) { q.setAttribute('aria-label', 'Pausar'); q.title = 'Pausar'; q.replaceChildren(ic('M7 4.500v11M13 4.500v11')); } }
  const num = el('p', { class: 'hNum' }), dono = { hTempo: bHora, hQuem: $('hQuemBt') };
  B.append(el('div', { id: 'hQuem', class: 'hPop', hidden: true, role: 'group', 'aria-label': 'Personagem' }, num, $('chars'), el('div', { class: 'hLin' }, el('button', { type: 'button', on: () => { pop(); $('persBtn').click(); } }, 'Ficha'), el('button', { type: 'button', on: () => { pop(); $('tecBtn').click(); } }, 'Técnicas'))));
  function pop(id) { for (const k in dono) { const v = k === id && $(k).hidden; $(k).hidden = !v; dono[k].setAttribute('aria-expanded', v); } }
  addEventListener('pointerdown', e => { if (!e.target.closest('.hPop,#hHora,#hQuemBt')) pop(); if (!e.target.closest('#acoes')) mais(false); }, true);

  // ---------- avisos e combate ----------
  B.append(el('div', { id: 'hEsq' }, $('vgAviso'), $('clAviso'), $('combate')));
  { const av = $('clAviso'); let t = 0, ult = ''; const abre = s => { av.classList.add('aberto'); clearTimeout(t); t = setTimeout(() => av.classList.remove('aberto'), s); };
    new MutationObserver(() => { const x = av.hidden ? '' : av.textContent; if (x !== ult) { ult = x; if (x) abre(7000); } }).observe(av, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    av.onclick = () => av.classList.contains('aberto') ? av.classList.remove('aberto') : abre(20000); av.title = 'Regras deste lugar: toque para abrir'; }
  $('vgAviso').title = 'Abrir a viagem'; $('vgAviso').onclick = () => { if (grupos.viagem.hidden) $('mdBtn').click(); else { gaveta(true); grupos.viagem.open = true; } };

  // o painel de combate dobra pelo título; no modo tático ele já começa dobrado, porque a ordem da rodada está no topo
  { const cb = $('combate'), cab = cb.querySelector('.cbh'), dobra = v => { cb.classList.toggle('dobra', v); cab.setAttribute('aria-expanded', !v); }; cab.tabIndex = 0; cab.setAttribute('role', 'button'); cab.title = 'Abrir ou recolher o combate'; dobra(false);
    cab.onclick = () => dobra(!cb.classList.contains('dobra')); cab.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); cab.click(); } };
    let era = false; new MutationObserver(() => { const v = B.classList.contains('tatico'); if (v !== era) { era = v; dobra(v); } }).observe(B, { attributes: true, attributeFilter: ['class'] }); }

  // ---------- gaveta ----------
  const tl = $('tl'), corpo = el('div', { id: 'hGc' }), pe = el('div', { id: 'hGp' }, $('net'), $('peers')), grupos = {};
  tl.setAttribute('aria-label', 'Ferramentas'); tl.setAttribute('role', 'dialog');
  const bot = (b, d, k) => { if (d && !b.querySelector('svg')) b.prepend(ic(d)); if (k) b.append(el('kbd', {}, k)); return b; };
  const sec = (t, ...k) => el('section', {}, el('h3', {}, t), ...k);
  const grupo = (id, t, ...linhas) => { const d = el('details', { class: 'hGr' + (linhas.length === 1 ? ' um' : '') }, el('summary', {}, t), el('div', {}, ...linhas)); d.name = 'hGrupo'; d.linhas = linhas; return grupos[id] = d; };
  const bMapa = el('button', { type: 'button', on: () => mini() }, 'Minimapa'), auto = el('input', { type: 'checkbox', id: 'hAuto' });
  auto.checked = mem.auto === undefined ? !matchMedia('(pointer:coarse)').matches : mem.auto; auto.onchange = () => { mem.auto = auto.checked; grava(); acorda(); };
  const mestre = sec('Mestre', grupo('viagem', 'Viagem', $('vgrow')), grupo('aqui', 'Neste lugar', $('dgrow'), $('clrow'), $('mrrow')), grupo('combate', 'Combate', $('cbrow')), grupo('cena', 'Montar a cena', $('nvrow')), grupo('descanso', 'Descanso', $('dsrow')), grupo('genjutsu', 'Genjutsu', $('gjrow')), grupo('mesa', 'Mesa e jogadores', $('gmrow'), $('solorow')));
  const teclas = el('dl', { id: 'hTeclas' }); for (const [a, b] of [['Clique', 'andar até o ponto'], ['Arrastar', 'olhar em volta'], ['Dois cliques', 'abrir a ficha de alguém'], ['Q e E', 'girar a câmera'], ['Roda, + e −', 'zoom'], ['Espaço', 'voltar ao personagem'], ['1 a 6', 'trocar de personagem'], ['0', 'câmera livre na mesa'], ['F, T, L, R', 'ficha, técnicas, livro e dados'], ['G', 'ferramentas'], ['M', 'minimapa'], ['H', 'esconder tudo']]) teclas.append(el('dt', {}, a), el('dd', {}, b));
  const tada = $('tada'), kino = $('kino'), usados = [...tl.childNodes], cam = el('div', { class: 'hCam' }, $('zout'), $('zin'), $('giraE'), $('giraD'));
  corpo.append(
    sec('Personagem', el('div', { class: 'hGrade' }, bot($('persBtn'), 0, 'F'), bot($('livroBtn'), 0, 'L'), bot($('diBtn'), 'M5 3h10v14H5zM8 7h4M8 10h4'), bot($('msBtn'), 'M4 4h12v9H4zM10 13v4M7 7h6'), bot($('ljBtn'), 'M4 8l1-4h10l1 4M4 8h12v8H4zM8 16v-4h4v4'))),
    sec('Mapas', el('div', { class: 'hGrade' }, bot($('aldBtn'), 'M3 9l7-5 7 5M5 8v8h10V8M9 16v-4h2v4'), bot($('mdBtn'), G.mapa), bot($('exBtn'), 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12.800 7.200l-1.800 3.800-3.800 1.800 1.800-3.800z'), bot(bMapa, 'M3 4h14v12H3zM11 10h6v6', 'M'))), mestre,
    sec('Som', $('somRow')),
    sec('Tela', cam, el('label', { class: 'chk' }, auto, el('span', {}, 'Recuar os controles quando parados')), el('div', { class: 'hGrade', style: 'margin-top:10px' }, bot(el('button', { type: 'button', on: () => { gaveta(false); limpa(true); } }, 'Esconder tudo'), 0, 'H'), $('menuBtn')), el('details', { class: 'hGr', style: 'margin-top:8px' }, el('summary', {}, 'Teclas e cliques'), el('div', {}, teclas))));
  for (const n of usados) if (n.parentNode === tl) n.remove();
  tl.append(el('header', { id: 'hGt' }, el('h2', {}, 'Ferramentas'), el('button', { type: 'button', class: 'hBt', 'aria-label': 'Fechar', on: () => gaveta(false) }, ic(G.fecha))), corpo, pe);
  B.append(el('button', { id: 'hFundo', type: 'button', tabIndex: -1, 'aria-hidden': 'true', on: () => gaveta(false) }));
  function gaveta(v) { v = v === undefined ? !B.classList.contains('gaveta') : v; if (v) { pop(); mais(false); ve(); } B.classList.toggle('gaveta', v); bMenu.setAttribute('aria-expanded', v); if (!v && tl.contains(document.activeElement)) bMenu.focus(); }
  // só mostra o grupo que tem algo para fazer agora
  const visivel = r => r && r.style.display !== 'none' && !r.hidden;
  function ve() { for (const k in grupos) { const g = grupos[k], v = g.linhas.some(visivel); if (g.hidden === v) g.hidden = !v; } mestre.hidden = Object.values(grupos).every(g => g.hidden); grupos.viagem.classList.add('agora'); grupos.aqui.classList.add('agora'); }
  { const o = new MutationObserver(ve); for (const k in grupos) for (const r of grupos[k].linhas) o.observe(r, { attributes: true, attributeFilter: ['style', 'hidden'] }); ve(); }
  // abrir um painel pela gaveta fecha a gaveta
  tl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && (b.parentNode.classList.contains('hGrade') && b !== bMapa || ['czBtn', 'nvBtn', 'nvNota', 'nvPing', 'nvRegua', 'inBtn', 'npcAdd', 'npcAddOc', 'cbIniciar', 'dsCurto', 'dsLongo', 'convidar', 'criar', 'clMir', 'vgCoz'].includes(b.id))) setTimeout(() => gaveta(false), 0); });

  // ---------- barra de ações ----------
  const ac = $('acoes'), cx = el('div', { id: 'acMais', hidden: true }), bMais = el('button', { type: 'button', id: 'acMaisBt', title: 'Mais ações', 'aria-expanded': 'false', on: () => mais() }, el('i', {}, '⋯'), el('span', {}, 'Mais'));
  const rot = (b, k) => { const t = b.textContent.trim(); b.textContent = ''; b.append(el('i', {}, k), el('span', {}, t)); return b; };
  cx.append(...['acShun', 'acBun', 'acHira', 'acInvoc', 'acVoar', 'acDef', 'acProc', 'acArm', 'acPing', 'acRegua', 'acEmote'].map($), rot(tada, '水'), rot(kino, '壁')); tada.title = 'Andar sobre a água'; kino.title = 'Subir paredões e encostas';
  ac.append(bMais, cx);
  for (const id of ['acLevantar', 'acPesca', 'acColhe', 'acAreia', 'acLuz']) $(id).classList.add('chama');      // só existem quando dá para usar
  function mais(v) { v = v === undefined ? cx.hidden : v; if (v && !$('acMenu').hidden) { const a = ac.querySelector('#acFerr.on'); if (a) a.click(); } cx.hidden = !v; bMais.setAttribute('aria-expanded', v); bMais.classList.toggle('on', v); }
  cx.addEventListener('click', e => { if (e.target.closest('button') && !e.target.closest('#tada,#kino,#acDef')) setTimeout(() => mais(false), 0); });
  // no combate, defesa e Shunshin vêm para a barra
  function barra() { const M = window.MESA_HUD, luta = !!(M && M.combate()); if (luta === barra.v) return; barra.v = luta; for (const id of ['acShun', 'acDef']) if (luta) ac.insertBefore($(id), bMais); else cx.prepend($(id)); B.classList.toggle('hLuta', luta); }

  // ---------- canto de baixo ----------
  const bMini = el('button', { type: 'button', class: 'hBt', id: 'hMini', title: 'Minimapa (M)', 'aria-label': 'Minimapa', 'aria-expanded': 'false', on: () => mini() }, ic(G.mapa));
  $('tecBtn').setAttribute('aria-label', 'Técnicas'); $('dadosBtn').setAttribute('aria-label', 'Dados');
  B.append(el('div', { id: 'hCanto' }, $('tecBtn'), $('dadosBtn'), bMini), el('button', { type: 'button', id: 'hVolta', on: () => limpa(false) }, 'Mostrar controles'));
  function mini(v) { v = v === undefined ? !B.classList.contains('minimapa') : v; B.classList.toggle('minimapa', v); bMini.setAttribute('aria-expanded', v); mem.mini = v; grava(); }
  mini(!!mem.mini);

  // ---------- um painel de cada vez ----------
  const fecha = { dados: () => $('dadosBtn').click(), tecnicas: () => $('tecBtn').click(), nevoa: () => $('nvFecha').click(), descanso: () => $('dsFecha').click(), diario: () => $('diFecha').click(), missoes: () => $('msFecha').click(), mundo: () => $('mdFecha').click(), loja: () => $('ljFecha').click(), compor: () => { const x = $('compor').querySelector('.czCab .x'); if (x) x.click(); } };
  { const era = {}; for (const k in fecha) { era[k] = $(k).hidden; new MutationObserver(() => { const h = $(k).hidden; if (h === era[k]) return; era[k] = h; if (!h) { pop(); for (const o in fecha) if (o !== k && !$(o).hidden) fecha[o](); } }).observe($(k), { attributes: true, attributeFilter: ['hidden'] }); } }

  // ---------- sossego ----------
  let tQ = 0; const ocupado = () => B.classList.contains('gaveta') || !cx.hidden || Object.keys(dono).some(k => !$(k).hidden) || ['#hTopo', '#hEu', '#acoes', '#hCanto'].some(s => document.querySelector(s + ':hover'));
  function acorda() { if (B.classList.contains('quieto')) B.classList.remove('quieto'); clearTimeout(tQ); if (auto.checked) tQ = setTimeout(() => ocupado() ? acorda() : B.classList.add('quieto'), 6000); }
  for (const e of ['pointermove', 'pointerdown', 'keydown', 'wheel']) addEventListener(e, acorda, { passive: true, capture: true }); acorda();
  function limpa(v) { v = v === undefined ? !B.classList.contains('limpo') : v; pop(); mais(false); B.classList.toggle('limpo', v); }
  if (sem) { B.classList.add('limpo', 'semVolta'); }
  addEventListener('keydown', e => { if (digita(e) || e.ctrlKey || e.metaKey || e.altKey || B.classList.contains('emTitulo')) return; const k = e.key.toLowerCase(); if (k === 'g') gaveta(); else if (k === 'h') limpa(); else if (k === 'escape') { gaveta(false); pop(); mais(false); } });

  // ---------- quem eu sou, a cada meio segundo ----------
  let chave = '';
  function eu() { const M = window.MESA_HUD; if (!M) return; barra(); const cl = M.ceu(); if (tempoIc.dataset.k !== cl) { tempoIc.dataset.k = cl; tempoIc.replaceChildren(ic(G[cl] || G.sol)); }
    const p = M.eu(), k = JSON.stringify(p) + M.versao(); if (k === chave) return; chave = k; cara.style.display = p ? '' : 'none'; olho.style.display = p ? 'none' : ''; quem.textContent = p ? p.nome : 'Câmera livre'; vit.style.display = cha.style.display = p && p.vitM ? '' : 'none'; num.textContent = '';
    if (p) { const o = $('chars').querySelector(`canvas[data-c="${p.c}"]`), x = cara.getContext('2d'); x.clearRect(0, 0, 32, 32); x.imageSmoothingEnabled = false; if (o) x.drawImage(o, o.width * .22, o.height * .02, o.width * .56, o.height * .56, 0, 0, 32, 32); if (p.vitM) { const f = (a, b) => Math.max(0, Math.min(1, a / (b || 1))); vit.firstChild.style.setProperty('--v', f(p.vit, p.vitM)); cha.firstChild.style.setProperty('--v', f(p.cha, p.chaM)); vit.classList.toggle('baixo', p.vit / p.vitM < .3); $('hQuemBt').title = `${p.nome} · Vitalidade ${p.vit}/${p.vitM} · Chakra ${p.cha}/${p.chaM}`; num.append(el('span', {}, 'Vitalidade ', el('b', {}, `${p.vit}/${p.vitM}`)), el('span', {}, 'Chakra ', el('b', {}, `${p.cha}/${p.chaM}`))); } } else $('hQuemBt').title = 'Escolher personagem'; }
  setInterval(eu, 500);
  window.HUD = { mini, gaveta, limpa };
})();
