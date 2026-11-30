'use client';

import React, { useCallback, useRef, useState } from 'react';
import {
  Upload,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  XCircle,
  SkipForward,
  AlertTriangle,
  RotateCcw,
  Loader2,
  FileCheck2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { MetricCard } from '@/components/common/MetricCard';
import {
  useImportLegacyTraineesMutation,
  useDownloadImportTemplateMutation,
} from '@/hooks/mutations/useImportMutations';
import { ImportRowResult, ImportSummary } from '@/lib/api/import.api';

// ─── Status badge ────────────────────────────────────────────────────────────

function RowStatusBadge({ status }: { status: ImportRowResult['status'] }) {
  if (status === 'success') {
    return (
      <Badge variant="default" className="gap-1">
        <CheckCircle2 className="size-3" /> Success
      </Badge>
    );
  }
  if (status === 'skipped') {
    return (
      <Badge variant="secondary" className="gap-1">
        <SkipForward className="size-3" /> Skipped
      </Badge>
    );
  }
  return (
    <Badge variant="destructive" className="gap-1">
      <XCircle className="size-3" /> Error
    </Badge>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function LegacyImportView() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [results, setResults] = useState<ImportRowResult[] | null>(null);
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [lastDryRun, setLastDryRun] = useState(false);

  const importMutation = useImportLegacyTraineesMutation();
  const templateMutation = useDownloadImportTemplateMutation();

  const handleFile = (f: File) => {
    setFile(f);
    setResults(null);
    setSummary(null);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  };

  const runImport = async (dryRun: boolean) => {
    if (!file) return;
    setLastDryRun(dryRun);
    const res = await importMutation.mutateAsync({ file, dryRun });
    setResults(res.results);
    setSummary(res.summary);
  };

  const reset = () => {
    setFile(null);
    setResults(null);
    setSummary(null);
    importMutation.reset();
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const isLoading = importMutation.isPending;
  const hasResults = results !== null && summary !== null;
  const dryRunPassed = hasResults && lastDryRun && summary!.errors === 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-heading">
            Legacy Cohort Import
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Bulk-import trainees from previous cohorts. Each row creates a beneficiary
            profile, enrollment, and certificate record.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => templateMutation.mutate('xlsx')}
            disabled={templateMutation.isPending}
          >
            {templateMutation.isPending ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Download />
            )}
            Template (.xlsx)
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => templateMutation.mutate('csv')}
            disabled={templateMutation.isPending}
          >
            <Download />
            Template (.csv)
          </Button>
        </div>
      </div>

      {/* Drop zone */}
      {!hasResults && (
        <Card className="p-0">
          <CardContent className="p-6 space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-16 transition-colors ${
                isDragging
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/40 hover:bg-muted/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xls,.xlsx"
                className="hidden"
                onChange={onFileChange}
              />
              <FileSpreadsheet className="h-10 w-10 text-muted-foreground" />
              {file ? (
                <div className="text-center">
                  <p className="font-medium text-foreground">{file.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(file.size / 1024).toFixed(1)} KB — click to change
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="font-medium text-foreground">
                    Drop your CSV or Excel file here
                  </p>
                  <p className="text-sm text-muted-foreground">
                    or click to browse — max 10 MB
                  </p>
                </div>
              )}
            </div>

            {file && (
              <div className="flex flex-wrap items-center justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={reset}
                  disabled={isLoading}
                >
                  Clear
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => runImport(true)}
                  disabled={isLoading}
                >
                  {isLoading && lastDryRun ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <AlertTriangle />
                  )}
                  Validate (Dry Run)
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => runImport(false)}
                  disabled={isLoading}
                >
                  {isLoading && !lastDryRun ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Upload />
                  )}
                  Import Now
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Loading state */}
      {isLoading && (
        <Card className="p-0">
          <CardContent className="flex items-center gap-3 p-4">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span className="text-sm font-medium text-foreground">
              {lastDryRun ? 'Validating rows…' : 'Importing trainees…'} this may take a
              moment for large files.
            </span>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {hasResults && summary && (
        <div className="space-y-6">
          {/* Dry run banner */}
          {lastDryRun && (
            <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/30 p-0">
              <CardContent className="flex flex-col sm:flex-row sm:items-center gap-3 p-4">
                <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                <div className="flex-1">
                  <p className="font-semibold text-foreground">
                    Dry Run — no data was written
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Review the results below, then click{' '}
                    <strong className="text-foreground">Confirm Import</strong> to write
                    to the database.
                  </p>
                </div>
                {dryRunPassed && (
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => runImport(false)}
                    disabled={isLoading}
                  >
                    {isLoading ? <Loader2 className="animate-spin" /> : <Upload />}
                    Confirm Import
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {/* Summary KPIs */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <MetricCard
              title="Total Rows"
              value={summary.total}
              icon={FileCheck2}
              color="slate"
            />
            <MetricCard
              title={lastDryRun ? 'Valid' : 'Imported'}
              value={summary.success}
              icon={CheckCircle2}
              color="emerald"
            />
            <MetricCard
              title="Skipped"
              value={summary.skipped}
              icon={SkipForward}
              color="amber"
            />
            <MetricCard
              title="Errors"
              value={summary.errors}
              icon={XCircle}
              color="purple"
            />
          </div>

          {/* Results table */}
          <Card className="p-0 overflow-hidden">
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-xs font-semibold text-muted-foreground">
                      Row
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">
                      Email
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">
                      Cert #
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">
                      Message
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results!.map((r) => (
                    <TableRow
                      key={r.rowNumber}
                      className={
                        r.status === 'error'
                          ? 'bg-destructive/5'
                          : r.status === 'skipped'
                          ? 'bg-amber-500/5 dark:bg-amber-400/5'
                          : ''
                      }
                    >
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {r.rowNumber}
                      </TableCell>
                      <TableCell className="font-medium text-foreground">
                        {r.email || '—'}
                      </TableCell>
                      <TableCell>
                        <RowStatusBadge status={r.status} />
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {r.certNumber || '—'}
                      </TableCell>
                      <TableCell className="max-w-md truncate text-sm text-muted-foreground">
                        {r.message}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          {/* Reset */}
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={reset}>
              <RotateCcw />
              Start New Import
            </Button>
          </div>
        </div>
      )}

      {/* Error state */}
      {importMutation.isError && !hasResults && (
        <Card className="border-destructive/30 bg-destructive/5 p-0">
          <CardContent className="flex items-start gap-3 p-4">
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <div>
              <p className="font-semibold text-foreground">Import Failed</p>
              <p className="text-sm text-muted-foreground">
                {importMutation.error?.message}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
