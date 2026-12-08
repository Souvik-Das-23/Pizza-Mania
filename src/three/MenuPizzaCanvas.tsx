import * as THREE from 'three';
import { useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { CrustOption, ExtraToppingId, PizzaSpec } from '../data/pizzas';
import { InteractivePizzaModel, type MenuViewMode } from './PizzaModel';

interface MenuStageProps {
  pizza: PizzaSpec;
  crust: CrustOption;
  extras: ExtraToppingId[];
  viewMode: MenuViewMode;
  autoSpin: boolean;
  cameraPreset: 'angle' | 'top';
  zoomScale: number;
  sizeScale: number;
}

function MenuStageScene({
  pizza,
  crust,
  extras,
  viewMode,
  autoSpin,
  cameraPreset,
  zoomScale,
  sizeScale,
}: MenuStageProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const pizzaScaleGroupRef = useRef<THREE.Group>(null);
  const presetLerpActive = useRef(false);
  const targetCamPos = useRef(new THREE.Vector3(0, 3.1, 4.3));

  useEffect(() => {
    const dist = 1 / zoomScale;
    if (cameraPreset === 'top') {
      targetCamPos.current.set(0, 5.2 * dist, 0.75 * dist);
    } else {
      targetCamPos.current.set(0, 2.95 * dist, 4.25 * dist);
    }
    presetLerpActive.current = true;
  }, [cameraPreset, zoomScale]);

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05);

    if (presetLerpActive.current && controlsRef.current) {
      camera.position.lerp(targetCamPos.current, dt * 5.5);
      controlsRef.current.target.lerp(new THREE.Vector3(0, 0.08, 0), dt * 6);
      controlsRef.current.update();
      if (camera.position.distanceTo(targetCamPos.current) < 0.03) {
        presetLerpActive.current = false;
      }
    }

    if (pizzaScaleGroupRef.current) {
      const targetS = sizeScale;
      const cur = pizzaScaleGroupRef.current.scale.x;
      const next = THREE.MathUtils.lerp(cur, targetS, dt * 7);
      pizzaScaleGroupRef.current.scale.setScalar(next);
    }
  });

  return (
    <>
      <ambientLight intensity={0.48} color="#fff2e0" />
      <spotLight
        position={[3.8, 6.2, 4.2]}
        angle={0.46}
        penumbra={0.78}
        intensity={46}
        color="#fff4e3"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-3.8, 2.2, -2.5]} intensity={12} color={pizza.accentColor} />
      <pointLight position={[2.8, 1.8, -3.0]} intensity={8} color="#f59e0b" />

      <group ref={pizzaScaleGroupRef} position={[0, -0.1, 0]}>
        <InteractivePizzaModel
          pizza={pizza}
          crust={crust}
          extras={extras}
          viewMode={viewMode}
          autoSpin={autoSpin}
        />
      </group>

      <ContactShadows
        position={[0, -0.24, 0]}
        opacity={0.62}
        scale={9}
        blur={2.1}
        far={4}
        color="#050302"
      />

      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minPolarAngle={0.12}
        maxPolarAngle={Math.PI / 2.22}
        onStart={() => {
          presetLerpActive.current = false;
        }}
      />

      <Environment resolution={256}>
        <Lightformer
          form="circle"
          intensity={2.6}
          color="#fff3dc"
          scale={8}
          position={[4, 6, 4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#ff8a47"
          scale={[10, 4, 1]}
          position={[-5, 2.5, -3]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.1}
          color="#c8d6eb"
          scale={6}
          position={[0, 5, -5]}
          target={[0, 0, 0]}
        />
      </Environment>
    </>
  );
}

export function MenuPizzaCanvas(props: MenuStageProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 2.95, 4.25], fov: 39, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="h-full w-full cursor-grab active:cursor-grabbing"
    >
      <MenuStageScene {...props} />
    </Canvas>
  );
}
