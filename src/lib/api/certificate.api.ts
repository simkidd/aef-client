import { api } from '../client';
import { ApiResponse, Certificate, CertificateTemplateKey } from '@/interfaces';

export interface ParsedTraineeRow {
  rowNumber: number;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  emailValid: boolean;
  phone?: string;
  beneficiaryCode?: string;
  skillArea?: string;
  programTitle?: string;
  cohortName?: string;
  centreName?: string;
  centreState?: string;
  attendanceRate?: number;
  score?: number;
  grade?: string;
  eligible: 'yes' | 'no' | 'unknown';
  eligibleRaw?: string;
  certificateNumber?: string;
  issueDate?: string;
  certificateTitle?: string;
  templateKey?: CertificateTemplateKey;
}

export interface ParseExcelResponse {
  rows: ParsedTraineeRow[];
  totalRows: number;
  validEmailCount: number;
  eligibleCount: number;
}

export interface BulkCertificateDispatchOptions {
  templateKey?: CertificateTemplateKey;
  certificateTitle?: string;
  signatoryName?: string;
  signatoryTitle?: string;
  defaultProgramTitle?: string;
  defaultSkillArea?: string;
  defaultCohortName?: string;
  defaultCentreName?: string;
  defaultCentreState?: string;
  emailSubject?: string;
  customMessage?: string;
}

export interface BulkCertificateRowResult {
  rowNumber: number;
  fullName: string;
  email: string;
  certificateNumber: string;
  status: 'sent' | 'failed';
  error?: string;
}

export interface BulkCertificateDispatchResponse {
  results: BulkCertificateRowResult[];
  summary: {
    total: number;
    sent: number;
    failed: number;
  };
}

export const certificateApi = {
  /** [ADMIN] List all issued certificates across all beneficiaries with optional filters */
  getAll: async (params?: Record<string, any>): Promise<ApiResponse<Certificate[]>> => {
    const res = await api.get('/certificates', { params });
    return res.data;
  },

  /** [PORTAL] Fetch all certificates issued to the currently authenticated beneficiary */
  getMy: async (): Promise<ApiResponse<Certificate[]>> => {
    const res = await api.get('/certificates', { params: { my: true } });
    return res.data;
  },

  /** [PUBLIC] Verify a certificate by its public verification code */
  verify: async (code: string): Promise<ApiResponse<Certificate>> => {
    const res = await api.get(`/certificates/verify/${code}`);
    return res.data;
  },

  /** [ADMIN] Issue a new certificate upon cohort completion for a specific enrollment */
  issue: async (data: {
    enrollmentId: string;
    beneficiaryId: string;
    programId: string;
    cohortId: string;
    skillAreaId: string;
    centreId: string;
    overallAttendanceRate: number;
    overallAssessmentScore?: number;
    grade?: string;
    templateKey?: CertificateTemplateKey;
    certificateTitle?: string;
  }): Promise<ApiResponse<Certificate>> => {
    const res = await api.post('/certificates/issue', data);
    return res.data;
  },

  /**
   * [PORTAL + ADMIN] Generate (or retrieve cached) PDF for a certificate.
   * Returns { pdfUrl: string, cached: boolean }
   */
  generatePdf: async (certificateId: string): Promise<{ pdfUrl: string; cached: boolean }> => {
    const res = await api.get(`/certificates/${certificateId}/pdf`);
    return res.data.data;
  },

  /** [ADMIN] Fetch rendered HTML preview for a certificate template */
  previewTemplate: async (
    templateKey: CertificateTemplateKey,
    certificateTitle?: string,
  ): Promise<{ templateKey: CertificateTemplateKey; html: string }> => {
    const res = await api.get('/certificates/templates/preview', {
      params: {
        templateKey,
        ...(certificateTitle ? { certificateTitle } : {}),
      },
    });
    return res.data.data;
  },

  /** [ADMIN] Download sample Excel/CSV template for bulk certificate emailing */
  downloadEmailTemplate: async (format: 'xlsx' | 'csv' = 'xlsx'): Promise<Blob> => {
    const res = await api.get(`/certificates/email-template?format=${format}`, {
      responseType: 'blob',
    });
    return res.data;
  },

  /** [ADMIN] Upload Excel/CSV and parse trainee records for selection table */
  parseExcel: async (file: File): Promise<ParseExcelResponse> => {
    const form = new FormData();
    form.append('file', file);
    const res = await api.post('/certificates/parse-excel', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  /** [ADMIN] Generate PDFs and email certificates to selected trainee rows */
  sendBulkEmail: async (payload: {
    trainees: ParsedTraineeRow[];
    options?: BulkCertificateDispatchOptions;
  }): Promise<BulkCertificateDispatchResponse> => {
    const res = await api.post('/certificates/send-bulk-email', payload);
    return res.data.data;
  },

  /** [ADMIN] Email an already-issued certificate PDF to its beneficiary */
  sendIssuedEmail: async (
    certificateId: string,
    payload?: { customMessage?: string; emailSubject?: string },
  ): Promise<{ email: string; certificateNumber: string }> => {
    const res = await api.post(`/certificates/${certificateId}/send-email`, payload || {});
    return res.data.data;
  },
};
