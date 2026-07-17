import type { AI2DPlayer, ControlPointState } from '@ai2d/runtime';

type Emotion = 'happy' | 'sad' | 'surprise' | 'angry';

const EMOTIONS: Record<Emotion, ControlPointState> = {
  happy: { headTilt: 0.3, mouthOpen: 0.45 },
  sad: { headTilt: -0.45, mouthOpen: 0.05 },
  surprise: { headTilt: 0, mouthOpen: 1 },
  angry: { headTilt: 0.75, mouthOpen: 0.18 },
};

export function bindEmotionScene(
  player: AI2DPlayer,
  input: HTMLInputElement,
  applyButton: HTMLButtonElement,
  status: HTMLElement,
  chips: HTMLButtonElement[] = [],
): void {
  const apply = (nextEmotion = input.value) => {
    const emotion = normalizeEmotion(nextEmotion);
    if (!emotion) {
      status.textContent = 'emotion: use happy / sad / surprise / angry';
      status.dataset.state = 'error';
      return;
    }

    input.value = emotion;
    player.setControlPoints(EMOTIONS[emotion]);
    if (emotion === 'happy' || emotion === 'surprise') {
      player.play('mouth');
      window.setTimeout(() => player.play('breath'), 360);
    }
    status.textContent = `emotion: ${emotion} · layer controls applied`;
    status.dataset.state = 'ready';
    syncChips(chips, emotion);
  };

  applyButton.addEventListener('click', () => apply());
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') apply();
  });
  chips.forEach((chip) => {
    chip.addEventListener('click', () => apply(chip.dataset.emotion));
  });
}

function syncChips(chips: HTMLButtonElement[], activeEmotion: Emotion): void {
  chips.forEach((chip) => {
    chip.classList.toggle('is-active', chip.dataset.emotion === activeEmotion);
  });
}

function normalizeEmotion(value: string | undefined): Emotion | null {
  const normalized = value?.trim().toLowerCase();
  if (normalized === 'happy' || normalized === 'sad' || normalized === 'surprise' || normalized === 'angry') {
    return normalized;
  }
  return null;
}
