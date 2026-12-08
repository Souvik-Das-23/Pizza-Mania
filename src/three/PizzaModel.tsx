import * as THREE from 'three';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { CrustOption, ExtraToppingId, PizzaSpec } from '../data/pizzas';
import {
  getSliceGeometries,
  PIZZA_RADIUS,
  SLICE_COUNT,
} from './PizzaSliceGeometry';
import {
  buildSliceToppingBuckets,
  BurrataCenterpiece,
  PizzaDrizzle,
  SliceToppings,
} from './PizzaToppings';
import { getPizzaTextures } from './proceduralTextures';

export type MenuViewMode = 'whole' | 'slice' | 'explode';

interface InteractivePizzaModelProps {
  pizza: PizzaSpec;
  crust: CrustOption;
  extras: ExtraToppingId[];
  viewMode: MenuViewMode;
  autoSpin?: boolean;
}

const END_CAP_GEOM = new THREE.SphereGeometry(0.14, 12, 10);

export function InteractivePizzaModel({
  pizza,
  crust,
  extras,
  viewMode,
  autoSpin = true,
}: InteractivePizzaModelProps) {
  const rootRef = useRef<THREE.Group>(null);
  const sliceRefs = useRef<(THREE.Group | null)[]>([]);
  const sauceRefs = useRef<(THREE.Mesh | null)[]>([]);
  const cheeseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const rimRefs = useRef<(THREE.Group | null)[]>([]);
  const animState = useRef({ slicePull: 0, explode: 0 });

  const slices = useMemo(() => getSliceGeometries(), []);
  const textures = useMemo(() => getPizzaTextures(), []);

  // Merge base toppings + interactive user extras
  const effectiveToppings = useMemo(() => {
    const t = { ...pizza.toppings };
    if (extras.includes('extraPepperoni')) t.pepperoni += 12;
    if (extras.includes('extraBasil')) t.basil += 10;
    if (extras.includes('extraOlives')) t.olive += 10;
    if (extras.includes('burrataCrown')) t.burrataCenter = true;
    if (extras.includes('truffleDrizzle')) t.drizzleColor = '#2d1e12';
    return t;
  }, [pizza, extras]);

  const toppingBuckets = useMemo(
    () =>
      buildSliceToppingBuckets(
        effectiveToppings,
        pizza.id.charCodeAt(0) * 17 + extras.length * 13
      ),
    [effectiveToppings, pizza.id, extras.length]
  );

  // Target crust baked color
  const crustColor = useMemo(() => new THREE.Color(crust.bakeColor), [crust.bakeColor]);
  const crustRimColor = useMemo(
    () => new THREE.Color(crust.bakeColor).multiplyScalar(0.92),
    [crust.bakeColor]
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // Target animation state
    const targetSlicePull = viewMode === 'slice' ? 1 : 0;
    const targetExplode = viewMode === 'explode' ? 1 : 0;

    animState.current.slicePull = THREE.MathUtils.lerp(
      animState.current.slicePull,
      targetSlicePull,
      dt * 6
    );
    animState.current.explode = THREE.MathUtils.lerp(
      animState.current.explode,
      targetExplode,
      dt * 5.5
    );

    const sp = animState.current.slicePull;
    const ex = animState.current.explode;

    // Gentle idle spin (pauses or slows cleanly in slice pull so front slice stays facing viewer)
    if (rootRef.current) {
      if (autoSpin && viewMode !== 'slice') {
        rootRef.current.rotation.y += dt * 0.24;
      } else if (viewMode === 'slice') {
        // Orient Slice #1 (1.178 rad) toward front camera (+Z, slightly right)
        const targetRot = -0.24;
        const current = rootRef.current.rotation.y % (Math.PI * 2);
        const diff = Math.atan2(Math.sin(targetRot - current), Math.cos(targetRot - current));
        rootRef.current.rotation.y += diff * dt * 4.5;
      }
    }

    // Update each slice transform
    for (let i = 0; i < SLICE_COUNT; i++) {
      const sliceGroup = sliceRefs.current[i];
      if (!sliceGroup) continue;

      const angle = slices[i].bisectorAngle;
      // Slice #1 is the hero pulled slice
      const isHero = i === 1;
      const pullDist = isHero ? sp * 0.85 : sp * -0.04;
      const radialExplode = ex * 0.14;

      sliceGroup.position.set(
        Math.cos(angle) * (pullDist + radialExplode),
        isHero ? sp * 0.24 : 0,
        Math.sin(angle) * (pullDist + radialExplode)
      );
      sliceGroup.rotation.x = isHero ? sp * 0.08 : 0;
      sliceGroup.rotation.z = isHero ? -sp * 0.07 : 0;

      const rim = rimRefs.current[i];
      if (rim) {
        rim.position.y = ex * 0.22;
      }
      const sauce = sauceRefs.current[i];
      if (sauce) {
        sauce.position.y = 0.056 + ex * 0.48;
      }
      const cheese = cheeseRefs.current[i];
      if (cheese) {
        cheese.position.y = 0.075 + ex * 0.84;
      }
    }
  });

  const explodeHeight = viewMode === 'explode' ? 1.15 : 0;

  return (
    <group ref={rootRef}>
      {/* Walnut Serving Board underneath */}
      <group position={[0, -0.09, 0]}>
        <mesh receiveShadow castShadow>
          <cylinderGeometry args={[PIZZA_RADIUS * 1.16, PIZZA_RADIUS * 1.19, 0.09, 48]} />
          <meshStandardMaterial
            map={textures.woodMap}
            bumpMap={textures.woodBumpMap}
            bumpScale={0.015}
            roughness={0.62}
            metalness={0.05}
          />
        </mesh>
        {/* Board handle */}
        <mesh position={[-PIZZA_RADIUS * 1.38, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.75, 0.08, 0.42]} />
          <meshStandardMaterial
            map={textures.woodMap}
            bumpMap={textures.woodBumpMap}
            bumpScale={0.015}
            roughness={0.62}
          />
        </mesh>
      </group>

      {/* 8 Modular Pizza Slices */}
      {slices.map((slice, idx) => (
        <group
          key={idx}
          ref={(el) => {
            sliceRefs.current[idx] = el;
          }}
        >
          {/* Dough Slice Floor */}
          <mesh geometry={slice.doughBase} castShadow receiveShadow>
            <meshStandardMaterial
              color={crustColor}
              map={textures.crustBakedMap}
              bumpMap={textures.crustBumpMap}
              bumpScale={0.025}
              roughnessMap={textures.crustRoughnessMap}
              roughness={0.78}
            />
          </mesh>

          {/* Puffed Cornicione Crust Rim + Closed Cut Caps */}
          <group
            ref={(el) => {
              rimRefs.current[idx] = el;
            }}
          >
            <mesh geometry={slice.cornicione} castShadow receiveShadow>
              <meshStandardMaterial
                color={crustRimColor}
                map={textures.crustBakedMap}
                bumpMap={textures.crustBumpMap}
                bumpScale={0.04}
                roughnessMap={textures.crustRoughnessMap}
                roughness={0.74}
              />
            </mesh>
            <mesh
              geometry={END_CAP_GEOM}
              position={slice.endCapStart}
              scale={[0.92, 0.78, 0.92]}
              castShadow
            >
              <meshStandardMaterial
                color={crustRimColor}
                map={textures.crustBakedMap}
                roughness={0.76}
              />
            </mesh>
            <mesh
              geometry={END_CAP_GEOM}
              position={slice.endCapEnd}
              scale={[0.92, 0.78, 0.92]}
              castShadow
            >
              <meshStandardMaterial
                color={crustRimColor}
                map={textures.crustBakedMap}
                roughness={0.76}
              />
            </mesh>
          </group>

          {/* Sauce Wedge */}
          <mesh
            ref={(el) => {
              sauceRefs.current[idx] = el;
            }}
            geometry={slice.sauce}
            position={[0, 0.056, 0]}
            receiveShadow
          >
            <meshPhysicalMaterial
              color={pizza.sauceColor}
              map={textures.sauceMap}
              bumpMap={textures.sauceBumpMap}
              bumpScale={0.016}
              roughness={pizza.sauceRoughness}
              clearcoat={0.42}
              clearcoatRoughness={0.25}
            />
          </mesh>

          {/* Melted Cheese Wedge */}
          <mesh
            ref={(el) => {
              cheeseRefs.current[idx] = el;
            }}
            geometry={slice.cheese}
            position={[0, 0.075, 0]}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color={pizza.cheeseColor}
              map={textures.cheeseMap}
              bumpMap={textures.cheeseBumpMap}
              bumpScale={0.02}
              roughness={0.28}
              clearcoat={0.28}
              clearcoatRoughness={0.25}
              transparent={pizza.cheeseIntensity < 0.99}
              opacity={0.72 + pizza.cheeseIntensity * 0.28}
            />
          </mesh>

          {/* Per-Slice 3D Toppings */}
          <SliceToppings
            bucket={toppingBuckets[idx]}
            revealProgress={1}
            explodeHeight={explodeHeight}
          />
        </group>
      ))}

      {/* Center Pugliese Burrata Crown */}
      <BurrataCenterpiece
        visible={effectiveToppings.burrataCenter}
        yOffset={viewMode === 'explode' ? 1.45 : 0}
        scale={viewMode === 'slice' ? 0.9 : 1}
      />

      {/* Spiral Drizzle */}
      <PizzaDrizzle
        color={effectiveToppings.drizzleColor}
        yOffset={viewMode === 'explode' ? 1.38 : 0}
        opacity={viewMode === 'slice' ? 0.45 : 0.92}
      />
    </group>
  );
}
