"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ShieldCheck, Search, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function CertificateVerifyLookupView() {
  const router = useRouter();
  const [code, setCode] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;
    router.push(`/verify/${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 sm:p-8 flex flex-col items-center justify-center">
      <div className="max-w-lg w-full space-y-6">
        <div className="flex items-center justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5"
            title="Adele Empowerment Foundation"
          >
            <div className="h-10 w-10 rounded-xl bg-white border border-border p-1.5 flex items-center justify-center shadow-xs">
              <Image
                src="/logos/adele-logo.png"
                alt="Adele Foundation"
                width={32}
                height={32}
                className="h-7 w-7 object-contain"
              />
            </div>
            <div>
              <p className="text-xs font-bold tracking-tight text-foreground leading-none">
                ADELE EMPOWERMENT FOUNDATION
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Official Credential Verification
              </p>
            </div>
          </Link>
        </div>

        <Card className="border-border shadow-md">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-2">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl font-bold">
              Verify a Certificate
            </CardTitle>
            <CardDescription>
              Enter the certificate serial number or verification code printed on the credential.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="verify-code">
                  Certificate Number or Verification Code
                </Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="verify-code"
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. AEF-2026-000123 or verification hash"
                    className="pl-9 font-mono"
                    required
                    autoFocus
                  />
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={!code.trim()}
                className="w-full h-11 font-semibold gap-2 cursor-pointer"
              >
                <span>Verify Certificate</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
