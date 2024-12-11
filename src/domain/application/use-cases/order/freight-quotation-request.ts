import { Either, left, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors';
import { NoFreightQuotationError } from '@/core/errors/user-cases/no-freight-quotation-error';
import { Order } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { FreightCalculator } from '../../delivery';
import { CompaniesRepository, FreightsRepository } from '../../repositories';

interface FreightQuotationRequestUseCaseRequest {
  companyId: string;
  latitude: number;
  longitude: number;
  deliveryAddress: string;
  deliveryNumber: string;
  deliveryNeighborhood: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryCountry: string;
  deliveryPostalCode: string;
  deliveryComplement?: string | null;
  deliveryInstructions?: string | null;
}

type FreightQuotationRequestUseCaseResponse = Either<
  ResourceNotFoundError | NoFreightQuotationError,
  {
    order: Order;
  }
>;

@Injectable()
export class FreightQuotationRequestUseCase {
  constructor(
    private freightsRepository: FreightsRepository,
    private companiesRepository: CompaniesRepository,
    private freightCalculator: FreightCalculator,
  ) {}

  async execute({
    companyId,
    deliveryAddress,
    deliveryCity,
    deliveryCountry,
    deliveryNeighborhood,
    deliveryNumber,
    deliveryPostalCode,
    deliveryState,
    latitude,
    longitude,
    deliveryComplement,
    deliveryInstructions,
  }: FreightQuotationRequestUseCaseRequest): Promise<FreightQuotationRequestUseCaseResponse> {
    const company = await this.companiesRepository.findById(companyId);

    if (!company) {
      return left(new ResourceNotFoundError('id', companyId));
    }

    const order = Order.create({
      clientId: new UniqueEntityID(),
      createdBy: new UniqueEntityID(),
      clientName: 'Quotation Request',
      companyId: company.id,
      contactPhone: company.get('phone'),
      deliveryAddress,
      deliveryCity,
      deliveryCountry,
      deliveryNeighborhood,
      deliveryNumber,
      deliveryPostalCode,
      deliveryState,
      latitude,
      longitude,
      deliveryComplement,
      deliveryInstructions,
      recipientDocument: '00000000000',
      recipientName: 'Quotation Request',
      recipientPhone: company.get('phone'),
      status: 'DRAFT',
      deliveryFee: new Amount({ amount: 0 }),
      discount: new Amount({ amount: 0 }),
      subtotal: new Amount({ amount: 0 }),
      total: new Amount({ amount: 0 }),
    });

    let freight = await this.freightsRepository.findByCompanyId(companyId);

    if (!freight) {
      freight = await this.freightsRepository.findByCompanyId(undefined);
    }

    if (!freight) {
      return left(new NoFreightQuotationError(companyId));
    }

    const fee = await this.freightCalculator.calculate(order, company, freight);

    order.update({ deliveryFee: fee });

    return right({
      order,
    });
  }
}
