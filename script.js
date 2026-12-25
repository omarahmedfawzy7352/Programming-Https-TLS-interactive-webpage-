{
const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toHex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. HTTP vs HTTPS simulator ---------- */
const packet = $('#packet');
const steps = document.querySelectorAll('#handshake li');
let busy = false;

async function aesEncrypt(text) {
  try {
    const key = await crypto.subtle.generateKey({name: 'AES-GCM', length: 256}, true, ['encrypt']);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({name: 'AES-GCM', iv}, key, new TextEncoder().encode(text));
    return toHex(iv) + toHex(new Uint8Array(ct));
  } catch (e) {
    return toHex(crypto.getRandomValues(new Uint8Array(text.length + 28)));
  }
}

function movePacket(label, cls) {
  return new Promise(done => {
    packet.className = 'packet ' + cls;
    packet.textContent = label;
    packet.style.transition = 'none';
    packet.style.left = '0%';
    packet.style.opacity = '1';
    void packet.offsetWidth;
    packet.style.transition = '';
    packet.style.left = '50%';
    setTimeout(done, reduceMotion ? 50 : 1700);
  });
}
function finishPacket() {
  packet.style.left = '100%';
  setTimeout(() => { packet.style.opacity = '0'; }, reduceMotion ? 50 : 1700);
}

async function send(secure) {
  if (busy) return;
  busy = true;
  const pw = $('#msg').value || 'password';
  const body = 'username=student&password=' + pw;
  steps.forEach(li => li.classList.remove('lit'));
  $('#eveView').textContent = 'Listening…';
  $('#eveVerdict').textContent = '';
  $('#srvView').textContent = 'Waiting…';

  if (!secure) {
    await movePacket('📨 ' + pw, 'http');
    $('#eveView').textContent = 'POST http://shop.example/login\nContent-Type: application/x-www-form-urlencoded\n\n' + body;
    $('#eveVerdict').innerHTML = '<span class="bad">Stolen. Your password travelled as plain text.</span>';
  } else {
    for (const li of steps) {
      li.classList.add('lit');
      await new Promise(r => setTimeout(r, reduceMotion ? 0 : 350));
    }
    const ct = await aesEncrypt(body);
    await movePacket('🔒 ' + ct.slice(0, 10) + '…', 'https');
    $('#eveView').textContent = 'TLS 1.3 application data (AES-256-GCM)\n\n' + ct.match(/.{1,32}/g).join('\n');
    $('#eveVerdict').innerHTML = '<span class="good">Useless to the attacker. Without the session key it is random noise.</span>';
  }
  finishPacket();
  setTimeout(() => {
    $('#srvView').textContent = (secure ? 'Decrypted with the session key:\n\n' : 'Received as is:\n\n') + body;
    busy = false;
  }, reduceMotion ? 60 : 1700);
}
$('#sendHttp').addEventListener('click', () => send(false));
$('#sendHttps').addEventListener('click', () => send(true));

/* ---------- 2. Asymmetric (tiny RSA) + symmetric ---------- */
const N = 3233n, E = 17n, D = 2753n;
const modPow = (b, e, m) => { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
let locked = null, sessionKey = 1234;

$('#lockBtn').addEventListener('click', () => {
  let m = Math.round(Number($('#sk').value));
  if (!(m >= 2 && m <= 3000)) { m = 1234; $('#sk').value = m; }
  sessionKey = m;
  locked = modPow(BigInt(m), E, N);
  $('#lockOut').classList.add('locked');
  $('#lockIcon').textContent = '🔒';
  $('#lockText').textContent = `${m}^17 mod 3233 = ${locked}  → this number travels over the internet`;
  $('#unlockOut').textContent = 'Locked box sent. Try a key.';
  $('#symSession').textContent = m;
  $('#symKey').value = m;
  runSym();
});

document.querySelectorAll('[data-try]').forEach(b => b.addEventListener('click', () => {
  if (locked === null) { $('#unlockOut').textContent = 'Lock the session key first.'; return; }
  const who = b.dataset.try;
  if (who === 'priv') {
    const r = modPow(locked, D, N);
    $('#unlockOut').textContent = `${locked}^2753 mod 3233 = ${r}\n✅ Server recovered the session key ${r}.`;
  } else if (who === 'pub') {
    const r = modPow(locked, E, N);
    $('#unlockOut').textContent = `${locked}^17 mod 3233 = ${r}\n` + (r === BigInt(sessionKey)
      ? '⚠️ Rare special number: this tiny demo key leaves it easy to recover. Try another session key.'
      : `❌ The public key only locks. ${r} is not the session key.`);
  } else {
    let guess;
    // 1193, 1973 and 2753 all unlock this tiny key (they leave 413 when divided by 780)
    do { guess = 1000n + BigInt(Math.floor(Math.random() * 2000)); } while (guess % 780n === 413n);
    const r = modPow(locked, guess, N);
    $('#unlockOut').textContent = `${locked}^${guess} mod 3233 = ${r}\n` + (r === BigInt(sessionKey)
      ? '⚠️ Lucky hit: tiny demo numbers can allow this. Real 2048-bit keys do not.'
      : '❌ Wrong key, wrong answer. With real 2048-bit keys, guessing would take longer than the age of the universe.');
  }
}));

function keystream(key, len) {
  let s = (Number(key) >>> 0) || 1;
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; out[i] = (s >>> 16) & 255; }
  return out;
}
function runSym() {
  const bytes = new TextEncoder().encode($('#symMsg').value || 'hello');
  const ks = keystream(sessionKey, bytes.length);
  const ct = bytes.map((b, i) => b ^ ks[i]);
  $('#symCipher').textContent = toHex(ct);
  const ks2 = keystream($('#symKey').value, bytes.length);
  const back = ct.map((b, i) => b ^ ks2[i]);
  const ok = String($('#symKey').value) === String(sessionKey);
  const shown = Array.from(back, b => (b >= 32 && b < 127) ? String.fromCharCode(b) : '·').join('');
  $('#symPlain').textContent = shown + (ok ? '\n✅ Same key, message back.' : '\n❌ Different key, nonsense.');
}
$('#symBtn').addEventListener('click', runSym);
runSym();

/* ---------- 3. Certificates ---------- */
const sites = [
  {tab: 'Real bank', url: 'https://www.nilebank.com.eg/login', pad: '🔒',
    to: 'www.nilebank.com.eg', by: 'DigiCert Global G2 TLS CA', from: '2026-10-01', until: '2027-03-31',
    key: 'RSA 2048 bits', sig: '✅ Valid (checked with the CA public key)', chain: [1, 1, 1],
    ok: true, verdict: 'Connection is secure. Certificate is valid and matches this domain.'},
  {tab: 'Expired certificate', url: 'https://portal.oldschool.edu.eg', pad: '⚠️',
    to: 'portal.oldschool.edu.eg', by: "Let's Encrypt R11", from: '2025-12-01', until: '2026-03-01',
    key: 'ECDSA P-256', sig: '✅ Valid signature, but the dates have passed', chain: [1, 1, 0],
    ok: false, verdict: 'Warning: certificate expired. The browser can no longer trust it.'},
  {tab: 'Wrong domain', url: 'https://nilebank-secure-login.com', pad: '⚠️',
    to: 'www.nilebank.com.eg', by: 'DigiCert Global G2 TLS CA', from: '2026-10-01', until: '2027-03-31',
    key: 'RSA 2048 bits', sig: '❌ Name does not match nilebank-secure-login.com', chain: [1, 1, 0],
    ok: false, verdict: 'Warning: this certificate belongs to a different website.'},
  {tab: 'Self-signed', url: 'https://free-prizes.example', pad: '⚠️',
    to: 'free-prizes.example', by: 'free-prizes.example (signed itself)', from: '2026-12-01', until: '2036-12-01',
    key: 'RSA 1024 bits', sig: '❌ Not signed by any trusted CA', chain: [0, 0, 1],
    ok: false, verdict: 'Warning: no trusted CA vouches for this site.'}
];
let cur = 0;
function showSite(i) {
  cur = i;
  const s = sites[i];
  $('#certTabs').innerHTML = sites.map((x, j) => `<button class="btn ghost${j === i ? ' on' : ''}" role="tab" aria-selected="${j === i}" data-site="${j}">${esc(x.tab)}</button>`).join('');
  $('#certUrl').textContent = s.url;
  $('#padIcon').textContent = s.pad;
  $('#certFields').innerHTML = [
    ['Issued to', s.to], ['Issued by (CA)', s.by], ['Valid from', s.from], ['Valid until', s.until],
    ['Public key', s.key], ['Digital signature', s.sig]
  ].map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  const names = ['Root CA (built into your browser)', 'Intermediate CA', s.to];
  $('#certChain').innerHTML = names.map((n, j) => `<span class="${s.chain[j] ? '' : 'broken'}">${esc(n)}</span>`).join('<i>→</i>');
  const v = $('#certVerdict');
  v.textContent = s.verdict;
  v.className = 'browser-says ' + (s.ok ? 'okv' : 'badv');
}
$('#certTabs').addEventListener('click', e => {
  const b = e.target.closest('[data-site]');
  if (b) showSite(Number(b.dataset.site));
});
$('#padBtn').addEventListener('click', () => {
  const card = $('#certCard');
  card.hidden = !card.hidden;
  $('#padBtn').setAttribute('aria-expanded', String(!card.hidden));
  $('#certHint').hidden = !card.hidden;
});
showSite(0);

/* ---------- 4. Survey results ---------- */
const Q = [
  {key: 'check if a site', title: 'Do you check for https:// or a security sign before typing your password?',
    opts: ['Yes, almost every time', 'Sometimes', 'Rarely', "Never—I don't really check"], best: 0, worst: 3},
  {key: 'actually means', title: 'When you see HTTPS or a security sign, what do you think it means?',
    opts: ["The connection is encrypted and the site's identity is verified", "The site is completely safe and can't scam me", 'The page loads faster', 'Other'], best: 0, worst: 1},
  {key: 'public wi-fi', title: 'On public Wi-Fi a login page says “Not Secure” (http://). What do you do?',
    opts: ["Leave right away and don't log in", 'Log in anyway if the site looks normal', "Don't even notice the warning", 'Other'], best: 0, worst: [1, 2]},
  {key: 'aside from your password', title: 'Aside from your password, how do you protect your accounts?', multi: true,
    opts: ['Two-factor authentication (codes/authenticator)', 'Just a strong password', 'Same password on most stuff', 'Sign in with Google/Apple'], best: 0, worst: 2},
  {key: 'how well could you explain', title: 'How well could you explain how HTTPS stops someone reading your data? (1 = not at all, 5 = easily)',
    scale: true, opts: ['1', '2', '3', '4', '5'], best: 4, worst: 0}
];
const SAMPLE = {n: 40, counts: [[12, 15, 9, 4], [18, 16, 3, 3], [22, 13, 4, 1], [14, 20, 9, 15], [6, 10, 12, 8, 4]]};

function parseCSV(t) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
    else if (c !== '\r') f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();

function countFromCSV(text) {
  const rows = parseCSV(text.replace(/^﻿/, ''));
  if (rows.length < 2) throw new Error('No responses found in that file.');
  const head = rows[0].map(h => h.toLowerCase());
  const data = rows.slice(1);
  const counts = Q.map((q, qi) => {
    let col = head.findIndex(h => h.includes(q.key));
    if (col < 0) col = qi + 1;
    const c = q.opts.map(() => 0);
    for (const r of data) {
      const cell = (r[col] || '').trim();
      if (!cell) continue;
      if (q.scale) {
        const v = parseInt(cell, 10);
        if (v >= 1 && v <= 5) c[v - 1]++;
      } else if (q.multi) {
        const nc = norm(cell);
        q.opts.forEach((o, i) => { if (nc.includes(norm(o).slice(0, 14))) c[i]++; });
      } else {
        const nc = norm(cell);
        let i = q.opts.findIndex(o => o !== 'Other' && nc.startsWith(norm(o).slice(0, 14)));
        if (i < 0) i = q.opts.indexOf('Other');
        if (i >= 0) c[i]++;
      }
    }
    return c;
  });
  return {n: data.length, counts};
}

const pct = (a, n) => n ? Math.round(a / n * 100) : 0;

let lastN = null;
function render(res, real) {
  const {n, counts} = res;
  if (real) lastN = n;
  const note = $('#dataNote');
  note.textContent = real ? `Real responses from the Google Form: ${n} people` : 'Sample data for illustration: the live results could not be loaded right now. Try refreshing the page.';
  note.className = 'note' + (real ? ' real' : '');
  $('#surveyHead').textContent = `What ${n} people told us`;

  const s5 = counts[4], answered5 = s5.reduce((a, b) => a + b, 0);
  const avg = answered5 ? (s5.reduce((a, b, i) => a + b * (i + 1), 0) / answered5).toFixed(1) : '0';
  $('#stats').innerHTML = [
    {v: n, t: 'people answered the survey'},
    {v: pct(counts[0][0], n) + '%', t: 'check for HTTPS almost every time'},
    {v: pct(counts[1][1], n) + '%', t: 'think the padlock means a site can’t scam them', alarm: true},
    {v: avg + ' / 5', t: 'average confidence explaining HTTPS'}
  ].map(s => `<div class="stat${s.alarm ? ' alarm' : ''}"><b>${esc(s.v)}</b><span>${esc(s.t)}</span></div>`).join('');

  const takes = [
    `${pct(counts[0][2] + counts[0][3], n)}% rarely or never check before typing a password.`,
    `${pct(counts[1][1], n)}% believe the myth tackled in section 5.`,
    `${pct(counts[2][1] + counts[2][2], n)}% would log in or miss the warning, sending their password in plain text (section 1).`,
    `${pct(counts[3][0], n)}% use two-factor authentication. Percentages can add up past 100% if people picked more than one.`,
    `${pct(s5[0] + s5[1], answered5)}% scored themselves 1 or 2${pct(s5[0] + s5[1], answered5) > 50 ? ': most people use HTTPS without knowing how it works' : ''}.`
  ];

  $('#qgrid').innerHTML = Q.map((q, qi) => {
    const c = counts[qi];
    const base = q.scale ? answered5 : n;
    const rows = q.opts.map((o, i) => {
      if (o === 'Other' && !c[i]) return '';
      const p = pct(c[i], base);
      const cls = i === q.best ? ' best' : [].concat(q.worst).includes(i) ? ' worst' : '';
      const tag = i === q.best && !q.scale ? '<span class="tag">best answer</span>' : '';
      const label = q.scale ? `${o} ${o === '1' ? '(not at all)' : o === '5' ? '(easily)' : ''}` : o;
      return `<div class="row${cls}"><div class="lab"><span>${esc(label)}${tag}</span><b>${c[i]} · ${p}%</b></div><div class="track2"><div class="fill" style="width:${p}%"></div></div></div>`;
    }).join('');
    return `<article class="q"><h3>Q${qi + 1}. ${esc(q.title)}</h3>${rows}<p class="take">${esc(takes[qi])}</p></article>`;
  }).join('');
}

/* LIVE MODE: paste your Google Sheet "Publish to web" CSV link between the quotes */
const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vR-AT5DWuKeBcVOtokrJI-G_gvZo4zcbsr4IyQ0ipoP2wpMKQSiynE_dwfF1ov342Yp0szYHMtAJ_uF/pub?gid=1433167683&single=true&output=csv';
const REFRESH_SECONDS = 60;

async function loadLive() {
  if (!SHEET_CSV_URL) return false;
  try {
    const sep = SHEET_CSV_URL.includes('?') ? '&' : '?';
    const r = await fetch(SHEET_CSV_URL + sep + 't=' + Date.now(), {cache: 'no-store'});
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const res = countFromCSV(await r.text());
    render(res, true);
    const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
    $('#dataNote').textContent = `🟢 Live from the Google Form: ${res.n} responses · updated ${time}`;
    return true;
  } catch (e) {
    console.warn('Live survey data failed:', e);
    return false;
  }
}

async function startLive() {
  const ok = await loadLive();
  if (!ok) render(SAMPLE, false);
  if (SHEET_CSV_URL) setInterval(loadLive, REFRESH_SECONDS * 1000);
}
startLive();

/* After the visitor opens the survey: when they come back, check every 10 s until their answer shows */
let waiting = false, baseN = null, fastTimer = null, fastStop = 0;

function surveyBox(title, text, btnText, ghost) {
  $('#surveyBoxTitle').textContent = title;
  $('#surveyBoxText').textContent = text;
  const b = $('#surveyBtn');
  b.textContent = btnText;
  b.classList.toggle('good-btn', !ghost);
  b.classList.toggle('ghost', ghost);
}

async function fastCheck() {
  const ok = await loadLive();
  if (ok && lastN !== null && baseN !== null && lastN > baseN) {
    waiting = false;
    clearInterval(fastTimer); fastTimer = null;
    surveyBox('✅ New answers are in!', `Thanks for taking part. The charts above have updated (${lastN} responses in total).`, 'Open the survey again ↗', true);
    $('#survey').scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth'});
    return;
  }
  if (Date.now() > fastStop) {
    clearInterval(fastTimer); fastTimer = null;
    surveyBox('Thanks for taking part!', 'Google is taking a little longer than usual to share new answers. The charts will update on their own as soon as yours arrives.', 'Open the survey again ↗', true);
  }
}

$('#surveyBtn').addEventListener('click', () => {
  waiting = true;
  baseN = lastN;
  setTimeout(() => surveyBox('⏳ Finish the survey in the new tab', 'When you submit and come back here, this page will update automatically with your answer.', 'Open the survey again ↗', true), 400);
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !SHEET_CSV_URL) return;
  if (waiting) {
    surveyBox('⏳ Checking for your answer…', 'Looking for your response now. This usually takes a moment, you don’t need to refresh.', 'Open the survey again ↗', true);
    fastStop = Date.now() + 10 * 60 * 1000;
    if (!fastTimer) fastTimer = setInterval(fastCheck, 10000);
    fastCheck();
  } else {
    loadLive();
  }
});

