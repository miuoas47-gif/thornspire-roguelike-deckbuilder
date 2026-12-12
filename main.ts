// Thornspire — entry point (Node 22, no arguments, no dependencies).
// Writes the playable game (index.html, game.js, style.css) into
// $MAKEFUN_OUTPUT_DIR or ./out, then prints how to play. Deterministic:
// the same three files and the same stdout on every run, from any cwd.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), 'out'));
mkdirSync(out, { recursive: true });
for (const name of ['index.html', 'game.js', 'style.css']) {
  copyFileSync(join(here, name), join(out, name));
}

console.log('Thornspire — a roguelike deckbuilder');
console.log('');
console.log('How to play:');
console.log('  Open index.html in a browser (the copy written to the output folder,');
console.log('  or the one beside this file). No server, build step or network needed.');
console.log('');
console.log('  Climb 16 floors of a living tower. Pick a glowing node on the map —');
console.log('  fights, elites, rests, shops, events, treasure — draft 1 of 3 cards');
console.log('  after each victory, gather relics and potions, and slay the Verdant');
console.log('  Tyrant at the crown. In combat you have 3 Energy and draw 5 cards a');
console.log('  turn; enemy intents are always shown. Click cards and foes, or use');
console.log('  keys 1-9 to play a card, E to end the turn and D to view your deck.');
console.log('  Add ?seed=anything to the page address for a shareable seeded run.');
console.log('');
console.log('Wrote index.html, game.js and style.css to the output folder.');
