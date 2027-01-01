import { ContextMenuItem, Logger } from 'airdcpp-apisocket';
import { Context, ItemInfoGetter } from '../types';
import { toMenuItem } from './menuItem';


// Returns the address without trailing slashes, or null if Pumbarr isn't in use
export const parsePumbarrUrl = (value: string | null | undefined, logger: Logger): string | null => {
  const url = (value || '').trim().replace(/\/+$/, '');
  if (!url) {
    return null;
  }

  if (!/^https?:\/\/[^\s\/]\S*$/i.test(url)) {
    logger.warn('The Pumbarr address is not a valid http(s) address, the menu item will not be shown');
    return null;
  }

  return url;
};

// Pumbarr does all the cleaning itself, the name must be sent untouched
export const getPumbarrMenuItems = <IdT, EntityIdT>(
  context: Context,
  nameGetter: ItemInfoGetter<IdT, EntityIdT>,
  pumbarrUrl: string | null,
): ContextMenuItem<IdT, EntityIdT>[] => {
  if (!pumbarrUrl) {
    return [];
  }

  return [
    toMenuItem(context, nameGetter, {
      id: 'pumbarr_url', // Search items use their name as the ID, avoid conflicts
      title: 'Pumbarr',
      icon: 'film',
      source: 'raw',
      toUrl: name => `${pumbarrUrl}/search?name=${encodeURIComponent(name)}`,
    }),
  ];
};
