export interface FileStorage {
  getLink(path: string): string;
  uploadImage(path: string, image: Buffer, file:any): Promise<string>;
  delete(path: string): Promise<boolean>;
  deleteAll(): Promise<boolean>;
}

export const IMAGE_STORAGE = Symbol('ImageStorage');
