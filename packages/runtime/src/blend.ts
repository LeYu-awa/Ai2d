import type { BlendMode } from './types';

export function toCanvasBlendMode(blendMode: BlendMode): GlobalCompositeOperation {
  switch (blendMode) {
    case 'multiply':
      return 'multiply';
    case 'screen':
      return 'screen';
    case 'normal':
    default:
      return 'source-over';
  }
}
