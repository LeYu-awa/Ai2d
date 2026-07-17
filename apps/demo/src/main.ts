import { AI2DPlayer } from '@ai2d/runtime';
import { bindBreathScene } from './scenes/01-breath';
import { bindBlinkScene } from './scenes/02-blink';
import { bindMouthScene } from './scenes/03-mouth';
import { bindMouseScene } from './scenes/04-mouse';
import { bindEmotionScene } from './scenes/05-emotion';
import './style.css';

const canvas = document.querySelector<HTMLCanvasElement>('#stage');
const frameCost = document.querySelector<HTMLElement>('#frameCost');
const sceneStatus = document.querySelector<HTMLElement>('#sceneStatus');
const breathBtn = document.querySelector<HTMLButtonElement>('#breathBtn');
const blinkBtn = document.querySelector<HTMLButtonElement>('#blinkBtn');
const mouthBtn = document.querySelector<HTMLButtonElement>('#mouthBtn');
const emotionInput = document.querySelector<HTMLInputElement>('#emotionInput');
const emotionBtn = document.querySelector<HTMLButtonElement>('#emotionBtn');
const emotionChips = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-emotion]'));
const actionButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-action]'));

if (!canvas || !frameCost || !sceneStatus || !breathBtn || !blinkBtn || !mouthBtn || !emotionInput || !emotionBtn) {
  throw new Error('AI2D demo DOM is incomplete.');
}

const player = new AI2DPlayer(canvas, {
  width: 600,
  height: 800,
  fps: 30,
  backgroundColor: '#fff7ed',
  devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
});

setRuntimeState('loading');

void player.load('/models/mini/character.ir.json').then(() => {
  player.play('breath');
  setRuntimeState('ready');
  markAction('breath');

  bindBreathScene(player, breathBtn);
  bindBlinkScene(player, blinkBtn);
  bindMouthScene(player, mouthBtn);
  bindMouseScene(player, canvas, sceneStatus);
  bindEmotionScene(player, emotionInput, emotionBtn, sceneStatus, emotionChips);

  actionButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const action = button.dataset.action;
      if (!action) return;
      markAction(action);
      if (action !== 'breath') {
        window.setTimeout(() => markAction('breath'), action === 'mouth' ? 380 : 240);
      }
    });
  });

  player.on('frame', () => {
    frameCost.textContent = `${canvas.dataset.ai2dFrameCost ?? '--'} ms`;
  });
}).catch((error: unknown) => {
  setRuntimeState('error');
  console.error(error);
});

function setRuntimeState(state: 'loading' | 'ready' | 'error'): void {
  if (!sceneStatus) return;
  sceneStatus.dataset.state = state;
  sceneStatus.textContent = state === 'ready'
    ? 'runtime: ready · move pointer on stage'
    : state === 'error'
      ? 'runtime: failed to load character IR'
      : 'runtime: loading character IR';
}

function markAction(action: string): void {
  actionButtons.forEach((button) => {
    button.classList.toggle('is-active', button.dataset.action === action);
  });
}
