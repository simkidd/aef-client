import React from 'react';
import { Metadata } from 'next';
import LegacyImportView from '@/components/admin/import/LegacyImportView';

export const metadata: Metadata = {
  title: 'Legacy Cohort Import | Adele Foundation Admin',
  description:
    'Bulk-import previous cohort trainees from CSV or Excel files to create beneficiary profiles, enrollments, and issue certificates.',
};

export default function AdminImportPage() {
  return <LegacyImportView />;
}
