"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const STEPS = [
  { href: "/register/assets", label: "1. Assets" },
  { href: "/register/threats", label: "2. Threats" },
  { href: "/register/vulnerabilities", label: "3. Vulnerabilities" },
];

export default function WizardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="space-y-6">
      <ol className="flex flex-wrap items-center gap-2 text-sm">
        {STEPS.map((step, idx) => {
          const active = pathname === step.href;
          return (
            <li key={step.href} className="flex items-center gap-2">
              <Link
                href={step.href}
                className={cn(
                  "rounded-md px-2.5 py-1 font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {step.label}
              </Link>
              {idx < STEPS.length - 1 && <span className="text-muted-foreground">&rarr;</span>}
            </li>
          );
        })}
        <li className="flex items-center gap-2">
          <span className="text-muted-foreground">&rarr;</span>
          <Link
            href="/register"
            className="rounded-md px-2.5 py-1 font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            4. Risk Register
          </Link>
        </li>
      </ol>
      {children}
    </div>
  );
}
