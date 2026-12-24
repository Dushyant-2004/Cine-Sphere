"use client";
import dynamic from "next/dynamic";
import { Component, useState, type ReactNode } from "react";
import { Box } from "lucide-react";
export type MapProps = {
  rows: number;
  cols: number;
  price: number;
  selected: string[];
  states: Record<string, string>;
  toggle: (s: string) => void;
};
const Scene = dynamic(() => import("./three/Auditorium"), {
  ssr: false,
  loading: () => <p role="status">Loading auditorium…</p>,
});
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p role="status">3D is unavailable. Use the seat map below.</p>
    ) : (
      this.props.children
    );
  }
}
export function SceneLoader({
  preview,
  map,
}: {
  preview?: boolean;
  map?: MapProps;
}) {
  const [open, set] = useState(false),
    [failed, fail] = useState(false);
  return (
    <>
      <button
        className="outline"
        aria-expanded={open}
        onClick={() => {
          if (!open) {
            const gl = document.createElement("canvas").getContext("webgl2");
            fail(!gl);
            gl?.getExtension("WEBGL_lose_context")?.loseContext();
          }
          set(!open);
        }}
      >
        <Box size={17} />
        {open
          ? "Close 3D view"
          : preview
            ? "Preview auditorium"
            : "Open 3D seat view"}
      </button>
      {open && (
        <div className="scene">
          <Boundary>
            {failed ? (
              <p>
                WebGL is unavailable.{" "}
                {preview
                  ? "Every show includes a 2D seat map."
                  : "Select seats in the 2D map below."}
              </p>
            ) : (
              <Scene map={map} onFail={() => fail(true)} />
            )}
          </Boundary>
        </div>
      )}
    </>
  );
}
