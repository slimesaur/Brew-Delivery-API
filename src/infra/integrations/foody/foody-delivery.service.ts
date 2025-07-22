import {
  AuthIntegration,
  AuthParams,
  AuthResponse,
  Credentials,
  WebhookRequest,
  WebhookResponse,
} from '@/domain/application/integrations';
import { MetadataRepository } from '@/domain/application/repositories';
import { Metadata } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class FoodyDeliveryAuthIntegrations extends AuthIntegration {
  private readonly METADATA_KEY = 'foody-delivery';
  private readonly METADATA_PROVIDER = 'foody-delivery';
  private readonly logger = new Logger(FoodyDeliveryAuthIntegrations.name);

  constructor(private metadataRepository: MetadataRepository) {
    super();
  }

  async configureCredentials({
    credentials,
    company,
  }: Credentials): Promise<boolean> {
    const metadatas = await this.metadataRepository.find(
      this.METADATA_KEY,
      this.METADATA_PROVIDER,
      { company: company!.id.toString() },
    );

    if (metadatas.length) {
      this.logger.log(`Deleting old metadata: ${metadatas.length}`);
      await this.metadataRepository.delete(
        metadatas.map((old) => old.id.toString()),
      );
    }

    const { token, webhook } = credentials;

    if (!token || !webhook) {
      this.logger.error(
        `Invalid credentials for company ${company!.id.toString()}`,
      );
      return false;
    }

    const metadata = Metadata.create({
      provider: this.METADATA_PROVIDER,
      code: this.METADATA_KEY,
      meta: {
        token,
        webhook,
      },
      companyId: company!.id,
    });

    await this.metadataRepository.create(metadata);

    return true;
  }

  async isAuthenticated({ company }: AuthParams): Promise<boolean> {
    const token = await this.metadataRepository.find(
      this.METADATA_KEY,
      this.METADATA_PROVIDER,
      { company: company!.id.toString() },
    );

    return Boolean(token?.length);
  }

  async authenticate({ company }: AuthParams): Promise<AuthResponse> {
    const metadatas = await this.metadataRepository.find(
      this.METADATA_KEY,
      this.METADATA_PROVIDER,
      { company: company!.id.toString() },
    );

    if (!metadatas?.length) {
      return { success: false };
    }

    const [meta] = metadatas;

    const { token } = meta.get('meta');

    return { success: true, metadata: { token } };
  }

  async generateAuthorizationUrl(): Promise<string | null> {
    return 'https://foodydelivery.com/developers';
  }

  async callback({
    queryParams,
    company,
  }: WebhookRequest): Promise<WebhookResponse> {
    const token = queryParams?.token;

    const metadata = await this.metadataRepository.find(
      this.METADATA_KEY,
      this.METADATA_PROVIDER,
      { company: company!.id.toString() },
    );

    if (!metadata?.length) {
      return { success: false };
    }

    const [meta] = metadata;

    const { webhook } = meta.get('meta');

    if (token !== webhook) {
      return { success: false };
    }

    return { success: true };
  }
}
