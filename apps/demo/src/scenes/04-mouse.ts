import type { AI2DPlayer } from '@ai2d/runtime';

export function bindMouseScene(player: AI2DPlayer, canvas: HTMLCanvasElement, status: HTMLElement): void {
  let targetLook = 0;
  let currentLook = 0;

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    targetLook = clamp(nx, -1, 1);
    status.textContent = `mouse: lookX ${targetLook.toFixed(2)}`;
  });

  canvas.addEventListener('pointerleave', () => {
    targetLook = 0;
    status.textContent = 'mouse: idle';
  });

  player.on('frame', () => {
    currentLook += (targetLook - currentLook) * 0.12;
    player.setControlPoints({ lookX: currentLook });
  });
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
