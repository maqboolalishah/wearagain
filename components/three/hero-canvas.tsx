"use client";

import { ContactShadows, Environment, Lightformer, RoundedBox, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Box3, CanvasTexture, Group, MathUtils, SRGBColorSpace, Vector3 } from "three";

interface Props {
  active: boolean;
  progress: RefObject<number>;
  modelUrl: string | null;
  logoUrl: string | null;
  onReady: () => void;
}

export default function HeroCanvas({ active, progress, modelUrl, logoUrl, onReady }: Props) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 4.2, 6.4], fov: 28 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      onCreated={({ camera }) => {
        camera.lookAt(0, 0.55, 0);
        onReady();
      }}
      aria-hidden
    >
      {/* Studio lighting built from soft panels: no HDRI file is downloaded. */}
      <Environment resolution={128}>
        <Lightformer intensity={2.2} position={[0, 5, -2]} scale={[10, 3, 1]} rotation-x={Math.PI / 2} />
        <Lightformer intensity={1.4} position={[-5, 1, 1]} scale={[3, 6, 1]} rotation-y={Math.PI / 2} />
        <Lightformer intensity={0.9} position={[5, 1, 2]} scale={[3, 6, 1]} rotation-y={-Math.PI / 2} />
      </Environment>
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 6, 4]} intensity={1.6} />
      <directionalLight position={[-4, 3, 2]} intensity={0.5} />
      <Suspense fallback={null}>
        <Turntable progress={progress}>{modelUrl ? <ShoeOnPedestal url={modelUrl} /> : <ShoeBox progress={progress} logoUrl={logoUrl} />}</Turntable>
      </Suspense>
      <ContactShadows position={[0, 0, 0]} opacity={0.38} scale={9} blur={2.6} far={3} resolution={512} />
    </Canvas>
  );
}

// Slow rotation, a gentle lean toward the pointer, and a small rise with scroll.
function Turntable({ progress, children }: { progress: RefObject<number>; children: React.ReactNode }) {
  const group = useRef<Group>(null);
  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const base = state.clock.elapsedTime * 0.18 - 0.6;
    g.rotation.y = MathUtils.damp(g.rotation.y, base + state.pointer.x * 0.35, 3, delta);
    g.rotation.x = MathUtils.damp(g.rotation.x, -state.pointer.y * 0.08, 3, delta);
    g.position.y = MathUtils.damp(g.position.y, progress.current * 0.25, 4, delta);
  });
  return <group ref={group}>{children}</group>;
}

function useLogoTexture(logoUrl: string | null) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, []);

  useEffect(() => {
    const canvas = texture.image as HTMLCanvasElement;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const draw = (img?: HTMLImageElement) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (img) {
        const scale = Math.min(700 / img.width, 220 / img.height);
        ctx.drawImage(img, 512 - (img.width * scale) / 2, 256 - (img.height * scale) / 2, img.width * scale, img.height * scale);
        // Tint the logo burnt orange so a dark logo still shows on the black lid.
        ctx.globalCompositeOperation = "source-in";
        ctx.fillStyle = "#d9541e";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = "source-over";
      } else {
        const family = getComputedStyle(document.body).getPropertyValue("--font-inter") || "system-ui";
        ctx.fillStyle = "#d9541e";
        ctx.font = `500 150px ${family}, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("wearagain", 512, 250);
        ctx.font = `500 26px ${getComputedStyle(document.body).fontFamily}`;
        ctx.letterSpacing = "10px";
        ctx.fillText("AUTHENTICATED · ONE OF ONE", 512, 370);
      }
      texture.needsUpdate = true;
    };
    if (logoUrl) {
      const img = new Image();
      img.onload = () => draw(img);
      img.onerror = () => draw();
      img.src = logoUrl;
    } else {
      document.fonts.ready.then(() => draw());
    }
  }, [logoUrl, texture]);

  return texture;
}

const W = 2.3;
const H = 0.85;
const D = 1.45;

// Procedural shoebox. The lid lifts open on its back hinge as the visitor scrolls.
function ShoeBox({ progress, logoUrl }: { progress: RefObject<number>; logoUrl: string | null }) {
  const hinge = useRef<Group>(null);
  const logo = useLogoTexture(logoUrl);

  useFrame((_, delta) => {
    if (!hinge.current) return;
    const target = -MathUtils.smoothstep(progress.current, 0.05, 0.85) * 1.95;
    hinge.current.rotation.x = MathUtils.damp(hinge.current.rotation.x, target, 5, delta);
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Base */}
      <RoundedBox args={[W, H, D]} radius={0.02} position={[0, H / 2, 0]}>
        <meshStandardMaterial color="#f7f2e8" roughness={0.9} />
      </RoundedBox>
      {/* Tissue paper inside */}
      <mesh position={[0, H - 0.02, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[W - 0.08, D - 0.08]} />
        <meshStandardMaterial color="#fbf7ef" roughness={1} />
      </mesh>
      {/* Lid, hinged on the back edge */}
      <group ref={hinge} position={[0, H + 0.02, -D / 2 - 0.02]}>
        <group position={[0, 0, D / 2 + 0.02]}>
          <RoundedBox args={[W + 0.06, 0.2, D + 0.06]} radius={0.02} position={[0, 0.06, 0]}>
            <meshStandardMaterial color="#111111" roughness={0.45} metalness={0.1} />
          </RoundedBox>
          <mesh position={[0, 0.1615, 0]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[W * 0.8, W * 0.4]} />
            <meshStandardMaterial map={logo} transparent emissive="#d9541e" emissiveMap={logo} emissiveIntensity={0.55} roughness={0.35} metalness={0.4} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

// A self-hosted model from /public/models/hero-shoe.glb, scaled to fit, on a pedestal.
function ShoeOnPedestal({ url }: { url: string }) {
  // Draco is off so no decoder is fetched from a CDN. Export the GLB without Draco compression.
  const { scene } = useGLTF(url, false);
  const { scale, offset } = useMemo(() => {
    const box = new Box3().setFromObject(scene);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    const s = 2.4 / Math.max(size.x, size.z, 0.001);
    return { scale: s, offset: new Vector3(-center.x * s, -box.min.y * s + 0.42, -center.z * s) };
  }, [scene]);

  return (
    <group>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[1.35, 1.4, 0.4, 96]} />
        <meshStandardMaterial color="#ece5d7" roughness={0.6} />
      </mesh>
      <primitive object={scene} scale={scale} position={offset} />
    </group>
  );
}
