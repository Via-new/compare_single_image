export interface ImageState {
  id: string;
  file: File | null;
  previewUrl: string | null;
  base64: string | null; // For AI analysis
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface AnalysisResult {
  text: string;
}
