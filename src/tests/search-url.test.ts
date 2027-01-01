import { PrivateChatMessageHighlightItemGetter } from 'src/search-items';

import { getUrls, itemUrlParser } from './helpers';


const getUrl = async (url: string, clean = false) => {
  const urls = await getUrls(
    PrivateChatMessageHighlightItemGetter,
    itemUrlParser([1], 'mock-private-chat-id'),
    { searchItems: [{ name: 'site', url, clean }] },
  );

  return urls[0]![0];
};

describe('Search item URL', () => {
  test('appends the search string without the variable', async () => {
    expect(await getUrl('http://site/?q=')).toBe('http://site/?q=Mock.Highlight.Text.Internal-TEST');
  });

  test('replaces the variable', async () => {
    expect(await getUrl('http://site/{{searchString}}/all', true)).toBe('http://site/mock%20highlight%20text/all');
  });

  test('replaces every occurrence of the variable', async () => {
    expect(await getUrl('http://site/{{searchString}}?q={{searchString}}', true))
      .toBe('http://site/mock%20highlight%20text?q=mock%20highlight%20text');
  });
});
