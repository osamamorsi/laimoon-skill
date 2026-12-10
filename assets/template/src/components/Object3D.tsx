import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import * as THREE from "three";
import { E, back, pe, shade } from "../lib/ease";
import type { Brand, Obj3DKind, Obj3DT } from "../types";

/* =====================================================================================================
 * Real 3D objects (Three.js via @remotion/three). Low-poly, flat-shaded, brand colours, key + rim + under light.
 * Motion is driven only by time t (deterministic): back-eased rise · one Bezier spin · idle turn + float ·
 * optional scatter into small shapes and regroup · scale-out at `until`.
 * Canvas size is rounded (ThreeCanvas needs whole numbers) and rendered at 2× then scaled 0.5 for clean edges.
 * ===================================================================================================== */

const useLemonGeo = () =>
  useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 2).toNonIndexed();
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const nub = Math.pow(Math.abs(x), 8) * 0.55;
      const wob = 1 + 0.035 * Math.sin(7.1 * y + 3.3 * z) * Math.cos(5.3 * x);
      p.setXYZ(i, x * (1.45 + nub), y * 0.88 * wob, z * 0.84 * wob);
    }
    g.computeVertexNormals();
    return g;
  }, []);

const useLeafGeo = () =>
  useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.38, 0.16);
    s.lineTo(0.78, 0.02);
    s.lineTo(0.36, -0.14);
    s.lineTo(0, 0);
    return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }).toNonIndexed();
  }, []);

const Mat: React.FC<{ c: string; rough?: number; metal?: number }> = ({ c, rough = 0.45, metal = 0.05 }) => (
  <meshStandardMaterial color={c} emissive={shade(c, -0.6)} emissiveIntensity={0.25} roughness={rough} metalness={metal} flatShading />
);

const Mesh: React.FC<{ kind: Obj3DKind; color: string; leaf: string }> = ({ kind, color, leaf }) => {
  const lemon = useLemonGeo();
  const leafG = useLeafGeo();
  switch (kind) {
    case "lemon":
      return (
        <group rotation={[0, 0, -0.32]}>
          <mesh geometry={lemon}>
            <Mat c={color} rough={0.42} />
          </mesh>
          <mesh geometry={leafG} position={[1.32, 0.18, -0.02]} rotation={[0.3, 0.2, 0.5]}>
            <meshStandardMaterial color={leaf} roughness={0.55} flatShading side={THREE.DoubleSide} />
          </mesh>
        </group>
      );
    case "gem":
      return (
        <mesh scale={[1, 1.35, 1]}>
          <octahedronGeometry args={[1.1, 0]} />
          <Mat c={color} rough={0.25} metal={0.2} />
        </mesh>
      );
    case "cube":
      return (
        <mesh>
          <boxGeometry args={[1.5, 1.5, 1.5]} />
          <Mat c={color} />
        </mesh>
      );
    case "torus":
      return (
        <mesh>
          <torusGeometry args={[1, 0.36, 10, 24]} />
          <Mat c={color} />
        </mesh>
      );
    case "coin":
      return (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.1, 1.1, 0.22, 28]} />
          <Mat c={color} rough={0.3} metal={0.45} />
        </mesh>
      );
    default:
      return (
        <mesh>
          <icosahedronGeometry args={[1.15, 1]} />
          <Mat c={color} />
        </mesh>
      );
  }
};

const BITS: { pos: [number, number, number]; kind: "box" | "gem" | "ring" | "cone" }[] = [
  { pos: [0.3, 1.55, 0.2], kind: "box" },
  { pos: [1.45, 0.75, -0.3], kind: "gem" },
  { pos: [1.35, -0.85, 0.4], kind: "ring" },
  { pos: [0.1, -1.45, 0.3], kind: "cone" },
  { pos: [-1.3, 0.6, 0.1], kind: "gem" },
];

const CamAim: React.FC<{ z: number }> = ({ z }) => {
  const { camera } = useThree();
  camera.position.set(0, 0.25, z);
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
  return null;
};

export const Object3D: React.FC<{ t: number; o: Obj3DT; brand: Brand }> = ({ t, o, brand }) => {
  if (t < o.at || t > o.until + 0.05) return null;
  const size = Math.round(o.size ?? 420);
  const color = o.color ?? brand.accent;
  const app = back(pe(t, o.at, o.at + 0.7, (x) => x));
  const gone = pe(t, o.until - 0.35, o.until, E.exit);
  const spin = 0.5 + (o.turns ?? 1) * Math.PI * 2 * pe(t, o.at + 0.2, o.at + 2.2, E.soft) + (t - o.at) * 0.35;
  const out = o.scatterAt !== undefined ? pe(t, o.scatterAt, o.scatterAt + 0.45) : 0;
  const ret = o.regroupAt !== undefined ? pe(t, o.regroupAt, o.regroupAt + 0.5) : 0;
  const k = out * (1 - ret);
  const bob = 0.06 * Math.sin((t - o.at) * 2.2);
  const s = app * (1 - gone);
  const palette = [brand.paper, color, shade(color, -0.35), brand.accent, shade(brand.bg, 0.25)];
  return (
    <div style={{ position: "absolute", left: Math.round(o.x - size / 2), top: Math.round(o.y - size / 2), width: size, height: size, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: size * 2, height: size * 2, transform: "scale(.5)", transformOrigin: "0 0" }}>
        <ThreeCanvas width={size * 2} height={size * 2} gl={{ preserveDrawingBuffer: true, antialias: true, alpha: true }} style={{ background: "transparent" }} camera={{ fov: 30, position: [0, 0.25, 7] }}>
          <CamAim z={7} />
          <ambientLight intensity={0.55} />
          <directionalLight position={[3, 4, 5]} intensity={2.4} color="#fff4d6" />
          <directionalLight position={[-4, -1, 2]} intensity={0.7} color="#9DBDA8" />
          <pointLight position={[0, -2.2, 1.5]} intensity={6} distance={8} color={shade(brand.accent, 0.4)} />
          <group position={[0, -0.6 * (1 - app) + bob, 0]} scale={Math.max(0.001, s * (1 - 0.55 * k))} rotation={[0.25 + 0.15 * Math.sin(spin * 0.5), spin, 0]}>
            <Mesh kind={o.kind} color={color} leaf={shade(brand.bg, 0.3)} />
          </group>
          {k > 0.001 &&
            BITS.map((b, i) => (
              <mesh key={i} position={[b.pos[0] * k, b.pos[1] * k + bob, b.pos[2] * k]} rotation={[t * 1.3 + i, t * 1.7 + i * 2, 0]} scale={Math.max(0.001, 0.42 * k * s)}>
                {b.kind === "box" ? <boxGeometry args={[1.1, 1.1, 1.1]} /> : b.kind === "gem" ? <octahedronGeometry args={[0.9, 0]} /> : b.kind === "ring" ? <torusGeometry args={[0.65, 0.24, 6, 12]} /> : <coneGeometry args={[0.7, 1.3, 5]} />}
                <meshStandardMaterial color={palette[i % palette.length]} roughness={0.45} flatShading />
              </mesh>
            ))}
        </ThreeCanvas>
      </div>
    </div>
  );
};
