import { toCanvasBlendMode } from './blend';
import { applyLayerInfluences, createDefaultMesh, createGridTriangles, drawMeshLayer } from './mesh';
import { ease, lerp } from './tween';
import type {
  AI2DEventName,
  AI2DPlayerOptions,
  AnimationClip,
  AnimationKeyframe,
  CharacterDefinition,
  ControlPointState,
  LayerDefinition,
  TransformDefinition,
} from './types';

type Handler = (...args: any[]) => void;

type LoadedImage = HTMLImageElement | SVGImageElement;

interface ActiveAnimationState {
  clip: AnimationClip;
  startedAt: number;
}

const DEFAULT_OPTIONS: Required<AI2DPlayerOptions> = {
  width: 600,
  height: 800,
  fps: 30,
  backgroundColor: 'transparent',
  devicePixelRatio: 1,
};

export class AI2DPlayer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private options: Required<AI2DPlayerOptions>;
  private character: CharacterDefinition | null = null;
  private textures = new Map<string, LoadedImage>();
  private controlPoints: ControlPointState = {};
  private controlPointOverrides: ControlPointState = {};
  private baseControlPoints: ControlPointState = {};
  private layerTransforms: Record<string, TransformDefinition> = {};
  private animation: ActiveAnimationState | null = null;
  private rafId = 0;
  private running = false;
  private lastFrameAt = 0;
  private handlers: Partial<Record<AI2DEventName, Handler[]>> = {};
  private baseUrl = '';

  constructor(canvas: HTMLCanvasElement, options: AI2DPlayerOptions = {}) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('AI2DPlayer requires a 2D canvas context.');

    this.canvas = canvas;
    this.ctx = ctx;
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this.resize(this.options.width, this.options.height);
  }

  async load(irPath: string): Promise<void> {
    const response = await fetch(irPath);
    if (!response.ok) {
      throw new Error(`Failed to load AI2D IR: ${irPath}`);
    }

    const ir = (await response.json()) as CharacterDefinition;
    const base = new URL(irPath, window.location.href);
    base.pathname = base.pathname.slice(0, base.pathname.lastIndexOf('/') + 1);
    this.baseUrl = base.toString();
    await this.loadFromIR(ir);
  }

  async loadFromIR(ir: CharacterDefinition): Promise<void> {
    this.character = normalizeCharacter(ir);
    this.resize(this.character.width, this.character.height);
    this.baseControlPoints = Object.fromEntries(
      this.character.controlPoints.map((cp) => [cp.id, cp.defaultValue]),
    );
    this.controlPointOverrides = {};
    this.controlPoints = { ...this.baseControlPoints };
    this.layerTransforms = Object.fromEntries(
      this.character.layers.map((layer) => [layer.id, { ...layer.transform }]),
    );
    await this.loadTextures();
    this.render(performance.now());
    this.emit('load');
  }

  play(clipId?: string): void {
    if (!this.character) return;

    const targetClipId = clipId ?? this.character.defaultAnimation;
    const clip = this.character.animations?.find((item) => item.id === targetClipId)
      ?? this.character.animations?.[0];

    if (clip) {
      this.animation = {
        clip,
        startedAt: performance.now(),
      };
    }

    if (!this.running) {
      this.running = true;
      this.lastFrameAt = 0;
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  pause(): void {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  resume(): void {
    if (this.running) return;
    this.running = true;
    this.rafId = requestAnimationFrame(this.tick);
  }

  stop(): void {
    this.pause();
    this.animation = null;
    this.controlPointOverrides = {};
    this.controlPoints = { ...this.baseControlPoints };
    this.render(performance.now());
  }

  setTime(timeMs: number): void {
    if (!this.animation) return;
    this.applyAnimationFrame(this.animation.clip, timeMs);
    this.render(performance.now());
  }

  setControlPoints(cp: ControlPointState): void {
    this.controlPointOverrides = {
      ...this.controlPointOverrides,
      ...cp,
    };
    this.controlPoints = {
      ...this.controlPoints,
      ...this.controlPointOverrides,
    };
    this.render(performance.now());
  }

  getControlPoints(): ControlPointState {
    return { ...this.controlPoints };
  }

  resetControlPoints(): void {
    this.controlPointOverrides = {};
    this.controlPoints = { ...this.baseControlPoints };
    this.render(performance.now());
  }

  capture(): ImageData {
    return this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
  }

  async exportFrames(options: { duration: number; fps: number }): Promise<ImageData[]> {
    const frames: ImageData[] = [];
    const frameCount = Math.max(1, Math.ceil((options.duration / 1000) * options.fps));
    const step = options.duration / frameCount;

    for (let index = 0; index < frameCount; index += 1) {
      this.setTime(index * step);
      frames.push(this.capture());
    }

    return frames;
  }

  get isPlaying(): boolean {
    return this.running;
  }

  get duration(): number {
    return this.animation?.clip.duration ?? 0;
  }

  on(event: AI2DEventName, handler: Handler): void {
    this.handlers[event] ??= [];
    this.handlers[event]?.push(handler);
  }

  destroy(): void {
    this.pause();
    this.textures.clear();
    this.handlers = {};
    this.character = null;
  }

  private readonly tick = (now: number): void => {
    if (!this.running) return;

    const frameInterval = 1000 / this.options.fps;
    if (!this.lastFrameAt || now - this.lastFrameAt >= frameInterval) {
      this.lastFrameAt = now;
      if (this.animation) {
        const elapsed = now - this.animation.startedAt;
        const clipTime = this.animation.clip.loop === false
          ? Math.min(elapsed, this.animation.clip.duration)
          : elapsed % this.animation.clip.duration;
        this.applyAnimationFrame(this.animation.clip, clipTime);
      }
      this.render(now);
      this.emit('frame', now);
    }

    this.rafId = requestAnimationFrame(this.tick);
  };

  private async loadTextures(): Promise<void> {
    if (!this.character) return;

    await Promise.all(this.character.layers.map(async (layer) => {
      if (this.textures.has(layer.id)) return;
      const image = new Image();
      image.decoding = 'async';
      image.src = this.resolveTexture(layer.texture);
      await image.decode();
      this.textures.set(layer.id, image);
    }));
  }

  private resolveTexture(texture: string): string {
    if (/^(data:|https?:|\/)/.test(texture)) return texture;
    return new URL(texture, this.baseUrl || window.location.href).toString();
  }

  private resize(width: number, height: number): void {
    const ratio = this.options.devicePixelRatio || window.devicePixelRatio || 1;
    this.options.width = width;
    this.options.height = height;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  private applyAnimationFrame(clip: AnimationClip, time: number): void {
    const keyframes = [...clip.keyframes].sort((a, b) => a.time - b.time);
    if (!keyframes.length) return;

    const previous = findPreviousKeyframe(keyframes, time);
    const next = findNextKeyframe(keyframes, time);
    const span = Math.max(1, next.time - previous.time);
    const t = previous === next ? 0 : ease((time - previous.time) / span, next.easing ?? previous.easing);

    const nextControlPoints: ControlPointState = { ...this.baseControlPoints };
    const ids = new Set([
      ...Object.keys(previous.controlPoints),
      ...Object.keys(next.controlPoints),
    ]);

    for (const id of ids) {
      const from = previous.controlPoints[id] ?? this.baseControlPoints[id] ?? 0;
      const to = next.controlPoints[id] ?? from;
      nextControlPoints[id] = lerp(from, to, t);
    }

    this.controlPoints = {
      ...nextControlPoints,
      ...this.controlPointOverrides,
    };
    this.layerTransforms = interpolateTransforms(this.character?.layers ?? [], previous, next, t);
  }

  private render(now: number): void {
    if (!this.character) return;

    const start = performance.now();
    const ctx = this.ctx;

    ctx.save();
    ctx.setTransform(this.options.devicePixelRatio || window.devicePixelRatio || 1, 0, 0, this.options.devicePixelRatio || window.devicePixelRatio || 1, 0, 0);
    ctx.clearRect(0, 0, this.options.width, this.options.height);
    if (this.options.backgroundColor !== 'transparent') {
      ctx.fillStyle = this.options.backgroundColor;
      ctx.fillRect(0, 0, this.options.width, this.options.height);
    }

    const layers = [...this.character.layers].sort((a, b) => a.zIndex - b.zIndex);
    const layerInfluences = collectLayerInfluences(this.character.controlPoints);

    for (const layer of layers) {
      const image = this.textures.get(layer.id);
      if (!image) continue;
      this.renderLayer(ctx, image, layer, layerInfluences);
    }

    const cost = performance.now() - start;
    this.canvas.dataset.ai2dFrameCost = cost.toFixed(2);
    this.canvas.dataset.ai2dFrameTime = now.toFixed(0);
    ctx.restore();
  }

  private renderLayer(
    ctx: CanvasRenderingContext2D,
    image: LoadedImage,
    layer: LayerDefinition,
    layerInfluences: Record<string, Record<string, [string, number, number][]>>,
  ): void {
    const transform = {
      x: 0,
      y: 0,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      ...layer.transform,
      ...this.layerTransforms[layer.id],
    };

    ctx.save();
    ctx.globalAlpha = transform.opacity ?? layer.opacity;
    ctx.globalCompositeOperation = toCanvasBlendMode(layer.blendMode);
    ctx.translate(transform.x ?? 0, transform.y ?? 0);
    ctx.rotate(((transform.rotation ?? 0) * Math.PI) / 180);
    ctx.scale(transform.scaleX ?? 1, transform.scaleY ?? 1);
    ctx.translate(-layer.originX * layer.width, -layer.originY * layer.height);

    if (layer.mesh) {
      const baseMesh = layer.mesh ?? createDefaultMesh(2, 2);
      const vertices = baseMesh.vertices.map(([u, v]) => ({
        u,
        v,
        x: u * layer.width,
        y: v * layer.height,
      }));
      const influenced = applyLayerInfluences(layer, vertices, layerInfluences, this.controlPoints);
      drawMeshLayer(ctx, image, layer, influenced);
    } else {
      ctx.drawImage(image, 0, 0, layer.width, layer.height);
    }

    ctx.restore();
  }

  private emit(event: AI2DEventName, ...args: any[]): void {
    for (const handler of this.handlers[event] ?? []) {
      handler(...args);
    }
  }
}

function normalizeCharacter(ir: CharacterDefinition): CharacterDefinition {
  return {
    ...ir,
    layers: ir.layers.map((layer) => ({
      ...layer,
      zIndex: layer.zIndex ?? 0,
      blendMode: layer.blendMode ?? 'normal',
      opacity: layer.opacity ?? 1,
      originX: layer.originX ?? 0.5,
      originY: layer.originY ?? 0.5,
      mesh: layer.mesh
        ? {
          ...layer.mesh,
          triangles: layer.mesh.triangles ?? createGridTriangles(layer.mesh.cols, layer.mesh.rows),
        }
        : undefined,
    })),
    controlPoints: ir.controlPoints.map((cp) => ({
      ...cp,
      range: cp.range ?? [0, 1],
      defaultValue: cp.defaultValue ?? 0,
    })),
    animations: ir.animations ?? [],
  };
}

function collectLayerInfluences(controlPoints: CharacterDefinition['controlPoints']): Record<string, Record<string, [string, number, number][]>> {
  const result: Record<string, Record<string, [string, number, number][]>> = {};

  for (const controlPoint of controlPoints) {
    for (const [layerId, byVertex] of Object.entries(controlPoint.influences)) {
      result[layerId] ??= {};
      for (const [vertexIndex, offsets] of Object.entries(byVertex)) {
        result[layerId][vertexIndex] ??= [];
        for (const [dx, dy] of offsets) {
          result[layerId][vertexIndex].push([controlPoint.id, dx, dy]);
        }
      }
    }
  }

  return result;
}

function findPreviousKeyframe(keyframes: AnimationKeyframe[], time: number): AnimationKeyframe {
  let previous = keyframes[0];
  for (const keyframe of keyframes) {
    if (keyframe.time <= time) previous = keyframe;
  }
  return previous;
}

function findNextKeyframe(keyframes: AnimationKeyframe[], time: number): AnimationKeyframe {
  return keyframes.find((keyframe) => keyframe.time >= time) ?? keyframes[keyframes.length - 1];
}

function interpolateTransforms(
  layers: LayerDefinition[],
  previous: AnimationKeyframe,
  next: AnimationKeyframe,
  t: number,
): Record<string, TransformDefinition> {
  const transforms: Record<string, TransformDefinition> = {};
  const layerIds = new Set([
    ...layers.map((layer) => layer.id),
    ...Object.keys(previous.transforms ?? {}),
    ...Object.keys(next.transforms ?? {}),
  ]);

  for (const layerId of layerIds) {
    const base = layers.find((layer) => layer.id === layerId)?.transform ?? {};
    const from = { ...base, ...(previous.transforms?.[layerId] ?? {}) };
    const to = { ...from, ...(next.transforms?.[layerId] ?? {}) };
    transforms[layerId] = {
      x: lerp(from.x ?? 0, to.x ?? 0, t),
      y: lerp(from.y ?? 0, to.y ?? 0, t),
      scaleX: lerp(from.scaleX ?? 1, to.scaleX ?? 1, t),
      scaleY: lerp(from.scaleY ?? 1, to.scaleY ?? 1, t),
      rotation: lerp(from.rotation ?? 0, to.rotation ?? 0, t),
      opacity: lerp(from.opacity ?? 1, to.opacity ?? 1, t),
    };
  }

  return transforms;
}
