export interface ConversionState {
  status: 'idle' | 'uploading' | 'processing' | 'success' | 'error';
  message?: string;
}

export interface CsvResult {
  fileName: string;
  content: string;
  rows: string[][];
}
