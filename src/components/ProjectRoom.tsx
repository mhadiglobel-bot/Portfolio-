"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Project } from "@/lib/projects";
import styles from "./FiveGates.module.css";

type Props = { project: Project; progress: number; interactive: boolean };
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function CameraRig({ progress, yaw, pitch }: { progress: number; yaw: number; pitch: number }) {
  const { camera, invalidate } = useThree();
  useEffect(() => {
    camera.position.set(0, 1.7, 7.7 - progress * 6.85);
    camera.rotation.order = "YXZ";
    camera.rotation.set(pitch * progress, yaw * progress, 0);
    camera.updateMatrixWorld();
    invalidate();
  }, [camera, invalidate, pitch, progress, yaw]);
  return null;
}

function Exhibit({ project }: { project: Project }) {
  return (
    <div className={styles.exhibit}>
      <div className={styles.exhibitHeader}>
        <span>MH / PROJECT EXPERIENCE</span>
        <span>{project.index} / 05</span>
      </div>
      <div className={styles.exhibitBody}>
        <div className={styles.exhibitWords}>
          <span className={styles.exhibitCategory}>{project.category} / {project.year}</span>
          <h3>{project.name}</h3>
          <p>{project.description}</p>
          <div className={styles.exhibitTags}>
            {project.tags.map(tag => <span key={tag}>{tag}</span>)}
          </div>
          <a href={project.href} target="_blank" rel="noopener noreferrer" className={styles.visitProject}>
            Visit live project <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className={styles.exhibitPreview}>
          {/* Project image lives in the data file and can be replaced without rebuilding a room. */}
          <img src={project.image} alt={project.name + " project preview"} loading="lazy" />
          <span className={styles.previewGlow} />
        </div>
      </div>
      <div className={styles.exhibitFooter}>
        <span className={styles.pulse} /> ACTIVE PROJECT SHOWCASE
        <span>CURATED WORK / 2026</span>
      </div>
    </div>
  );
}

