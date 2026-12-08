import * as THREE from 'three';
import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, ContactShadows, Lightformer } from '@react-three/drei';
import { PIZZAS } from '../data/pizzas';
import { clamp01, rangeProgress, scrollState, smoothstep } from '../store/scrollStore';
import { getSliceGeometries, PIZZA_RADIUS, SLICE_COUNT } from './PizzaSliceGeometry';
import { buildSliceToppingBuckets, SliceToppings } from './PizzaToppings';
import { getPizzaTextures } from './proceduralTextures';

const END_CAP_GEOM = new THREE.SphereGeometry(0.14, 10, 8);

function createGlowHaloTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 126);
  grad.addColorStop(0, 'rgba(242, 160, 74, 0.42)');
  grad.addColorStop(0.45, 'rgba(180, 56, 22, 0.16)');
  grad.addColorStop(1, 'rgba(9, 8, 7, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function createSoftParticleTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.4, 'rgba(255,240,210,0.6)');
  grad.addColorStop(1, 'rgba(255,220,180,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function FlourAndEmbers() {
  const count = 180;
  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.PointsMaterial>(null);

  const { positions, speeds, phases } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const ph = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.5;
      spd[i] = 0.25 + Math.random() * 0.75;
      ph[i] = Math.random() * Math.PI * 2;
    }
    return { positions: pos, speeds: spd, phases: ph };
  }, []);

  const sprite = useMemo(() => createSoftParticleTexture(), []);
  const flourColor = useMemo(() => new THREE.Color('#f7efe2'), []);
  const emberColor = useMemo(() => new THREE.Color('#ff6b26'), []);
  const goldColor = useMemo(() => new THREE.Color('#fbbf24'), []);

  useFrame(({ clock }, delta) => {
    const p = scrollState.progress;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    const ovenPhase = smoothstep(0.32, 0.45, p) * (1 - smoothstep(0.75, 0.88, p));
    const servePhase = smoothstep(0.82, 0.96, p);

    if (matRef.current) {
      matRef.current.color
        .copy(flourColor)
        .lerp(emberColor, ovenPhase)
        .lerp(goldColor, servePhase * 0.7);
      matRef.current.opacity = 0.35 + ovenPhase * 0.48 + servePhase * 0.15;
      matRef.current.size = 0.08 + ovenPhase * 0.05;
    }

    if (pointsRef.current) {
      const arr = pointsRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        const dirY = ovenPhase > 0.2 ? 1.35 * ovenPhase : -0.18;
        arr[idx + 1] += dirY * speeds[i] * dt * 1.4;
        arr[idx] += Math.sin(t * 0.8 + phases[i]) * dt * 0.16;

        if (arr[idx + 1] > 4.8) arr[idx + 1] = -4.5;
        if (arr[idx + 1] < -4.8) arr[idx + 1] = 4.5;
      }
      pointsRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={matRef}
        map={sprite}
        size={0.09}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        opacity={0.4}
      />
    </points>
  );
}

