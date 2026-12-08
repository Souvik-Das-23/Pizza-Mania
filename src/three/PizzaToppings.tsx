import * as THREE from 'three';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { PizzaToppingsConfig } from '../data/pizzas';
import { PIZZA_RADIUS, SLICE_ANGLE, SLICE_COUNT } from './PizzaSliceGeometry';
import { getPizzaTextures } from './proceduralTextures';

// Deterministic RNG per pizza/topping seed
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Custom sculpted geometries shared across toppings
let sharedToppingGeoms: {
  pepperoni: THREE.LatheGeometry;
  basil: THREE.BufferGeometry;
  mozzarella: THREE.SphereGeometry;
  mushroom: THREE.ExtrudeGeometry;
  olive: THREE.TorusGeometry;
  tomato: THREE.SphereGeometry;
  onion: THREE.TorusGeometry;
  prosciutto: THREE.TubeGeometry;
  arugula: THREE.ExtrudeGeometry;
  pistachio: THREE.DodecahedronGeometry;
  parmigiano: THREE.CylinderGeometry;
  burrata: THREE.LatheGeometry;
  drizzle: THREE.TubeGeometry;
} | null = null;

function getToppingGeometries() {
  if (sharedToppingGeoms) return sharedToppingGeoms;

  // 1. Cupped Pepperoni profile (authentic concave cup!)
  const pepPoints = [
    new THREE.Vector2(0.0, 0.004),
    new THREE.Vector2(0.075, 0.003),
    new THREE.Vector2(0.135, 0.01),
    new THREE.Vector2(0.175, 0.028),
    new THREE.Vector2(0.18, 0.036),
    new THREE.Vector2(0.165, 0.038),
    new THREE.Vector2(0.13, 0.018),
    new THREE.Vector2(0.07, 0.012),
    new THREE.Vector2(0.0, 0.012),
  ];
  const pepperoni = new THREE.LatheGeometry(pepPoints, 18);

  // 2. Curved Fresh Basil Leaf
  const basilShape = new THREE.Shape();
  basilShape.moveTo(0, -0.14);
  basilShape.bezierCurveTo(0.11, -0.09, 0.13, 0.06, 0, 0.17);
  basilShape.bezierCurveTo(-0.13, 0.06, -0.11, -0.09, 0, -0.14);
  const basil = new THREE.ShapeGeometry(basilShape, 10);
  // Add gentle 3D V-fold & longitudinal arch to leaf vertices
  const bPos = basil.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    const y = bPos.getY(i);
    const foldZ = Math.abs(x) * 0.25 - y * y * 0.55 + 0.02;
    bPos.setZ(i, foldZ);
  }
  basil.rotateX(-Math.PI / 2);
  basil.computeVertexNormals();

  // 3. Organic Mozzarella Fior di Latte Pearl
  const mozzarella = new THREE.SphereGeometry(0.135, 14, 10);
  mozzarella.scale(1.22, 0.26, 0.96);

  // 4. Sliced Cremini Mushroom T-silhouette
  const mushShape = new THREE.Shape();
  mushShape.moveTo(-0.035, -0.12);
  mushShape.lineTo(0.035, -0.12);
  mushShape.lineTo(0.042, 0.01);
  mushShape.lineTo(0.13, 0.01);
  mushShape.bezierCurveTo(0.14, 0.13, -0.14, 0.13, -0.13, 0.01);
  mushShape.lineTo(-0.042, 0.01);
  mushShape.closePath();
  const mushroom = new THREE.ExtrudeGeometry(mushShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  mushroom.rotateX(-Math.PI / 2);

  // 5. Olive Ring
  const olive = new THREE.TorusGeometry(0.075, 0.028, 10, 18);
  olive.rotateX(Math.PI / 2);

  // 6. Cherry Tomato Half
  const tomato = new THREE.SphereGeometry(0.115, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52);
  tomato.scale(1, 0.72, 1);

  // 7. Caramelized Red Onion Crescent
  const onion = new THREE.TorusGeometry(0.16, 0.013, 8, 18, Math.PI * 1.15);
  onion.rotateX(Math.PI / 2);

  // 8. Wavy Prosciutto / Mortadella Ribbon
  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 0.01, -0.05),
    new THREE.Vector3(-0.07, 0.045, 0.06),
    new THREE.Vector3(0.04, 0.015, -0.04),
    new THREE.Vector3(0.16, 0.05, 0.05),
  ]);
  const prosciutto = new THREE.TubeGeometry(ribbonCurve, 14, 0.034, 6, false);
  prosciutto.scale(1, 0.35, 1.35);

  // 9. Wild Arugula Lobed Leaf
  const aruShape = new THREE.Shape();
  aruShape.moveTo(0, -0.15);
  aruShape.lineTo(0.05, -0.08);
  aruShape.lineTo(0.02, -0.04);
  aruShape.lineTo(0.08, 0.03);
  aruShape.lineTo(0.025, 0.07);
  aruShape.lineTo(0.05, 0.14);
  aruShape.lineTo(0, 0.17);
  aruShape.lineTo(-0.05, 0.14);
  aruShape.lineTo(-0.025, 0.07);
  aruShape.lineTo(-0.08, 0.03);
  aruShape.lineTo(-0.02, -0.04);
  aruShape.lineTo(-0.05, -0.08);
  aruShape.closePath();
  const arugula = new THREE.ExtrudeGeometry(aruShape, {
    depth: 0.008,
    bevelEnabled: false,
  });
  arugula.rotateX(-Math.PI / 2);

  // 10. Crushed Pistachio Nut Kernel
  const pistachio = new THREE.DodecahedronGeometry(0.036, 0);
  pistachio.scale(1.3, 0.7, 0.85);

  // 11. Parmigiano Shaved Curl
  const parmigiano = new THREE.CylinderGeometry(0.08, 0.09, 0.12, 10, 1, true, 0, Math.PI * 0.75);
  parmigiano.rotateZ(Math.PI / 2);

  // 12. Whole Pugliese Burrata Crown
  const burrataPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.32, 0.01),
    new THREE.Vector2(0.36, 0.09),
    new THREE.Vector2(0.31, 0.2),
    new THREE.Vector2(0.18, 0.27),
    new THREE.Vector2(0.09, 0.29),
    new THREE.Vector2(0.12, 0.34),
    new THREE.Vector2(0.0, 0.35),
  ];
  const burrata = new THREE.LatheGeometry(burrataPts, 24);

  // 13. Spiral Drizzle Ribbon
  const drizzlePts: THREE.Vector3[] = [];
  const turns = 3.2;
  const totalPts = 64;
  for (let i = 0; i <= totalPts; i++) {
    const t = i / totalPts;
    const ang = t * Math.PI * 2 * turns;
    const rad = 0.16 + t * (PIZZA_RADIUS * 0.62);
    drizzlePts.push(new THREE.Vector3(Math.cos(ang) * rad, 0.005, Math.sin(ang) * rad));
  }
  const drizzle = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(drizzlePts), 72, 0.014, 6, false);

  sharedToppingGeoms = {
    pepperoni,
    basil,
    mozzarella,
    mushroom,
    olive,
    tomato,
    onion,
    prosciutto,
    arugula,
    pistachio,
    parmigiano,
    burrata,
    drizzle,
  };
  return sharedToppingGeoms;
}

