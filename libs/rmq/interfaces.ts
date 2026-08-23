export enum RmqResponseStatuses {
  SUCCESS = 'success',
  ERROR = 'Error'
}

export interface RmqCommandResponse<T, K = unknown> {
  status: RmqResponseStatuses;
  payload: T;
  meta?: K;
}
