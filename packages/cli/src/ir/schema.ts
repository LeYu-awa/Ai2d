import { z } from 'zod';

export const TextureFormatSchema = z.enum(['png', 'webp', 'jpg', 'svg']);
export const BlendModeSchema = z.enum(['normal', 'multiply', 'screen']);
export const EasingSchema = z.enum(['linear', 'easeIn', 'easeOut', 'easeInOut']);

export const TransformSchema = z.object({
  x: z.number().optional(),
  y: z.number().optional(),
  scaleX: z.number().optional(),
  scaleY: z.number().optional(),
  rotation: z.number().optional(),
  opacity: z.number().min(0).max(1).optional(),
});

export const MeshSchema = z.object({
  cols: z.number().int().min(2).default(4),
  rows: z.number().int().min(2).default(4),
  vertices: z.array(z.tuple([z.number(), z.number()])),
  triangles: z.array(z.number().int().min(0)).optional(),
});

export const LayerSchema = z.object({
  id: z.string(),
  name: z.string(),
  texture: z.string(),
  textureFormat: TextureFormatSchema,
  width: z.number().positive(),
  height: z.number().positive(),
  zIndex: z.number().default(0),
  originX: z.number().default(0.5),
  originY: z.number().default(0.5),
  blendMode: BlendModeSchema.default('normal'),
  opacity: z.number().min(0).max(1).default(1),
  transform: TransformSchema.optional(),
  mesh: MeshSchema.optional(),
});

export const ControlPointSchema = z.object({
  id: z.string(),
  label: z.string(),
  range: z.tuple([z.number(), z.number()]).default([0, 1]),
  defaultValue: z.number().default(0),
  influences: z.record(
    z.string(),
    z.record(
      z.string(),
      z.array(z.tuple([z.number(), z.number()])),
    ),
  ),
});

export const AnimationKeyframeSchema = z.object({
  time: z.number().min(0),
  controlPoints: z.record(z.string(), z.number()).default({}),
  transforms: z.record(z.string(), TransformSchema).optional(),
  easing: EasingSchema.optional().default('easeInOut'),
});

export const AnimationClipSchema = z.object({
  id: z.string(),
  name: z.string(),
  duration: z.number().positive(),
  keyframes: z.array(AnimationKeyframeSchema).min(1),
  loop: z.boolean().default(true),
});

export const CharacterSchema = z.object({
  formatVersion: z.string().default('ai2d-v0.1'),
  name: z.string(),
  width: z.number().positive(),
  height: z.number().positive(),
  layers: z.array(LayerSchema).min(1),
  controlPoints: z.array(ControlPointSchema).default([]),
  animations: z.array(AnimationClipSchema).default([]),
  defaultAnimation: z.string().optional(),
});

export type CharacterSchema = z.infer<typeof CharacterSchema>;
