import React, { useEffect, useRef } from "react";
import { Pen, Expr, FrontOpts } from "../bridge/toon";
import { drawTheo } from "./theo";

const CELLS: [Expr, Partial<FrontOpts>, string][] = [["neutral", {}, "CALM"], ["grin", { wave: 1 }, "HEY"], ["shock", {}, "WAIT, WHAT?"], ["smile", { mode: "stroll", phase: 0.18, facing: 1 }, "POWER ON"]];
export const TheoSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 1080); gr.addColorStop(0, "#cfe3f7"); gr.addColorStop(1, "#f6e3c4");
    g.fillStyle = gr; g.fillRect(0, 0, 1920, 1080);
    g.fillStyle = "#e0c08e"; g.fillRect(0, 975, 1920, 105);
    const k = 0.95;
    CELLS.forEach(([e, o, label], i) => {
      g.save(); g.translate(60 + i * 440, 20); g.scale(k, k);
      g.fillStyle = "rgba(60,30,30,0.2)"; g.beginPath(); g.ellipse(300, 985, 150, 16, 0, 0, 7); g.fill();
      drawTheo(new Pen(g), e, o); g.restore();
      g.fillStyle = "#241726"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText(label, 345 + i * 440, 1050);
    });
    g.textAlign = "left"; g.font = "bold 44px sans-serif"; g.fillText("THEO · PantheonIF", 40, 70);
  }, []);
  return <canvas ref={ref} width={1920} height={1080} style={{ width: 1920, height: 1080 }} />;
};

// side-view sheet: three walk phases + stand, for checking the profile face and the accessories
import { drawTheoSide } from "./theo";
export const TheoSideSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#e6eef6"; g.fillRect(0, 0, 1920, 1080); g.fillStyle = "#e0c08e"; g.fillRect(0, 975, 1920, 105);
    [[0, "smile_closed"], [0.15, "grin"], [0.3, "shock"], [0.5, "smile"]].forEach(([ph, ex], i) => {
      g.save(); g.translate(20 + i * 470, 20); g.scale(0.95, 0.95);
      drawTheoSide(new Pen(g), ex as never, { phase: ph as number, stride: 0.9 }); g.restore();
    });
  }, []);
  return <canvas ref={ref} width={1920} height={1080} style={{ width: 1920, height: 1080 }} />;
};

// walk-cycle check: 8 phases of the relaxed walk (top) vs the old march (bottom)
import { bodySide } from "../bridge/toon";
import { theoOutfit } from "./theo";
export const TheoWalkSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; g.fillStyle = "#e6eef6"; g.fillRect(0, 0, 2560, 1280); g.fillStyle = "#e0c08e"; g.fillRect(0, 590, 2560, 8); g.fillRect(0, 1230, 2560, 8);
    for (const [row, mode] of [[0, "walk"], [1, "march"]] as const) for (let i = 0; i < 8; i++) { g.save(); g.translate(i * 320 - 20, row * 640 + 4); g.scale(0.62, 0.62); bodySide(new Pen(g), theoOutfit(), { expr: "smile_closed", mode, phase: i / 8, stride: 0.9, seed: 7 }); g.restore(); }
  }, []);
  return <canvas ref={ref} width={2560} height={1280} style={{ width: 2560, height: 1280 }} />;
};
