import React, { Component, Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, RoundedBox, Sparkles, useTexture } from "@react-three/drei";

const BASE = import.meta.env.BASE_URL || "/";

class WebGLBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? (this.props.fallback ?? null) : this.props.children; }
}

function Clay({ color, rough = 0.4, coat = 0.7 }) {
  return <meshPhysicalMaterial color={color} roughness={rough} clearcoat={coat} clearcoatRoughness={0.25} />;
}

function Cross({ color = "#ffffff", size = 0.7, thick = 0.34, depth = 0.16 }) {
  return (
    <group>
      <RoundedBox args={[size, size * thick, depth]} radius={0.04} smoothness={4}><Clay color={color} /></RoundedBox>
      <RoundedBox args={[size * thick, size, depth + 0.005]} radius={0.04} smoothness={4}><Clay color={color} /></RoundedBox>
    </group>
  );
}

function Pic({ file, position, width, rotation = [0, 0, 0], paused, float = 0.3 }) {
  const tex = useTexture(BASE + file, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; });
  const aspect = tex.image ? tex.image.width / tex.image.height : 1;
  const w = width;
  const h = width / aspect;
  return (
    <Float speed={paused ? 0 : 1.3} floatIntensity={float} rotationIntensity={0.1}>
      <group position={position} rotation={rotation}>
        <mesh position={[0.1, -0.14, -0.06]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={tex} color="#000000" transparent opacity={0.13} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
    </Float>
  );
}

function HeartBadge({ paused, position, base = 0.55 }) {
  const ref = useRef();
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.5);
    s.bezierCurveTo(-0.1, -0.35, -0.55, -0.1, -0.55, 0.2);
    s.bezierCurveTo(-0.55, 0.5, -0.2, 0.6, 0, 0.3);
    s.bezierCurveTo(0.2, 0.6, 0.55, 0.5, 0.55, 0.2);
    s.bezierCurveTo(0.55, -0.1, 0.1, -0.35, 0, -0.5);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.12, bevelSegments: 10, curveSegments: 32 });
    g.center();
    return g;
  }, []);
  useFrame((st) => {
    if (paused || !ref.current) return;
    const t = st.clock.elapsedTime;
    ref.current.scale.setScalar(base * (1 + 0.1 * Math.pow(Math.max(0, Math.sin(t * 3.2)), 3)));
  });
  return (
    <Float speed={paused ? 0 : 1.8} floatIntensity={0.5} rotationIntensity={0.3}>
      <group ref={ref} position={position} rotation={[0, 0.25, 0.12]} scale={base}>
        <mesh geometry={geo}><Clay color="#ef4444" rough={0.25} coat={1} /></mesh>
        <group position={[0, 0.07, 0.33]}><Cross size={0.5} /></group>
      </group>
    </Float>
  );
}

function Pill({ paused, position }) {
  return (
    <Float speed={paused ? 0 : 1.8} floatIntensity={0.4} rotationIntensity={0.3}>
      <group position={position} rotation={[0, 0.3, 0.9]} scale={0.7}>
        <mesh position={[-0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.26, 0.26, 0.6, 32]} /><Clay color="#ffffff" /></mesh>
        <mesh position={[-0.6, 0, 0]}><sphereGeometry args={[0.26, 32, 32]} /><Clay color="#ffffff" /></mesh>
        <mesh position={[0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.26, 0.26, 0.6, 32]} /><Clay color="#f87171" /></mesh>
        <mesh position={[0.6, 0, 0]}><sphereGeometry args={[0.26, 32, 32]} /><Clay color="#f87171" /></mesh>
      </group>
    </Float>
  );
}

function Plus({ position, color, size = 0.35, paused }) {
  return (
    <Float speed={paused ? 0 : 2} floatIntensity={0.8} rotationIntensity={0.6}>
      <group position={position}><Cross color={color} size={size} depth={0.12} /></group>
    </Float>
  );
}

function Scene({ paused }) {
  const root = useRef();
  const { viewport, size } = useThree();
  const isMobile = size.width < 640;
  const fit = isMobile
    ? Math.min(1.15, Math.max(0.75, viewport.width / 6.0))
    : Math.min(1, viewport.width / 8.0, viewport.height / 6.0);

  useFrame((st) => {
    if (!root.current) return;
    const t = paused ? 0 : st.clock.elapsedTime;
    const ty = st.pointer.x * 0.35 + Math.sin(t * 0.5) * 0.1;
    const tx = -st.pointer.y * 0.14;
    root.current.rotation.y += (ty - root.current.rotation.y) * 0.05;
    root.current.rotation.x += (tx - root.current.rotation.x) * 0.05;
  });

  return (
    <>
      <Environment resolution={128} frames={1}>
        <color attach="background" args={["#d9f3ee"]} />
        <Lightformer form="rect" intensity={1.6} position={[0, 5, 5]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={0.9} position={[-6, 1, 3]} rotation={[0, Math.PI / 2, 0]} scale={[6, 4, 1]} color="#a5f3fc" />
        <Lightformer form="rect" intensity={0.9} position={[6, 0, 3]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 4, 1]} color="#fde68a" />
      </Environment>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 6, 6]} intensity={1.0} />
      <group ref={root} scale={fit}>
        <mesh position={[0, 0, -1.6]}>
          <circleGeometry args={[3.6, 48]} />
          <meshBasicMaterial color="#ccfbf1" transparent opacity={0.8} />
        </mesh>
        <Suspense fallback={null}>
          <Pic file="hero-doctor.png" width={3.5} position={[-1.3, 0.2, 0]} rotation={[0, 0.05, 0]} paused={paused} />
          <Pic file="hero-patient.png" width={2.7} position={[1.9, -0.7, 0.9]} rotation={[0, -0.06, 0]} paused={paused} float={0.4} />
        </Suspense>
        <HeartBadge paused={paused} position={[2.5, 1.6, 1.3]} />
        <Pill paused={paused} position={[0.5, -2.15, 1.4]} />
        <Plus position={[-3.2, 1.3, 0.4]} color="#2dd4bf" size={0.3} paused={paused} />
        <Plus position={[0.9, 2.6, 0.4]} color="#fb7185" paused={paused} />
        <Plus position={[3.3, -2.0, 0.6]} color="#fbbf24" size={0.26} paused={paused} />
        <Sparkles count={isMobile ? 12 : 24} scale={[7, 5, 3]} size={4} speed={paused ? 0 : 0.4} color="#f59e0b" />
        <ContactShadows position={[0, -2.5, 0]} frames={1} resolution={256} opacity={0.22} scale={7} blur={2.8} far={3.5} color="#0f766e" />
      </group>
    </>
  );
}

export default function Hero3D({ paused = false, fallback = null }) {
  return (
    <WebGLBoundary fallback={fallback}>
      <div className="h-[360px] w-full overflow-hidden rounded-3xl sm:h-[460px] lg:h-[520px]" aria-label="Ilustrasi 3D MedTriage ID" role="img">
        <Canvas
          flat
          dpr={[1, 1.5]}
          camera={{ position: [0, 1.5, 11.8], fov: 31 }}
          frameloop={paused ? "demand" : "always"}
          gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          onCreated={({ camera }) => camera.lookAt(0, 0.2, 0)}
        >
          <Scene paused={paused} />
        </Canvas>
      </div>
    </WebGLBoundary>
  );
}
