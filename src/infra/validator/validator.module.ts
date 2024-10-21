import { DocumentValidator } from '@/domain/application/validator';
import { Module } from '@nestjs/common';

import { ApiDocumentValidator } from './api-document-validator';

@Module({
  providers: [{ provide: DocumentValidator, useClass: ApiDocumentValidator }],
  exports: [DocumentValidator],
})
export class ValidatorModule {}
