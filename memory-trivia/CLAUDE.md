# memory-trivia

Gefen's memory + trivia game. Gefen is building their first app — explain things simply, in Hebrew, and use gender-neutral or plural Hebrew forms when addressing them.

- Vanilla HTML/CSS/JS, no build, must work from `file://` (no ES modules).
- Card content lives in `js/cards.js` (global `CARD_PAIRS`); tunables (`MAX_MISTAKES`, `EXTRA_TURN_ON_PAIR`) at top of `js/game.js`.
- Avoid flag emojis — they render as letters on Windows.
- Answer pictures are local files in `img/` taken from Wikimedia Commons; only use public-domain or CC-licensed images and add every new one to `img/CREDITS.md` (CC BY-SA requires attribution). Wikipedia API rate-limits fast — batch requests.
- Background: beige with decorative question words (מי? מה? איפה? מתי? למה?) — Gefen's design choice; the trivia questions themselves are about people.
- Rules decided by Gefen: 1–4 players, dice decides order (ties re-roll), flip 2 cards then call "pair / not pair", wrong call = mistake, 3 mistakes = out, correct pair = you take it. Eliminated players' pairs don't count toward winning.
