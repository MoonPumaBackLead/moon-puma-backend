export interface RefreshTokenPayload {
  userId: string;
  deviceId: string;
  tokenId: string;
  iat?: number;
  exp?: number;
}
