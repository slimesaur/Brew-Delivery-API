import { BlingAccountType, BlingInventoryMode } from './constants';

export interface BlingAccountCredentials {
  clientId: string;
  clientSecret: string;
}

export interface BlingConfiguration {
  ordersAccount: BlingAccountCredentials;
  inventoryAccount?: BlingAccountCredentials;
  inventoryMode: BlingInventoryMode;
  useInventoryAccount: boolean; // se usa conta separada para estoque
}

export interface BlingConfigurationRequest {
  accountType: BlingAccountType;
  credentials: BlingAccountCredentials;
  inventoryMode?: BlingInventoryMode;
  useInventoryAccount?: boolean;
}

export interface BlingAuthClient {
  clientId: string;
  clientSecret: string;
  refreshToken?: string;
  code?: string;
  expiresAt?: string;
}

export interface BlingTokenInfo {
  token: string;
  expiresAt: Date;
  accountType: BlingAccountType;
}
