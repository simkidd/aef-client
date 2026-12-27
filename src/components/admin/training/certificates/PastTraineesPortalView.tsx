"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Copy,
  Check,
  Upload,
  Download,
  Send,
  UserPlus,
  Search,
  Mail,
  Trash2,
  FileDown,
  Loader2,
  ExternalLink,
  KeyRound,
  RefreshCw,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  pastTraineeAdminApi,
  PastTraineeInputRow,
  PastTraineeRecord,
  PastTraineeImportResult,
  CertificatePageSelection,
} from "@/lib/api/pastTrainee.api";
import { CertificateTemplateKey } from "@/interfaces";
import { formatDate } from "@/lib/utils";

function parsePastedText(text: string): PastTraineeInputRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const rows: PastTraineeInputRow[] = [];
  for (const line of lines) {
    // Support tab-separated (Excel/Sheets paste) or comma/semicolon-separated
    const delimiter = line.includes("\t")
      ? "\t"
      : line.includes(";")
        ? ";"
        : ",";
    const parts = line
      .split(delimiter)
      .map((p) => p.trim().replace(/^"|"$/g, ""));
    if (parts.length < 3) continue;

    const [fullName, email, skillAreaName] = parts;
    // Skip header row if pasted
    if (
      fullName.toLowerCase().includes("full name") ||
      email.toLowerCase() === "email"
    ) {
      continue;
    }
    rows.push({ fullName, email: email.toLowerCase(), skillAreaName });
  }
  return rows;
}

