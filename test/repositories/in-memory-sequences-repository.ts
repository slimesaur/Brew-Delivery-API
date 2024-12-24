import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { SequencesRepository } from '@/domain/application/repositories/sequences-repository';
import { Sequence } from '@/domain/enterprise/entities/sequence';

export class InMemorySequencesRepository implements SequencesRepository {
  public items: Sequence[] = [];

  async getSequence(key: string, company_id: string): Promise<Sequence> {
    let index = this.items.findIndex(
      (item) =>
        item.props.key === key &&
        item.props.company_id.equals(new UniqueEntityID(company_id)),
    );

    if (index === -1) {
      const sequence = Sequence.create({
        company_id: new UniqueEntityID(company_id),
        key,
        value: 1,
      });

      index = this.items.length;

      this.items.push(sequence);
    }

    this.items[index].update({ value: this.items[index].props.value });

    return this.items[index];
  }
}
