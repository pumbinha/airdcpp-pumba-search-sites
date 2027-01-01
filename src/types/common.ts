import { Context } from './context';
import { NameSource } from './search-item';

export type ItemInfoGetter<IdT, EntityIdT> = (
  context: Context,
  selectedIds: IdT[],
  entityId: EntityIdT,
  source: NameSource,
) => Promise<string[]>;
