import type { AI2DPlayer } from '@ai2d/runtime';

export function bindBreathScene(player: AI2DPlayer, button: HTMLButtonElement): void {
  button.addEventListener('click', () => {
    player.play('breath');
  });
}
