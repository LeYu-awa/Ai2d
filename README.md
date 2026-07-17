# AI2D

AI-native 2D character animation compiler and Canvas runtime.

AI2D turns layered artwork and semantic control points into real-time animated characters.

- No Cubism SDK
- No WebGL required
- Plain JSON IR
- Canvas 2D runtime

## Quick start

```bash
npm install
npm run build
npm run dev
```

## Generate a sample package

```bash
node packages/cli/dist/cli.js sample --out-dir ./tmp/ai2d-mini
node packages/cli/dist/cli.js validate ./tmp/ai2d-mini/character.ir.json
```

The generated package contains:

```text
ai2d-mini/
├── character.ir.json
├── body.svg
├── head.svg
├── eyes-open.svg
├── eyes-closed.svg
└── mouth.svg
```

## Packages

- `@ai2d/cli` — generates and validates AI2D IR files and sample model packages
- `@ai2d/runtime` — loads AI2D IR and renders animated characters on Canvas 2D

## Demo scenes

1. Breath loop
2. Blink
3. Mouth open
4. Mouse follow (`lookX` control point)
5. Emotion input (`happy`, `sad`, `surprise`, `angry`)

## Runtime API

```ts
import { AI2DPlayer } from '@ai2d/runtime';

const player = new AI2DPlayer(canvas);
await player.load('/models/mini/character.ir.json');
player.play('breath');
```

## Roadmap

| Version | Focus |
|---------|-------|
| v0.1 | Bilinear mesh deformation, clip-based triangle rendering, 5 demo scenes |
| v0.2 | TPS backend, PSD layer parser, Canvas transform optimization |
| v0.3 | GIF/MP4 export, multi-character scenes, editor UI prototype |

## License

MIT