function GalleryScene({ project, progress, yaw, pitch }: Props & { yaw: number; pitch: number }) {
  const accent = project.accent;
  return (
    <>
      <color attach="background" args={["#07060b"]} />
      <ambientLight intensity={1.05} />
      <hemisphereLight args={["#d8a6ff", "#13091e", 1.1]} />
      <pointLight position={[-5, 4.5, -2]} intensity={22} distance={13} color={accent} />
      <pointLight position={[5, 3.5, 1]} intensity={16} distance={14} color="#a855f7" />
      <CameraRig progress={progress} yaw={yaw} pitch={pitch} />
      <group>
        {/* A single shared lightweight room for all five projects. No shadow maps or heavy models. */}
        <mesh position={[0, -0.1, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[19, 22]} />
          <meshStandardMaterial color="#160e20" metalness={0.22} roughness={0.46} />
        </mesh>
        <mesh position={[0, 6.3, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[19, 22]} />
          <meshStandardMaterial color="#100a19" roughness={0.9} />
        </mesh>
        <mesh position={[0, 3.1, -5.15]}>
          <boxGeometry args={[19, 6.3, 0.25]} />
          <meshStandardMaterial color="#120b1b" roughness={0.83} />
        </mesh>
        {[-9.5, 9.5].map(x => (
          <mesh key={x} position={[x, 3.1, -0.3]}>
            <boxGeometry args={[0.2, 6.4, 22]} />
            <meshStandardMaterial color="#0f0a16" roughness={0.8} />
          </mesh>
        ))}
        {[-6.9, 6.9].map(x => (
          <group key={x}>
            <mesh position={[x, 3.1, -4.95]}>
              <boxGeometry args={[0.32, 6.1, 0.36]} />
              <meshStandardMaterial color="#21182c" metalness={0.4} roughness={0.55} />
            </mesh>
            <mesh position={[x, 3.15, -4.73]}>
              <boxGeometry args={[0.065, 4.6, 0.08]} />
              <meshBasicMaterial color={accent} />
            </mesh>
          </group>
        ))}
        {[-6.5, 6.5].map(x => (
          <mesh key={"side-" + x} position={[x, 5.5, -0.7]} rotation={[0, 0, Math.PI / 2]}>
            <boxGeometry args={[0.07, 2.1, 0.07]} />
            <meshBasicMaterial color="#b15bea" />
          </mesh>
        ))}
        <mesh position={[0, 5.85, -4.72]}>
          <boxGeometry args={[7.15, 0.055, 0.09]} />
          <meshBasicMaterial color={accent} />
        </mesh>
        <mesh position={[0, 0.08, -4.3]}>
          <boxGeometry args={[10.2, 0.065, 0.12]} />
          <meshBasicMaterial color="#a855f7" />
        </mesh>
        <mesh position={[0, 2.85, -4.9]}>
          <boxGeometry args={[6.5, 4.1, 0.17]} />
          <meshStandardMaterial color="#24132c" metalness={0.35} roughness={0.48} />
        </mesh>
        <mesh position={[0, 2.85, -4.80]}>
          <planeGeometry args={[6.2, 3.75]} />
          <meshBasicMaterial color="#0b0711" />
        </mesh>
        <Html transform position={[0, 2.86, -4.68]} scale={0.008} distanceFactor={1} zIndexRange={[3, 0]}>
          <Exhibit project={project} />
        </Html>
      </group>
    </>
  );
}

export default function ProjectRoom({ project, progress, interactive }: Props) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [yaw, setYaw] = useState(0);
  const [pitch, setPitch] = useState(0);
  const pointer = useRef<{ x: number; y: number; id: number } | null>(null);

  useEffect(() => {
    try {
      const probe = document.createElement("canvas");
      setSupported(Boolean(probe.getContext("webgl2") || probe.getContext("webgl")));
    } catch {
      setSupported(false);
    }
  }, []);

  useEffect(() => {
    setYaw(0);
    setPitch(0);
  }, [project.href]);

  function onDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!interactive || (event.target instanceof Element && event.target.closest("a, button"))) return;
    pointer.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onMove(event: ReactPointerEvent<HTMLDivElement>) {
    const start = pointer.current;
    if (!interactive || !start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    pointer.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    setYaw(value => clamp(value - dx * 0.004, -0.72, 0.72));
    setPitch(value => clamp(value - dy * 0.003, -0.35, 0.35));
  }

  function onUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  if (supported === false) {
    return (
      <div className={styles.fallback}>
        <img src={project.image} alt={project.name} />
        <h3>{project.name}</h3>
        <p>{project.description}</p>
        <a href={project.href} target="_blank" rel="noopener noreferrer">Visit project ↗</a>
      </div>
    );
  }

  return (
    <div
      className={[styles.roomShell, interactive ? styles.roomCanDrag : ""].join(" ")}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      aria-label={project.name + " interactive 3D project gallery"}
    >
      {supported === null ? (
        <div className={styles.loading}>Loading 3D gallery...</div>
      ) : (
        <Canvas
          frameloop="demand"
          camera={{ fov: 52, near: 0.05, far: 60, position: [0, 1.7, 7.7] }}
          dpr={[1, 1.5]}
          gl={{ antialias: false, alpha: false, powerPreference: "low-power" }}
          style={{ width: "100%", height: "100%" }}
        >
          <GalleryScene project={project} progress={progress} interactive={interactive} yaw={yaw} pitch={pitch} />
        </Canvas>
      )}
      {interactive && (
        <div className={styles.lookControls} aria-label="Look around the room">
          <span>DRAG TO EXPLORE</span>
          <button type="button" onClick={() => setYaw(value => clamp(value + 0.24, -0.72, 0.72))} aria-label="Look left">←</button>
          <button type="button" onClick={() => { setYaw(0); setPitch(0); }} aria-label="Center view">◎</button>
          <button type="button" onClick={() => setYaw(value => clamp(value - 0.24, -0.72, 0.72))} aria-label="Look right">→</button>
        </div>
      )}
    </div>
  );
}
