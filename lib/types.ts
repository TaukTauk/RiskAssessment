export type ThreatOrigin = "D" | "A" | "E"; // Deliberate / Accidental / Environmental

export type ThreatType =
  | "Physical damage"
  | "Natural events"
  | "Loss of essential services"
  | "Disturbance due to radiation"
  | "Compromise of information"
  | "Technical failures"
  | "Unauthorized actions"
  | "Compromise of functions";

export interface Threat {
  id: string;
  type: ThreatType;
  name: string;
  origin: ThreatOrigin[];
}

export type AssetCategory =
  | "Hardware"
  | "Software"
  | "Network"
  | "Personnel"
  | "Site"
  | "Organization";

export interface AssetSubType {
  name: string;
  examples: string[];
}

export interface AssetCategoryDef {
  category: AssetCategory;
  subTypes: AssetSubType[];
}

export type VulnGroup = "HardwareSoftware" | "NetworkPersonnelSite" | "Organization";

export interface Vulnerability {
  id: string;
  group: VulnGroup;
  text: string;
  threatName: string;
}

export type ScaleSize = 3 | 5 | 10;
export type ScoreFormula = "multiply" | "add";

export interface Band {
  id: string;
  label: string;
  color: string; // hex, used for badge background
  min: number;
  max: number;
  acceptable: boolean; // exactly one band should be marked acceptable at a time
}

export interface ScoringConfig {
  scale: ScaleSize;
  formula: ScoreFormula;
  bands: Band[];
}

export type MitigationMethod = "Accept" | "Reduce" | "Avoid" | "Transfer" | "Share";

export interface RiskRow {
  id: string;
  riskId: string;
  riskDescription: string;
  relatedAsset: string;
  threat: string;
  vulnerability: string;
  likelihood: number;
  impact: number;
  existingControl: string;
  mitigationMethod: MitigationMethod;
  riskOwnerName: string;
  dateOfApproval: string;
}

/** Per-asset, then per-threat, selections made while building the register. */
export interface WizardState {
  selectedAssets: string[];
  assetThreats: Record<string, string[]>; // assetValue -> threat ids
  assetThreatVulns: Record<string, Record<string, string[]>>; // assetValue -> threatId -> vulnerability ids
}
