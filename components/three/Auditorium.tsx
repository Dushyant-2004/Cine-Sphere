"use client";
import { Canvas } from "@react-three/fiber";
import { labels, money } from "@/lib/catalog";
import { useState } from "react";
import type { MapProps } from "../SceneLoader";
export default function Auditorium({
  map,
  onFail,
}: {
  map?: MapProps;
  onFail: () => void;
}) {
  const rows = map?.rows || 5,
    cols = map?.cols || 8;
  const scale = Math.max(cols, rows, 8);
  const [hover, setHover] = useState("");
  return (
    <>
      {map && hover && (
        <div className="seatTooltip">
          {hover} · {money(map.price)} ·{" "}
          {map.states[hover] ||
            (map.selected.includes(hover) ? "selected" : "available")}
        </div>
      )}
      <Canvas
        dpr={[1, 1.5]}
        frameloop="demand"
        camera={{
          position: [scale * 0.45, scale * 1.05, scale * 1.25],
          fov: 43,
        }}
        onCreated={({ camera, gl }) => {
          camera.lookAt(0, 0, 0);
          gl.domElement.addEventListener("webglcontextlost", onFail, {
            once: true,
          });
        }}
        fallback={
          <p>WebGL unavailable. The 2D map is available for every show.</p>
        }
      >
        <color attach="background" args={["#171318"]} />
        <ambientLight intensity={1.5} />
        <pointLight position={[0, 3, -rows * 0.45]} color="#ffbba1" intensity={28} />
        {Array.from({ length: rows }, (_, row) => (
          <mesh key={row} position={[0, row * 0.1 - 0.22, (row - (rows - 1) / 2) * 0.95]}>
            <boxGeometry args={[cols * 0.85 + 0.9, 0.2, 0.94]} />
            <meshStandardMaterial color="#383235" />
          </mesh>
        ))}
        <directionalLight position={[1, 6, -3]} intensity={3} />
        <mesh position={[0, 1.3, -rows * 0.48 - 1]}>
          <boxGeometry args={[cols * 0.9, 2.2, 0.1]} />
          <meshBasicMaterial color="#ffebe0" />
        </mesh>
        {labels(rows, cols).map((s, i) => {
          const r = Math.floor(i / cols),
            state = map?.states[s],
            color =
              state === "booked"
                ? "#494652"
                : state === "held"
                  ? "#845d97"
                  : map?.selected.includes(s)
                    ? "#ff7552"
                    : "#567787";
          return (
            <group
              key={s}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHover(s);
              }}
              onPointerOut={() => setHover("")}
              position={[
                ((i % cols) - (cols - 1) / 2) * 0.85,
                r * 0.1,
                (r - (rows - 1) / 2) * 0.95,
              ]}
              onClick={(e) => {
                e.stopPropagation();
                if (!state) map?.toggle(s);
              }}
            >
              <mesh>
                <boxGeometry args={[0.65, 0.22, 0.62]} />
                <meshStandardMaterial color={color} />
              </mesh>
              <mesh position={[0, 0.25, 0.24]}>
                <boxGeometry args={[0.65, 0.52, 0.14]} />
                <meshStandardMaterial color={color} />
              </mesh>
            </group>
          );
        })}
      </Canvas>
    </>
  );
}
