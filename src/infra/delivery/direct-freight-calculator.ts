import { Amount } from '@/core/entities/amount';
import { FreightCalculator } from '@/domain/application/delivery';
import { Order, Freight, Company } from '@/domain/enterprise/entities';
import {
  getDistanceBetweenCoordinates,
  Coordinate,
} from '@/utils/get-distance-between-coordinates';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class DirectFreightCalculator implements FreightCalculator {
  private readonly logger = new Logger(DirectFreightCalculator.name);

  async calculate(
    order: Order,
    company: Company,
    freight: Freight,
  ): Promise<Amount> {
    const from: Coordinate = {
      latitude: company.get('latitude'),
      longitude: company.get('longitude'),
    };

    const to: Coordinate = {
      latitude: order.get('latitude'),
      longitude: order.get('longitude'),
    };

    this.logger.log(
      `From: ${JSON.stringify(from)} \t To: ${JSON.stringify(to)}`,
    );

    const distance = getDistanceBetweenCoordinates(from, to);

    this.logger.log(`Distance between company and order: ${distance}`);

    if (distance > freight.get('maxDistance')) {
      this.logger.warn(
        `Distance between company and order is greater than max distance allowed: ${distance}`,
      );

      return new Amount({ amount: -1 });
    }

    const value = new Amount(freight.get('baseValue'));

    const valuePerKm = freight.get('perKmValue');

    const rages = freight.get('otherValues');

    for (let km = 1; km <= distance; km++) {
      if (rages[km]) {
        valuePerKm.set(rages[km]);
      }

      value.add(valuePerKm);
    }

    return value;
  }
}
