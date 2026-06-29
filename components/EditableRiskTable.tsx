"use client";

import { RiskRow, ScoringConfig, MitigationMethod } from "@/lib/types";
import { allAssetOptions, THREATS, VULNERABILITIES } from "@/lib/catalogue";
import { computeScore, getBand, isAcceptable, scaleValues } from "@/lib/scoring";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const ASSET_OPTIONS = allAssetOptions();
const ALL_MITIGATIONS: MitigationMethod[] = ["Accept", "Reduce", "Avoid", "Transfer", "Share"];

interface Props {
  rows: RiskRow[];
  config: ScoringConfig;
  onUpdate: (id: string, row: RiskRow) => void;
  onRemove: (id: string) => void;
}

export function EditableRiskTable({ rows, config, onUpdate, onRemove }: Props) {
  const scale = scaleValues(config.scale);

  function patch(row: RiskRow, fields: Partial<RiskRow>) {
    const merged = { ...row, ...fields };
    if ("likelihood" in fields || "impact" in fields) {
      const score = computeScore(merged.likelihood, merged.impact, config.formula);
      if (isAcceptable(score, config.bands)) {
        merged.mitigationMethod = "Accept";
      }
    }
    onUpdate(row.id, merged);
  }

  if (rows.length === 0) {
    return (
      <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
        No risk rows yet — use the Assets → Threats → Vulnerabilities steps to generate some.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Risk ID</TableHead>
            <TableHead className="min-w-44">Asset</TableHead>
            <TableHead className="min-w-44">Threat</TableHead>
            <TableHead className="min-w-44">Vulnerability</TableHead>
            <TableHead className="w-16 text-center">L</TableHead>
            <TableHead className="w-16 text-center">I</TableHead>
            <TableHead className="text-center">Score</TableHead>
            <TableHead>Band</TableHead>
            <TableHead className="min-w-40">Existing Control</TableHead>
            <TableHead className="min-w-36">Mitigation</TableHead>
            <TableHead className="min-w-32">Risk Owner</TableHead>
            <TableHead className="min-w-52">Risk Description</TableHead>
            <TableHead className="min-w-36">Date Approved</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => {
            const score = computeScore(row.likelihood, row.impact, config.formula);
            const band = getBand(score, config.bands);
            const outOfScale = row.likelihood > config.scale || row.impact > config.scale;
            const rowIsAcceptable = isAcceptable(score, config.bands);
            const currentThreat = THREATS.find((t) => t.name === row.threat);
            const currentVuln = VULNERABILITIES.find((v) => v.text === row.vulnerability);
            const mitigationOptions = rowIsAcceptable ? (["Accept"] as MitigationMethod[]) : ALL_MITIGATIONS;

            return (
              <TableRow key={row.id}>
                <TableCell className="font-medium">{row.riskId}</TableCell>
                <TableCell>
                  <Select value={row.relatedAsset} onValueChange={(v) => v && patch(row, { relatedAsset: v })}>
                    <SelectTrigger className="w-full" size="sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ASSET_OPTIONS.map((a) => (
                        <SelectItem key={a.value} value={a.value}>
                          {a.value}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Select
                    value={currentThreat?.id ?? ""}
                    onValueChange={(v) => {
                      const t = THREATS.find((t) => t.id === v);
                      if (t) patch(row, { threat: t.name });
                    }}
                  >
                    <SelectTrigger className="w-full" size="sm">
                      <SelectValue>{() => currentThreat?.name ?? row.threat}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {THREATS.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Select
                    value={currentVuln?.id ?? ""}
                    onValueChange={(v) => {
                      const vuln = VULNERABILITIES.find((x) => x.id === v);
                      if (vuln) patch(row, { vulnerability: vuln.text });
                    }}
                  >
                    <SelectTrigger className="w-full" size="sm">
                      <SelectValue>{() => currentVuln?.text ?? row.vulnerability}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {VULNERABILITIES.map((v) => (
                        <SelectItem key={v.id} value={v.id}>
                          {v.text}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Select value={String(row.likelihood)} onValueChange={(v) => v && patch(row, { likelihood: Number(v) })}>
                    <SelectTrigger className="w-full" size="sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {scale.map((n) => (
                        <SelectItem key={n} value={String(n)}>
                          {n}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Select value={String(row.impact)} onValueChange={(v) => v && patch(row, { impact: Number(v) })}>
                    <SelectTrigger className="w-full" size="sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {scale.map((n) => (
                        <SelectItem key={n} value={String(n)}>
                          {n}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-center font-semibold">{score}</TableCell>
                <TableCell>
                  {outOfScale ? (
                    <Badge variant="destructive">Out of scale</Badge>
                  ) : band ? (
                    <Badge style={{ backgroundColor: band.color, color: "white" }}>{band.label}</Badge>
                  ) : (
                    <Badge variant="outline">Unbanded</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <Input
                    value={row.existingControl}
                    onChange={(e) => patch(row, { existingControl: e.target.value })}
                  />
                </TableCell>
                <TableCell>
                  <Select
                    value={row.mitigationMethod}
                    onValueChange={(v) => v && patch(row, { mitigationMethod: v as MitigationMethod })}
                  >
                    <SelectTrigger className="w-full" size="sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {mitigationOptions.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {rowIsAcceptable && (
                    <p className="mt-1 text-[11px] text-muted-foreground">Score acceptable &mdash; locked to Accept</p>
                  )}
                </TableCell>
                <TableCell>
                  <Input
                    value={row.riskOwnerName}
                    onChange={(e) => patch(row, { riskOwnerName: e.target.value })}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    value={row.riskDescription}
                    onChange={(e) => patch(row, { riskDescription: e.target.value })}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="date"
                    value={row.dateOfApproval}
                    onChange={(e) => patch(row, { dateOfApproval: e.target.value })}
                  />
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm" onClick={() => onRemove(row.id)}>
                    Remove
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
