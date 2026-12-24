# CLASH//N — Nontransitive Arena

A sleek, zero-registration, arcade-styled one-player web game implementing generalized **Rock / Paper / Scissors** for any **odd number of moves ≥ 3**, complete with:

- **Provable Fairness (HMAC-SHA256 Commit–Reveal):** Before you select a move, the computer picks its move with CSPRNG, generates a fresh 256-bit secret key, and locks in `HMAC-SHA256(secretKeyHex, computerMoveName)`. After you choose, the move and key are revealed so you can verify mathematically that the computer never switched its move — right inside the interactive **Verify Fairness** panel or externally via OpenSSL / Node.js / Python.
- **Customizable Arena & Drag-and-Drop Rules:** Starts with classic `Rock / Paper / Scissors`. Open **Settings** to add, remove, rename, or reroll moves (new moves automatically get fun names like `Osiris`, `Fire`, `Borg`, `Zephyr`, `Kraken`, `Nova`, etc. — never `Untitled move 1` or `undefined`). Drag and drop rows to reshape the nontransitive winning cycle while watching the live SVG **Rules Wheel** update in real time.
- **Built-in AI Oracle Help Bot (Part 2):** Slide-out natural-language assistant synced live to your current move lineup and order. Ask questions like *"What move wins against Osiris?"*, *"Does Paper beat Rock?"*, *"What is the best possible strategy?"*, or *"How does HMAC fairness work?"* — with typo tolerance and live matchup reasoning.

## How the Nontransitive Rules Work

For any odd number of moves `N ≥ 3` ordered `[M₀, M₁, …, M_{N-1}]` with `half = (N - 1) / 2`:

- Each move **beats** the `half` moves immediately **before** it cyclically.
- Each move **loses to** the `half` moves immediately **after** it cyclically.
- Matching moves result in a **draw**.

With the default order `[Rock, Paper, Scissors]` (`N = 3, half = 1`):
- `Paper` beats `Rock`
- `Scissors` beats `Paper`
- `Rock` beats `Scissors`

## Tech Stack

- **React 19** + **TypeScript** + **Vite 6**
- **Tailwind CSS v4**
- **@dnd-kit** (drag-and-drop move reordering)
- **Web Crypto API** (CSPRNG + HMAC-SHA256, with pure-JS fallback)
- **lucide-react** & **canvas-confetti** & **Web Audio API** sound effects

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Deployment

Includes ready-to-use SPA configs for both **Vercel** (`vercel.json`) and **Netlify** (`netlify.toml`).