export interface ToppingInstance {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  sliceIndex: number;
}

function generatePolarItems(
  count: number,
  seed: number,
  minR: number,
  maxR: number,
  baseY: number,
  scaleRange: [number, number]
): ToppingInstance[] {
  const rng = mulberry32(seed);
  const items: ToppingInstance[] = [];
  const goldenAngle = 2.39996323; // Phyllotaxis distribution prevents clumping

  for (let i = 0; i < count; i++) {
    const frac = (i + 0.35 + rng() * 0.3) / Math.max(1, count);
    const r = minR + Math.sqrt(frac) * (maxR - minR);
    const theta = (i * goldenAngle + rng() * 0.42) % (Math.PI * 2);
    const normTheta = theta < 0 ? theta + Math.PI * 2 : theta;
    const sliceIndex = Math.floor(normTheta / SLICE_ANGLE) % SLICE_COUNT;

    items.push({
      position: [
        Math.cos(normTheta) * r,
        baseY + rng() * 0.01,
        Math.sin(normTheta) * r,
      ],
      rotation: [
        (rng() - 0.5) * 0.16,
        rng() * Math.PI * 2,
        (rng() - 0.5) * 0.16,
      ],
      scale: scaleRange[0] + rng() * (scaleRange[1] - scaleRange[0]),
      sliceIndex,
    });
  }

  return items;
}

export interface SliceToppingBucket {
  mozzarella: ToppingInstance[];
  pepperoni: ToppingInstance[];
  mushroom: ToppingInstance[];
  olive: ToppingInstance[];
  cherryTomato: ToppingInstance[];
  onion: ToppingInstance[];
  prosciutto: ToppingInstance[];
  basil: ToppingInstance[];
  arugula: ToppingInstance[];
  pistachio: ToppingInstance[];
  parmigiano: ToppingInstance[];
}

