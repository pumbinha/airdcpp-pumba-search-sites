import {
  FilelistItemGetter,
  getPumbarrMenuItems,
  HubMessageHighlightItemGetter,
  parsePumbarrUrl,
  PrivateChatMessageHighlightItemGetter,
  QueueBundleItemGetter,
  SearchItemGetter,
} from 'src/search-items';
import { FileItemType, ItemInfoGetter } from 'src/types';

import { itemUrlParser, MockLogger } from './helpers';
import { getMockContext, MockContextOptions } from './mock-context';


const BASE = 'http://pumbarr.test';

const getPumbarrUrls = async <IdT, EntityIdT>(
  infoGetter: ItemInfoGetter<IdT, EntityIdT>,
  selectedIds: IdT[],
  entityId: EntityIdT,
  api: MockContextOptions['api'] = {},
) => {
  const [ item ] = getPumbarrMenuItems(getMockContext({ api }), infoGetter, BASE);
  return itemUrlParser(selectedIds, entityId)(item);
};

const getSearchResultUrl = async (path: string, type: FileItemType['id']) => {
  const urls = await getPumbarrUrls(SearchItemGetter, ['mock-id'], 1, {
    getGroupedSearchResult: () => Promise.resolve({ id: 'mock-id', path, type: { id: type } as FileItemType }),
  });

  return urls![0];
};

const getBundleUrl = async (target: string, type: FileItemType['id']) => {
  const urls = await getPumbarrUrls(QueueBundleItemGetter, [1], '', {
    getBundle: () => Promise.resolve({ id: 1, target, type: { id: type } as FileItemType }),
  });

  return urls![0];
};

const toUrl = (name: string) => `${BASE}/search?name=${encodeURIComponent(name)}`;

describe('Pumbarr address', () => {
  test.each([
    'http://pumbarr.test',
    'http://pumbarr.test/',
    '  http://pumbarr.test//  ',
  ])('accepts %p', value => {
    expect(parsePumbarrUrl(value, MockLogger)).toBe(BASE);
  });

  test('keeps the port and the path', () => {
    expect(parsePumbarrUrl('https://pumbarr.test:8787/app/', MockLogger)).toBe('https://pumbarr.test:8787/app');
  });

  test.each(['', '   ', null, undefined])('is not in use with %p', value => {
    const warn = jest.fn();
    expect(parsePumbarrUrl(value, { ...MockLogger, warn })).toBeNull();
    expect(warn).not.toHaveBeenCalled();
  });

  test.each(['pumbarr.test:8787', 'ftp://pumbarr.test', 'javascript:alert(1)', 'http://', 'http://pumbarr test'])('warns about %p', value => {
    const warn = jest.fn();
    expect(parsePumbarrUrl(value, { ...MockLogger, warn })).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
  });

  test('no menu item without an address', () => {
    expect(getPumbarrMenuItems(getMockContext(), SearchItemGetter, null)).toEqual([]);
  });
});

describe('Pumbarr name', () => {
  test.each([
    ['/movies/Some Movie [2020].mkv', 'movies/Some Movie [2020].mkv'],
    ['/movies/Some.Movie.2020.1080p-GRP/grp-movie.mkv', 'Some.Movie.2020.1080p-GRP/grp-movie.mkv'],
    ['/tv/Show (2020)/Season 1/Ep 01.mkv', 'Show (2020)/Season 1/Ep 01.mkv'],
    ['/tv/Show (2020)/Season 1/Subs/Ep 01.srt', 'Show (2020)/Season 1/Subs/Ep 01.srt'],
    ['/tv/Show (2020)/Temporada 2/Ep 01.mkv', 'Show (2020)/Temporada 2/Ep 01.mkv'],
    ['/tv/Show (2020)/Temporada 2 [1080p]/Ep 01.mkv', 'Show (2020)/Temporada 2 [1080p]/Ep 01.mkv'],
    ['/tv/Show (2020)/S01/Ep 01.mkv', 'Show (2020)/S01/Ep 01.mkv'],
    ['/tv/Show.S01.1080p-GRP/Ep 01.mkv', 'Show.S01.1080p-GRP/Ep 01.mkv'],
    ['/dl/Some.Movie.2020-GRP/Sample/sample.mkv', 'Some.Movie.2020-GRP/Sample/sample.mkv'],
    ['/Season 1/Ep 01.mkv', 'Season 1/Ep 01.mkv'],
    ['/Some Movie.mkv', 'Some Movie.mkv'],
    ['Some Movie.mkv', 'Some Movie.mkv'],
  ])('file %p', async (path, name) => {
    expect(await getSearchResultUrl(path, 'file')).toBe(toUrl(name));
  });

  test.each([
    ['/movies/Some Movie (2020) [1080p]/', 'Some Movie (2020) [1080p]'],
    ['/tv/Show (2020)/Season 1/', 'Show (2020)/Season 1'],
    ['/dl/Some.Movie.2020-GRP/CD1/', 'Some.Movie.2020-GRP/CD1'],
    ['/Season 1/', 'Season 1'],
  ])('directory %p', async (path, name) => {
    expect(await getSearchResultUrl(path, 'directory')).toBe(toUrl(name));
  });

  test('queue bundles use / whatever the separator of the system is', async () => {
    expect(await getBundleUrl('C:\\Downloads\\Show (2020)\\Season 1\\Ep 01.mkv', 'file')).toBe(toUrl('Show (2020)/Season 1/Ep 01.mkv'));
    expect(await getBundleUrl('C:\\Downloads\\Some Movie (2020)\\', 'directory')).toBe(toUrl('Some Movie (2020)'));
    expect(await getBundleUrl('C:\\Some Movie.mkv', 'file')).toBe(toUrl('Some Movie.mkv'));
  });

  test('filelist items', async () => {
    expect(await getPumbarrUrls(FilelistItemGetter, [1], 'mock-filelist-id'))
      .toEqual([toUrl('Mock.Filelist.Directory.s02e04-TEST/DISK1')]);
  });

  test('message highlights', async () => {
    expect(await getPumbarrUrls(HubMessageHighlightItemGetter, [1], 4)).toEqual([toUrl('mock+magnet+file.log')]);
    expect(await getPumbarrUrls(PrivateChatMessageHighlightItemGetter, [1], 'mock-chat-id'))
      .toEqual([toUrl('Mock.Highlight.Text.Internal-TEST')]);
  });

  test('the name is fully encoded', async () => {
    expect(await getSearchResultUrl('/movies/This & That? #1 (2020).mkv', 'file'))
      .toBe(`${BASE}/search?name=movies%2FThis%20%26%20That%3F%20%231%20(2020).mkv`);
  });
});
