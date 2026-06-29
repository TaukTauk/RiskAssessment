"use client";

import { createContext, useContext, useMemo } from "react";
import { RiskRow, ScoringConfig, WizardState } from "./types";
import { DEFAULT_SCORING_CONFIG } from "./scoring";
import { useLocalStorage } from "./storage";
import { allAssetOptions, ASSET_CATEGORY_TO_VULN_GROUP, THREATS, VULNERABILITIES } from "./catalogue";

const EMPTY_WIZARD: WizardState = {
  selectedAssets: [],
  assetThreats: {},
  assetThreatVulns: {},
};

function randomId() {
  return Math.random().toString(36).slice(2, 10);
}

interface AppState {
  config: ScoringConfig;
  setConfig: (config: ScoringConfig) => void;
  rows: RiskRow[];
  setRows: (rows: RiskRow[]) => void;
  addRow: (row: RiskRow) => void;
  removeRow: (id: string) => void;
  updateRow: (id: string, row: RiskRow) => void;
  clearRows: () => void;
  wizard: WizardState;
  toggleAsset: (assetValue: string) => void;
  toggleThreat: (assetValue: string, threatId: string) => void;
  toggleVuln: (assetValue: string, threatId: string, vulnId: string) => void;
  resetWizard: () => void;
  generateRowsFromWizard: () => number;
  hydrated: boolean;
}

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig, configHydrated] = useLocalStorage<ScoringConfig>(
    "risk-assessment:config",
    DEFAULT_SCORING_CONFIG
  );
  const [rows, setRows, rowsHydrated] = useLocalStorage<RiskRow[]>("risk-assessment:rows", []);
  const [wizard, setWizard, wizardHydrated] = useLocalStorage<WizardState>(
    "risk-assessment:wizard",
    EMPTY_WIZARD
  );

  const value = useMemo<AppState>(() => {
    function toggleAsset(assetValue: string) {
      setWizard((prev) => {
        const has = prev.selectedAssets.includes(assetValue);
        if (has) {
          const { [assetValue]: _removedThreats, ...restThreats } = prev.assetThreats;
          const { [assetValue]: _removedVulns, ...restVulns } = prev.assetThreatVulns;
          return {
            selectedAssets: prev.selectedAssets.filter((a) => a !== assetValue),
            assetThreats: restThreats,
            assetThreatVulns: restVulns,
          };
        }
        return { ...prev, selectedAssets: [...prev.selectedAssets, assetValue] };
      });
    }

    function toggleThreat(assetValue: string, threatId: string) {
      setWizard((prev) => {
        const current = prev.assetThreats[assetValue] ?? [];
        const has = current.includes(threatId);
        const nextForAsset = has ? current.filter((t) => t !== threatId) : [...current, threatId];
        const nextVulnsForAsset = { ...(prev.assetThreatVulns[assetValue] ?? {}) };
        if (has) delete nextVulnsForAsset[threatId];
        return {
          ...prev,
          assetThreats: { ...prev.assetThreats, [assetValue]: nextForAsset },
          assetThreatVulns: { ...prev.assetThreatVulns, [assetValue]: nextVulnsForAsset },
        };
      });
    }

    function toggleVuln(assetValue: string, threatId: string, vulnId: string) {
      setWizard((prev) => {
        const currentForAsset = prev.assetThreatVulns[assetValue] ?? {};
        const current = currentForAsset[threatId] ?? [];
        const has = current.includes(vulnId);
        const next = has ? current.filter((v) => v !== vulnId) : [...current, vulnId];
        return {
          ...prev,
          assetThreatVulns: {
            ...prev.assetThreatVulns,
            [assetValue]: { ...currentForAsset, [threatId]: next },
          },
        };
      });
    }

    function resetWizard() {
      setWizard(EMPTY_WIZARD);
    }

    function generateRowsFromWizard(): number {
      const assetOptions = allAssetOptions();
      const existingKeys = new Set(rows.map((r) => `${r.relatedAsset}::${r.threat}::${r.vulnerability}`));
      const newRows: RiskRow[] = [];
      let counter = rows.length;

      for (const assetValue of wizard.selectedAssets) {
        const asset = assetOptions.find((a) => a.value === assetValue);
        if (!asset) continue;
        const group = ASSET_CATEGORY_TO_VULN_GROUP[asset.category];
        const threatIds = wizard.assetThreats[assetValue] ?? [];
        for (const threatId of threatIds) {
          const threat = THREATS.find((t) => t.id === threatId);
          if (!threat) continue;
          const vulnIds = wizard.assetThreatVulns[assetValue]?.[threatId] ?? [];
          for (const vulnId of vulnIds) {
            const vuln = VULNERABILITIES.find((v) => v.id === vulnId && v.group === group);
            if (!vuln) continue;
            const key = `${assetValue}::${threat.name}::${vuln.text}`;
            if (existingKeys.has(key)) continue;
            existingKeys.add(key);
            counter += 1;
            newRows.push({
              id: randomId(),
              riskId: `R-${String(counter).padStart(3, "0")}`,
              riskDescription: "",
              relatedAsset: assetValue,
              threat: threat.name,
              vulnerability: vuln.text,
              likelihood: Math.ceil((1 + config.scale) / 2),
              impact: Math.ceil((1 + config.scale) / 2),
              existingControl: "",
              mitigationMethod: "Accept",
              riskOwnerName: "",
              dateOfApproval: "",
            });
          }
        }
      }

      if (newRows.length > 0) {
        setRows((prev) => [...prev, ...newRows]);
      }
      return newRows.length;
    }

    return {
      config,
      setConfig,
      rows,
      setRows,
      addRow: (row) => setRows((prev) => [...prev, row]),
      removeRow: (id) => setRows((prev) => prev.filter((r) => r.id !== id)),
      updateRow: (id, updated) => setRows((prev) => prev.map((r) => (r.id === id ? updated : r))),
      clearRows: () => setRows([]),
      wizard,
      toggleAsset,
      toggleThreat,
      toggleVuln,
      resetWizard,
      generateRowsFromWizard,
      hydrated: configHydrated && rowsHydrated && wizardHydrated,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, setConfig, rows, setRows, wizard, setWizard, configHydrated, rowsHydrated, wizardHydrated]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider");
  return ctx;
}
