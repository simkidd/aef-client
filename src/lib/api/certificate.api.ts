import { api } from '../client';
import { ApiResponse, Certificate, CertificateTemplateKey } from '@/interfaces';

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
};
