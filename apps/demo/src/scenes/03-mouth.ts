import type { AI2DPlayer } from '@ai2d/runtime';

export function bindMouthScene(player: AI2DPlayer, button: HTMLButtonElement): void {
  const play = () => {
    player.play('mouth');
    window.setTimeout(() => player.play('breath'), 360);
  };

  button.addEventListener('click', play);
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') play();
  });
}
