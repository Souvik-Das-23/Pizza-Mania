import * as THREE from 'three';

export const SLICE_COUNT = 8;
export const SLICE_ANGLE = (Math.PI * 2) / SLICE_COUNT;
export const PIZZA_RADIUS = 2.0;

/**
 * Generates planar circular UVs onto any horizontal (XZ) geometry so
 * procedural dough, sauce, and cheese maps map seamlessly without stretching.
 */
function applyPlanarXZUVs(geometry: THREE.BufferGeometry, radius: number) {
  const pos = geometry.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  const invDiameter = 1 / (radius * 2);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    uvs[i * 2] = x * invDiameter + 0.5;
    uvs[i * 2 + 1] = z * invDiameter + 0.5;
  }

  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Builds a solid watertight pie wedge geometry in the XZ plane for [startAngle, startAngle + angleSpan].
 */
function createWedgeGeometry(
  radius: number,
  height: number,
  startAngle: number,
  angleSpan: number,
  bevelSize = 0.014,
  bevelThickness = 0.012,
  scallopAmount = 0
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const segments = 14;
  const insetTip = 0.018;

  // Start near tip so adjacent slices don't z-fight at the exact origin
  const midAngle = startAngle + angleSpan * 0.5;
  shape.moveTo(Math.cos(midAngle) * insetTip, Math.sin(midAngle) * insetTip);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const theta = startAngle + t * angleSpan;
    const scallop =
      scallopAmount > 0
        ? Math.sin(theta * 14) * scallopAmount + Math.cos(theta * 23) * (scallopAmount * 0.5)
        : 0;
    const r = radius + scallop;
    // Note: rotateX(-Math.PI/2) flips Y -> -Z, so we use -Math.sin(theta) to keep standard polar CCW angle
    shape.lineTo(Math.cos(theta) * r, -Math.sin(theta) * r);
  }

  shape.closePath();

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: height,
    bevelEnabled: bevelSize > 0,
    bevelThickness,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 12,
  };

  const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geom.rotateX(-Math.PI / 2);
  return applyPlanarXZUVs(geom, PIZZA_RADIUS);
}

/**
 * Builds an organic, unevenly puffed Neapolitan cornicione rim tube along the outer arc of one slice.
 */
function createCornicioneGeometry(
  radius: number,
  startAngle: number,
  angleSpan: number,
  sliceIndex: number
): THREE.BufferGeometry {
  const arcPoints: THREE.Vector3[] = [];
  const steps = 12;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const theta = startAngle + t * angleSpan;
    // Slight organic hand-stretched wobble
    const radialJitter =
      Math.sin(theta * 7 + sliceIndex * 1.3) * 0.025 +
      Math.cos(theta * 13) * 0.012;
    const heightJitter =
      Math.sin(theta * 9 + sliceIndex) * 0.015 + 0.085;
    const r = radius + radialJitter;
    arcPoints.push(
      new THREE.Vector3(Math.cos(theta) * r, heightJitter, Math.sin(theta) * r)
    );
  }

  const curve = new THREE.CatmullRomCurve3(arcPoints);
  const tube = new THREE.TubeGeometry(curve, 16, 0.145, 12, false);

  // Taper slightly at the slice cut edges and puff upward gently
  const pos = tube.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    // Flatten underside slightly so crust sits nicely on peel/board
    if (y < 0.0) {
      pos.setY(i, y * 0.35);
    }
  }
  tube.computeVertexNormals();
  return tube;
}

export interface SliceGeometries {
  doughBase: THREE.BufferGeometry;
  cornicione: THREE.BufferGeometry;
  sauce: THREE.BufferGeometry;
  cheese: THREE.BufferGeometry;
  bisectorAngle: number;
  startAngle: number;
  endCapStart: [number, number, number];
  endCapEnd: [number, number, number];
}

let cachedSliceGeoms: SliceGeometries[] | null = null;

export function getSliceGeometries(): SliceGeometries[] {
  if (cachedSliceGeoms) return cachedSliceGeoms;

  const list: SliceGeometries[] = [];
  const pad = 0.009; // Micro-gap between slices for crisp wedge lines

  for (let i = 0; i < SLICE_COUNT; i++) {
    const startAngle = i * SLICE_ANGLE + pad;
    const angleSpan = SLICE_ANGLE - pad * 2;
    const bisectorAngle = i * SLICE_ANGLE + SLICE_ANGLE * 0.5;
    const rimR = PIZZA_RADIUS * 0.89;

    list.push({
      doughBase: createWedgeGeometry(PIZZA_RADIUS * 0.91, 0.055, startAngle, angleSpan, 0.012, 0.01),
      cornicione: createCornicioneGeometry(rimR, startAngle, angleSpan, i),
      sauce: createWedgeGeometry(PIZZA_RADIUS * 0.82, 0.018, startAngle, angleSpan, 0.008, 0.006, 0.022),
      cheese: createWedgeGeometry(PIZZA_RADIUS * 0.78, 0.022, startAngle, angleSpan, 0.012, 0.008, 0.042),
      bisectorAngle,
      startAngle,
      endCapStart: [Math.cos(startAngle) * rimR, 0.085, Math.sin(startAngle) * rimR],
      endCapEnd: [Math.cos(startAngle + angleSpan) * rimR, 0.085, Math.sin(startAngle + angleSpan) * rimR],
    });
  }

  cachedSliceGeoms = list;
  return list;
}
