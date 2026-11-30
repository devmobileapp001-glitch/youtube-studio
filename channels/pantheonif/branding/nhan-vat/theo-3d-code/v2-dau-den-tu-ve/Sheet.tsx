import React, { useEffect, useRef } from "react";
import { Pen } from "../bridge/toon";
import { drawTheo, TheoExpr, TheoPose } from "./theo";

const CELLS: [TheoExpr, TheoPose, string][] = [["calm", "stand", "CALM"], ["grin", "point", "GRIN"], ["shock", "run", "PANIC"], ["smug", "power", "POWER ON"]];
export const TheoSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 1080); gr.addColorStop(0, "#fdeccd"); gr.addColorStop(1, "#f6d6a8");
    g.fillStyle = gr; g.fillRect(0, 0, 1920, 1080);
    g.fillStyle = "#e9b985"; g.fillRect(0, 960, 1920, 120);
    const k = 0.95;
    CELLS.forEach(([e, po, label], i) => {
      g.save(); g.translate(60 + i * 440, 20); g.scale(k, k);
      g.fillStyle = "rgba(60,30,30,0.18)"; g.beginPath(); g.ellipse(300, 985, 170, 18, 0, 0, 7); g.fill();
      drawTheo(new Pen(g), e, po); g.restore();
      g.fillStyle = "#241726"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText(label, 345 + i * 440, 1050);
    });
    g.textAlign = "left"; g.font = "bold 44px sans-serif"; g.fillText("THEO · PantheonIF", 40, 70);
  }, []);
  return <canvas ref={ref} width={1920} height={1080} style={{ width: 1920, height: 1080 }} />;
};
