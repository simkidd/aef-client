import { useMutation } from '@tanstack/react-query';
import { importApi, ImportResponse } from '@/lib/api/import.api';

export function useImportLegacyTraineesMutation() {
  return useMutation<ImportResponse, Error, { file: File; dryRun: boolean }>({
    mutationFn: ({ file, dryRun }) => importApi.importLegacyTrainees(file, dryRun),
  });
}

export function useDownloadImportTemplateMutation() {
  return useMutation<Blob, Error, 'xlsx' | 'csv'>({
    mutationFn: (format) => importApi.downloadTemplate(format),
    onSuccess: (blob, format) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `aef-legacy-import-template.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    },
  });
}
