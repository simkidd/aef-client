import { api } from '../client';

export interface ImportRowResult {
  rowNumber: number;
  status: 'success' | 'skipped' | 'error';
  message: string;
  email?: string;
  certNumber?: string;
}

export interface ImportSummary {
  total: number;
  success: number;
  skipped: number;
  errors: number;
  dryRun: boolean;
}

export interface ImportResponse {
  success: boolean;
  message: string;
  summary: ImportSummary;
  results: ImportRowResult[];
}

export const importApi = {
  /**
   * Upload a CSV or Excel file to bulk-import legacy cohort trainees.
   * Set dryRun=true to validate without writing.
   */
  importLegacyTrainees: async (
    file: File,
    dryRun = false,
  ): Promise<ImportResponse> => {
    const form = new FormData();
    form.append('file', file);
    const res = await api.post(
      `/admin/import/legacy-trainees?dryRun=${dryRun}`,
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return res.data;
  },

  /** Download the import template as XLSX or CSV. */
  downloadTemplate: async (format: 'xlsx' | 'csv' = 'xlsx'): Promise<Blob> => {
    const res = await api.get(`/admin/import/template?format=${format}`, {
      responseType: 'blob',
    });
    return res.data;
  },
};
