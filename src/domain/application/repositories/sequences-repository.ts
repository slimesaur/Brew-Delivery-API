import { Sequence } from '../../enterprise/entities';

export abstract class SequencesRepository {
  abstract getSequence(key: string, company_id: string): Promise<Sequence>;
}
