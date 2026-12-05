(() => {
  'use strict';

  const PASS = 7;                                   // punti per sbloccare il regalo
  const STORE = 'palla-dtmf-unlocked';
  const SPOTIFY_ALBUM = '5K79FLRUCSysQnVESLcTdb';   // DeBÍ TiRAR MáS FOToS
  const JOKER_SECONDS = 30;

  /*
   * Le domande. `correct` è l'indice della risposta giusta.
   * `koBy` permette un messaggio diverso per una risposta sbagliata specifica.
   * `duel: true` = sfida Palla vs Seba & Ele (fino a 2 punti).
   */
  const Q = [
    {
      cat: '👑 Palla',
      q: 'Riscaldamento. Come ti chiamano gli amici?',
      a: ['Francesca', 'Dottoressa', 'Palla', 'Benita'],
      correct: 2,
      ok: 'Ovvio. Punto regalato, non abituarti.',
      ko: '…davvero? Iniziamo benissimo.',
      koBy: { 3: 'Benita sarebbe stupendo. Ma no: Palla.' },
    },
    {
      cat: '🐰 Benito',
      q: 'Partiamo dalle basi: cosa vuol dire «Debí tirar más fotos»?',
      a: [
        'Dovevo tirare le foto più forte',
        'Avrei dovuto scattare più foto',
        'Ho buttato via troppe foto',
        'Devi tirare fuori le foto del concerto',
      ],
      correct: 1,
      ok: 'Esatto. Tienilo a mente: alla fine c\'è una missione fotografica. 📸',
      ko: 'No! È nostalgia pura: «avrei dovuto scattare più foto».',
    },
    {
      cat: '🐰 Benito',
      q: 'Cosa c\'è sulla copertina dell\'album?',
      a: [
        'Una Vespa parcheggiata a Mergellina',
        'Bad Bunny vestito da coniglio',
        'Un tramonto con una palla da spiaggia',
        'Due sedie di plastica bianche tra i banani',
      ],
      correct: 3,
      ok: 'Sì: le due sedie più famose del 2025. Uguali a quelle di ogni nonna del Sud. 🪑🪑',
      ko: 'No: due sedie di plastica bianche tra i banani. Le stesse che ha ogni nonna del Sud (e di Porto Rico).',
      koBy: { 2: 'La palla sei tu, mica la copertina. Erano due sedie di plastica bianche.' },
    },
    {
      cat: '💙 Napoli',
      q: 'Domanda da ultras. Udine, 4 maggio 2023: chi segna il gol che vale il terzo scudetto?',
      a: ['Raspadori', 'Di Lorenzo', 'Osimhen', 'Kvaratskhelia'],
      correct: 2,
      ok: 'Osimhen, maschera e tutto: tiro di Kvara, respinta di Silvestri, tap-in di Victor. Napoli in festa per una settimana (minimo). 💙',
      ko: 'No! Tiro di Kvara, respinta di Silvestri, tap-in di Osimhen. Da ripassare.',
      koBy: {
        0: 'Raspadori è quello del gol all\'ultimo minuto contro la Juve. A Udine era Osimhen.',
        1: 'Il capitano ha alzato la coppa, ma il gol era di Osimhen.',
        3: 'Quasi! Il tiro era di Kvara, ma la ribattuta in rete è di Osimhen.',
      },
    },
    {
      cat: '🐰 Benito',
      q: 'Prima di diventare Bad Bunny, Benito lavorava…',
      a: [
        'come impacchettatore della spesa in un supermercato',
        'come pizzaiolo',
        'come bagnino a San Juan',
        'come DJ ai matrimoni',
      ],
      correct: 0,
      ok: 'Esatto: insacchettava la spesa e intanto caricava pezzi su SoundCloud. Sogna in grande, Palla.',
      ko: 'No: impacchettava la spesa in un supermercato. Poi è arrivato SoundCloud.',
      koBy: { 1: 'Quello è il sogno tuo, non il suo. Impacchettava la spesa al supermercato.' },
    },
    {
      cat: '⚔️ Sfida',
      duel: true,
      q: 'Qual è il vero nome di Bad Bunny?',
      a: [
        'Bernardo Antonio Ocasio Ruiz',
        'Ramón Benito Martínez Cruz',
        'Benito Antonio Martínez Ocasio',
        'Benito Conejo Rodríguez',
      ],
      correct: 2,
      note: 'Per la cronaca: Benito Antonio Martínez Ocasio.',
    },
    {
      cat: '🐰 Benito',
      q: 'Quale di questi brani NON è in DeBÍ TiRAR MáS FOToS?',
      a: ['BAILE INoLVIDABLE', 'TITÍ ME PREGUNTÓ', 'NUEVAYoL', 'PIToRRO DE COCO'],
      correct: 1,
      ok: 'Brava: «Tití me preguntó» è di «Un Verano Sin Ti» (2022). Vera fan.',
      ko: 'No, quella c\'è eccome! L\'intrusa era «Tití me preguntó», da «Un Verano Sin Ti».',
    },
    {
      cat: '👑 Palla',
      q: 'Al concerto di Bad Bunny, tu dov\'eri?',
      a: [
        'In mezzo alla calca, inzuppata come un babà',
        'Nella casita sul palco, con Benito',
        'A casa, a guardare le storie degli altri',
        'Ai posti VIP, ovviamente 💅',
      ],
      correct: 3,
      ok: 'Ah già, la signora era VIP. Scusi se esistiamo. 💅',
      ko: 'Ma quando mai: eri ai posti VIP. Lo sappiamo tutti, ce l\'hai detto tipo 40 volte. 😌',
      koBy: { 1: 'Ti piacerebbe! Ma no: posti VIP. Che comunque non è poco, eh.' },
    },
    {
      cat: '🐰 Benito',
      q: 'Domanda da fan vera: quante canzoni ci sono in DeBÍ TiRAR MáS FOToS?',
      a: ['15', '22', '17', '13'],
      correct: 2,
      ok: '17, per un\'ora abbondante di musica. Da sapere tutte a memoria entro Capodanno.',
      ko: 'Sono 17. Ripassale tutte: sul vinile non c\'è lo skip.',
    },
    {
      cat: '🎁 Finale',
      q: 'Ultima domanda. Cosa c\'è nel pacchetto? Indizio: è tondo, piatto e gira.',
      a: ['Una pizza margherita', 'Un vinile', 'Un frisbee', 'Una palla (sgonfia)'],
      correct: 1,
      ok: 'Esatto. E non un vinile qualsiasi… 👀',
      ko: 'No: è un vinile. Ma quale? 👀',
      koBy: {
        0: 'Sei napoletana, lo sapevamo. Ma no: è un vinile.',
        3: 'Palla, non tutto parla di te. È un vinile.',
      },
    },
  ];

  const MAX = Q.reduce((s, q) => s + (q.duel ? 2 : 1), 0);
  const LETTERS = ['A', 'B', 'C', 'D'];
  const JUDGES = { seba: 'Sebastiano', ele: 'Eleonora' };

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const st = {
    i: 0, score: 0, results: [], joker: false, jokerTimer: null,
    locked: false, mode: 'solo', theirs: null, tries: 0, votes: {}, busy: false,
  };

  /* ---------- utilità ---------- */

  function show(name) {
    $$('.screen').forEach((s) => { s.hidden = s.dataset.screen !== name; });
    document.body.dataset.screen = name;
    window.scrollTo(0, 0);
  }

  function retrigger(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function remember() { try { localStorage.setItem(STORE, '1'); } catch (e) { /* ok */ } }
  function remembered() { try { return localStorage.getItem(STORE) === '1'; } catch (e) { return false; } }

  /* ---------- coriandoli ---------- */

  const Confetti = (() => {
    const cv = $('#confetti');
    const c = cv.getContext('2d');
    const colors = ['#ffc93c', '#12a0d7', '#ff5fa2', '#3fa66a', '#fffdf8', '#e4002b'];
    const emoji = ['🔥', '💙', '🐰', '💿', '⚽'];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let parts = [], raf = null, W = 0, H = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function burst(n = 150) {
      resize();
      if (reduce) n = Math.round(n / 4);
      for (let k = 0; k < n; k++) {
        parts.push({
          x: W / 2 + (Math.random() - 0.5) * 120,
          y: H * 0.38,
          vx: (Math.random() - 0.5) * 14,
          vy: -Math.random() * 13 - 4,
          r: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          w: 6 + Math.random() * 6,
          h: 8 + Math.random() * 10,
          color: colors[k % colors.length],
          emoji: Math.random() < 0.1 ? emoji[k % emoji.length] : null,
        });
      }
      if (!raf) raf = requestAnimationFrame(loop);
    }

    function loop() {
      c.clearRect(0, 0, W, H);
      parts.forEach((p) => {
        p.vy += 0.3; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.r);
        if (p.emoji) {
          c.font = '22px system-ui';
          c.fillText(p.emoji, -11, 8);
        } else {
          c.fillStyle = p.color;
          c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        c.restore();
      });
      parts = parts.filter((p) => p.y < H + 40);
      if (parts.length) {
        raf = requestAnimationFrame(loop);
      } else {
        c.clearRect(0, 0, W, H);
        raf = null;
      }
    }

    return { burst };
  })();

  /* ---------- quiz ---------- */

  function renderDots() {
    const box = $('#q-dots');
    box.innerHTML = '';
    Q.forEach((_, k) => {
      const d = document.createElement('span');
      if (k < st.i || (k === st.i && st.results[k] !== undefined)) d.className = st.results[k] ? 'ok' : 'ko';
      else if (k === st.i) d.className = 'cur';
      box.appendChild(d);
    });
  }

  function renderQuestion(mode) {
    const q = Q[st.i];
    st.mode = mode;
    st.locked = false;
    stopJoker();
    show('quiz');

    $('#q-num').textContent = `${st.i + 1}/${Q.length}`;
    $('#q-score').textContent = st.score;
    renderDots();
    $('#q-cat').textContent = q.cat;
    $('#q-text').textContent = q.q;

    const who = $('#q-who');
    who.hidden = mode === 'solo';
    who.textContent = mode === 'duel-them'
      ? '🙈 Rispondono Seba & Ele. Palla, non guardare!'
      : '👑 Ora tocca a Palla';

    const box = $('#q-answers');
    box.innerHTML = '';
    q.a.forEach((txt, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'answer';
      b.innerHTML = '<span class="letter"></span><span class="txt"></span>';
      b.querySelector('.letter').textContent = LETTERS[k];
      b.querySelector('.txt').textContent = txt;
      b.addEventListener('click', () => onAnswer(k, b));
      box.appendChild(b);
    });

    $('#feedback').hidden = true;
    $('#next').hidden = true;
    $('#joker-banner').hidden = true;

    const jb = $('#joker');
    jb.hidden = mode !== 'solo';
    jb.disabled = st.joker;
    jb.textContent = st.joker ? '📞 Jolly già usato' : '📞 Chiedi a Seba & Ele';
  }

  function onAnswer(k, btn) {
    if (st.locked) return;
    st.locked = true;
    const q = Q[st.i];
    const buttons = $$('#q-answers .answer');

    // Sfida, fase 1: Seba & Ele rispondono in segreto
    if (st.mode === 'duel-them') {
      st.theirs = k;
      btn.classList.add('picked');
      buttons.forEach((b) => { b.disabled = true; });
      Beat.sfx.tick();
      setTimeout(() => show('handoff-back'), 450);
      return;
    }

    stopJoker();
    buttons.forEach((b) => { b.disabled = true; });
    const right = k === q.correct;
    buttons[q.correct].classList.add('correct');
    if (!right) btn.classList.add('wrong');

    let gained = right ? 1 : 0;
    let title, msg;

    if (st.mode === 'duel-palla') {
      const theyRight = st.theirs === q.correct;
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = k === st.theirs ? '👑 Palla + Seba & Ele' : 'Seba & Ele';
      buttons[st.theirs].appendChild(tag);
      if (k !== st.theirs) {
        const mine = document.createElement('span');
        mine.className = 'tag';
        mine.textContent = '👑 Palla';
        btn.appendChild(mine);
      }
      if (right && !theyRight) {
        gained = 2;
        title = '¡WEPA! +2';
        msg = 'Tu giusto, Seba & Ele sbagliato. Umiliati. 💅';
      } else if (right) {
        title = '¡WEPA! +1';
        msg = 'Pareggio: anche Seba & Ele lo sapevano. Più preparati del previsto.';
      } else if (theyRight) {
        title = 'AY, BENDITO… +0';
        msg = 'Seba & Ele ti hanno battuta. Questo resterà agli atti.';
      } else {
        title = 'AY, BENDITO… +0';
        msg = 'Sbagliato tutti e tre. Vergogna collettiva.';
      }
      msg += ' ' + q.note;
    } else {
      title = right ? '¡WEPA! +1' : 'AY, BENDITO…';
      msg = right ? q.ok : ((q.koBy && q.koBy[k]) || q.ko);
    }

    st.score += gained;
    st.results[st.i] = gained > 0;

    if (right) Beat.sfx.correct();
    else {
      Beat.sfx.wrong();
      if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
    }

    const fb = $('#feedback');
    fb.className = 'feedback ' + (right ? 'ok' : 'ko');
    $('#fb-title').textContent = title;
    $('#fb-msg').textContent = msg;
    fb.hidden = false;

    $('#q-score').textContent = st.score;
    if (gained) retrigger($('#score-pill'), 'bump');
    renderDots();

    $('#joker').hidden = true;
    const nx = $('#next');
    nx.textContent = st.i === Q.length - 1 ? 'Vediamo il punteggio 🥁' : 'Avanti →';
    nx.hidden = false;
    setTimeout(() => nx.scrollIntoView({ behavior: 'smooth', block: 'end' }), 80);
  }

  function next() {
    st.i += 1;
    if (st.i >= Q.length) { finish(); return; }
    if (Q[st.i].duel) show('handoff-duel');
    else renderQuestion('solo');
  }

  /* ---------- jolly: chiedi a Seba & Ele ---------- */

  function useJoker() {
    if (st.joker || st.locked) return;
    st.joker = true;
    const jb = $('#joker');
    jb.disabled = true;
    jb.textContent = '📞 Jolly usato';
    Beat.sfx.ring();

    let left = JOKER_SECONDS;
    $('#jk-title').textContent = '📞 Seba & Ele in linea: mostragli la domanda!';
    const bar = $('#jk-bar');
    bar.style.transition = 'none';
    bar.style.transform = 'scaleX(1)';
    void bar.offsetWidth;
    bar.style.transition = '';
    $('#jk-time').textContent = left + 's';
    $('#joker-banner').hidden = false;

    st.jokerTimer = setInterval(() => {
      left -= 1;
      $('#jk-time').textContent = left + 's';
      bar.style.transform = `scaleX(${left / JOKER_SECONDS})`;
      if (left === JOKER_SECONDS - 3) eliminateOne();
      if (left <= 0) {
        stopJoker();
        $('#jk-title').textContent = '⏰ Tempo scaduto! Ora decidi tu, Palla.';
      }
    }, 1000);
  }

  function eliminateOne() {
    if (st.locked) return;
    const q = Q[st.i];
    const buttons = $$('#q-answers .answer');
    const wrong = buttons.map((_, k) => k).filter((k) => k !== q.correct && !buttons[k].disabled);
    if (!wrong.length) return;
    const b = buttons[wrong[Math.floor(Math.random() * wrong.length)]];
    b.disabled = true;
    b.classList.add('eliminated');
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = '❌ Seba & Ele: «questa no»';
    b.appendChild(tag);
    Beat.sfx.tick();
  }

  function stopJoker() {
    clearInterval(st.jokerTimer);
    st.jokerTimer = null;
  }

  /* ---------- punteggio ---------- */

  async function finish() {
    show('result');
    $('#res-title').textContent = '🥁 Calcolo il punteggio…';
    $('#res-max').textContent = `su ${MAX}`;
    const num = $('#res-num');
    num.textContent = '0';
    Beat.sfx.drumroll(1.6);
    const per = 1500 / Math.max(st.score, 1);
    for (let n = 1; n <= st.score; n++) {
      await sleep(per);
      num.textContent = n;
      retrigger(num, 'pop');
    }
    await sleep(st.score ? 350 : 1700);
    if (st.score >= PASS) win('quiz');
    else fail();
  }

  function fail() {
    show('fail');
    $('#fail-score').textContent = `${st.score} punt${st.score === 1 ? 'o' : 'i'} su ${MAX}. Ne servivano ${PASS}.`;
    Beat.sfx.wrong();
  }

  function win(via) {
    remember();
    show('win');
    const title = $('#win-title');
    const msg = $('#win-msg');
    if (via === 'perreo') {
      title.textContent = 'PeRReO APRoBADO 🔥';
      msg.textContent = 'La giuria ha parlato all\'unanimità. Il regalo è tuo.';
    } else if (via === 'pity') {
      title.textContent = 'SBLoCCaTO (PeR PiETÀ) 🫠';
      msg.textContent = 'Seba & Ele sono irremovibili, ma il tuo Secret Santa ha un cuore. Regalo sbloccato per sfinimento.';
    } else if (st.score === MAX) {
      title.textContent = '¡WePA! PeRFeTTO 🏆';
      msg.textContent = `${st.score} su ${MAX}. Punteggio pieno. Benito ti adotterebbe.`;
    } else {
      title.textContent = '¡WePA! SBLoCCaTO';
      msg.textContent = `${st.score} punti su ${MAX}, ne servivano ${PASS}. Brava Palla.`;
    }
    Beat.setMode('chill');
    if (!Beat.isRunning()) Beat.start();
    Beat.sfx.airhorn();
    Confetti.burst(160);
  }

  /* ---------- prova di riserva: perreo ---------- */

  function perreoReady() {
    st.busy = false;
    $('#pr-ready').hidden = false;
    $('#pr-live').hidden = true;
    $('#go').disabled = false;
    show('perreo');
  }

  async function perreoGo() {
    if (st.busy) return;
    st.busy = true;
    $('#go').disabled = true;
    $('#pr-ready').hidden = true;
    $('#pr-live').hidden = false;
    const big = $('#pr-big');
    const sub = $('#pr-sub');

    Beat.setMode('chill');
    Beat.start();
    sub.textContent = 'Preparati…';
    for (const n of [3, 2, 1]) {
      big.textContent = n;
      retrigger(big, 'pop');
      Beat.sfx.beep(660, 0.15, 0.2);
      await sleep(1000);
    }

    Beat.setMode('perreo');
    Beat.sfx.airhorn();
    document.documentElement.style.setProperty('--beat', (60 / 100) + 's');
    document.body.classList.add('strobe');
    sub.textContent = '¡PeRReO! ¡PeRReO!';
    if (navigator.vibrate) navigator.vibrate(200);

    const end = Date.now() + 10000;
    let shown = null;
    while (Date.now() < end) {
      const left = Math.ceil((end - Date.now()) / 1000);
      if (left !== shown) {
        shown = left;
        big.textContent = left;
        retrigger(big, 'pop');
      }
      await sleep(80);
    }

    document.body.classList.remove('strobe');
    Beat.sfx.airhorn();
    Beat.setMode('chill');
    big.textContent = '✋';
    sub.textContent = 'STOP! Ora la giuria.';
    await sleep(1500);
    juryOpen();
  }

  function juryOpen() {
    st.votes = {};
    $$('.vote').forEach((b) => { b.classList.remove('on'); b.disabled = false; });
    $('#jury-verdict').hidden = true;
    show('jury');
  }

  function vote(judge, v, btn) {
    if (st.votes.seba && st.votes.ele) return;
    st.votes[judge] = v;
    btn.closest('.votes').querySelectorAll('.vote').forEach((b) => b.classList.toggle('on', b === btn));
    Beat.sfx.tick();
    if (st.votes.seba && st.votes.ele) setTimeout(verdict, 600);
  }

  function verdict() {
    $$('.vote').forEach((b) => { b.disabled = true; });
    if (st.votes.seba === 'yes' && st.votes.ele === 'yes') { win('perreo'); return; }

    st.tries += 1;
    if (st.tries >= 3) { win('pity'); return; }

    const no = Object.keys(JUDGES).filter((j) => st.votes[j] === 'no').map((j) => JUDGES[j]);
    const who = no.length === 2 ? 'da entrambi' : `da ${no[0]}`;
    const lines = [
      `Bocciata ${who}. 🥶 Più bacino, meno vergogna. Altri 10 secondi.`,
      `Ancora bocciata ${who}?! Ultima possibilità, giuro. Dacci dentro.`,
    ];
    $('#jv-msg').textContent = lines[Math.min(st.tries - 1, lines.length - 1)];
    $('#jury-verdict').hidden = false;
    Beat.sfx.wrong();
    setTimeout(() => $('#jury-verdict').scrollIntoView({ behavior: 'smooth', block: 'end' }), 80);
  }

  /* ---------- sorpresa ---------- */

  function reveal() {
    show('reveal');
    Beat.stop(2.5);
    Confetti.burst(90);
    const slot = $('#spotify');
    if (!slot.dataset.loaded) {
      const f = document.createElement('iframe');
      f.src = `https://open.spotify.com/embed/album/${SPOTIFY_ALBUM}?utm_source=generator`;
      f.height = '352';
      f.loading = 'lazy';
      f.title = 'DeBÍ TiRAR MáS FOToS su Spotify';
      f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
      slot.appendChild(f);
      slot.dataset.loaded = '1';
    }
  }

  function restart() {
    stopJoker();
    Object.assign(st, { i: 0, score: 0, results: [], joker: false, locked: false, theirs: null, tries: 0, votes: {}, busy: false });
    Beat.setMode('chill');
    Beat.start();
    renderQuestion('solo');
  }

  /* ---------- collegamenti ---------- */

  function bind(id, fn) { $(id).addEventListener('click', fn); }

  bind('#start', () => { Beat.start(); renderQuestion('solo'); });
  bind('#to-reveal', reveal);
  bind('#next', next);
  bind('#joker', useJoker);
  bind('#duel-start', () => renderQuestion('duel-them'));
  bind('#duel-back', () => renderQuestion('duel-palla'));
  bind('#accept', perreoReady);
  bind('#retry', restart);
  bind('#go', perreoGo);
  bind('#again', perreoReady);
  bind('#opened', reveal);
  bind('#replay', restart);

  $$('.judge').forEach((card) => {
    card.querySelectorAll('.vote').forEach((b) => {
      b.addEventListener('click', () => vote(card.dataset.judge, b.dataset.v, b));
    });
  });

  bind('#mute', () => {
    const m = !Beat.isMuted();
    Beat.setMuted(m);
    const btn = $('#mute');
    btn.textContent = m ? '🔇' : '🔊';
    btn.setAttribute('aria-pressed', String(m));
  });

  if (remembered()) $('#intro-back').hidden = false;
})();
