"use client";

import Link from "next/link";
import { useAppState } from "@/lib/app-state";
import { ASSET_CATEGORIES } from "@/lib/catalogue";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

export default function AssetsStepPage() {
  const { wizard, toggleAsset, hydrated } = useAppState();

  if (!hydrated) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  const selected = new Set(wizard.selectedAssets);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">1. Select Assets</h1>
        <p className="text-sm text-muted-foreground">
          Grouped by category — check everything you actually have. You&apos;ll pick threats and
          vulnerabilities for each one next.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Asset Catalogue</CardTitle>
          <CardDescription>Adapted from ISO/IEC 27005:2018, Annex B.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {ASSET_CATEGORIES.map((def, idx) => {
            const countSelected = def.subTypes
              .flatMap((s) => s.examples.map((e) => `${s.name} — ${e}`))
              .filter((v) => selected.has(v)).length;
            return (
              <details key={def.category} className="rounded-md border p-3" open={idx === 0}>
                <summary className="cursor-pointer text-sm font-semibold">
                  {def.category}{" "}
                  <span className="font-normal text-muted-foreground">({countSelected} selected)</span>
                </summary>
                <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {def.subTypes.flatMap((sub) =>
                    sub.examples.map((example) => {
                      const value = `${sub.name} — ${example}`;
                      return (
                        <label key={value} className="flex items-start gap-2 text-sm">
                          <Checkbox checked={selected.has(value)} onCheckedChange={() => toggleAsset(value)} />
                          <span>{example}</span>
                        </label>
                      );
                    })
                  )}
                </div>
              </details>
            );
          })}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        {wizard.selectedAssets.length === 0 ? (
          <Button disabled>Next: Select Threats (0)</Button>
        ) : (
          <Button nativeButton={false} render={<Link href="/register/threats" />}>
            Next: Select Threats ({wizard.selectedAssets.length})
          </Button>
        )}
      </div>
    </div>
  );
}
