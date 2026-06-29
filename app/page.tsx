import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const STEPS = [
  {
    href: "/settings",
    title: "1. Scoring Setup",
    description:
      "Choose your Likelihood/Impact scale (1–3, 1–5, or 1–10), pick a scoring formula, and define your own risk acceptability bands.",
  },
  {
    href: "/register/assets",
    title: "2. Build Risk Register",
    description:
      "Select the assets you have, then the threats relevant to each, then the vulnerabilities relevant to each threat — generate rows and edit them inline.",
  },
  {
    href: "/export",
    title: "3. Review & Export",
    description:
      "Review every risk you've added, then export the full register as CSV or XLSX.",
  },
];

export default function Home() {
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Risk Assessment Builder
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          A lightweight, browser-only tool for building an information
          security risk register: select assets, threats, and
          vulnerabilities from a standards-based catalogue, score each risk
          on a scale you define, and export the result.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {STEPS.map((step) => (
          <Card key={step.href} className="flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="text-base">{step.title}</CardTitle>
              <CardDescription>{step.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full"
                nativeButton={false}
                render={<Link href={step.href}>Go</Link>}
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
