export interface AccessTokenPayload {
  userId: string;
  tokenPairId: string;
  iat?: number;
  exp?: number;
}
