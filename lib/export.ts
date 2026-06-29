import * as XLSX from "xlsx";
import { RiskRow, ScoringConfig } from "./types";
import { computeScore, getBand } from "./scoring";

const COLUMNS: { key: keyof RiskRow | "likelihood" | "impact" | "riskScore" | "riskBand"; header: string }[] = [
  { key: "riskId", header: "Risk ID" },
  { key: "riskDescription", header: "Risk Description" },
  { key: "relatedAsset", header: "Related Asset" },
  { key: "threat", header: "Threat" },
  { key: "vulnerability", header: "Vulnerability" },
  { key: "likelihood", header: "Likelihood" },
  { key: "impact", header: "Impact" },
  { key: "riskScore", header: "Risk Score" },
  { key: "riskBand", header: "Risk Band" },
  { key: "existingControl", header: "Existing Control" },
  { key: "mitigationMethod", header: "Mitigation Method" },
  { key: "riskOwnerName", header: "Risk Owner" },
  { key: "dateOfApproval", header: "Date of Risk Approval" },
];

export function buildExportRows(rows: RiskRow[], config: ScoringConfig) {
  return rows.map((row) => {
    const score = computeScore(row.likelihood, row.impact, config.formula);
    const band = getBand(score, config.bands);
    const record: Record<string, string | number> = {};
    for (const col of COLUMNS) {
      if (col.key === "riskScore") {
        record[col.header] = score;
      } else if (col.key === "riskBand") {
        record[col.header] = band?.label ?? "Unbanded";
      } else {
        record[col.header] = row[col.key as keyof RiskRow] as string | number;
      }
    }
    return record;
  });
}

function buildSheet(rows: RiskRow[], config: ScoringConfig) {
  const data = buildExportRows(rows, config);
  const headers = COLUMNS.map((c) => c.header);
  return XLSX.utils.json_to_sheet(data, { header: headers });
}

export function exportXlsx(rows: RiskRow[], config: ScoringConfig, filename = "risk-register.xlsx") {
  const sheet = buildSheet(rows, config);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Risk Register");
  XLSX.writeFile(workbook, filename);
}

export function exportCsv(rows: RiskRow[], config: ScoringConfig, filename = "risk-register.csv") {
  const sheet = buildSheet(rows, config);
  const csv = XLSX.utils.sheet_to_csv(sheet);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
