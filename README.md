# Arlan’s Chess Quest

A home-network chess practice game for a seven-year-old who knows how the pieces move. No account, cloud backend, or API key is required to play.

## Play

For GitHub Pages, publish the main branch from the repository root. The root index opens the game in `dist/`; `.nojekyll` preserves static assets. The game can also be served locally as below.

With Python 3 installed, run from this directory:

```sh
python3 -m http.server 4173 --bind 0.0.0.0 --directory dist
```

On Windows, use `py` in place of `python3` if needed. Open http://localhost:4173 on the host. On another computer on the same home Wi-Fi, open `http://HOST_LAN_IP:4173`. Keep the host awake and the server running. Allow the server through the host firewall if prompted.

## Learning path

Part 1 has 21 missions across five chapters; Parts 2–5 add 84 missions across twenty more chapters:

- Chess detective: four introductory tasks about safe moves, loose pieces, and threats.
- Checkmate magic: six finishing patterns and a promotion exercise.
- Double trouble: two knight-fork combinations.
- Think ahead: four optional two-move combinations with automatic opponent replies.
- Write your moves: five English notation lessons covering squares and pawn moves, N for knight, captures, check, and checkmate.

Each notation lesson has three stages: explanation and worked example, guided practice, then an independent question. Wrong answers reveal the rule and allow a retry. A star is earned only after the independent example. This is an introduction, not complete coverage of notation: disambiguation, castling, promotion notation, and scorekeeping remain future lessons.

The tactics contain eleven transcribed positions from the user-provided Kostrov/Rozhkov *1000 Chess Problems* books (Years 1–3) and five original warm-ups. Each position identifies its source. Full PDFs are not included. This curated game does not cover every topic in the books.

## Natural voice

Kokoro Heart (`af_heart`) narrates questions, hints, feedback, and notation lessons. All recordings are bundled in `dist/audio/` and decoded before the voice-start button becomes available. No speech model runs on the playing computer. Once prepared, playback starts from memory without per-question synthesis or download waits. Voice can be switched off at any time. Silent play is available during preparation.

Progress stays in this browser and does not sync between computers. Voice selection at startup is explicit to satisfy browser audio playback requirements. No microphone is used.

## Development and validation

Static application: `dist/index.html`, `dist/style.css`, `dist/app.js`, and `dist/speech.mjs`.

With Node.js installed, run `npm test`. Tests cover audio readiness, queuing and cancellation, recorded-text coverage, all notation stages, retries, completion, and returning to normal chess.

To regenerate the validated puzzle data:

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python scripts/make_puzzles.py
.venv/bin/python scripts/make_notation.py
```

On Windows, use `.venv\Scripts\python` and `.venv\Scripts\pip`.

To regenerate narration, install Node.js and FFmpeg, then:

```sh
npm ci
npm run generate:voice
npm test
```

The generator uses Kokoro-82M from Hugging Face, downloads its model on the development machine, and skips existing audio files. Update its text inventory when changing spoken text. Generated MP3 files and the manifest are required for playback.

## Assets and sources

- Kokoro / kokoro-js: Apache-2.0; license bundled in `dist/audio/KOKORO-LICENSE.txt`.
- Chess piece images: bundled from the Chess.com `ejgfv` piece set; third-party artwork, not claimed as original project artwork.
- Typography: Google Fonts, DM Sans and Outfit, with system fallbacks.
- Source exercises: V. Kostrov and P. Rozhkov; printed page references appear inside the game.

There are no secrets or original PDF scans in this repository. The optional `.openai` configuration belongs to a separate hosted deployment and is not needed for local play.

The optional audio-generation dependency tree currently has npm audit advisories in transitive image/archive packages. It is development-only and is not loaded by the static game. Review and update those dependencies before using the generator with untrusted assets. Playing the game and running the tests do not require npm dependencies.

## Mission menu and written moves

The opening menu lists five expandable parts. Each contains five expandable chapters and 21 missions, for 105 missions in total. Completed parts, chapters and missions are highlighted; unfinished entries are grey but selectable. Completion offers Previous, Next, and Main menu (unavailable boundary directions are disabled).

Chess moves are entered using exact English algebraic notation (for example `Nxd5`, including check or mate suffixes when needed). The “don't know how to write” button enables mouse input for one move, with three uses per tab session, preserved through refresh using sessionStorage. A remaining-use message appears for three seconds. The introductory notation lessons retain their explain / guided / independent learning sequence.

## Parts 2–5

- Part 2: Spot the threat — diagonal, knight, file, queen and pawn checks.
- Part 3: Save your pieces — rescue rooks, queens, knights and bishops, then practise safe retreats.
- Part 4: Smart trades — compare pawn, minor-piece, rook and queen values.
- Part 5: Pawn endings — passed pawns, capture-promotions, active kings, promotion races and knight underpromotions.

Each new part has five chapters with 4, 4, 4, 4 and 5 missions. These are original teaching variations, including reflected boards and opposite-colour positions, clearly labelled in their source notes; they are not additional transcriptions from the books. Run `python scripts/make_next_chapters.py` with python-chess installed to regenerate and validate them. Existing mission IDs 1–21 are preserved, so saved Part 1 completion remains intact.
