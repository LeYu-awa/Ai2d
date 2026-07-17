import type { AI2DPlayer } from '@ai2d/runtime';

export function bindBlinkScene(player: AI2DPlayer, button: HTMLButtonElement): void {
  button.addEventListener('click', () => {
    player.play('blink');
    window.setTimeout(() => player.play('breath'), 220);
  });

  window.setInterval(() => {
    player.play('blink');
    window.setTimeout(() => player.play('breath'), 220);
  }, 4200);
}
