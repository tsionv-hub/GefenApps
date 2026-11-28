// Memory + Trivia: each pair is a question card and an answer (picture) card.
// After flipping two cards the player must say "pair" or "not a pair".
// A wrong call counts as a mistake; MAX_MISTAKES mistakes and you're out.

(() => {
  // ---- Settings (easy to change) ----
  const MAX_MISTAKES = 3;
  const EXTRA_TURN_ON_PAIR = true;   // a correct pair lets you play again
  const MIN_PAIRS = 2;
  const MAX_PAIRS = Math.min(16, CARD_PAIRS.length);
  const DEFAULT_PAIRS = 10;
  const CHEERS = ['כל הכבוד!', 'אלופים!', 'מדהים!', 'יש!', 'וואו!', 'איזה זיכרון!', 'גאונים!', 'בול!', 'מושלם!', 'פצצה!'];
  const CHEER_EMOJIS = ['🎉', '🏆', '🌟', '🥳', '👏', '💪', '🚀'];
  const PLAYER_COLORS = ['#e5484d', '#2b59c3', '#2fb344', '#9b4dca'];
  const DIE_FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

  // ---- State ----
  let players = [];      // { name, color, rolls: [], pairs: 0, mistakes: 0, out: false }
  let order = [];        // player indexes in turn order
  let turnPos = 0;       // position inside `order`
  let deck = [];         // { pairId, kind: 'q'|'a', flipped, takenBy }
  let picked = [];       // indexes of the (up to 2) cards flipped this turn
  let busy = false;      // blocks clicks during animations

  const $ = (id) => document.getElementById(id);
  const rand = (n) => Math.floor(Math.random() * n);

  function show(screenId) {
    for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== screenId;
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // ================= 1. Setup =================
  let playerCount = 2;
  const savedNames = ['', '', '', ''];

  function renderNameInputs() {
    const box = $('name-inputs');
    box.innerHTML = '';
    for (let i = 0; i < playerCount; i++) {
      const input = document.createElement('input');
      input.placeholder = `שחקן ${i + 1}`;
      input.value = savedNames[i];
      input.maxLength = 14;
      input.style.setProperty('--c', PLAYER_COLORS[i]);
      input.addEventListener('input', () => { savedNames[i] = input.value; });
      box.appendChild(input);
    }
  }

  $('player-count').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    playerCount = Number(btn.dataset.count);
    for (const b of $('player-count').children) b.classList.toggle('selected', b === btn);
    renderNameInputs();
  });

  let pairCount = DEFAULT_PAIRS;
  function renderPairCount() {
    $('pairs-value').textContent = pairCount;
    $('pairs-minus').disabled = pairCount <= MIN_PAIRS;
    $('pairs-plus').disabled = pairCount >= MAX_PAIRS;
  }
  $('pairs-plus').addEventListener('click', () => { pairCount = Math.min(MAX_PAIRS, pairCount + 1); renderPairCount(); });
  $('pairs-minus').addEventListener('click', () => { pairCount = Math.max(MIN_PAIRS, pairCount - 1); renderPairCount(); });

  $('to-dice').addEventListener('click', () => {
    players = [];
    for (let i = 0; i < playerCount; i++) {
      players.push({
        name: savedNames[i].trim() || `שחקן ${i + 1}`,
        color: PLAYER_COLORS[i],
        rolls: [],
      });
    }
    if (players.length === 1) {
      order = [0];
      startGame();
    } else {
      startDice();
    }
  });

  // ================= 2. Dice =================
  // Everyone rolls once. Players who tie roll again (only among themselves),
  // and the extra roll breaks the tie. Rolls are compared like words in a dictionary.
  let needToRoll = new Set();

  function compareRolls(a, b) {
    for (let i = 0; i < Math.max(a.rolls.length, b.rolls.length); i++) {
      const diff = (b.rolls[i] ?? 0) - (a.rolls[i] ?? 0);
      if (diff) return diff;
    }
    return 0;
  }

  function startDice() {
    needToRoll = new Set(players.map((_, i) => i));
    $('dice-msg').textContent = 'כל שחקן מטיל קובייה. המספר הגבוה ביותר מתחיל.';
    $('to-game').hidden = true;
    renderDice();
    show('screen-dice');
  }

  function renderDice(placeOf = null) {
    const box = $('dice-rows');
    box.innerHTML = '';
    players.forEach((p, i) => {
      const row = document.createElement('div');
      row.className = 'dice-row';
      row.style.setProperty('--c', p.color);

      const place = document.createElement('span');
      place.className = 'place';
      place.textContent = placeOf ? `מקום ${placeOf[i]}` : '';

      const name = document.createElement('span');
      name.className = 'name';
      name.textContent = p.name;

      const die = document.createElement('span');
      die.className = 'die';
      die.id = `die-${i}`;
      const last = p.rolls[p.rolls.length - 1];
      die.textContent = last ? DIE_FACES[last - 1] : '❔';

      row.append(place, name, die);
      if (needToRoll.has(i)) {
        const btn = document.createElement('button');
        btn.textContent = '🎲 הטל';
        btn.addEventListener('click', () => rollFor(i, btn));
        row.appendChild(btn);
      }
      box.appendChild(row);
    });
  }

  function rollFor(i, btn) {
    btn.disabled = true;
    const die = $(`die-${i}`);
    die.classList.add('rolling');
    const spin = setInterval(() => { die.textContent = DIE_FACES[rand(6)]; }, 80);
    setTimeout(() => {
      clearInterval(spin);
      die.classList.remove('rolling');
      const value = rand(6) + 1;
      players[i].rolls.push(value);
      die.textContent = DIE_FACES[value - 1];
      btn.remove();
      needToRoll.delete(i);
      if (needToRoll.size === 0) resolveDice();
    }, 700);
  }

  function resolveDice() {
    const sorted = players.map((_, i) => i).sort((a, b) => compareRolls(players[a], players[b]));
    // find players whose roll history is identical to someone else's
    const tied = new Set();
    for (let k = 1; k < sorted.length; k++) {
      if (compareRolls(players[sorted[k - 1]], players[sorted[k]]) === 0) {
        tied.add(sorted[k - 1]);
        tied.add(sorted[k]);
      }
    }
    if (tied.size) {
      needToRoll = tied;
      const names = [...tied].map((i) => players[i].name).join(', ');
      $('dice-msg').textContent = `תיקו! ${names} — הטילו שוב`;
      setTimeout(() => renderDice(), 600);
      return;
    }
    order = sorted;
    const placeOf = {};
    sorted.forEach((pi, pos) => { placeOf[pi] = pos + 1; });
    $('dice-msg').textContent = `${players[sorted[0]].name} מתחיל/ה! 🎉`;
    renderDice(placeOf);
    $('to-game').hidden = false;
  }

  $('to-game').addEventListener('click', startGame);

  // ================= 3. Game =================
  function startGame() {
    for (const p of players) Object.assign(p, { pairs: 0, mistakes: 0, out: false });
    // a different random set of people each game
    const chosen = shuffle([...CARD_PAIRS]).slice(0, pairCount);
    deck = shuffle(chosen.flatMap((pair) => [
      { pairId: pair.id, kind: 'q', flipped: false, takenBy: null },
      { pairId: pair.id, kind: 'a', flipped: false, takenBy: null },
    ]));
    turnPos = 0;
    picked = [];
    busy = false;
    $('decision').hidden = true;
    setFeedback('');
    renderBoard();
    renderPlayers();
    show('screen-game');
    layoutBoard();
  }

  // Choose columns x rows so the cards fill the board nicely (computer screens only).
  function layoutBoard() {
    const board = $('board');
    if (window.innerWidth <= 700 || $('screen-game').hidden) {
      board.style.gridTemplateColumns = board.style.gridTemplateRows = '';
      return;
    }
    const n = deck.length;
    const W = board.clientWidth;
    const H = board.clientHeight;
    const GAP = 10;
    const TARGET = 0.85; // card width / height
    let best = null;
    for (let cols = 2; cols <= 8; cols++) {
      const rows = Math.ceil(n / cols);
      const w = (W - GAP * (cols - 1)) / cols;
      const h = (H - GAP * (rows - 1)) / rows;
      const score = Math.abs(Math.log(w / h / TARGET)) + (cols * rows - n) * 0.15;
      if (!best || score < best.score) best = { cols, rows, w, h, score };
    }
    const rowH = Math.min(best.h, 260);
    const colW = Math.min(best.w, rowH * 0.9);
    board.style.gridTemplateColumns = `repeat(${best.cols}, ${colW}px)`;
    board.style.gridTemplateRows = `repeat(${best.rows}, ${rowH}px)`;
  }

  const currentPlayer = () => players[order[turnPos]];
  const pairById = (id) => CARD_PAIRS.find((p) => p.id === id);

  function renderPlayers() {
    const bar = $('players-bar');
    bar.innerHTML = '';
    for (const pi of order) {
      const p = players[pi];
      const chip = document.createElement('div');
      chip.className = 'player-chip';
      chip.style.setProperty('--c', p.color);
      if (p === currentPlayer() && !p.out) chip.classList.add('current');
      if (p.out) chip.classList.add('out');
      const hearts = '❤️'.repeat(MAX_MISTAKES - p.mistakes) + '🤍'.repeat(p.mistakes);
      chip.innerHTML = `<div class="pname"></div><div>🃏 ${p.pairs} &nbsp; ${p.out ? '❌ בחוץ' : hearts}</div>`;
      chip.querySelector('.pname').textContent = p.name;
      bar.appendChild(chip);
    }
    const cp = currentPlayer();
    $('turn-msg').textContent = cp.out ? '' : `התור של ${cp.name} — הפכו שני קלפים`;
    $('turn-msg').style.color = cp.color;
  }

  function renderBoard() {
    const board = $('board');
    board.innerHTML = '';
    deck.forEach((card, idx) => {
      const pair = pairById(card.pairId);
      const el = document.createElement('button');
      el.className = 'card';
      el.dataset.idx = idx;
      if (card.flipped || card.takenBy) el.classList.add('flipped');
      if (card.takenBy) {
        el.classList.add('taken');
        el.style.setProperty('--c', card.takenBy.color);
      }

      const front = card.kind === 'q'
        ? `<div class="card-face card-front q"><span class="tag">שאלה</span><div class="text"></div></div>`
        : `<div class="card-face card-front a"><span class="tag">תשובה</span><img class="pic" alt="" draggable="false"><div class="text"></div></div>`;
      el.innerHTML = `<div class="card-inner"><div class="card-face card-back">?</div>${front}</div>`;
      const f = el.querySelector('.card-front');
      f.querySelector('.text').textContent = card.kind === 'q' ? pair.question : pair.answer;
      if (card.kind === 'a') {
        const img = f.querySelector('.pic');
        img.src = pair.image;
        img.alt = pair.answer;
      }
      if (card.takenBy) {
        const owner = document.createElement('span');
        owner.className = 'owner';
        owner.textContent = card.takenBy.name;
        f.appendChild(owner);
      }
      board.appendChild(el);
    });
  }

  $('board').addEventListener('click', (e) => {
    const el = e.target.closest('.card');
    if (!el || busy || picked.length >= 2) return;
    const idx = Number(el.dataset.idx);
    const card = deck[idx];
    if (card.flipped || card.takenBy) return;

    card.flipped = true;
    el.classList.add('flipped');
    picked.push(idx);
    setFeedback('');
    // show the flipped question big above the board (easier to read on a full board)
    const q = picked.map((i) => deck[i]).find((c) => c.kind === 'q');
    if (q) $('turn-msg').textContent = `❓ ${pairById(q.pairId).question}`;
    if (picked.length === 2) {
      if (!q) $('turn-msg').textContent = `${currentPlayer().name}, מה דעתך?`;
      $('decision').hidden = false;
    }
  });

  $('say-yes').addEventListener('click', () => decide(true));
  $('say-no').addEventListener('click', () => decide(false));

  function decide(saidPair) {
    if (busy || picked.length !== 2) return;
    busy = true;
    $('decision').hidden = true;

    const [a, b] = picked.map((i) => deck[i]);
    const isPair = a.pairId === b.pairId;
    const p = currentPlayer();
    const correct = saidPair === isPair;
    let keepTurn = false;

    if (correct && isPair) {
      p.pairs++;
      a.takenBy = b.takenBy = p;
      setFeedback(`נכון! הזוג עובר ל־${p.name} 🎉`, 'good');
      renderPlayers();
      // celebrate + fun fact; the turn continues after the popup is closed
      setTimeout(() => {
        Effects.celebrate();
        showFact(pairById(a.pairId), p, () => finishTurn(EXTRA_TURN_ON_PAIR));
      }, 500);
      return;
    } else if (correct) {
      setFeedback('נכון, זה לא זוג 👍', 'good');
    } else {
      p.mistakes++;
      const why = isPair ? 'אוי! זה דווקא היה זוג' : 'אוי! זה לא זוג';
      if (p.mistakes >= MAX_MISTAKES) {
        p.out = true;
        setFeedback(`${why}. ${p.name} יצא/ה מהמשחק ❌`, 'bad');
      } else {
        setFeedback(`${why}. נשארו ${MAX_MISTAKES - p.mistakes} ניסיונות`, 'bad');
      }
    }
    renderPlayers();
    setTimeout(() => finishTurn(keepTurn), 1800);
  }

  const FLIP_MS = 550; // matches the .5s transition in style.css

  function finishTurn(keepTurn) {
    // Cards that go back face-down first turn around (left to right), then the board updates.
    const goingBack = picked.filter((i) => !deck[i].takenBy);
    if (goingBack.length) {
      for (const i of goingBack) {
        $('board').querySelector(`.card[data-idx="${i}"]`).classList.add('unflip');
      }
      setTimeout(() => {
        for (const i of goingBack) deck[i].flipped = false;
        afterFlipBack(keepTurn);
      }, FLIP_MS);
    } else {
      afterFlipBack(keepTurn);
    }
  }

  function afterFlipBack(keepTurn) {
    picked = [];
    renderBoard();
    busy = false;
    setFeedback('');

    if (deck.every((c) => c.takenBy) || players.every((pl) => pl.out)) {
      endGame();
      return;
    }
    if (!keepTurn) nextTurn();
    renderPlayers();
  }

  // ---- Fun-fact popup ----
  // Each person's facts are shown in rotation, so it's a different fact every time.
  // The position is remembered in the browser, so it keeps rotating between games.
  const FACT_KEY = 'memory-trivia-fact-pos';
  let factPos = {};
  try { factPos = JSON.parse(localStorage.getItem(FACT_KEY)) || {}; } catch { factPos = {}; }

  function nextFact(pair) {
    const start = factPos[pair.id] ?? rand(pair.facts.length);
    const fact = pair.facts[start % pair.facts.length];
    factPos[pair.id] = start + 1;
    try { localStorage.setItem(FACT_KEY, JSON.stringify(factPos)); } catch { /* private mode */ }
    return fact;
  }

  let lastCheer = '';
  let onFactClose = null;
  function showFact(pair, player, onClose) {
    let cheer;
    do { cheer = CHEERS[rand(CHEERS.length)]; } while (cheer === lastCheer);
    lastCheer = cheer;
    $('fact-cheer').textContent = `${cheer} ${CHEER_EMOJIS[rand(CHEER_EMOJIS.length)]}`;
    $('fact-who').textContent = `הזוג עובר ל־${player.name}`;
    $('fact-img').src = pair.image;
    $('fact-img').alt = pair.answer;
    $('fact-name').textContent = pair.answer;
    $('fact-text').textContent = nextFact(pair);
    document.querySelector('.modal-card').style.setProperty('--c', player.color);
    onFactClose = onClose;
    $('fact-modal').hidden = false;
    $('fact-close').focus();
  }

  $('fact-close').addEventListener('click', () => {
    $('fact-modal').hidden = true;
    const cb = onFactClose;
    onFactClose = null;
    if (cb) cb();
  });

  function nextTurn() {
    for (let step = 1; step <= order.length; step++) {
      const pos = (turnPos + step) % order.length;
      if (!players[order[pos]].out) {
        turnPos = pos;
        return;
      }
    }
  }

  function setFeedback(text, kind = '') {
    const el = $('feedback');
    el.textContent = text;
    el.className = `feedback ${kind}`;
  }

  // ================= 4. End =================
  function endGame() {
    const inGame = players.filter((p) => !p.out);
    const best = Math.max(0, ...inGame.map((p) => p.pairs));
    const winners = inGame.filter((p) => p.pairs === best);

    let title;
    if (players.length === 1) {
      title = players[0].out ? 'נגמרו הניסיונות 😅 נסו שוב!' : `כל הכבוד, ${players[0].name}! 🏆`;
    } else if (!winners.length) {
      title = 'כולם יצאו מהמשחק 😅';
    } else if (winners.length === 1) {
      title = `🏆 ${winners[0].name} ניצח/ה!`;
    } else {
      title = `🏆 תיקו! ${winners.map((w) => w.name).join(' ו־')}`;
    }
    $('end-title').textContent = title;

    const table = $('end-table');
    table.innerHTML = '';
    for (const p of [...players].sort((x, y) => x.out - y.out || y.pairs - x.pairs)) {
      const row = document.createElement('div');
      row.className = 'end-row' + (p.out ? ' out' : '');
      row.style.setProperty('--c', p.color);
      const n = document.createElement('span');
      n.textContent = p.name;
      const s = document.createElement('span');
      s.textContent = p.out ? '❌ בחוץ' : `🃏 ${p.pairs} זוגות`;
      row.append(n, s);
      table.appendChild(row);
    }
    show('screen-end');
  }

  $('play-again').addEventListener('click', startGame);
  $('new-game').addEventListener('click', () => {
    renderNameInputs();
    show('screen-setup');
  });

  // ================= Background words =================
  // Scatter question words on a jittered grid so they cover the screen evenly.
  function drawBackgroundWords() {
    const WORDS = ['מי?', 'מה?', 'איפה?', 'מתי?', 'למה?'];
    const box = $('bg-words');
    box.innerHTML = '';
    const cell = 150;
    const cols = Math.ceil(window.innerWidth / cell) + 1;
    const rows = Math.ceil(window.innerHeight / cell) + 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const s = document.createElement('span');
        s.textContent = WORDS[(r * 3 + c) % WORDS.length];
        s.style.left = `${c * cell + rand(60) - 30}px`;
        s.style.top = `${r * cell + rand(60) - 30}px`;
        s.style.fontSize = `${1.4 + Math.random() * 1.6}rem`;
        s.style.transform = `rotate(${rand(50) - 25}deg)`;
        box.appendChild(s);
      }
    }
  }
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { drawBackgroundWords(); layoutBoard(); }, 200);
  });

  // Preload pictures so cards show them instantly when flipped.
  for (const p of CARD_PAIRS) new Image().src = p.image;

  drawBackgroundWords();
  renderNameInputs();
  renderPairCount();
})();
