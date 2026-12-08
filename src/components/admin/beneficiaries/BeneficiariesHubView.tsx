"use client";

import React, { useState, useEffect, useTransition } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import {
  FileText,
  Fingerprint,
  GraduationCap,
  Users,
  CheckCircle2,
  Clock,
  ArrowRight,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { ApplicationsPipelineView } from "./applications/ApplicationsPipelineView";
import { BiometricRegistrationDeskView } from "./enrollment/BiometricRegistrationDeskView";
import { ActiveTraineesView } from "./trainees/ActiveTraineesView";
import { useApplicationsQuery, useEnrollmentQueueQuery } from "@/hooks/queries";

export type BeneficiaryTab = "applications" | "enrollment" | "trainees";

export interface BeneficiariesHubViewProps {
  defaultTab?: BeneficiaryTab;
}

export function BeneficiariesHubView({
  defaultTab = "applications",
}: BeneficiariesHubViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  // Determine initial tab from URL query param, defaultTab prop, or fallback
  const urlTab = searchParams.get("tab") as BeneficiaryTab | null;
  const validTabs: BeneficiaryTab[] = ["applications", "enrollment", "trainees"];
  const currentTab = urlTab && validTabs.includes(urlTab) ? urlTab : defaultTab;

  const [activeTab, setActiveTab] = useState<BeneficiaryTab>(currentTab);

  // Sync state with URL parameter if it changes externally
  useEffect(() => {
    if (urlTab && validTabs.includes(urlTab) && urlTab !== activeTab) {
      setActiveTab(urlTab);
    }
  }, [urlTab]);

  // Handle Tab Change and update URL
  const handleTabChange = (val: string) => {
    const newTab = val as BeneficiaryTab;
    setActiveTab(newTab);
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", newTab);
      // If we are at a legacy route like /admin/beneficiaries/applications, route to /admin/beneficiaries
      const targetPath = pathname.includes("/admin/beneficiaries/")
        ? "/admin/beneficiaries"
        : pathname;
      router.replace(`${targetPath}?${params.toString()}`, { scroll: false });
    });
  };

  // Pipeline stats counts
  const { data: appsData } = useApplicationsQuery({ limit: 1 });
  const { data: queueData } = useEnrollmentQueueQuery({ limit: 1 });
  const { data: traineesData } = useEnrollmentQueueQuery({
    status: "Active",
    limit: 1,
  });

  const totalApplications = appsData?.pagination?.total ?? 0;
  const totalInQueue = queueData?.pagination?.total ?? 0;
  const totalActiveTrainees = traineesData?.pagination?.total ?? 0;

  return (
    <div className="space-y-6">
      {/* Clean Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground font-heading">
          Trainees &amp; Applications
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review incoming applications, complete enrollment, and manage active trainees.
        </p>
      </div>

      {/* Tabs Switcher and Content */}
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="space-y-6"
      >
        <div className="flex items-center justify-between border-b border-border pb-2 overflow-x-auto">
          <TabsList className="bg-muted p-1 rounded-xl h-10 w-fit">
            <TabsTrigger
              value="applications"
              className="gap-2 text-xs font-semibold px-3"
            >
              <FileText className="h-4 w-4" />
              <span>Applications</span>
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-background text-foreground/80 border">
                {totalApplications}
              </span>
            </TabsTrigger>

            <TabsTrigger
              value="enrollment"
              className="gap-2 text-xs font-semibold px-3"
            >
              <Fingerprint className="h-4 w-4" />
              <span>Enrollment</span>
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-background text-foreground/80 border">
                {totalInQueue}
              </span>
            </TabsTrigger>

            <TabsTrigger
              value="trainees"
              className="gap-2 text-xs font-semibold px-3"
            >
              <GraduationCap className="h-4 w-4" />
              <span>Active Trainees</span>
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-background text-foreground/80 border">
                {totalActiveTrainees}
              </span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab 1: Applications */}
        <TabsContent value="applications" className="mt-0 focus-visible:outline-none">
          <ApplicationsPipelineView hideHeader />
        </TabsContent>

        {/* Tab 2: Biometric Desk */}
        <TabsContent value="enrollment" className="mt-0 focus-visible:outline-none">
          <BiometricRegistrationDeskView hideHeader />
        </TabsContent>

        {/* Tab 3: Active Trainees */}
        <TabsContent value="trainees" className="mt-0 focus-visible:outline-none">
          <ActiveTraineesView hideHeader />
        </TabsContent>
      </Tabs>
    </div>
  );
}
