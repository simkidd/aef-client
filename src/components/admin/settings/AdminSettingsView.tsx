"use client";

import React from "react";
import { Building2, Clock, History } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useTabSearchParam } from "@/hooks";
import { OrgProfileSettingsForm } from "./OrgProfileSettingsForm";
import { AttendancePolicySettingsForm } from "./AttendancePolicySettingsForm";
import { AuditTrailExplorerView } from "../audit-logs/AuditTrailExplorerView";

const SETTINGS_TABS = ["org-profile", "attendance-rules", "audit-trail"] as const;

export function AdminSettingsView() {
  const [activeTab, setActiveTab] = useTabSearchParam(
    SETTINGS_TABS,
    "org-profile",
  );

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground font-heading">
          System Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Update organization details, attendance rules, and review the activity log.
        </p>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList className="bg-muted p-1 rounded-xl h-10 w-fit">
          <TabsTrigger
            value="org-profile"
            className="gap-2 text-xs font-semibold"
          >
            <Building2 className="h-4 w-4" />
            <span>Organization Profile</span>
          </TabsTrigger>
          <TabsTrigger
            value="attendance-rules"
            className="gap-2 text-xs font-semibold"
          >
            <Clock className="h-4 w-4" />
            <span>Attendance Rules</span>
          </TabsTrigger>
          <TabsTrigger
            value="audit-trail"
            className="gap-2 text-xs font-semibold"
          >
            <History className="h-4 w-4" />
            <span>Activity Log</span>
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: Organization Master Profile */}
        <TabsContent value="org-profile">
          <OrgProfileSettingsForm />
        </TabsContent>

        {/* TAB 2: Attendance & Biometric Rules */}
        <TabsContent value="attendance-rules">
          <AttendancePolicySettingsForm />
        </TabsContent>

        {/* TAB 3: Audit Trail */}
        <TabsContent value="audit-trail">
          <AuditTrailExplorerView hideHeader />
        </TabsContent>
      </Tabs>
    </div>
  );
}
