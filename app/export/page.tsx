"use client";

import { useAppState } from "@/lib/app-state";
import { exportCsv, exportXlsx } from "@/lib/export";
import { Button } from "@/components/ui/button";
import { RiskTable } from "@/components/RiskTable";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ExportPage() {
  const { rows, config, clearRows, hydrated } = useAppState();

  if (!hydrated) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Review &amp; Export</h1>
        <p className="text-sm text-muted-foreground">
          Review everything you&apos;ve added, then export as CSV or XLSX.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Export</CardTitle>
          <CardDescription>
            Columns match a standard Risk Register layout (Team Name, Risk ID, Related Asset,
            Threat, Vulnerability, Likelihood, Impact, Risk Score, Risk Band, and treatment fields).
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button onClick={() => exportCsv(rows, config)} disabled={rows.length === 0}>
            Export CSV
          </Button>
          <Button onClick={() => exportXlsx(rows, config)} disabled={rows.length === 0}>
            Export XLSX
          </Button>
          <Button
            variant="destructive"
            disabled={rows.length === 0}
            onClick={() => {
              if (confirm("Clear all risks from this session? This cannot be undone.")) {
                clearRows();
              }
            }}
          >
            Clear all rows
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Risk Register ({rows.length})</h2>
        <RiskTable rows={rows} config={config} />
      </div>
    </div>
  );
}
