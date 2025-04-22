import { PaginatedResult } from '@/core/repositories/paginated-result';
import * as Presenters from '@/domain/application/presenters';
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  private presenters = Object.values(Presenters);

  parse(data, level = 0) {
    if (level > 1) return data;

    if (data instanceof PaginatedResult) {
      return {
        data: data.data.map((item) => this.parse(item, level + 1)),
        page: data.page,
        limit: data.limit,
        total: data.total,
        total_pages: data.totalPages,
      };
    }

    let element = data;

    if (Array.isArray(data) && data.length > 0) {
      element = data[0];
    }

    const presenter = this.presenters.find(
      (Presenter) => element instanceof Presenter.Model,
    );

    if (presenter) {
      if (Array.isArray(data)) {
        return data.map((item) => presenter.Presenter.serialize(item));
      }

      return presenter.Presenter.serialize(data);
    }

    if (data === null || typeof data === 'undefined') return data;

    if (Array.isArray(data)) {
      return data;
    }

    if (typeof data === 'object') {
      return Object.keys(data).reduce((acc, key) => {
        return {
          ...acc,
          [key]: this.parse(data[key], level + 1),
        };
      }, {});
    }

    return data;
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(map((data) => this.parse(data)));
  }
}
