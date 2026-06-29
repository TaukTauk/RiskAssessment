"use client";

import { RiskRow, ScoringConfig } from "@/lib/types";
import { computeScore, getBand } from "@/lib/scoring";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Props {
  rows: RiskRow[];
  config: ScoringConfig;
  onRemove?: (id: string) => void;
}

export function RiskTable({ rows, config, onRemove }: Props) {
  if (rows.length === 0) {
    return (
      <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
        No risks added yet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Risk ID</TableHead>
            <TableHead>Asset</TableHead>
            <TableHead>Threat</TableHead>
            <TableHead>Vulnerability</TableHead>
            <TableHead className="text-center">L</TableHead>
            <TableHead className="text-center">I</TableHead>
            <TableHead className="text-center">Score</TableHead>
            <TableHead>Band</TableHead>
            {onRemove && <TableHead />}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => {
            const score = computeScore(row.likelihood, row.impact, config.formula);
            const band = getBand(score, config.bands);
            const outOfScale =
              row.likelihood > config.scale || row.impact > config.scale;
            return (
              <TableRow key={row.id}>
                <TableCell className="font-medium">{row.riskId}</TableCell>
                <TableCell className="max-w-48 truncate" title={row.relatedAsset}>
                  {row.relatedAsset}
                </TableCell>
                <TableCell className="max-w-48 truncate" title={row.threat}>
                  {row.threat}
                </TableCell>
                <TableCell className="max-w-48 truncate" title={row.vulnerability}>
                  {row.vulnerability}
                </TableCell>
                <TableCell className="text-center">{row.likelihood}</TableCell>
                <TableCell className="text-center">{row.impact}</TableCell>
                <TableCell className="text-center font-semibold">{score}</TableCell>
                <TableCell>
                  {outOfScale ? (
                    <Badge variant="destructive">Out of scale</Badge>
                  ) : band ? (
                    <Badge style={{ backgroundColor: band.color, color: "white" }}>
                      {band.label}
                    </Badge>
                  ) : (
                    <Badge variant="outline">Unbanded</Badge>
                  )}
                </TableCell>
                {onRemove && (
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => onRemove(row.id)}>
                      Remove
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
