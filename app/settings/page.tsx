"use client";

import { useAppState } from "@/lib/app-state";
import {
  SCALE_OPTIONS,
  defaultBands,
  maxScore,
  minScore,
  withSingleAcceptableBand,
} from "@/lib/scoring";
import { Band, ScaleSize, ScoreFormula } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";

function randomId() {
  return Math.random().toString(36).slice(2, 10);
}

export default function SettingsPage() {
  const { config, setConfig, hydrated } = useAppState();

  if (!hydrated) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  const max = maxScore(config.scale, config.formula);
  const min = minScore(config.scale, config.formula);

  function handleScaleChange(value: string | null) {
    if (!value) return;
    const scale = Number(value) as ScaleSize;
    setConfig({ ...config, scale, bands: defaultBands(scale, config.formula) });
  }

  function handleFormulaChange(value: string | null) {
    if (!value) return;
    const formula = value as ScoreFormula;
    setConfig({ ...config, formula, bands: defaultBands(config.scale, formula) });
  }

  function resetBands() {
    setConfig({ ...config, bands: defaultBands(config.scale, config.formula) });
  }

  function updateBand(id: string, patch: Partial<Band>) {
    setConfig({
      ...config,
      bands: config.bands.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    });
  }

  function removeBand(id: string) {
    setConfig({ ...config, bands: config.bands.filter((b) => b.id !== id) });
  }

  function addBand() {
    setConfig({
      ...config,
      bands: [
        ...config.bands,
        { id: `band-${randomId()}`, label: "New band", color: "#6366f1", min, max, acceptable: false },
      ],
    });
  }

  function setAcceptableBand(id: string) {
    setConfig({ ...config, bands: withSingleAcceptableBand(config.bands, id) });
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Scoring Setup</h1>
        <p className="text-sm text-muted-foreground">
          Choose how Likelihood and Impact are scored, and define the
          acceptability bands risks will fall into.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Scale &amp; Formula</CardTitle>
          <CardDescription>
            Likelihood and Impact share the same scale. The score range
            updates automatically below.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Scale</Label>
            <Select value={String(config.scale)} onValueChange={handleScaleChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose a scale">
                  {(value: string) => (value ? `1–${value}` : "Choose a scale")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {SCALE_OPTIONS.map((s) => (
                  <SelectItem key={s} value={String(s)}>
                    1–{s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Formula</Label>
            <Select value={config.formula} onValueChange={handleFormulaChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose a formula">
                  {(value: string) =>
                    value === "add"
                      ? "Addition (Likelihood + Impact)"
                      : value === "multiply"
                        ? "Multiplication (Likelihood × Impact)"
                        : "Choose a formula"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="multiply">Multiplication (Likelihood × Impact)</SelectItem>
                <SelectItem value="add">Addition (Likelihood + Impact)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="sm:col-span-2 text-sm text-muted-foreground">
            Resulting score range: <span className="font-medium text-foreground">{min}</span> to{" "}
            <span className="font-medium text-foreground">{max}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base">Acceptability Bands</CardTitle>
            <CardDescription>
              Define your own Low/Medium/High (or however many you like)
              bands across the {min}–{max} score range. Mark exactly one
              band &quot;Acceptable&quot; &mdash; risks that fall in it default to
              Accept only; risks outside it unlock Reduce/Avoid/Transfer/Share.
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={resetBands}>
            Reset to default
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {config.bands
            .slice()
            .sort((a, b) => a.min - b.min)
            .map((band) => (
              <div
                key={band.id}
                className="flex flex-col gap-2 rounded-md border p-3 sm:flex-row sm:items-end sm:gap-3"
              >
                <div className="flex-1 space-y-1">
                  <Label htmlFor={`band-label-${band.id}`} className="text-xs">Label</Label>
                  <Input
                    id={`band-label-${band.id}`}
                    value={band.label}
                    onChange={(e) => updateBand(band.id, { label: e.target.value })}
                  />
                </div>
                <div className="w-20 space-y-1">
                  <Label htmlFor={`band-min-${band.id}`} className="text-xs">Min</Label>
                  <Input
                    id={`band-min-${band.id}`}
                    type="number"
                    value={band.min}
                    onChange={(e) => updateBand(band.id, { min: Number(e.target.value) })}
                  />
                </div>
                <div className="w-20 space-y-1">
                  <Label htmlFor={`band-max-${band.id}`} className="text-xs">Max</Label>
                  <Input
                    id={`band-max-${band.id}`}
                    type="number"
                    value={band.max}
                    onChange={(e) => updateBand(band.id, { max: Number(e.target.value) })}
                  />
                </div>
                <div className="w-20 space-y-1">
                  <Label htmlFor={`band-color-${band.id}`} className="text-xs">Color</Label>
                  <Input
                    id={`band-color-${band.id}`}
                    type="color"
                    value={band.color}
                    className="h-8 w-full p-1"
                    onChange={(e) => updateBand(band.id, { color: e.target.value })}
                  />
                </div>
                <div className="flex items-end gap-1.5">
                  <Checkbox
                    id={`band-acceptable-${band.id}`}
                    checked={band.acceptable}
                    onCheckedChange={(checked) => checked && setAcceptableBand(band.id)}
                  />
                  <Label htmlFor={`band-acceptable-${band.id}`} className="text-xs">
                    Acceptable
                  </Label>
                </div>
                <div className="flex items-end gap-2">
                  <Badge style={{ backgroundColor: band.color, color: "white" }}>
                    {band.label || "Preview"}
                  </Badge>
                  <Button variant="ghost" size="sm" onClick={() => removeBand(band.id)}>
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          <Separator />
          <Button variant="outline" size="sm" onClick={addBand}>
            Add band
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
