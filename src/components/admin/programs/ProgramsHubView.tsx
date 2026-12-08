"use client";

import React, { useState, useEffect, useTransition } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import {
  Briefcase,
  Sparkles,
  GraduationCap,
  Layers,
  BookOpen,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { ProgramsManagementView } from "./ProgramsManagementView";
import { SkillsRegistryView } from "./skills/SkillsRegistryView";
import { CohortsManagementView } from "./cohorts/CohortsManagementView";
import { useProgramsQuery, useSkillAreasQuery, useCohortsQuery } from "@/hooks/queries";

export type ProgramTab = "programs" | "skills" | "cohorts";

export interface ProgramsHubViewProps {
  defaultTab?: ProgramTab;
}

export function ProgramsHubView({
  defaultTab = "programs",
}: ProgramsHubViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const urlTab = searchParams.get("tab") as ProgramTab | null;
  const validTabs: ProgramTab[] = ["programs", "skills", "cohorts"];
  const currentTab = urlTab && validTabs.includes(urlTab) ? urlTab : defaultTab;

  const [activeTab, setActiveTab] = useState<ProgramTab>(currentTab);

  useEffect(() => {
    if (urlTab && validTabs.includes(urlTab) && urlTab !== activeTab) {
      setActiveTab(urlTab);
    }
  }, [urlTab]);

  const handleTabChange = (val: string) => {
    const newTab = val as ProgramTab;
    setActiveTab(newTab);
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", newTab);
      const targetPath =
        pathname.includes("/admin/programs/")
          ? "/admin/programs"
          : pathname;
      router.replace(`${targetPath}?${params.toString()}`, { scroll: false });
    });
  };

  const { data: programs = [] } = useProgramsQuery();
  const { data: skills = [] } = useSkillAreasQuery();
  const { data: cohorts = [] } = useCohortsQuery();

  return (
    <div className="space-y-6">
      {/* Clean Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground font-heading">
          Courses &amp; Cohorts
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage training programs, skill tracks, and active cohorts.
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
              value="programs"
              className="gap-2 text-xs font-semibold px-3"
            >
              <Briefcase className="h-4 w-4" />
              <span>Programs</span>
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-background text-foreground/80 border">
                {programs.length}
              </span>
            </TabsTrigger>

            <TabsTrigger
              value="skills"
              className="gap-2 text-xs font-semibold px-3"
            >
              <Sparkles className="h-4 w-4" />
              <span>Skills & Trades</span>
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-background text-foreground/80 border">
                {skills.length}
              </span>
            </TabsTrigger>

            <TabsTrigger
              value="cohorts"
              className="gap-2 text-xs font-semibold px-3"
            >
              <GraduationCap className="h-4 w-4" />
              <span>Training Cohorts</span>
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-background text-foreground/80 border">
                {cohorts.length}
              </span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab 1: Programs */}
        <TabsContent value="programs" className="mt-0 focus-visible:outline-none">
          <ProgramsManagementView hideHeader />
        </TabsContent>

        {/* Tab 2: Skills & Trades */}
        <TabsContent value="skills" className="mt-0 focus-visible:outline-none">
          <SkillsRegistryView hideHeader />
        </TabsContent>

        {/* Tab 3: Cohorts */}
        <TabsContent value="cohorts" className="mt-0 focus-visible:outline-none">
          <CohortsManagementView hideHeader />
        </TabsContent>
      </Tabs>
    </div>
  );
}
