import { Module } from '@nestjs/common';

import { DocumentValidator } from '@/domain/application/validator';

import { ApiDocumentValidator } from './api-document-validator';

@Module({
  providers: [{ provide: DocumentValidator, useClass: ApiDocumentValidator }],
  exports: [DocumentValidator],
})
export class ValidatorModule {}
