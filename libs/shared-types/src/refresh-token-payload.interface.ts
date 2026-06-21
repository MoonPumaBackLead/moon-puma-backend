export interface RefreshTokenPayload {
  userId: string;
  deviceId: string;
  tokenPairId: string;
  iat?: number;
  exp?: number;
}
