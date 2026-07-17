import type { CharacterSchema } from './ir/schema.js';

export interface SampleAsset {
  filename: string;
  content: string;
}

export function createSampleCharacter(): CharacterSchema {
  return {
    formatVersion: 'ai2d-v0.1',
    name: 'ai2d-mini',
    width: 600,
    height: 800,
    layers: [
      {
        id: 'body',
        name: 'Body',
        texture: 'body.svg',
        textureFormat: 'svg',
        width: 600,
        height: 800,
        zIndex: 0,
        originX: 0.5,
        originY: 0.5,
        blendMode: 'normal',
        opacity: 1,
        transform: { x: 300, y: 400, scaleX: 1, scaleY: 1, rotation: 0 },
      },
      {
        id: 'head',
        name: 'Head',
        texture: 'head.svg',
        textureFormat: 'svg',
        width: 240,
        height: 260,
        zIndex: 1,
        originX: 0.5,
        originY: 0.8,
        blendMode: 'normal',
        opacity: 1,
        transform: { x: 300, y: 298, scaleX: 1, scaleY: 1, rotation: 0 },
        mesh: {
          cols: 4,
          rows: 4,
          vertices: [
            [0, 0], [0.33, 0], [0.66, 0], [1, 0],
            [0, 0.33], [0.33, 0.33], [0.66, 0.33], [1, 0.33],
            [0, 0.66], [0.33, 0.66], [0.66, 0.66], [1, 0.66],
            [0, 1], [0.33, 1], [0.66, 1], [1, 1],
          ],
        },
      },
      {
        id: 'eyes-open',
        name: 'Eyes Open',
        texture: 'eyes-open.svg',
        textureFormat: 'svg',
        width: 160,
        height: 40,
        zIndex: 2,
        originX: 0.5,
        originY: 0.5,
        blendMode: 'normal',
        opacity: 1,
        transform: { x: 300, y: 248, scaleX: 1, scaleY: 1, rotation: 0, opacity: 1 },
      },
      {
        id: 'eyes-closed',
        name: 'Eyes Closed',
        texture: 'eyes-closed.svg',
        textureFormat: 'svg',
        width: 160,
        height: 40,
        zIndex: 3,
        originX: 0.5,
        originY: 0.5,
        blendMode: 'normal',
        opacity: 0,
        transform: { x: 300, y: 248, scaleX: 1, scaleY: 1, rotation: 0, opacity: 0 },
      },
      {
        id: 'mouth',
        name: 'Mouth',
        texture: 'mouth.svg',
        textureFormat: 'svg',
        width: 90,
        height: 50,
        zIndex: 4,
        originX: 0.5,
        originY: 0.5,
        blendMode: 'normal',
        opacity: 1,
        transform: { x: 300, y: 292, scaleX: 1, scaleY: 0.25, rotation: 0 },
      },
    ],
    controlPoints: [
      {
        id: 'headTilt',
        label: 'Head tilt',
        range: [-1, 1],
        defaultValue: 0,
        influences: {
          head: {
            '0': [[-0.02, 0.02]],
            '1': [[-0.01, 0.01]],
            '2': [[0.01, -0.01]],
            '3': [[0.02, -0.02]],
            '12': [[-0.02, 0.02]],
            '15': [[0.02, -0.02]],
          },
        },
      },
      {
        id: 'lookX',
        label: 'Look X',
        range: [-1, 1],
        defaultValue: 0,
        influences: {
          head: {
            '0': [[-0.015, 0]],
            '4': [[-0.01, 0]],
            '8': [[-0.01, 0]],
            '3': [[0.015, 0]],
            '7': [[0.01, 0]],
            '11': [[0.01, 0]],
          },
        },
      },
      {
        id: 'blink',
        label: 'Blink',
        range: [0, 1],
        defaultValue: 0,
        influences: {},
      },
      {
        id: 'mouthOpen',
        label: 'Mouth open',
        range: [0, 1],
        defaultValue: 0,
        influences: {},
      },
      {
        id: 'breath',
        label: 'Breath',
        range: [0, 1],
        defaultValue: 0,
        influences: {},
      },
    ],
    animations: [
      {
        id: 'breath',
        name: 'Breath',
        duration: 4000,
        loop: true,
        keyframes: [
          {
            time: 0,
            controlPoints: { breath: 0, blink: 0, mouthOpen: 0, headTilt: 0, lookX: 0 },
            transforms: {
              body: { x: 300, y: 400, scaleX: 1, scaleY: 1 },
              head: { x: 300, y: 298, rotation: 0 },
            },
            easing: 'easeInOut',
          },
          {
            time: 2000,
            controlPoints: { breath: 1, blink: 0, mouthOpen: 0, headTilt: 0.4, lookX: 0 },
            transforms: {
              body: { x: 300, y: 408, scaleX: 1.015, scaleY: 1.01 },
              head: { x: 300, y: 304, rotation: 1.2 },
            },
            easing: 'easeInOut',
          },
          {
            time: 4000,
            controlPoints: { breath: 0, blink: 0, mouthOpen: 0, headTilt: 0, lookX: 0 },
            transforms: {
              body: { x: 300, y: 400, scaleX: 1, scaleY: 1 },
              head: { x: 300, y: 298, rotation: 0 },
            },
            easing: 'easeInOut',
          },
        ],
      },
      {
        id: 'blink',
        name: 'Blink',
        duration: 180,
        loop: false,
        keyframes: [
          { time: 0, controlPoints: { blink: 0 }, transforms: { 'eyes-open': { x: 300, y: 248, scaleY: 1, opacity: 1 }, 'eyes-closed': { x: 300, y: 248, scaleY: 1, opacity: 0 } }, easing: 'easeInOut' },
          { time: 90, controlPoints: { blink: 1 }, transforms: { 'eyes-open': { x: 300, y: 248, scaleY: 0.1, opacity: 0 }, 'eyes-closed': { x: 300, y: 248, scaleY: 1, opacity: 1 } }, easing: 'easeInOut' },
          { time: 180, controlPoints: { blink: 0 }, transforms: { 'eyes-open': { x: 300, y: 248, scaleY: 1, opacity: 1 }, 'eyes-closed': { x: 300, y: 248, scaleY: 1, opacity: 0 } }, easing: 'easeInOut' },
        ],
      },
      {
        id: 'mouth',
        name: 'Mouth open',
        duration: 320,
        loop: false,
        keyframes: [
          { time: 0, controlPoints: { mouthOpen: 0 }, transforms: { mouth: { x: 300, y: 292, scaleX: 1, scaleY: 0.25 } }, easing: 'easeInOut' },
          { time: 160, controlPoints: { mouthOpen: 1 }, transforms: { mouth: { x: 300, y: 286, scaleX: 1, scaleY: 1 } }, easing: 'easeInOut' },
          { time: 320, controlPoints: { mouthOpen: 0 }, transforms: { mouth: { x: 300, y: 292, scaleX: 1, scaleY: 0.25 } }, easing: 'easeInOut' },
        ],
      },
    ],
    defaultAnimation: 'breath',
  };
}

