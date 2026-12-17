// Theo (PantheonIF) built with the cartoon-3d-short toolkit: bodyFront()/bodySide() + Outfit + Expr from bridge/toon.ts.
// Identity accessories (obol coin on a cord, godmark on the RIGHT forearm) are part of the Outfit (`charm`), so they are
// drawn inside the body drawing and follow bob / lean / arm swing in every view. Short hair fringe keeps brows + eyes readable.
import { Pen, bodyFront, bodySide, Outfit, Expr, FrontOpts, SideOpts, SKIN } from "../bridge/toon";

export const theoOutfit = (mark = "#41e0ff"): Outfit => ({ jacket: "#2b3a63", pants: "#5b6070", boots: "#f4f1ea", hat: "hair", hair: "#1b1520", skin: SKIN, belt: null, build: "adult", limb: 2.7, nose: false, hairCut: 0.27, hairCutSide: 0.14, hairBackSide: 0.06, faceK: 1.35, headLevel: 0.85, charm: { coin: true, mark } });
export const THEO = theoOutfit();

export function drawTheo(p: Pen, expr: Expr, opts: Partial<FrontOpts> = {}, mark = "#41e0ff") {
  bodyFront(p, theoOutfit(mark), { expr, mode: "stand", seed: 7, ...opts });
}
export function drawTheoSide(p: Pen, expr: Expr, opts: Partial<SideOpts> = {}, mark = "#41e0ff") {
  bodySide(p, theoOutfit(mark), { expr, mode: "walk", seed: 7, ...opts });
}