export function buildSliceToppingBuckets(
  config: PizzaToppingsConfig,
  seedOffset = 1
): SliceToppingBucket[] {
  const buckets: SliceToppingBucket[] = Array.from({ length: SLICE_COUNT }, () => ({
    mozzarella: [],
    pepperoni: [],
    mushroom: [],
    olive: [],
    cherryTomato: [],
    onion: [],
    prosciutto: [],
    basil: [],
    arugula: [],
    pistachio: [],
    parmigiano: [],
  }));

  const pushToBucket = (key: keyof SliceToppingBucket, items: ToppingInstance[]) => {
    for (const item of items) {
      buckets[item.sliceIndex][key].push(item);
    }
  };

  pushToBucket('mozzarella', generatePolarItems(config.mozzarella, 100 + seedOffset, 0.25, 1.4, 0.098, [0.85, 1.25]));
  pushToBucket('pepperoni', generatePolarItems(config.pepperoni, 200 + seedOffset, 0.28, 1.44, 0.104, [0.85, 1.12]));
  pushToBucket('mushroom', generatePolarItems(config.mushroom, 300 + seedOffset, 0.26, 1.42, 0.106, [0.88, 1.2]));
  pushToBucket('olive', generatePolarItems(config.olive, 400 + seedOffset, 0.34, 1.42, 0.11, [0.88, 1.15]));
  pushToBucket('cherryTomato', generatePolarItems(config.cherryTomato, 500 + seedOffset, 0.35, 1.35, 0.102, [0.85, 1.15]));
  pushToBucket('onion', generatePolarItems(config.onion, 600 + seedOffset, 0.32, 1.4, 0.112, [0.8, 1.15]));
  pushToBucket('prosciutto', generatePolarItems(config.prosciutto, 700 + seedOffset, 0.38, 1.38, 0.118, [0.9, 1.25]));
  pushToBucket('basil', generatePolarItems(config.basil, 800 + seedOffset, 0.24, 1.35, 0.125, [0.9, 1.28]));
  pushToBucket('arugula', generatePolarItems(config.arugula, 900 + seedOffset, 0.36, 1.42, 0.128, [0.85, 1.2]));
  pushToBucket('pistachio', generatePolarItems(config.pistachio, 1000 + seedOffset, 0.22, 1.45, 0.118, [0.85, 1.25]));
  pushToBucket('parmigiano', generatePolarItems(config.parmigiano, 1100 + seedOffset, 0.24, 1.4, 0.12, [0.8, 1.15]));

  return buckets;
}

interface SliceToppingsProps {
  bucket: SliceToppingBucket;
  revealProgress?: number; // 0..1 for scroll drop animation
  explodeHeight?: number; // elevation offset for Exploded 3D Menu mode
}

