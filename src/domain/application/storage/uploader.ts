export interface UploadParams {
  fileName: string;
  fileType: string;
  body: Buffer;
  customUrl?: string;
}

export abstract class Uploader {
  abstract upload(params: UploadParams): Promise<{ url: string }>;
  abstract delete(url: string): Promise<void>;
}