export function createSampleAssets(): SampleAsset[] {
  return [
    {
      filename: 'body.svg',
      content: `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="body" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#f6d7cf"/>
      <stop offset="1" stop-color="#f0aeb4"/>
    </linearGradient>
  </defs>
  <rect width="600" height="800" fill="none"/>
  <path d="M205 390 C205 320 395 320 395 390 L430 740 C432 770 405 790 375 790 L225 790 C195 790 168 770 170 740 Z" fill="url(#body)"/>
  <path d="M228 430 C252 462 348 462 372 430" fill="none" stroke="#fff6f3" stroke-width="18" stroke-linecap="round" opacity="0.75"/>
  <path d="M220 520 C268 548 332 548 380 520" fill="none" stroke="#b76a76" stroke-width="6" opacity="0.35"/>
</svg>
`,
    },
    {
      filename: 'head.svg',
      content: `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="260" viewBox="0 0 240 260">
  <defs>
    <linearGradient id="skin" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#ffe8dc"/>
      <stop offset="1" stop-color="#ffc0b4"/>
    </linearGradient>
  </defs>
  <ellipse cx="120" cy="126" rx="104" ry="116" fill="url(#skin)"/>
  <path d="M28 104 C34 18 198 -18 218 94 C188 62 68 62 28 104 Z" fill="#7f4a54"/>
  <path d="M41 94 C82 38 160 34 209 95 C172 76 83 76 41 94 Z" fill="#98606b" opacity="0.8"/>
  <circle cx="76" cy="146" r="12" fill="#ff9fae" opacity="0.5"/>
  <circle cx="164" cy="146" r="12" fill="#ff9fae" opacity="0.5"/>
  <path d="M112 150 C118 160 122 160 128 150" fill="none" stroke="#b96f6c" stroke-width="4" stroke-linecap="round"/>
</svg>
`,
    },
    {
      filename: 'eyes-open.svg',
      content: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="40" viewBox="0 0 160 40">
  <path d="M18 20 C30 5 52 5 64 20" fill="none" stroke="#3b2931" stroke-width="6" stroke-linecap="round"/>
  <path d="M96 20 C108 5 130 5 142 20" fill="none" stroke="#3b2931" stroke-width="6" stroke-linecap="round"/>
  <circle cx="43" cy="20" r="9" fill="#3b2931"/>
  <circle cx="117" cy="20" r="9" fill="#3b2931"/>
  <circle cx="39" cy="16" r="3" fill="#ffffff" opacity="0.9"/>
  <circle cx="113" cy="16" r="3" fill="#ffffff" opacity="0.9"/>
</svg>
`,
    },
    {
      filename: 'eyes-closed.svg',
      content: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="40" viewBox="0 0 160 40">
  <path d="M20 22 C36 30 50 30 64 22" fill="none" stroke="#3b2931" stroke-width="6" stroke-linecap="round"/>
  <path d="M96 22 C112 30 128 30 142 22" fill="none" stroke="#3b2931" stroke-width="6" stroke-linecap="round"/>
</svg>
`,
    },
    {
      filename: 'mouth.svg',
      content: `<svg xmlns="http://www.w3.org/2000/svg" width="90" height="50" viewBox="0 0 90 50">
  <path d="M24 20 C36 34 54 34 66 20 C60 44 30 44 24 20 Z" fill="#6b2736"/>
  <path d="M31 31 C39 37 51 37 59 31" fill="none" stroke="#ff9fb0" stroke-width="5" stroke-linecap="round"/>
</svg>
`,
    },
  ];
}