/* ---------- 5. Spot the fake ---------- */
const fakes = [
  {url: 'https://faceb00k-login.com', brand: 'facebook', fake: true,
    why: 'Fake. Zeros instead of “o”, plus “-login”. Facebook’s real domain is facebook.com.'},
  {url: 'https://accounts.google.com/signin', brand: 'Google', fake: false,
    why: 'Real. The domain right before the first “/” is google.com.'},
  {url: 'https://instagram.com.verify-account.net/login', brand: 'Instagram', fake: true,
    why: 'Fake. The real domain is verify-account.net. “instagram.com” is just a subdomain the scammer chose.'},
  {url: 'https://www.paypal.com/signin', brand: 'PayPal', fake: false,
    why: 'Real. The domain is paypal.com, spelled correctly.'}
];
const answered = new Map();
function drawFakes() {
  $('#fakes').innerHTML = fakes.map((f, i) => {
    const a = answered.get(i);
    const fb = a === undefined ? '' : `<p class="fb ${a === f.fake ? 'right' : 'wrong'}">${a === f.fake ? '✅ Correct. ' : '❌ Not quite. '}${esc(f.why)}</p>`;
    return `<div class="fake"><div class="bar"><span class="pl">🔒</span><span class="url">${esc(f.url)}</span></div>
      <div class="mock"><div class="logo">${esc(f.brand)}</div><div class="fld"></div><div class="fld"></div><div class="go"></div></div>
      <div class="btns"><button class="btn ghost" data-f="${i}" data-a="0">Real</button><button class="btn ghost" data-f="${i}" data-a="1">Fake</button></div>${fb}</div>`;
  }).join('');
  let score = 0;
  answered.forEach((a, i) => { if (a === fakes[i].fake) score++; });
  $('#fakeScore').textContent = `Score: ${score} / ${fakes.length}` + (answered.size === fakes.length ? (score === fakes.length ? ' 🎉 Sharp eyes!' : ' · Remember: every one had a padlock.') : '');
}
$('#fakes').addEventListener('click', e => {
  const b = e.target.closest('[data-f]');
  if (!b) return;
  answered.set(Number(b.dataset.f), b.dataset.a === '1');
  drawFakes();
});
drawFakes();
}
