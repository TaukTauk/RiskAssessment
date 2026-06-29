"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useAppState } from "@/lib/app-state";
import { allAssetOptions, THREATS, vulnerabilitiesForCategoryAndThreat } from "@/lib/catalogue";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

export default function VulnerabilitiesStepPage() {
  const { wizard, toggleVuln, generateRowsFromWizard, hydrated } = useAppState();
  const router = useRouter();

  const selectedAssetOptions = useMemo(() => {
    const all = allAssetOptions();
    return wizard.selectedAssets
      .map((value) => all.find((a) => a.value === value))
      .filter((a): a is NonNullable<typeof a> => Boolean(a))
      .filter((a) => (wizard.assetThreats[a.value] ?? []).length > 0);
  }, [wizard.selectedAssets, wizard.assetThreats]);

  if (!hydrated) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (selectedAssetOptions.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">3. Select Vulnerabilities</h1>
        <p className="text-sm text-muted-foreground">
          No threats selected yet.{" "}
          <Link href="/register/threats" className="underline">
            Go back and select threats for your assets first.
          </Link>
        </p>
      </div>
    );
  }

  let totalVulnsSelected = 0;
  for (const asset of selectedAssetOptions) {
    const byThreat = wizard.assetThreatVulns[asset.value] ?? {};
    for (const ids of Object.values(byThreat)) totalVulnsSelected += ids.length;
  }

  function handleGenerate() {
    generateRowsFromWizard();
    router.push("/register");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">3. Select Vulnerabilities</h1>
        <p className="text-sm text-muted-foreground">
          Each threat shows the vulnerabilities ISO/IEC 27005 pairs with it for that asset&apos;s
          category. Check the ones that apply.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Vulnerabilities per Asset &amp; Threat</CardTitle>
          <CardDescription>Adapted from ISO/IEC 27005:2018, Annex D.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {selectedAssetOptions.map((asset, assetIdx) => {
            const threatIds = wizard.assetThreats[asset.value] ?? [];
            const assetVulnSelections = wizard.assetThreatVulns[asset.value] ?? {};
            const assetSelectedCount = Object.values(assetVulnSelections).reduce(
              (sum, ids) => sum + ids.length,
              0
            );
            return (
              <details key={asset.value} className="rounded-md border p-3" open={assetIdx === 0}>
                <summary className="cursor-pointer text-sm font-semibold">
                  {asset.example}{" "}
                  <span className="font-normal text-muted-foreground">
                    ({asset.category} &middot; {assetSelectedCount} selected)
                  </span>
                </summary>
                <div className="mt-3 space-y-3">
                  {threatIds.map((threatId, threatIdx) => {
                    const threat = THREATS.find((t) => t.id === threatId);
                    if (!threat) return null;
                    const vulns = vulnerabilitiesForCategoryAndThreat(asset.category, threat.name);
                    const selectedForThreat = new Set(assetVulnSelections[threatId] ?? []);
                    return (
                      <details
                        key={threatId}
                        className="rounded-md border p-2.5"
                        open={assetIdx === 0 && threatIdx === 0}
                      >
                        <summary className="cursor-pointer text-sm font-medium">
                          {threat.name}{" "}
                          <span className="font-normal text-muted-foreground">
                            ({selectedForThreat.size} selected)
                          </span>
                        </summary>
                        {vulns.length === 0 ? (
                          <p className="mt-2 text-sm text-muted-foreground">
                            No catalogued vulnerabilities for this pairing.
                          </p>
                        ) : (
                          <div className="mt-2 grid gap-2 sm:grid-cols-2">
                            {vulns.map((v) => (
                              <label key={v.id} className="flex items-start gap-2 text-sm">
                                <Checkbox
                                  checked={selectedForThreat.has(v.id)}
                                  onCheckedChange={() => toggleVuln(asset.value, threatId, v.id)}
                                />
                                <span>{v.text}</span>
                              </label>
                            ))}
                          </div>
                        )}
                      </details>
                    );
                  })}
                </div>
              </details>
            );
          })}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" nativeButton={false} render={<Link href="/register/threats" />}>
          Back
        </Button>
        <Button onClick={handleGenerate} disabled={totalVulnsSelected === 0}>
          Generate risk rows ({totalVulnsSelected})
        </Button>
      </div>
    </div>
  );
}