export const PastTraineesPortalView: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [portalUrl, setPortalUrl] = useState("/certificate-portal/login");
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Existing accounts list
  const [records, setRecords] = useState<PastTraineeRecord[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Import / Paste / Single-add state
  const [pasteText, setPasteText] = useState("");
  const [stagedRows, setStagedRows] = useState<PastTraineeInputRow[]>([]);
  const [singleName, setSingleName] = useState("");
  const [singleEmail, setSingleEmail] = useState("");
  const [singleSkill, setSingleSkill] = useState("");

  // Certificate & Email Options
  const [templateKey, setTemplateKey] =
    useState<CertificateTemplateKey>("aef-nbte-tvet");
  const [trainingDurationPreset, setTrainingDurationPreset] =
    useState<string>("none");
  const [customDuration, setCustomDuration] = useState("");
  const [pageSelection, setPageSelection] =
    useState<CertificatePageSelection>("certificate");
  const [programTitle, setProgramTitle] = useState(
    "AEF Technical & Vocational Empowerment Programme",
  );
  const [cohortName, setCohortName] = useState("Alumni Cohort");
  const [signatoryName, setSignatoryName] = useState("Bie Ebidouzee");
  const [signatoryTitle, setSignatoryTitle] = useState("Managing Director");
  const [emailSubject, setEmailSubject] = useState("");
  const [customMessage, setCustomMessage] = useState("");

  // Action states
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [isSubmittingImport, setIsSubmittingImport] = useState(false);
  const [isSendingBulk, setIsSendingBulk] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PastTraineeRecord | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [emailConfirm, setEmailConfirm] = useState<
    | { type: "import"; count: number }
    | { type: "bulk"; ids: string[]; label: string }
    | null
  >(null);
  const [lastImportResults, setLastImportResults] = useState<
    PastTraineeImportResult[]
  >([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const { protocol, host } = window.location;
      const baseHost = host.replace(/^(www|admin|portal|certificates)\./i, "");
      setPortalUrl(`${protocol}//certificates.${baseHost}/login`);
    }
  }, []);

  const fetchRecords = async (search?: string) => {
    setIsLoadingList(true);
    try {
      const res = await pastTraineeAdminApi.listAll({
        search: search || undefined,
        limit: 100,
      });
      setRecords(res.data || []);
    } catch (err: any) {
      toast.add({
        title: "Failed to load accounts",
        description:
          err?.response?.data?.message || "Failed to load trainee accounts",
        type: "error",
      });
    } finally {
      setIsLoadingList(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleCopyPortalUrl = async () => {
    try {
      await navigator.clipboard.writeText(portalUrl);
      setCopiedUrl(true);
      toast.add({
        title: "Link copied",
        description: "Portal login link copied to clipboard",
        type: "success",
      });
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      toast.add({
        title: "Copy failed",
        description: "Failed to copy link",
        type: "error",
      });
    }
  };

  const handleParsePasted = () => {
    const parsed = parsePastedText(pasteText);
    if (parsed.length === 0) {
      toast.add({
        title: "No valid rows found",
        description:
          "Use format: Full Name, Email, Skill Area Name (one per line).",
        type: "error",
      });
      return;
    }
    setStagedRows((prev) => [...prev, ...parsed]);
    setPasteText("");
    toast.add({
      title: "Rows added",
      description: `Added ${parsed.length} trainee(s) to staging list`,
      type: "success",
    });
  };

  const handleAddSingle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleName.trim() || !singleEmail.trim() || !singleSkill.trim()) {
      toast.add({
        title: "Missing fields",
        description: "Please fill in Full Name, Email, and Skill Area Name.",
        type: "error",
      });
      return;
    }
    setStagedRows((prev) => [
      ...prev,
      {
        fullName: singleName.trim(),
        email: singleEmail.trim().toLowerCase(),
        skillAreaName: singleSkill.trim(),
      },
    ]);
    setSingleName("");
    setSingleEmail("");
    setSingleSkill("");
  };

  const handleFileUpload = async (file: File) => {
    setIsParsingFile(true);
    try {
      const data = await pastTraineeAdminApi.parseExcel(file);
      const validRows = data.rows.map((r) => ({
        fullName: r.fullName,
        email: r.email,
        skillAreaName: r.skillAreaName,
        programTitle: r.programTitle,
        cohortName: r.cohortName,
        centreName: r.centreName,
        centreState: r.centreState,
        grade: r.grade,
        certificateNumber: r.certificateNumber,
        certificateTitle: r.certificateTitle,
        templateKey: r.templateKey,
      }));
      setStagedRows((prev) => [...prev, ...validRows]);
      toast.add({
        title: "File parsed",
        description: `Loaded ${validRows.length} row(s) from ${file.name}`,
        type: "success",
      });
    } catch (err: any) {
      toast.add({
        title: "Parse failed",
        description:
          err?.response?.data?.message || "Failed to parse Excel/CSV file",
        type: "error",
      });
    } finally {
      setIsParsingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDownloadSample = async (format: "xlsx" | "csv") => {
    try {
      const blob = await pastTraineeAdminApi.downloadTemplate(format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `past-trainees-template.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.add({
        title: "Download failed",
        description: "Failed to download sample template",
        type: "error",
      });
    }
  };

  const handleImport = async (sendEmails: boolean) => {
    if (stagedRows.length === 0) {
      toast.add({
        title: "No trainees staged",
        description: "Add or paste at least one trainee first.",
        type: "error",
      });
      return;
    }

    setIsSubmittingImport(true);
    const resolvedDuration =
      trainingDurationPreset === "custom"
        ? customDuration.trim()
        : trainingDurationPreset === "none"
          ? ""
          : trainingDurationPreset;

    try {
      const res = await pastTraineeAdminApi.importTrainees(stagedRows, {
        templateKey,
        trainingDuration: resolvedDuration || undefined,
        pageSelection,
        programTitle,
        cohortName,
        signatoryName,
        signatoryTitle,
        sendEmails,
        portalLoginUrl: portalUrl,
        emailSubject: emailSubject || undefined,
        customMessage: customMessage || undefined,
      });

      setLastImportResults(res.results);
      toast.add({
        title: sendEmails ? "Accounts created & emails sent" : "Accounts created",
        description: `Created ${res.summary.created}, updated ${res.summary.updated}${
          sendEmails ? `, emailed ${res.summary.emailsSent}` : ""
        }`,
        type: res.summary.failed > 0 ? "warning" : "success",
      });
      setStagedRows([]);
      await fetchRecords(searchQuery);
    } catch (err: any) {
      toast.add({
        title: "Import failed",
        description:
          err?.response?.data?.message || "Failed to create trainee accounts",
        type: "error",
      });
    } finally {
      setIsSubmittingImport(false);
    }
  };

  const handleSendSelectedCredentials = async (ids: string[]) => {
    if (ids.length === 0) return;
    setIsSendingBulk(true);
    try {
      const res = await pastTraineeAdminApi.sendCredentials({
        ids,
        portalLoginUrl: portalUrl,
        emailSubject: emailSubject || undefined,
        customMessage: customMessage || undefined,
      });
      toast.add({
        title: res.summary.sent > 0 ? "Credentials emails sent" : "Email dispatch failed",
        description: `Sent credentials email to ${res.summary.sent} of ${res.summary.total} trainee(s)`,
        type: res.summary.sent > 0 ? "success" : "error",
      });
      setSelectedIds(new Set());
      await fetchRecords(searchQuery);
    } catch (err: any) {
      toast.add({
        title: "Send failed",
        description:
          err?.response?.data?.message || "Failed to send credentials emails",
        type: "error",
      });
    } finally {
      setIsSendingBulk(false);
    }
  };

  const handlePreviewPdf = async (rec: PastTraineeRecord) => {
    try {
      const blob = await pastTraineeAdminApi.downloadAdminPdf(rec._id);
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
    } catch {
      toast.add({
        title: "Preview failed",
        description: "Failed to generate certificate PDF",
        type: "error",
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await pastTraineeAdminApi.deleteTrainee(deleteTarget._id);
      toast.add({
        title: "Account removed",
        description: `Removed ${deleteTarget.fullName}`,
        type: "success",
      });
      setRecords((prev) => prev.filter((r) => r._id !== deleteTarget._id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget._id);
        return next;
      });
      setDeleteTarget(null);
    } catch {
      toast.add({
        title: "Delete failed",
        description: "Failed to delete record",
        type: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownloadCredentialsCsv = () => {
    if (lastImportResults.length === 0) return;
    const header =
      "Full Name,Email,Skill Area,Certificate Number,Generated Password,Email Sent,Status\n";
    const body = lastImportResults
      .map(
        (r) =>
          `"${r.fullName}","${r.email}","${r.skillAreaName}","${r.certificateNumber || ""}","${r.generatedPassword || ""}","${r.emailSent ? "Yes" : "No"}","${r.action}"`,
      )
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "past-trainee-credentials.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredRecords = useMemo(() => {
    if (!searchQuery.trim()) return records;
    const q = searchQuery.toLowerCase().trim();
    return records.filter(
      (r) =>
        r.fullName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.skillAreaName.toLowerCase().includes(q) ||
        r.certificateNumber.toLowerCase().includes(q),
    );
  }, [records, searchQuery]);

  const allFilteredSelected =
    filteredRecords.length > 0 &&
    filteredRecords.every((r) => selectedIds.has(r._id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredRecords.map((r) => r._id)));
    }
  };

  return (
    <div className="space-y-6">
      {/* Separate Portal Link Banner */}
      <Card className="border-emerald-500/30 bg-emerald-500/5">
        <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              <h3 className="text-sm font-semibold">
                Trainee Certificate Portal Link
              </h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Trainees log in at this dedicated link (separate from the main
              portal) to view and download their certificate:
            </p>
            <code className="inline-block text-xs font-mono bg-background border border-border px-2.5 py-1 rounded mt-1">
              {portalUrl}
            </code>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={handleCopyPortalUrl}>
              {copiedUrl ? (
                <Check className="h-4 w-4 mr-1.5 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4 mr-1.5" />
              )}
              {copiedUrl ? "Copied" : "Copy Link"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(portalUrl, "_blank", "noreferrer")}
            >
              <ExternalLink className="h-4 w-4 mr-1.5" />
              Open Portal
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Import / Add Trainees Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-border">
          <CardHeader>
            <CardTitle className="text-base">
              1. Add Trainees (Full Name, Email, Skill Area)
            </CardTitle>
            <CardDescription>
              Paste a list directly from Excel/Google Sheets, upload an
              Excel/CSV file, or add trainees one by one.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Paste from Excel / CSV */}
            <div className="space-y-2">
              <Label htmlFor="paste-trainees">
                Paste List (Full Name, Email, Skill Area Name — one per line)
              </Label>
              <Textarea
                id="paste-trainees"
                rows={4}
                placeholder={`Amina Mohammed, amina@example.com, Solar PV Installation\nChukwuemeka Okafor, chukwu@example.com, Fashion Design & Tailoring`}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.xls,.xlsx"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileUpload(f);
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isParsingFile}
                  >
                    {isParsingFile ? (
                      <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4 mr-1.5" />
                    )}
                    Upload Excel / CSV
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDownloadSample("xlsx")}
                  >
                    <Download className="h-4 w-4 mr-1.5" />
                    Sample .xlsx
                  </Button>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={handleParsePasted}
                  disabled={!pasteText.trim()}
                >
                  Add Pasted Lines to List
                </Button>
              </div>
            </div>

            {/* Single Trainee Quick Add */}
            <form
              onSubmit={handleAddSingle}
              className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-2 pt-3 border-t border-border"
            >
              <Input
                placeholder="Full Name"
                value={singleName}
                onChange={(e) => setSingleName(e.target.value)}
              />
              <Input
                type="email"
                placeholder="Email"
                value={singleEmail}
                onChange={(e) => setSingleEmail(e.target.value)}
              />
              <Input
                placeholder="Skill Area Name"
                value={singleSkill}
                onChange={(e) => setSingleSkill(e.target.value)}
              />
              <Button
                type="submit"
                variant="outline"
                size="icon"
                title="Add Row"
                aria-label="Add Row"
                className="w-full sm:w-9"
              >
                <UserPlus className="h-4 w-4" />
              </Button>
            </form>

            {/* Staged Rows Preview */}
            {stagedRows.length > 0 && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Ready to Create ({stagedRows.length} trainee
                    {stagedRows.length === 1 ? "" : "s"})
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setStagedRows([])}
                    className="h-7 text-xs text-destructive"
                  >
                    Clear List
                  </Button>
                </div>
                <div className="max-h-56 overflow-y-auto border border-border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Full Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Skill Area</TableHead>
                        <TableHead className="w-10" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stagedRows.map((row, idx) => (
                        <TableRow key={`${row.email}-${idx}`}>
                          <TableCell className="font-medium">
                            {row.fullName}
                          </TableCell>
                          <TableCell>{row.email}</TableCell>
                          <TableCell>{row.skillAreaName}</TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-destructive"
                              onClick={() =>
                                setStagedRows((prev) =>
                                  prev.filter((_, i) => i !== idx),
                                )
                              }
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Options & Dispatch Card */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base">
              2. Certificate & Email Settings
            </CardTitle>
            <CardDescription>
              Passwords are generated automatically for every account.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            <div className="space-y-1.5">
              <Label className="text-xs">Certificate Template</Label>
              <Select
                value={templateKey}
                onValueChange={(v) =>
                  setTemplateKey(v as CertificateTemplateKey)
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="aef-nbte-tvet">AEF NBTE / TVET</SelectItem>
                  <SelectItem value="aef-standard">AEF Standard</SelectItem>
                  <SelectItem value="aef-participation">
                    AEF Participation
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Training Duration</Label>
                <Select
                  value={trainingDurationPreset}
                  onValueChange={(v) => setTrainingDurationPreset(v || "none")}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None / Default</SelectItem>
                    <SelectItem value="6 months">6 months</SelectItem>
                    <SelectItem value="1 year">1 year</SelectItem>
                    <SelectItem value="custom">Custom...</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Pages to Include</Label>
                <Select
                  value={pageSelection}
                  onValueChange={(v) =>
                    setPageSelection(v as CertificatePageSelection)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="certificate">
                      Certificate Only
                    </SelectItem>
                    <SelectItem value="units">Units Page Only</SelectItem>
                    <SelectItem value="both">Both Pages</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {trainingDurationPreset === "custom" && (
              <div className="space-y-1.5">
                <Label className="text-xs">
                  Custom Duration (e.g. 3 months)
                </Label>
                <Input
                  placeholder="e.g. 3 months"
                  value={customDuration}
                  onChange={(e) => setCustomDuration(e.target.value)}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs">Program Title</Label>
              <Input
                value={programTitle}
                onChange={(e) => setProgramTitle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Cohort / Batch Label</Label>
              <Input
                value={cohortName}
                onChange={(e) => setCohortName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Signatory Name</Label>
                <Input
                  value={signatoryName}
                  onChange={(e) => setSignatoryName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Signatory Title</Label>
                <Input
                  value={signatoryTitle}
                  onChange={(e) => setSignatoryTitle(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Email Subject (Optional)</Label>
              <Input
                placeholder="Your Certificate Portal Login Credentials"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Custom Email Note (Optional)</Label>
              <Textarea
                rows={2}
                placeholder="Optional note included in the credentials email..."
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
              />
            </div>

            <div className="pt-2 space-y-2">
              <Button
                className="w-full"
                disabled={stagedRows.length === 0 || isSubmittingImport}
                onClick={() =>
                  setEmailConfirm({ type: "import", count: stagedRows.length })
                }
              >
                {isSubmittingImport ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Send className="h-4 w-4 mr-2" />
                )}
                Create Accounts & Send Emails ({stagedRows.length})
              </Button>
              <Button
                variant="outline"
                className="w-full"
                disabled={stagedRows.length === 0 || isSubmittingImport}
                onClick={() => handleImport(false)}
              >
                Create Accounts Only (Generate Passwords)
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Last Import Credentials Export Banner */}
      {lastImportResults.length > 0 && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">
                Accounts Processed ({lastImportResults.length})
              </p>
              <p className="text-xs text-muted-foreground">
                Download the CSV below if you want a local backup of the
                generated passwords.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadCredentialsCsv}
              >
                <Download className="h-4 w-4 mr-1.5" />
                Download Credentials CSV
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLastImportResults([])}
              >
                Dismiss
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Existing Trainee Accounts Table */}
      <Card className="border-border overflow-hidden">
        <CardHeader className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <CardTitle className="text-base">
              Trainee Certificate Accounts ({records.length})
            </CardTitle>
            <CardDescription>
              Select trainees to send or resend their portal login credentials.
              Resending generates a fresh password and emails it to them.
            </CardDescription>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 shrink-0">
            <div className="relative w-full sm:w-56">
              <Search className="h-4 w-4 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                placeholder="Search name, email, skill..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 w-full h-9"
              />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchRecords(searchQuery)}
                disabled={isLoadingList}
                className="flex-1 sm:flex-none"
              >
                <RefreshCw
                  className={`h-4 w-4 mr-1.5 ${isLoadingList ? "animate-spin" : ""}`}
                />
                Refresh
              </Button>
              <Button
                size="sm"
                disabled={selectedIds.size === 0 || isSendingBulk}
                onClick={() =>
                  setEmailConfirm({
                    type: "bulk",
                    ids: Array.from(selectedIds),
                    label: `${selectedIds.size} selected trainee${selectedIds.size === 1 ? "" : "s"}`,
                  })
                }
                className="flex-1 sm:flex-none"
              >
                {isSendingBulk ? (
                  <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                ) : (
                  <Mail className="h-4 w-4 mr-1.5" />
                )}
                Send Credentials ({selectedIds.size})
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="w-full overflow-x-auto">
            <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    checked={allFilteredSelected}
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
                <TableHead>Trainee</TableHead>
                <TableHead>Skill Area</TableHead>
                <TableHead>Certificate #</TableHead>
                <TableHead>Email Status</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead>Downloaded</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingList ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    <Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" />
                  </TableCell>
                </TableRow>
              ) : filteredRecords.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-8 text-sm text-muted-foreground"
                  >
                    No past trainee accounts created yet.
                  </TableCell>
                </TableRow>
              ) : (
                filteredRecords.map((rec) => (
                  <TableRow key={rec._id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.has(rec._id)}
                        onCheckedChange={(checked) => {
                          setSelectedIds((prev) => {
                            const next = new Set(prev);
                            if (checked) next.add(rec._id);
                            else next.delete(rec._id);
                            return next;
                          });
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{rec.fullName}</div>
                      <div className="text-xs text-muted-foreground">
                        {rec.email}
                      </div>
                    </TableCell>
                    <TableCell>{rec.skillAreaName}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {rec.certificateNumber}
                    </TableCell>
                    <TableCell>
                      {rec.credentialsEmailSent ? (
                        <Badge
                          variant="outline"
                          className="bg-emerald-500/10 text-emerald-700 border-emerald-500/20 gap-1"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Sent
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1">
                          <Clock className="h-3 w-3" />
                          Not Sent
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {rec.lastLoginAt ? formatDate(rec.lastLoginAt) : "Never"}
                    </TableCell>
                    <TableCell className="text-xs">
                      {rec.certificateDownloadedAt ? (
                        <div className="flex flex-col gap-0.5">
                          <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3 w-3 shrink-0" />
                            {formatDate(rec.certificateDownloadedAt)}
                          </span>
                          {(rec.downloadCount ?? 0) > 1 && (
                            <span className="text-[11px] text-muted-foreground">
                              {rec.downloadCount} downloads
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Not yet</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handlePreviewPdf(rec)}
                          title="Preview PDF Certificate"
                        >
                          <FileDown className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isSendingBulk}
                          onClick={() =>
                            setEmailConfirm({
                              type: "bulk",
                              ids: [rec._id],
                              label: `${rec.fullName} (${rec.email})`,
                            })
                          }
                          title="Send / Resend Login Credentials Email"
                        >
                          <Mail className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeleteTarget(rec)}
                          title="Delete Account"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Trainee Account?</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.fullName}
              </span>{" "}
              ({deleteTarget?.email})? They will no longer be able to log in or
              download their certificate. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Account"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send Email Confirmation Dialog */}
      <Dialog
        open={Boolean(emailConfirm)}
        onOpenChange={(open) => {
          if (!open && !isSubmittingImport && !isSendingBulk) {
            setEmailConfirm(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Login Credentials Emails?</DialogTitle>
            <DialogDescription>
              {emailConfirm?.type === "import" ? (
                <>
                  This will create/update{" "}
                  <span className="font-semibold text-foreground">
                    {emailConfirm.count} trainee account
                    {emailConfirm.count === 1 ? "" : "s"}
                  </span>
                  , generate passwords, and immediately email their login
                  credentials with the portal link ({portalUrl}).
                </>
              ) : (
                <>
                  This will generate a fresh password and send a login
                  credentials email to{" "}
                  <span className="font-semibold text-foreground">
                    {emailConfirm?.label}
                  </span>
                  .
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEmailConfirm(null)}
              disabled={isSubmittingImport || isSendingBulk}
            >
              Cancel
            </Button>
            <Button
              disabled={isSubmittingImport || isSendingBulk}
              onClick={async () => {
                const pending = emailConfirm;
                if (!pending) return;
                if (pending.type === "import") {
                  await handleImport(true);
                } else {
                  await handleSendSelectedCredentials(pending.ids);
                }
                setEmailConfirm(null);
              }}
            >
              {isSubmittingImport || isSendingBulk ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Confirm &amp; Send
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
