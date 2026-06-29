import { Band, ScaleSize, ScoreFormula, ScoringConfig } from "./types";

export const SCALE_OPTIONS: ScaleSize[] = [3, 5, 10];

export function scaleValues(scale: ScaleSize): number[] {
  return Array.from({ length: scale }, (_, i) => i + 1);
}

export function maxScore(scale: ScaleSize, formula: ScoreFormula): number {
  return formula === "multiply" ? scale * scale : scale + scale;
}

export function minScore(scale: ScaleSize, formula: ScoreFormula): number {
  return formula === "multiply" ? 1 * 1 : 1 + 1;
}

export function computeScore(likelihood: number, impact: number, formula: ScoreFormula): number {
  return formula === "multiply" ? likelihood * impact : likelihood + impact;
}

export function isValueInScale(value: number, scale: ScaleSize): boolean {
  return value >= 1 && value <= scale;
}

export function defaultBands(scale: ScaleSize, formula: ScoreFormula): Band[] {
  const max = maxScore(scale, formula);
  const min = minScore(scale, formula);
  const range = max - min + 1;
  const third = Math.max(1, Math.round(range / 3));
  const lowMax = min + third - 1;
  const medMax = Math.min(max - 1, lowMax + third);
  return [
    { id: "band-low", label: "Low", color: "#16a34a", min, max: lowMax, acceptable: true },
    { id: "band-medium", label: "Medium", color: "#d97706", max: medMax, min: lowMax + 1, acceptable: false },
    { id: "band-high", label: "High", color: "#dc2626", min: medMax + 1, max, acceptable: false },
  ];
}

export function getBand(score: number, bands: Band[]): Band | undefined {
  return bands.find((b) => score >= b.min && score <= b.max);
}

export function isAcceptable(score: number, bands: Band[]): boolean {
  return getBand(score, bands)?.acceptable ?? false;
}

/** Ensures exactly one band is marked acceptable: the one with id === keepId. */
export function withSingleAcceptableBand(bands: Band[], keepId: string): Band[] {
  return bands.map((b) => ({ ...b, acceptable: b.id === keepId }));
}

export const DEFAULT_SCORING_CONFIG: ScoringConfig = {
  scale: 3,
  formula: "multiply",
  bands: defaultBands(3, "multiply"),
};
