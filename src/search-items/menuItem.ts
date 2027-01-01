import { ContextMenuItem } from 'airdcpp-apisocket';
import { Context } from '../types/context';
import { ItemInfoGetter, NameSource, SearchItem, SeverityEnum } from '../types';
import { cleanTitle } from './utils';


const SEARCH_STRING_VARIABLE = '{{searchString}}';

const toItemUrl = (item: SearchItem, searchTerm: string) => {
  const { url, clean } = item;
  const query = encodeURIComponent(clean ? cleanTitle(searchTerm) : searchTerm);

  return url.includes(SEARCH_STRING_VARIABLE) ? url.split(SEARCH_STRING_VARIABLE).join(query) : `${url}${query}`;
};

interface MenuItemOptions {
  id: string;
  title: string;
  icon: string;
  source: NameSource;
  toUrl: (searchTerm: string) => string;
}

export const toMenuItem = <IdT, EntityIdT>(
  context: Context,
  searchTermsGetter: ItemInfoGetter<IdT, EntityIdT>,
  { id, title, icon, source, toUrl }: MenuItemOptions
): ContextMenuItem<IdT, EntityIdT> => {
  const { api, logger } = context;
  const ret: ContextMenuItem<any, any> = {
    id,
    title,
    icon: {
      semantic: icon,
    },
    urls: async ({ selectedIds, entityId }) => {
      let searchTerms: string[] = [];

      // We could do some caching so that the search terms won't be fetched for every context menu item separately...
      try {
        searchTerms = await searchTermsGetter(context, selectedIds, entityId, source);
      } catch (e) {
        logger.error(`Failed to get item entities: ${e.message}`);
        api.postEvent(`Failed to get item entities: ${e.message}`, SeverityEnum.NOTIFY);
        return undefined;
      }

      return searchTerms.map(toUrl);
    },
  };

  return ret;
};

export const getMenuItems = <IdT, EntityIdT>(
  context: Context,
  searchTermsGetter: ItemInfoGetter<IdT, EntityIdT>
): ContextMenuItem<IdT, EntityIdT>[] => {
  return context.getSearchItems().map(item => toMenuItem(context, searchTermsGetter, {
    id: item.name,
    title: item.name,
    icon: item.icon || 'external',
    source: item.source || 'auto',
    toUrl: searchTerm => toItemUrl(item, searchTerm),
  }));
};
