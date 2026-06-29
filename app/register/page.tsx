"use client";

import Link from "next/link";
import { useAppState } from "@/lib/app-state";
import { Button } from "@/components/ui/button";
import { EditableRiskTable } from "@/components/EditableRiskTable";

export default function RegisterTablePage() {
  const { config, rows, updateRow, removeRow, hydrated } = useAppState();

  if (!hydrated) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">4. Risk Register</h1>
          <p className="text-sm text-muted-foreground">
            Every cell is editable, including Asset, Threat, and Vulnerability. Mitigation method
            unlocks Reduce/Avoid/Transfer/Share only when the score isn&apos;t in your Acceptable band.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/register/assets" />}>Add more risks</Button>
      </div>

      <p className="text-sm font-medium text-muted-foreground">{rows.length} risk(s)</p>

      <EditableRiskTable rows={rows} config={config} onUpdate={updateRow} onRemove={removeRow} />
    </div>
  );
}
