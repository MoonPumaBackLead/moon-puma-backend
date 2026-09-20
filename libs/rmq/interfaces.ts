export enum RmqResponseStatuses {
  SUCCESS = 'success',
  ERROR = 'Error'
}

export interface RmqCommandResponse<T, K = unknown> {
  status: RmqResponseStatuses;
  payload: T;
  meta?: K;
}

export interface UploadAvatarPayload {
  file: Express.Multer.File;
  currentImageUrl: string | null;
}
