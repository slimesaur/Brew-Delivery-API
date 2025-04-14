import { AuthIntegration } from '@/domain/application/integrations';
import { MetadataRepository } from '@/domain/application/repositories';
import { Company, Metadata } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';

import { BlingService } from '../auth/api.service';
import { METADATA_KEY, METADATA_PROVIDER } from '../dtos';

@Injectable()
export class BlingAuthIntegrations extends AuthIntegration {
  private readonly logger = new Logger(BlingAuthIntegrations.name);

  constructor(
    private service: BlingService,
    private metadataRepository: MetadataRepository,
  ) {
    super();
  }

  async configureCredentials(
    company: Company,
    clientId: string,
    clientSecret: string,
  ): Promise<boolean> {
    const metadatas = await this.metadataRepository.find(
      METADATA_KEY,
      METADATA_PROVIDER,
      company.id.toString(),
    );

    if (metadatas.length) {
      this.logger.log(`Deleting old metadata: ${metadatas.length}`);
      await this.metadataRepository.delete(
        metadatas.map((old) => old.id.toString()),
      );
    }

    const metadata = Metadata.create({
      provider: METADATA_PROVIDER,
      code: METADATA_KEY,
      meta: {
        clientId,
        clientSecret,
      },
      companyId: company.id,
    });

    await this.metadataRepository.create(metadata);

    return true;
  }

  async isAuthenticated(company: Company): Promise<boolean> {
    const token = await this.service.getToken(company.id.toString());

    return Boolean(token.token);
  }

  async authenticate(company: Company): Promise<boolean> {
    const token = await this.service.getToken(company.id.toString());

    return Boolean(token.token);
  }

  async generateAuthorizationUrl(company: Company): Promise<string> {
    const metadata = await this.metadataRepository.find(
      METADATA_KEY,
      METADATA_PROVIDER,
      company.id.toString(),
    );

    if (!metadata.length) {
      throw new Error('No metadata found');
    }

    const meta = metadata[0];

    return this.service.getPath('AUTH_AUTHORIZE', {
      clientId: meta.get('meta').clientId as string,
      metaId: meta.id.toString(),
    });
  }
}
