import type { LayerDefinition, MeshDefinition } from './types';

export interface RuntimeVertex {
  u: number;
  v: number;
  x: number;
  y: number;
}

export function createDefaultMesh(cols = 2, rows = 2): MeshDefinition {
  const vertices: [number, number][] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      vertices.push([
        cols === 1 ? 0 : col / (cols - 1),
        rows === 1 ? 0 : row / (rows - 1),
      ]);
    }
  }

  return {
    cols,
    rows,
    vertices,
    triangles: createGridTriangles(cols, rows),
  };
}

export function createGridTriangles(cols: number, rows: number): number[] {
  const triangles: number[] = [];

  for (let row = 0; row < rows - 1; row += 1) {
    for (let col = 0; col < cols - 1; col += 1) {
      const topLeft = row * cols + col;
      const topRight = topLeft + 1;
      const bottomLeft = topLeft + cols;
      const bottomRight = bottomLeft + 1;

      triangles.push(topLeft, bottomLeft, topRight);
      triangles.push(topRight, bottomLeft, bottomRight);
    }
  }

  return triangles;
}

export function createRuntimeVertices(
  layer: LayerDefinition,
  controlPoints: Record<string, number>,
): RuntimeVertex[] {
  const mesh = layer.mesh ?? createDefaultMesh(2, 2);
  const vertices = mesh.vertices.map(([u, v]) => ({
    u,
    v,
    x: u * layer.width,
    y: v * layer.height,
  }));

  for (const controlPointId of Object.keys(controlPoints)) {
    const value = controlPoints[controlPointId] ?? 0;
    if (value === 0) continue;

    // influence 查找由 player 汇总后写入 layerInfluences，mesh 模块只负责顶点计算。
  }

  return vertices;
}

export function applyLayerInfluences(
  layer: LayerDefinition,
  vertices: RuntimeVertex[],
  layerInfluences: Record<string, Record<string, [string, number, number][]>>,
  controlPoints: Record<string, number>,
): RuntimeVertex[] {
  const byLayer = layerInfluences[layer.id];
  if (!byLayer) return vertices;

  return vertices.map((vertex, index) => {
    const influences = byLayer[String(index)];
    if (!influences?.length) return vertex;

    let dx = 0;
    let dy = 0;

    for (const [controlPointId, offsetX, offsetY] of influences) {
      const value = controlPoints[controlPointId] ?? 0;
      dx += offsetX * value * layer.width;
      dy += offsetY * value * layer.height;
    }

    return {
      ...vertex,
      x: vertex.x + dx,
      y: vertex.y + dy,
    };
  });
}

export function drawMeshLayer(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  layer: LayerDefinition,
  vertices: RuntimeVertex[],
): void {
  const mesh = layer.mesh ?? createDefaultMesh(2, 2);
  const triangles = mesh.triangles ?? createGridTriangles(mesh.cols, mesh.rows);

  for (let i = 0; i < triangles.length; i += 3) {
    const a = vertices[triangles[i]];
    const b = vertices[triangles[i + 1]];
    const c = vertices[triangles[i + 2]];

    if (!a || !b || !c) continue;

    const minU = Math.min(a.u, b.u, c.u);
    const maxU = Math.max(a.u, b.u, c.u);
    const minV = Math.min(a.v, b.v, c.v);
    const maxV = Math.max(a.v, b.v, c.v);
    const minX = Math.min(a.x, b.x, c.x);
    const maxX = Math.max(a.x, b.x, c.x);
    const minY = Math.min(a.y, b.y, c.y);
    const maxY = Math.max(a.y, b.y, c.y);

    const sw = Math.max(1, (maxU - minU) * layer.width);
    const sh = Math.max(1, (maxV - minV) * layer.height);
    const dw = Math.max(1, maxX - minX);
    const dh = Math.max(1, maxY - minY);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(
      image,
      minU * layer.width,
      minV * layer.height,
      sw,
      sh,
      minX,
      minY,
      dw,
      dh,
    );
    ctx.restore();
  }
}
