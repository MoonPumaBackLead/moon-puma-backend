//TODO возможно унести в env, подумать
export enum RMQ_CONSTANTS {
  UPLOAD_IMAGES_ROUTING_KEY = 'upload.images',
  DELETE_IMAGES_ROUTING_KEY = 'delete.images',
  UPLOAD_IMAGES_QUEUE = 'upload-images-queue',
  UPLOAD_AVATAR_QUEUE = 'upload-avatar-queue',
  DELETE_IMAGES_QUEUE = 'delete-images-queue',
  UPLOAD_IMAGES_REQUEST_TIMEOUT = '120000'
}