function StoryPizzaChoreography() {
  const sceneGroupRef = useRef<THREE.Group>(null);
  const doughBallRef = useRef<THREE.Mesh>(null);
  const doughBallMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const pieGroupRef = useRef<THREE.Group>(null);
  const benchRef = useRef<THREE.Mesh>(null);
  const peelGroupRef = useRef<THREE.Group>(null);
  const boardGroupRef = useRef<THREE.Group>(null);
  const ovenGroupRef = useRef<THREE.Group>(null);
  const ovenGlowLightRef = useRef<THREE.PointLight>(null);
  const heroLightRef = useRef<THREE.SpotLight>(null);
  const cutterGroupRef = useRef<THREE.Group>(null);
  const cutterWheelRef = useRef<THREE.Mesh>(null);

  const sliceRefs = useRef<(THREE.Group | null)[]>([]);
  const crustBaseMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const crustRimMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const sauceMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const cheeseMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const toppingBaseGroups = useRef<(THREE.Group | null)[]>([]);
  const toppingGarnishGroups = useRef<(THREE.Group | null)[]>([]);
  const steamRefs = useRef<(THREE.Mesh | null)[]>([]);
  const haloMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const slices = useMemo(() => getSliceGeometries(), []);
  const textures = useMemo(() => getPizzaTextures(), []);
  const haloTexture = useMemo(() => createGlowHaloTexture(), []);

  const storyPizza = useMemo(() => {
    const base = PIZZAS[1];
    return {
      ...base,
      toppings: {
        ...base.toppings,
        pepperoni: 18,
        basil: 12,
        mozzarella: 18,
        cherryTomato: 6,
        olive: 6,
      },
    };
  }, []);

  const toppingBuckets = useMemo(
    () => buildSliceToppingBuckets(storyPizza.toppings, 77),
    [storyPizza]
  );

  const rawColor = useMemo(() => new THREE.Color('#f4ead6'), []);
  const midBakeColor = useMemo(() => new THREE.Color('#e2aa60'), []);
  const charBakeColor = useMemo(() => new THREE.Color('#cb873d'), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  const rawRimColor = useMemo(() => new THREE.Color('#efe2cb'), []);
  const bakedRimColor = useMemo(() => new THREE.Color('#ba7230'), []);
  const tmpRimColor = useMemo(() => new THREE.Color(), []);

  useFrame(({ camera, clock }) => {
    const p = scrollState.progress;
    const t = clock.getElapsedTime();

    // Frame-by-frame scroll curve drivers
    const doughFlatten = smoothstep(0.03, 0.16, p);
    const doughBallFade = 1 - smoothstep(0.11, 0.17, p);
    const pieAppear = smoothstep(0.08, 0.16, p);

    const sauceReveal = smoothstep(0.17, 0.26, p);
    const cheeseReveal = smoothstep(0.21, 0.30, p);
    const toppingsDrop = smoothstep(0.24, 0.34, p);
    const garnishDrop = smoothstep(0.29, 0.38, p);

    const ovenEnter = smoothstep(0.35, 0.44, p);
    const bakeLevel = smoothstep(0.38, 0.54, p);
    const ovenExit = 1 - smoothstep(0.55, 0.65, p);
    const fireVis = ovenEnter * ovenExit;

    const menuRecede =
      smoothstep(0.53, 0.61, p) * (1 - smoothstep(0.73, 0.81, p));

    const boardAppear = smoothstep(0.76, 0.84, p);
    const cutterActive =
      smoothstep(0.79, 0.81, p) * (1 - smoothstep(0.87, 0.90, p));
    const cutterTravel = rangeProgress(p, 0.795, 0.875);
    const slicePull = smoothstep(0.85, 0.96, p);

    // 1. S-curve Camera choreography across chapters (keeps 3D pizza clear of text)
    const toPrep = smoothstep(0.14, 0.24, p);
    const toOven = smoothstep(0.32, 0.43, p);
    const toMenu = smoothstep(0.53, 0.62, p);
    const toServe = smoothstep(0.75, 0.85, p);

    // Hero: -1.05 (pizza right) -> Prep: +1.05 (pizza left) -> Oven: -1.05 (pizza right) -> Serve: +0.95 (pizza left)
    const stageOffset =
      -1.05 +
      toPrep * 2.1 -
      toOven * 2.1 +
      toServe * 2.0;

    const camTargetX = stageOffset + toMenu * (1 - toServe) * 0.8;
    const lookTargetX = stageOffset * 0.72 + toMenu * (1 - toServe) * 0.9;

    const camY =
      2.95 +
      toPrep * 1.1 -
      toOven * 1.05 +
      toServe * 0.55;
    const camZ =
      4.95 -
      toPrep * 0.65 +
      toOven * 0.55 -
      smoothstep(0.85, 0.98, p) * 0.55;

    const px = scrollState.pointerX * 0.22;
    const py = scrollState.pointerY * 0.14;

    camera.position.lerp(new THREE.Vector3(camTargetX + px, camY + py, camZ), 0.08);
    camera.lookAt(lookTargetX, 0.1, 0);

    // Subtle warm chiaroscuro backdrop halo intensity
    if (haloMatRef.current) {
      haloMatRef.current.opacity =
        0.34 + fireVis * 0.45 + slicePull * 0.18 - menuRecede * 0.15;
    }

    // 2. Whole scene positioning & rotation
    if (sceneGroupRef.current) {
      const targetScale = 1 - menuRecede * 0.42;
      sceneGroupRef.current.scale.setScalar(targetScale);
      sceneGroupRef.current.position.set(
        menuRecede * -2.8,
        menuRecede * -1.0,
        menuRecede * -2.0
      );
      sceneGroupRef.current.rotation.y =
        Math.sin(t * 0.25) * 0.06 + p * 1.65 - slicePull * 2.35;
    }

    // 3. Stage 1 Dough Ball (0% -> 17%)
    if (doughBallRef.current) {
      doughBallRef.current.visible = doughBallFade > 0.01;
      const spreadScale = 1 + doughFlatten * 1.15;
      const flatY = Math.max(0.08, 0.64 - doughFlatten * 0.54);
      doughBallRef.current.scale.set(spreadScale, flatY, spreadScale);
      doughBallRef.current.position.y = 0.28 * (1 - doughFlatten) + 0.04;
    }
    if (doughBallMatRef.current) {
      doughBallMatRef.current.opacity = doughBallFade;
    }

    // 4. Stretched 8-Slice Pie visibility
    if (pieGroupRef.current) {
      pieGroupRef.current.visible = pieAppear > 0.01;
      const stretchScale = 0.52 + pieAppear * 0.48;
      pieGroupRef.current.scale.set(stretchScale, 1, stretchScale);
    }

    // 5. Marble Prep Bench (Stages 1 & 2)
    if (benchRef.current) {
      const benchVis = 1 - smoothstep(0.35, 0.44, p);
      benchRef.current.visible = benchVis > 0.02;
      benchRef.current.position.y = -0.06 - (1 - benchVis) * 0.8;
    }

    // 6. Artisan Peel (Stage 3 Oven)
    if (peelGroupRef.current) {
      const peelVis = ovenEnter * ovenExit;
      peelGroupRef.current.visible = peelVis > 0.02;
      peelGroupRef.current.position.set(0, -0.045, (1 - peelVis) * 2.5);
    }

    // 7. Wood-Fired Oven Arch & Flickering Firelight (Stage 3)
    if (ovenGroupRef.current) {
      ovenGroupRef.current.visible = fireVis > 0.02;
      ovenGroupRef.current.position.z = -3.1 + (1 - fireVis) * -2.2;
    }
    if (ovenGlowLightRef.current) {
      const flicker = 0.85 + Math.sin(t * 11.3) * 0.15 + Math.cos(t * 17.7) * 0.1;
      ovenGlowLightRef.current.intensity = fireVis * 34 * flicker;
    }
    if (heroLightRef.current) {
      heroLightRef.current.intensity = 42 - menuRecede * 24 + slicePull * 12;
    }

    // 8. Walnut Serving Board (Stage 5 & 6)
    if (boardGroupRef.current) {
      boardGroupRef.current.visible = boardAppear > 0.02;
      boardGroupRef.current.position.y = -0.09 - (1 - boardAppear) * 0.8;
    }

    // 9. Pizza Cutter Wheel gliding across cut line (Stage 5)
    if (cutterGroupRef.current) {
      cutterGroupRef.current.visible = cutterActive > 0.02;
      const cutAngle = slices[1].startAngle;
      const travel = (cutterTravel - 0.5) * 4.4;
      cutterGroupRef.current.position.set(
        Math.cos(cutAngle) * travel,
        0.34 + (1 - cutterActive) * 0.8,
        Math.sin(cutAngle) * travel
      );
      cutterGroupRef.current.rotation.y = -cutAngle;
    }
    if (cutterWheelRef.current) {
      cutterWheelRef.current.rotation.z = -cutterTravel * Math.PI * 6;
    }

    // 10. Per-slice animation
    if (bakeLevel < 0.5) {
      tmpColor.lerpColors(rawColor, midBakeColor, bakeLevel * 2);
    } else {
      tmpColor.lerpColors(midBakeColor, charBakeColor, (bakeLevel - 0.5) * 2);
    }
    tmpRimColor.lerpColors(rawRimColor, bakedRimColor, bakeLevel);

    for (let i = 0; i < SLICE_COUNT; i++) {
      const sliceGrp = sliceRefs.current[i];
      if (sliceGrp) {
        const angle = slices[i].bisectorAngle;
        const isHeroSlice = i === 1;
        const pull = isHeroSlice ? slicePull * 1.1 : slicePull * -0.04;
        const lift = isHeroSlice ? slicePull * 0.36 : 0;

        sliceGrp.position.set(
          Math.cos(angle) * pull,
          lift,
          Math.sin(angle) * pull
        );
        sliceGrp.rotation.x = isHeroSlice ? slicePull * 0.1 : 0;
        sliceGrp.rotation.z = isHeroSlice ? -slicePull * 0.09 : 0;
      }

      const bMat = crustBaseMats.current[i];
      if (bMat) {
        bMat.color.copy(tmpColor);
        bMat.bumpScale = 0.008 + bakeLevel * 0.024;
        bMat.emissive.set('#632208');
        bMat.emissiveIntensity = fireVis * 0.18;
      }

      const rMat = crustRimMats.current[i];
      if (rMat) {
        rMat.color.copy(tmpRimColor);
        rMat.bumpScale = 0.012 + bakeLevel * 0.036;
        rMat.emissive.set('#6b2408');
        rMat.emissiveIntensity = fireVis * 0.22;
      }

      const sauceM = sauceMeshes.current[i];
      if (sauceM) {
        sauceM.visible = sauceReveal > 0.01;
        sauceM.scale.set(sauceReveal, 1, sauceReveal);
      }

      const cheeseM = cheeseMeshes.current[i];
      if (cheeseM) {
        cheeseM.visible = cheeseReveal > 0.01;
        const meltY = 1.0 - bakeLevel * 0.25;
        cheeseM.scale.set(cheeseReveal, meltY, cheeseReveal);
      }

      const tBase = toppingBaseGroups.current[i];
      if (tBase) {
        tBase.visible = toppingsDrop > 0.01;
        tBase.position.y = (1 - toppingsDrop) * 2.1;
        tBase.scale.setScalar(0.4 + toppingsDrop * 0.6);
      }

      const tGarnish = toppingGarnishGroups.current[i];
      if (tGarnish) {
        tGarnish.visible = garnishDrop > 0.01;
        tGarnish.position.y = (1 - garnishDrop) * 2.4;
        tGarnish.scale.setScalar(0.35 + garnishDrop * 0.65);
      }
    }

    // 11. Rising hot steam wisps on served slice
    const steamVis = clamp01((bakeLevel * 0.4 + slicePull) * (1 - menuRecede));
    for (let s = 0; s < steamRefs.current.length; s++) {
      const m = steamRefs.current[s];
      if (!m) continue;
      m.visible = steamVis > 0.05;
      const cycle = (t * 0.45 + s * 0.31) % 1;
      m.position.y = 0.45 + cycle * 1.4;
      m.position.x = Math.sin(t * 1.8 + s * 2) * 0.14 + slicePull * 0.55;
      m.position.z = Math.cos(t * 1.4 + s) * 0.12 + slicePull * 0.65;
      m.scale.setScalar(0.7 + cycle * 1.2);
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(cycle * Math.PI) * 0.14 * steamVis;
    }
  });

  return (
    <>
      <ambientLight intensity={0.42} color="#ffeedb" />
      <spotLight
        ref={heroLightRef}
        position={[3.5, 6.5, 4.5]}
        angle={0.48}
        penumbra={0.75}
        intensity={42}
        color="#fff1dc"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-4, 2.5, -2]} intensity={8} color="#d97706" />
      <pointLight
        ref={ovenGlowLightRef}
        position={[0, 1.3, -2.8]}
        intensity={0}
        distance={10}
        color="#ff5319"
      />

      <group ref={sceneGroupRef}>
        {/* Warm Atmospheric Chiaroscuro Halo Behind Pizza */}
        <mesh position={[0, -0.15, -3.5]} rotation={[-0.35, 0, 0]}>
          <planeGeometry args={[12, 12]} />
          <meshBasicMaterial
            ref={haloMatRef}
            map={haloTexture}
            transparent
            opacity={0.36}
            depthWrite={false}
          />
        </mesh>

        {/* Dark Marble Prep Bench (Stages 1 & 2) */}
        <mesh ref={benchRef} position={[0, -0.06, 0]} receiveShadow>
          <cylinderGeometry args={[3.35, 3.45, 0.1, 64]} />
          <meshStandardMaterial
            map={textures.marbleMap}
            roughness={0.42}
            metalness={0.08}
          />
        </mesh>

        {/* Stage 1 Plump Flour-Dusted Dough Ball */}
        <mesh ref={doughBallRef} position={[0, 0.3, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.92, 36, 24]} />
          <meshStandardMaterial
            ref={doughBallMatRef}
            map={textures.crustRawMap}
            bumpMap={textures.crustBumpMap}
            bumpScale={0.01}
            roughness={0.92}
            color="#f6ecda"
            transparent
            opacity={1}
          />
        </mesh>

        {/* Artisan Wooden Peel (Stage 3) */}
        <group ref={peelGroupRef} visible={false}>
          <mesh receiveShadow>
            <cylinderGeometry args={[2.25, 2.25, 0.05, 48]} />
            <meshStandardMaterial
              map={textures.woodMap}
              bumpMap={textures.woodBumpMap}
              bumpScale={0.015}
              roughness={0.68}
            />
          </mesh>
          <mesh position={[0, 0, 2.95]} receiveShadow>
            <boxGeometry args={[0.36, 0.045, 1.7]} />
            <meshStandardMaterial map={textures.woodMap} roughness={0.68} />
          </mesh>
        </group>

        {/* Brick Oven Glowing Arch Backdrop (Stage 3) */}
        <group ref={ovenGroupRef} position={[0, 0.25, -3.1]} visible={false}>
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[2.55, 0.35, 16, 40, Math.PI]} />
            <meshStandardMaterial
              color="#431a0d"
              roughness={0.85}
              emissive="#7c2309"
              emissiveIntensity={0.6}
            />
          </mesh>
          <mesh position={[0, 0.85, -0.35]}>
            <circleGeometry args={[2.3, 32, 0, Math.PI]} />
            <meshBasicMaterial color="#ff4b14" transparent opacity={0.38} />
          </mesh>
        </group>

        {/* Walnut Serving Board (Stages 5 & 6) */}
        <group ref={boardGroupRef} position={[0, -0.09, 0]} visible={false}>
          <mesh receiveShadow castShadow>
            <cylinderGeometry
              args={[PIZZA_RADIUS * 1.16, PIZZA_RADIUS * 1.19, 0.09, 48]}
            />
            <meshStandardMaterial
              map={textures.woodMap}
              bumpMap={textures.woodBumpMap}
              bumpScale={0.015}
              roughness={0.58}
            />
          </mesh>
          <mesh position={[-PIZZA_RADIUS * 1.36, 0, 0]} castShadow>
            <boxGeometry args={[0.72, 0.08, 0.4]} />
            <meshStandardMaterial map={textures.woodMap} roughness={0.58} />
          </mesh>
        </group>

        {/* Main 8-Slice Pizza Choreographed Assembly */}
        <group ref={pieGroupRef} visible={false}>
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
                  ref={(el) => {
                    crustBaseMats.current[idx] = el;
                  }}
                  map={textures.crustBakedMap}
                  bumpMap={textures.crustBumpMap}
                  bumpScale={0.018}
                  roughnessMap={textures.crustRoughnessMap}
                  roughness={0.82}
                />
              </mesh>

              {/* Cornicione Rim */}
              <mesh geometry={slice.cornicione} castShadow receiveShadow>
                <meshStandardMaterial
                  ref={(el) => {
                    crustRimMats.current[idx] = el;
                  }}
                  map={textures.crustBakedMap}
                  bumpMap={textures.crustBumpMap}
                  bumpScale={0.03}
                  roughnessMap={textures.crustRoughnessMap}
                  roughness={0.78}
                />
              </mesh>
              <mesh
                geometry={END_CAP_GEOM}
                position={slice.endCapStart}
                scale={[0.92, 0.78, 0.92]}
              >
                <meshStandardMaterial
                  map={textures.crustBakedMap}
                  color="#c9843b"
                  roughness={0.78}
                />
              </mesh>
              <mesh
                geometry={END_CAP_GEOM}
                position={slice.endCapEnd}
                scale={[0.92, 0.78, 0.92]}
              >
                <meshStandardMaterial
                  map={textures.crustBakedMap}
                  color="#c9843b"
                  roughness={0.78}
                />
              </mesh>

              {/* San Marzano Sauce */}
              <mesh
                ref={(el) => {
                  sauceMeshes.current[idx] = el;
                }}
                geometry={slice.sauce}
                position={[0, 0.056, 0]}
                visible={false}
              >
                <meshPhysicalMaterial
                  color={storyPizza.sauceColor}
                  map={textures.sauceMap}
                  bumpMap={textures.sauceBumpMap}
                  bumpScale={0.015}
                  roughness={0.22}
                  clearcoat={0.45}
                />
              </mesh>

              {/* Melted Cheese */}
              <mesh
                ref={(el) => {
                  cheeseMeshes.current[idx] = el;
                }}
                geometry={slice.cheese}
                position={[0, 0.075, 0]}
                visible={false}
                castShadow
              >
                <meshPhysicalMaterial
                  color={storyPizza.cheeseColor}
                  map={textures.cheeseMap}
                  bumpMap={textures.cheeseBumpMap}
                  bumpScale={0.018}
                  roughness={0.28}
                  clearcoat={0.32}
                />
              </mesh>

              {/* Toppings Group */}
              <group
                ref={(el) => {
                  toppingBaseGroups.current[idx] = el;
                }}
                visible={false}
              >
                <SliceToppings
                  bucket={{
                    ...toppingBuckets[idx],
                    basil: [],
                    arugula: [],
                    prosciutto: [],
                    parmigiano: [],
                  }}
                />
              </group>

              {/* Fresh Basil & Finishing Garnish Group */}
              <group
                ref={(el) => {
                  toppingGarnishGroups.current[idx] = el;
                }}
                visible={false}
              >
                <SliceToppings
                  bucket={{
                    mozzarella: [],
                    pepperoni: [],
                    mushroom: [],
                    olive: [],
                    cherryTomato: [],
                    onion: [],
                    pistachio: [],
                    prosciutto: toppingBuckets[idx].prosciutto,
                    basil: toppingBuckets[idx].basil,
                    arugula: toppingBuckets[idx].arugula,
                    parmigiano: toppingBuckets[idx].parmigiano,
                  }}
                />
              </group>
            </group>
          ))}
        </group>

        {/* Stainless Steel & Walnut Pizza Cutter Wheel (Stage 5) */}
        <group ref={cutterGroupRef} visible={false}>
          <mesh ref={cutterWheelRef} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.018, 36]} />
            <meshStandardMaterial color="#e5e7eb" metalness={0.95} roughness={0.14} />
          </mesh>
          <mesh position={[0.25, 0.16, 0]} rotation={[0, 0, -0.58]}>
            <cylinderGeometry args={[0.04, 0.04, 0.42, 12]} />
            <meshStandardMaterial color="#d1d5db" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0.62, 0.42, 0]} rotation={[0, 0, -0.82]} castShadow>
            <cylinderGeometry args={[0.068, 0.056, 0.72, 16]} />
            <meshStandardMaterial map={textures.woodMap} roughness={0.5} />
          </mesh>
        </group>

        {/* Subtle Rising Steam Wisps */}
        {[0, 1, 2, 3].map((idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              steamRefs.current[idx] = el;
            }}
            visible={false}
          >
            <sphereGeometry args={[0.22, 12, 10]} />
            <meshBasicMaterial
              color="#fff6eb"
              transparent
              opacity={0.08}
              depthWrite={false}
            />
          </mesh>
        ))}

        <ContactShadows
          position={[0, -0.14, 0]}
          opacity={0.55}
          scale={10}
          blur={2.2}
          far={4}
          color="#050302"
        />
      </group>

      <FlourAndEmbers />
      <Environment resolution={256}>
        <Lightformer
          form="circle"
          intensity={2.4}
          color="#fff1d6"
          scale={8}
          position={[4, 6, 3]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#ff7a33"
          scale={[10, 4, 1]}
          position={[-5, 2, -4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.0}
          color="#9eb5d9"
          scale={6}
          position={[0, 5, -5]}
          target={[0, 0, 0]}
        />
      </Environment>
    </>
  );
}

export function BakingStoryCanvas() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [-0.85, 3.0, 5.0], fov: 40, near: 0.1, far: 50 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#0b0908']} />
        <fog attach="fog" args={['#0b0908', 8, 22]} />
        <StoryPizzaChoreography />
      </Canvas>
    </div>
  );
}
