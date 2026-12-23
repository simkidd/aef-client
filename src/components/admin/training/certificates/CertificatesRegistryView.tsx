"use client";

import React, { useState, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Eye, Plus, RefreshCw, Award, Mail, LayoutGrid, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CertificatesFilters } from "./CertificatesFilters";
import { CertificatesTable } from "./CertificatesTable";
import { CertificateDetailsSheet } from "./CertificateDetailsSheet";
import { IssueCertificateModal } from "./IssueCertificateModal";
import { TemplatePreviewModal } from "./TemplatePreviewModal";
import { BulkCertificateEmailView } from "./BulkCertificateEmailView";
import { PastTraineesPortalView } from "./PastTraineesPortalView";
import { TemplateThumbnailGrid } from "./TemplateThumbnailGrid";
import { useCertificatesQuery } from "@/hooks/queries/useCertificateQueries";
import { useCentresQuery, useCohortsQuery } from "@/hooks/queries";
import { useDebounce } from "@/hooks";
import { Certificate, CertificateTemplateKey } from "@/interfaces/certificate.interface";

const ITEMS_PER_PAGE = 10;
const VALID_TABS = ["registry", "bulk-email", "past-trainees", "templates"] as const;
type CertificateTab = (typeof VALID_TABS)[number];

export const CertificatesRegistryView: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab") as CertificateTab | null;
  const activeTab: CertificateTab =
    tabParam && VALID_TABS.includes(tabParam) ? tabParam : "registry";

  const handleTabChange = (value: string) => {
    const nextTab = VALID_TABS.includes(value as CertificateTab)
      ? (value as CertificateTab)
      : "registry";
    const params = new URLSearchParams(searchParams.toString());
    if (nextTab === "registry") {
      params.delete("tab");
    } else {
      params.set("tab", nextTab);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [selectedCentre, setSelectedCentre] = useState("all");
  const [selectedCohort, setSelectedCohort] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [isTemplatePreviewOpen, setIsTemplatePreviewOpen] = useState(false);
  const [previewTemplateKey, setPreviewTemplateKey] =
    useState<CertificateTemplateKey>("aef-nbte-tvet");

  const {
    data: certificatesData,
    isLoading,
    refetch,
    isFetching,
  } = useCertificatesQuery({
    centreId: selectedCentre !== "all" ? selectedCentre : undefined,
    cohortId: selectedCohort !== "all" ? selectedCohort : undefined,
    status: selectedStatus !== "all" ? selectedStatus : undefined,
    page,
    limit: ITEMS_PER_PAGE,
  });

  const certificates = certificatesData?.docs || [];
  const pagination = certificatesData?.pagination || {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  };

  const { data: centres = [] } = useCentresQuery();
  const { data: cohorts = [] } = useCohortsQuery();

  // Search filter if client search is typed
  const displayedCertificates = useMemo(() => {
    if (!debouncedSearch) return certificates;
    const searchLower = debouncedSearch.toLowerCase().trim();
    return certificates.filter((cert) => {
      const benName =
        typeof cert.beneficiaryId === "object"
          ? `${cert.beneficiaryId?.firstName || ""} ${cert.beneficiaryId?.lastName || ""}`.trim() ||
            cert.beneficiaryId?.fullName ||
            ""
          : "";

      return (
        cert.certificateNumber?.toLowerCase().includes(searchLower) ||
        cert.verificationCode?.toLowerCase().includes(searchLower) ||
        benName.toLowerCase().includes(searchLower)
      );
    });
  }, [certificates, debouncedSearch]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCentre("all");
    setSelectedCohort("all");
    setSelectedStatus("all");
    setPage(1);
  };

  const handleViewCertificate = (cert: Certificate) => {
    setSelectedCert(cert);
    setIsDetailsOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-heading">
            Certificates
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Issue certificates, verify records, or upload Excel to email trainees.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsTemplatePreviewOpen(true)}
            className="border-border text-foreground hover:bg-muted"
          >
            <Eye className="h-4 w-4 mr-2 shrink-0" />
            Preview Templates
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="border-border text-foreground hover:bg-muted"
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 shrink-0 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={() => setIsIssueModalOpen(true)}
            className="bg-primary text-primary-foreground"
          >
            <Plus className="h-4 w-4 mr-2 shrink-0" />
            Issue Certificate
          </Button>
        </div>
      </div>

      {/* Tabs: Issued Registry vs Bulk Email via Excel vs Certificate Portal vs Templates */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <div className="w-full overflow-x-auto pb-1">
          <TabsList className="w-max sm:w-fit">
            <TabsTrigger value="registry" className="gap-1.5 shrink-0">
              <Award className="h-4 w-4" />
              Issued Registry
            </TabsTrigger>
            <TabsTrigger value="bulk-email" className="gap-1.5 shrink-0">
              <Mail className="h-4 w-4" />
              Send via Excel
            </TabsTrigger>
            <TabsTrigger value="past-trainees" className="gap-1.5 shrink-0">
              <KeyRound className="h-4 w-4" />
              Certificate Portal
            </TabsTrigger>
            <TabsTrigger value="templates" className="gap-1.5 shrink-0">
              <LayoutGrid className="h-4 w-4" />
              Templates
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="registry" className="space-y-6 mt-0">
          {/* Filters Toolbar */}
          <CertificatesFilters
            searchQuery={searchQuery}
            onSearchChange={(val) => {
              setSearchQuery(val);
              setPage(1);
            }}
            selectedCentre={selectedCentre}
            onCentreChange={(val) => {
              setSelectedCentre(val);
              setPage(1);
            }}
            selectedCohort={selectedCohort}
            onCohortChange={(val) => {
              setSelectedCohort(val);
              setPage(1);
            }}
            selectedStatus={selectedStatus}
            onStatusChange={(val) => {
              setSelectedStatus(val);
              setPage(1);
            }}
            centres={centres}
            cohorts={cohorts}
            onReset={handleResetFilters}
          />

          {/* Certificates Table */}
          <Card className="border-border bg-card overflow-hidden">
            <CertificatesTable
              certificates={displayedCertificates}
              isLoading={isLoading}
              onViewCertificate={handleViewCertificate}
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={setPage}
            />
          </Card>
        </TabsContent>

        <TabsContent value="bulk-email" className="mt-0">
          <BulkCertificateEmailView />
        </TabsContent>

        <TabsContent value="past-trainees" className="mt-0">
          <PastTraineesPortalView />
        </TabsContent>

        <TabsContent value="templates" className="mt-0">
          <TemplateThumbnailGrid
            onPreview={(key) => {
              setPreviewTemplateKey(key);
              setIsTemplatePreviewOpen(true);
            }}
          />
        </TabsContent>
      </Tabs>

      {/* Certificate Details Sheet */}
      <CertificateDetailsSheet
        certificate={selectedCert}
        isOpen={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
      />

      {/* Issue Modal */}
      <IssueCertificateModal
        isOpen={isIssueModalOpen}
        onOpenChange={setIsIssueModalOpen}
        centres={centres}
        cohorts={cohorts}
        onCertificateIssued={() => refetch()}
      />

      {/* Template Preview Modal */}
      <TemplatePreviewModal
        isOpen={isTemplatePreviewOpen}
        onOpenChange={setIsTemplatePreviewOpen}
        initialTemplateKey={previewTemplateKey}
      />
    </div>
  );
};