export function SliceToppings({
  bucket,
  revealProgress = 1,
  explodeHeight = 0,
}: SliceToppingsProps) {
  const geoms = useMemo(() => getToppingGeometries(), []);
  const textures = useMemo(() => getPizzaTextures(), []);
  const baseGroupRef = useRef<THREE.Group>(null);
  const garnishGroupRef = useRef<THREE.Group>(null);
  const smoothExplode = useRef(explodeHeight);

  useFrame((_, delta) => {
    smoothExplode.current = THREE.MathUtils.lerp(
      smoothExplode.current,
      explodeHeight,
      Math.min(delta, 0.05) * 6
    );
    const dropOffset = (1 - Math.min(1, revealProgress)) * 1.45;
    const garnishDrop =
      (1 - Math.max(0, Math.min(1, (revealProgress - 0.25) / 0.75))) * 1.8;

    if (baseGroupRef.current) {
      baseGroupRef.current.position.y = dropOffset + smoothExplode.current * 0.72;
    }
    if (garnishGroupRef.current) {
      garnishGroupRef.current.position.y = garnishDrop + smoothExplode.current * 1.15;
    }
  });

  if (revealProgress <= 0.01) return null;

  const s = Math.min(1, revealProgress * 1.25);

  return (
    <group>
      {/* Cheese & Base Toppings */}
      <group ref={baseGroupRef}>
        {bucket.mozzarella.map((it, idx) => (
          <mesh
            key={`moz-${idx}`}
            geometry={geoms.mozzarella}
            position={it.position}
            rotation={it.rotation}
            scale={it.scale * s}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color="#fbf5e8"
              map={textures.cheeseMap}
              roughness={0.24}
              metalness={0.02}
            />
          </mesh>
        ))}

        {bucket.pepperoni.map((it, idx) => (
          <mesh
            key={`pep-${idx}`}
            geometry={geoms.pepperoni}
            position={it.position}
            rotation={it.rotation}
            scale={it.scale * s}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              map={textures.pepperoniMap}
              roughness={0.35}
              metalness={0.05}
            />
          </mesh>
        ))}

        {bucket.mushroom.map((it, idx) => (
          <mesh
            key={`mush-${idx}`}
            geometry={geoms.mushroom}
            position={it.position}
            rotation={it.rotation}
            scale={it.scale * s}
            castShadow
          >
            <meshStandardMaterial color="#8c6d53" roughness={0.62} />
          </mesh>
        ))}

        {bucket.olive.map((it, idx) => (
          <mesh
            key={`ol-${idx}`}
            geometry={geoms.olive}
            position={it.position}
            rotation={it.rotation}
            scale={it.scale * s}
            castShadow
          >
            <meshStandardMaterial color="#271a23" roughness={0.22} metalness={0.06} />
          </mesh>
        ))}

        {bucket.cherryTomato.map((it, idx) => (
          <mesh
            key={`tom-${idx}`}
            geometry={geoms.tomato}
            position={it.position}
            rotation={it.rotation}
            scale={it.scale * s}
            castShadow
          >
            <meshStandardMaterial color="#d43018" roughness={0.2} />
          </mesh>
        ))}

        {bucket.onion.map((it, idx) => (
          <mesh
            key={`on-${idx}`}
            geometry={geoms.onion}
            position={it.position}
            rotation={it.rotation}
            scale={it.scale * s}
          >
            <meshStandardMaterial color="#873568" roughness={0.38} />
          </mesh>
        ))}
      </group>

      {/* Finishing Garnishes */}
      <group ref={garnishGroupRef}>
        {bucket.prosciutto.map((it, idx) => (
          <mesh
            key={`pro-${idx}`}
            geometry={geoms.prosciutto}
            position={it.position}
            rotation={it.rotation}
            scale={it.scale * s}
            castShadow
          >
            <meshStandardMaterial color="#d97166" roughness={0.38} />
          </mesh>
        ))}

        {bucket.basil.map((it, idx) => (
          <mesh
            key={`bas-${idx}`}
            geometry={geoms.basil}
            position={it.position}
            rotation={it.rotation}
            scale={it.scale * s}
            castShadow
          >
            <meshStandardMaterial
              color="#3c8236"
              roughness={0.4}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}

        {bucket.arugula.map((it, idx) => (
          <mesh
            key={`aru-${idx}`}
            geometry={geoms.arugula}
            position={it.position}
            rotation={it.rotation}
            scale={it.scale * s}
            castShadow
          >
            <meshStandardMaterial color="#2e6728" roughness={0.48} />
          </mesh>
        ))}

        {bucket.pistachio.map((it, idx) => (
          <mesh
            key={`pis-${idx}`}
            geometry={geoms.pistachio}
            position={it.position}
            rotation={it.rotation}
            scale={it.scale * s}
          >
            <meshStandardMaterial color="#89b552" roughness={0.52} />
          </mesh>
        ))}

        {bucket.parmigiano.map((it, idx) => (
          <mesh
            key={`par-${idx}`}
            geometry={geoms.parmigiano}
            position={it.position}
            rotation={it.rotation}
            scale={it.scale * s}
          >
            <meshStandardMaterial
              color="#f2e1b3"
              roughness={0.44}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function BurrataCenterpiece({
  visible,
  yOffset = 0,
  scale = 1,
}: {
  visible: boolean;
  yOffset?: number;
  scale?: number;
}) {
  const geoms = useMemo(() => getToppingGeometries(), []);
  if (!visible) return null;

  return (
    <mesh
      geometry={geoms.burrata}
      position={[0, 0.095 + yOffset, 0]}
      scale={scale}
      castShadow
      receiveShadow
    >
      <meshPhysicalMaterial
        color="#faf5ea"
        roughness={0.22}
        clearcoat={0.35}
        clearcoatRoughness={0.28}
      />
    </mesh>
  );
}

export function PizzaDrizzle({
  color,
  yOffset = 0,
  opacity = 1,
}: {
  color?: string;
  yOffset?: number;
  opacity?: number;
}) {
  const geoms = useMemo(() => getToppingGeometries(), []);
  if (!color || opacity <= 0.02) return null;

  return (
    <mesh geometry={geoms.drizzle} position={[0, 0.106 + yOffset, 0]}>
      <meshPhysicalMaterial
        color={color}
        roughness={0.14}
        clearcoat={0.8}
        transparent={opacity < 0.99}
        opacity={opacity}
      />
    </mesh>
  );
}
