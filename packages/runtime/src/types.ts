export type TextureFormat = 'png' | 'webp' | 'jpg' | 'svg';
export type BlendMode = 'normal' | 'multiply' | 'screen';
export type Easing = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut';

export interface MeshDefinition {
  cols: number;
  rows: number;
  vertices: [number, number][];
  triangles?: number[];
}

export interface TransformDefinition {
  x?: number;
  y?: number;
  scaleX?: number;
  scaleY?: number;
  rotation?: number;
  opacity?: number;
}

export interface LayerDefinition {
  id: string;
  name: string;
  texture: string;
  textureFormat: TextureFormat;
  width: number;
  height: number;
  zIndex: number;
  originX: number;
  originY: number;
  blendMode: BlendMode;
  opacity: number;
  transform?: TransformDefinition;
  mesh?: MeshDefinition;
}

export interface ControlPointDefinition {
  id: string;
  label: string;
  range: [number, number];
  defaultValue: number;
  influences: Record<string, Record<string, [number, number][]>>;
}

export interface AnimationKeyframe {
  time: number;
  controlPoints: Record<string, number>;
  transforms?: Record<string, TransformDefinition>;
  easing?: Easing;
}

export interface AnimationClip {
  id: string;
  name: string;
  duration: number;
  keyframes: AnimationKeyframe[];
  loop?: boolean;
}

export interface CharacterDefinition {
  formatVersion: string;
  name: string;
  width: number;
  height: number;
  layers: LayerDefinition[];
  controlPoints: ControlPointDefinition[];
  animations?: AnimationClip[];
  defaultAnimation?: string;
}

export interface AI2DPlayerOptions {
  width?: number;
  height?: number;
  fps?: number;
  backgroundColor?: string;
  devicePixelRatio?: number;
}

export interface ControlPointState {
  [controlPointId: string]: number;
}

export type AI2DEventName = 'frame' | 'load' | 'error';
