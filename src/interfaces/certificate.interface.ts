export const CERTIFICATE_TEMPLATE_OPTIONS = [
  {
    value: 'aef-nbte-tvet',
    label: 'NBTE-TVET Accredited (2-Page + Units)',
    description: 'Includes AEF, NBTE & TVET logos plus Page 2 Completed Units.',
  },
  {
    value: 'aef-standard',
    label: 'AEF Standard Competency (2-Page + Units)',
    description: 'AEF logo only, plus Page 2 Completed Units.',
  },
  {
    value: 'aef-participation',
    label: 'Certificate of Participation (1-Page)',
    description: 'AEF logo only, single-page certificate without units page.',
  },
] as const;

export type CertificateTemplateKey =
  (typeof CERTIFICATE_TEMPLATE_OPTIONS)[number]['value'];

export interface CertificateSignatory {
  name: string;
  title: string;
}

export interface Certificate {
  _id: string;
  certificateNumber: string;
  verificationCode: string;
  templateKey?: CertificateTemplateKey;
  certificateTitle?: string;
  beneficiaryId: any;
  enrollmentId: any;
  programId: any;
  cohortId: any;
  skillAreaId: any;
  centreId: any;
  issueDate: string;
  overallAttendanceRate: number;
  overallAssessmentScore?: number;
  grade?: string;
  authorizedSignatory: CertificateSignatory;
  issuingOrganization: string;
  qrCodeUrl?: string;
  pdfUrl?: string;
  status: string;
}
