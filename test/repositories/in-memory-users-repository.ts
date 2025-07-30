import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  PaginationUserParams,
  UsersRepository,
} from '@/domain/application/repositories/users-repository';
import { User } from '@/domain/enterprise/entities/user';

export class InMemoryUsersRepository implements UsersRepository {
  public items: User[] = [];

  async findMany(params: PaginationUserParams) {
    const { page, limit } = new PaginationParams(params);

    return new PaginatedResult({
      data: this.items,
      page,
      limit,
      total: this.items.length,
    });
  }

  async findByEmail(email: string) {
    const user = this.items.find((item) => item.props.email === email);

    if (!user) {
      return null;
    }

    return user;
  }

  async findById(id: string) {
    const user = this.items.find((item) => item.id.toString() === id);

    if (!user) {
      return null;
    }

    return user;
  }

  async create(user: User) {
    this.items.push(user);
  }

  async save(user: User) {
    const index = this.items.findIndex((item) => item.id.equals(user.id));

    if (index !== -1) {
      this.items[index] = user;
    }
  }

  async delete(user: User) {
    const index = this.items.findIndex((item) => item.id.equals(user.id));

    if (index !== -1) {
      this.items.splice(index, 1);
    }
  }
}
