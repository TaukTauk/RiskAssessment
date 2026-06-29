"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAppState } from "@/lib/app-state";
import { allAssetOptions, threatsForCategories } from "@/lib/catalogue";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

export default function ThreatsStepPage() {
  const { wizard, toggleThreat, hydrated } = useAppState();

  const selectedAssetOptions = useMemo(() => {
    const all = allAssetOptions();
    return wizard.selectedAssets
      .map((value) => all.find((a) => a.value === value))
      .filter((a): a is NonNullable<typeof a> => Boolean(a));
  }, [wizard.selectedAssets]);

  if (!hydrated) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (selectedAssetOptions.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">2. Select Threats</h1>
        <p className="text-sm text-muted-foreground">
          No assets selected yet.{" "}
          <Link href="/register/assets" className="underline">
            Go back and select some assets first.
          </Link>
        </p>
      </div>
    );
  }

  const totalThreatsSelected = Object.values(wizard.assetThreats).reduce((sum, t) => sum + t.length, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">2. Select Threats</h1>
        <p className="text-sm text-muted-foreground">
          Each asset shows the threats ISO/IEC 27005 considers relevant to its category. Check the
          ones that concern you for that specific asset.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Threats per Asset</CardTitle>
          <CardDescription>Adapted from ISO/IEC 27005:2018, Annex C/D.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {selectedAssetOptions.map((asset, idx) => {
            const threats = threatsForCategories([asset.category]);
            const selectedForAsset = new Set(wizard.assetThreats[asset.value] ?? []);
            return (
              <details key={asset.value} className="rounded-md border p-3" open={idx === 0}>
                <summary className="cursor-pointer text-sm font-semibold">
                  {asset.example}{" "}
                  <span className="font-normal text-muted-foreground">
                    ({asset.category} &middot; {selectedForAsset.size} selected)
                  </span>
                </summary>
                <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {threats.map((t) => (
                    <label key={t.id} className="flex items-start gap-2 text-sm">
                      <Checkbox
                        checked={selectedForAsset.has(t.id)}
                        onCheckedChange={() => toggleThreat(asset.value, t.id)}
                      />
                      <span>{t.name}</span>
                    </label>
                  ))}
                </div>
              </details>
            );
          })}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" nativeButton={false} render={<Link href="/register/assets" />}>
          Back
        </Button>
        {totalThreatsSelected === 0 ? (
          <Button disabled>Next: Select Vulnerabilities (0)</Button>
        ) : (
          <Button nativeButton={false} render={<Link href="/register/vulnerabilities" />}>
            Next: Select Vulnerabilities ({totalThreatsSelected})
          </Button>
        )}
      </div>
    </div>
  );
}
