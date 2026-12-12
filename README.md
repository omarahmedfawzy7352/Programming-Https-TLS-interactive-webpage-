<div align="center">

# 🔒 Encryption, Authentication & Connection Security: HTTPS / TLS

### An interactive website that shows *how* HTTPS protects your password, plus a live survey that asks whether people really understand it.

[![Live website](https://img.shields.io/badge/🌐_Live_website-Open-0d7680?style=for-the-badge)](https://omarahmedfawzy7352.github.io/Programming-Https-TLS-interactive-webpage-/)
[![Take the survey](https://img.shields.io/badge/📋_Survey-Take_it-990f3d?style=for-the-badge)](https://docs.google.com/forms/d/e/1FAIpQLSd61t4gpDbwkwCbZTZzpzqBB8kTcI481yVWUvOv4GWJR38VfQ/viewform)

![HTML](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/Hosted_on-GitHub_Pages-222222?style=flat-square&logo=github)
![No frameworks](https://img.shields.io/badge/Frameworks-none-0d7680?style=flat-square)

<img src="images/hero.png" alt="Website home screen with the HTTP vs HTTPS simulator" width="900">

**Programming project, Egyptian Baccalaureate**
<br>Ziad · Omar Ahmed Fawzy · Ali Zidane · Mohammed Wael · Yassin

</div>

---

## 📑 Table of contents

1. [Research question](#-research-question)
2. [Project overview](#-project-overview)
3. [The science: how HTTPS works](#-the-science-how-https-works)
4. [Website tour, section by section](#-website-tour-section-by-section)
5. [The survey](#-the-survey)
6. [How the code works](#-how-the-code-works)
7. [How the live survey works](#-how-the-live-survey-works)
8. [Design, accessibility and devices](#-design-accessibility-and-devices)
9. [Project structure](#-project-structure)
10. [Run it yourself](#-run-it-yourself)
11. [How to contribute](#-how-to-contribute)
12. [Challenges and what we learned](#-challenges-and-what-we-learned)
13. [Future improvements](#-future-improvements)
14. [Team](#-team)
15. [Sources](#-sources)

---

## ❓ Research question

> **Do people check for HTTPS and security signs before typing their passwords online, and how much do they really understand how it protects them?**

Almost everyone has seen the 🔒 padlock in their browser, but few people know what it actually means. Many believe it means a website is "safe", when it really only means the **connection** is private. Our project tests that gap.

---

## 🧭 Project overview

We answered the question in three connected parts:

| Part | What it is | Why |
|---|---|---|
| 🌐 **Interactive website** | 5 hands-on sections built with plain HTML, CSS and JavaScript | People understand encryption better when they can *see* it happen |
| 📋 **Google Form survey** | 5 questions about habits and understanding | Real data to answer our research question |
| 📊 **Live results** | The website reads the survey answers and draws charts automatically | The answer to the question is always up to date |

---

## 🔬 The science: how HTTPS works

### HTTP vs HTTPS
- **HTTP** (HyperText Transfer Protocol) sends data as **plain text**. Anyone between you and the website (for example someone on the same café Wi-Fi) can read it.
- **HTTPS** is HTTP **inside a TLS tunnel**. The "S" stands for *Secure*. Data is encrypted before it leaves your device.

### TLS (Transport Layer Security)
TLS is the protocol that creates the secure tunnel. Before any page data is sent, your browser and the server perform a **handshake**:

```mermaid
sequenceDiagram
    participant B as 💻 Browser
    participant S as 🖥️ Server
    B->>S: 1. Hello (supported TLS versions and ciphers)
    S->>B: 2. Certificate (public key + CA signature)
    Note over B: Checks the certificate is valid,<br/>in date and for this domain
    B->>S: 3. Key exchange
    Note over B,S: Both now share a secret session key
    B->>S: 4. Encrypted data (your password)
```

### Two kinds of encryption

| | 🔑 Symmetric (e.g. AES) | 🔐 Asymmetric (e.g. RSA, ECDHE) |
|---|---|---|
| **Keys** | One shared key locks *and* unlocks | A **public key** locks, only the **private key** unlocks |
| **Speed** | Very fast | Slow |
| **Problem** | How do two strangers share the key safely? | Too slow for large amounts of data |
| **Job in HTTPS** | Encrypts all the page data | Safely agrees the session key and proves identity |

**HTTPS combines both:** asymmetric encryption solves the key-sharing problem at the start, then fast symmetric encryption protects everything after.

### A worked RSA example (the numbers used on our website)
1. Pick two primes: **p = 61**, **q = 53**
2. Multiply them: **n = 61 × 53 = 3233**
3. Compute **φ = (61 − 1) × (53 − 1) = 3120**
4. Choose public exponent **e = 17**
5. Find private exponent **d = 2753**, because **17 × 2753 mod 3120 = 1**

| Step | Calculation | Result |
|---|---|---|
| 🔒 Lock the session key **1234** with the public key | 1234¹⁷ mod 3233 | **2183** |
| 🔓 Unlock with the private key | 2183²⁷⁵³ mod 3233 | **1234** ✅ |

An attacker only sees **2183**. Without **d** they cannot get 1234 back. Real HTTPS keys are **2048 bits or more** (over 600 digits), so guessing is impossible in practice.

### Digital certificates and Certificate Authorities
- A **certificate** says: *"this public key belongs to this domain"*, with dates it is valid between.
- A **Certificate Authority (CA)** such as Let's Encrypt or DigiCert checks you control the domain, then **digitally signs** the certificate with its own private key.
- Your browser already trusts a list of **Root CAs**. It follows the **chain of trust** (Root CA → Intermediate CA → website) and checks every signature.
- If anything is wrong (expired, wrong domain, untrusted signer) the browser shows a warning.

### ⚠️ What the padlock does NOT mean
Scammers can get a free certificate for a domain **they** own in minutes. So `https://faceb00k-login.com` can show a padlock too. The padlock proves the connection is **private**, not that the site is **honest**.

---

## 🗺️ Website tour, section by section

### 1️⃣ HTTP vs HTTPS simulator
Type a password and press a button. A packet travels from your laptop past an attacker on the Wi-Fi to the server.

| Send with HTTP | Send with HTTPS |
|:-:|:-:|
| <img src="images/http-simulator.png" alt="HTTP: the attacker reads the password" width="420"> | <img src="images/https-simulator.png" alt="HTTPS: the attacker sees random hex" width="420"> |
| The attacker reads `password=SecretPassword2026!` | The attacker sees random hex. The encryption is **real AES-256-GCM**, done in your browser |

Before the HTTPS packet is sent, the four handshake steps light up one by one:

<img src="images/tls-handshake.png" alt="The 4 TLS handshake steps" width="850">

### 2️⃣ Symmetric vs asymmetric encryption
- **Step A:** pick a session key, lock it with the server's public key (`e = 17, n = 3233`), then try to unlock it with the public key ❌, an attacker's guess ❌ and the server's private key ✅.
- **Step B:** encrypt a message with the shared session key, then decrypt it. The same key gives the message back, any other key gives nonsense.

<img src="images/encryption-keys.png" alt="RSA lock demo and symmetric demo" width="850">
<img src="images/encryption-compare.png" alt="Symmetric vs asymmetric comparison" width="850">

### 3️⃣ Digital certificates
A mock browser with four example sites. Click the padlock to open the certificate viewer and see the issuer, dates, public key, signature status and chain of trust.

| ✅ Valid certificate | ❌ Wrong domain |
|:-:|:-:|
| <img src="images/certificate-valid.png" alt="Valid certificate" width="420"> | <img src="images/certificate-viewer.png" alt="Certificate for a different domain" width="420"> |

The other two examples are an **expired** certificate and a **self-signed** one (no trusted CA vouches for it).

### 4️⃣ Live survey results
Headline numbers, then a bar chart for each question with counts and percentages. The best answer is marked in teal and the riskiest in red, with a one-line takeaway under each chart.

<img src="images/survey-results.png" alt="Survey results layout" width="850">

> 📝 *This screenshot was taken offline, so it shows the built-in **example** numbers with the red "Sample data" label. On the live website the numbers come from real responses and the label turns green.*

### 5️⃣ Is the padlock enough?
A myth vs reality comparison, then a **Spot the fake** quiz. Every login page shows a padlock, so you must read the real domain to find the scam.

<img src="images/padlock-myth.png" alt="Myth vs reality table" width="850">
<img src="images/spot-the-fake.png" alt="Spot the fake quiz" width="850">

| Address | Verdict | Why |
|---|:-:|---|
| `https://faceb00k-login.com` | ❌ Fake | Zeros instead of "o", plus "-login" |
| `https://accounts.google.com/signin` | ✅ Real | The domain is google.com |
| `https://instagram.com.verify-account.net/login` | ❌ Fake | The real domain is verify-account.net |
| `https://www.paypal.com/signin` | ✅ Real | The domain is paypal.com |

> 💡 **Rule:** the real owner is the part **just before the first single "/"**.

---

## 📋 The survey

| # | Question | What we wanted to find out |
|:-:|---|---|
| Q1 | Do you check if a site has https:// or a security sign before typing your password? | **Habits:** do people look at all? |
| Q2 | When you see HTTPS or a security sign, what do you think it actually means? | **Understanding:** do they believe the padlock myth? |
| Q3 | On public Wi-Fi a login page says "Not Secure" (http://). What do you do? | **Behaviour under risk** |
| Q4 | Aside from your password, how do you protect your accounts? | Do they use **2FA**, the protection that still works on fake sites? |
| Q5 | How well could you explain how HTTPS stops someone reading your data? (1 to 5) | **Self-rated understanding** |

👉 [**Take the survey**](https://docs.google.com/forms/d/e/1FAIpQLSd61t4gpDbwkwCbZTZzpzqBB8kTcI481yVWUvOv4GWJR38VfQ/viewform) · [**See the live results**](https://omarahmedfawzy7352.github.io/Programming-Https-TLS-interactive-webpage-/#survey)

---

## 💻 How the code works

The whole site is **three files and zero libraries**. All the JavaScript is wrapped in one `{ ... }` block so its variables don't leak into the global scope.

### 1. Real AES encryption with the Web Crypto API
`script.js` uses the browser's built-in cryptography, the same engine browsers use for HTTPS:

```js
const key = await crypto.subtle.generateKey({name: 'AES-GCM', length: 256}, true, ['encrypt']);
const iv = crypto.getRandomValues(new Uint8Array(12));
const ct = await crypto.subtle.encrypt({name: 'AES-GCM', iv}, key, new TextEncoder().encode(text));
return toHex(iv) + toHex(new Uint8Array(ct));
```
- `generateKey` makes a random **256-bit** key.
- `iv` (initialisation vector) is 12 random bytes, so the same password encrypts differently every time.
- `TextEncoder` turns the text into bytes, and `toHex` shows the encrypted bytes as hexadecimal.

### 2. RSA with BigInt and fast modular exponentiation
Normal JavaScript numbers lose precision with huge values, so we use **BigInt** (the `n` after a number):

```js
const N = 3233n, E = 17n, D = 2753n;
const modPow = (b, e, m) => { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
```
`modPow` calculates **b^e mod m** using **square-and-multiply**: it reads the exponent bit by bit, squaring each time and multiplying only when the bit is 1. Calculating 2183²⁷⁵³ directly would give a number with over 9,000 digits; this way it takes only about 12 steps.

- **Lock:** `modPow(1234n, E, N)` → `2183n`
- **Unlock:** `modPow(2183n, D, N)` → `1234n`

### 3. Symmetric demo with a keystream and XOR
```js
function keystream(key, len) {
  let s = (Number(key) >>> 0) || 1;
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; out[i] = (s >>> 16) & 255; }
  return out;
}
```
The key seeds a simple pseudo-random generator that produces one byte per character. Each message byte is **XOR**ed (`^`) with a keystream byte. XOR with the same byte twice gives the original back, so the **same key** decrypts and a different key produces garbage. *(Simplified for teaching: real systems use AES.)*

### 4. Data-driven rendering
Sites, questions and quiz items are stored as **arrays of objects**, and the HTML is generated from them with `map()` and `join('')`. For example, each certificate site is one object:

```js
{tab: 'Expired certificate', url: 'https://portal.oldschool.edu.eg', pad: '⚠️',
  to: 'portal.oldschool.edu.eg', by: "Let's Encrypt R11", from: '2025-12-01', until: '2026-03-01', ...}
```
To add a new example we only add a new object, with no new HTML needed.

### 5. Security inside our own code: escaping
Survey answers come from strangers, so before any text is put into the page it goes through `esc()`:

```js
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
```
This turns characters like `<` into `&lt;`, so a malicious answer such as `<script>` shows as text instead of running. This prevents **XSS (cross-site scripting)** attacks.

### 6. Reading the survey (CSV parsing)
Google exports the answers as **CSV** (comma-separated values). Answers can contain commas inside quotes, so `parseCSV()` reads the text one character at a time and tracks whether it is inside quotes. Then `countFromCSV()`:
- finds each question's column by a keyword (for example `"public wi-fi"`), so it still works if Google adds columns;
- counts each option, putting anything unexpected under **"Other"**;
- for Q4 (more than one answer allowed) checks every option inside the same cell;
- for Q5 reads the number 1 to 5.

### 7. Event delegation
Instead of adding a click listener to every quiz button, one listener sits on the parent and checks what was clicked:

```js
$('#fakes').addEventListener('click', e => {
  const b = e.target.closest('[data-f]');
  if (!b) return;
  answered.set(Number(b.dataset.f), b.dataset.a === '1');
  drawFakes();
});
```
This keeps working even after the buttons are redrawn.

---

## ⚙️ How the live survey works

```mermaid
flowchart LR
    A[👤 Visitor fills in<br/>the Google Form] --> B[📄 Answer saved in<br/>Google Sheet]
    B --> C[🌍 Sheet published<br/>to the web as CSV]
    C --> D[⚡ script.js fetches<br/>the CSV]
    D --> E[📊 Charts redraw<br/>on the website]
```

```js
const r = await fetch(SHEET_CSV_URL + sep + 't=' + Date.now(), {cache: 'no-store'});
```
- `fetch()` downloads the CSV in the background, without reloading the page.
- `'t=' + Date.now()` adds the current time to the address, so the browser can't reuse an old saved copy (**cache-busting**).
- `setInterval(loadLive, 60 * 1000)` repeats this **every 60 seconds**.

**Coming back from the survey:** the survey opens in a new tab. When the visitor returns, the browser fires a `visibilitychange` event and the page starts checking **every 10 seconds** until the response count goes up, then shows **"✅ Your answer is now counted!"**

```js
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !SHEET_CSV_URL) return;
  if (waiting) {
    fastStop = Date.now() + 10 * 60 * 1000;
    if (!fastTimer) fastTimer = setInterval(fastCheck, 10000);
    fastCheck();
  } else {
    loadLive();
  }
});
```
If the live data can't load, the site falls back to clearly labelled sample data, so the page never breaks.

---

## 🎨 Design, accessibility and devices

| Light mode on a phone | Dark mode |
|:-:|:-:|
| <img src="images/mobile.png" alt="Website on a phone" width="260"> | <img src="images/dark-mode.png" alt="Website in dark mode" width="560"> |

- **Colour meaning:** teal = secure ✅, claret red = danger ❌, used the same way everywhere.
- **Automatic dark mode** with CSS custom properties and `light-dark()`:
  ```css
  --bg: light-dark(#ffe3dc, #1c1512);
  --teal: light-dark(#0d7680, #3fb6bf);
  ```
- **Responsive layout:** `grid-template-columns: repeat(auto-fit, minmax(...))` turns side-by-side cards into a single column on phones, with no separate mobile code.
- **Accessibility:** large 44px buttons, visible keyboard focus outlines, `alt` text on images, `aria-expanded` on the padlock button, and all animation switched off for people who set **reduce motion** (`prefers-reduced-motion`).

---

## 📁 Project structure

```
📦 Programming-Https-TLS-interactive-webpage-
 ┣ 📜 index.html   → page structure: header, 5 sections, footer
 ┣ 🎨 style.css    → colours, layout, dark mode, responsive grid
 ┣ ⚡ script.js    → simulator, AES, RSA, certificates, CSV parsing, live survey, quiz
 ┣ 🖼️ images/      → screenshots used in this README
 ┗ 📝 README.md    → this file
```

| File | Main parts |
|---|---|
| `index.html` | Sticky navigation, 5 `<section>` elements with ids (`#transit`, `#keys`, `#certs`, `#survey`, `#padlock`) so the menu links jump to them |
| `style.css` | Theme variables, card and button styles, one block per section, phone rules in `@media (max-width: 600px)` |
| `script.js` | One part per section, in the same order as the page |

---

## ▶️ Run it yourself

1. Click **Code → Download ZIP** and unzip it.
2. Double-click **index.html**. It opens in your browser, with no installation or server needed.

The live survey charts need an internet connection. Offline, they show the labelled sample data.

---

## 🤝 How to contribute

1. Click **Fork** (top right) to make your own copy.
2. Open a file, click the ✏️ pencil, and make your change.
3. Click **Commit changes**.
4. Click **Contribute → Open pull request** and describe what you changed.

When a pull request is reviewed and merged, GitHub Pages **republishes the website automatically** within about a minute.

> ⚠️ Keep the file names `index.html`, `style.css` and `script.js`, or the website stops loading.

---

## 🧗 Challenges and what we learned

| Challenge | How we solved it |
|---|---|
| Showing encryption in a way people *feel* | Used real AES from the browser instead of fake scrambled text |
| RSA numbers are too big for normal JavaScript | Used **BigInt** and square-and-multiply |
| Getting survey answers into the website | Published the Google Sheet as CSV and read it with `fetch()` |
| Browser showing old results | Cache-busting with `Date.now()` and `cache: 'no-store'` |
| Survey answers could contain harmful code | Escaped all text with `esc()` to prevent XSS |
| Making it work on phones | CSS Grid with `auto-fit` and `minmax()` |

**Biggest lesson:** the padlock protects the *connection*, not the *person*. Checking the domain and turning on 2FA matter as much as HTTPS itself.

---

## 🚀 Future improvements
- An Arabic version with right-to-left layout
- A step-by-step animation of the full TLS 1.3 handshake
- More "spot the fake" examples, including fake QR codes
- Comparing answers by age group

---

## 👥 Team

| | Name |
|:-:|---|
| 🧑‍💻 | **Ziad** |
| 🧑‍💻 | **Omar Ahmed Fawzy** |
| 🧑‍💻 | **Ali Zidane** |
| 🧑‍💻 | **Mohammed Wael** |
| 🧑‍💻 | **Yassin** |

---

## 📚 Sources

- [MDN Web Docs: HTTPS](https://developer.mozilla.org/en-US/docs/Glossary/HTTPS)
- [MDN Web Docs: Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
- [MDN Web Docs: BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)
- [Cloudflare: What is TLS?](https://www.cloudflare.com/learning/ssl/transport-layer-security-tls/)
- [Let's Encrypt: How it works](https://letsencrypt.org/how-it-works/)
- [OWASP: Cross Site Scripting (XSS)](https://owasp.org/www-community/attacks/xss/)
- [CISA: Turn on multifactor authentication](https://www.cisa.gov/secure-our-world/turn-mfa)

<div align="center">

### 🔒 The padlock means *private*, not *honest*. Always check the domain.

</div>
