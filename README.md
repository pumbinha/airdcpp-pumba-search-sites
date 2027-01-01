# airdcpp-search-sites [![Node.js CI][build-badge]][build] [![npm package][npm-badge]][npm] [![Coverage][coverage-badge]][coverage]

AirDC++ extension that allows adding context menu items for search results, filelist items, queued bundles and chat message highlights that will search the selected items from selected web sites (e.g. Google, IMDB).

## Using with Pumbarr

Set **Pumbarr address** in the extension settings (e.g. `http://192.168.1.10:8787`). A **Pumbarr** item will appear first in the context menus, before the search items; leave the setting empty to hide it. The address must start with `http://` or `https://` and be reachable from the browser that opens it. There is no need to restart the extension.

To save a click, remove all the **Search items**: when Pumbarr is the only item, the Web UI shows it directly in the context menu instead of inside the **Search sites** submenu.

The item opens `<address>/search?name=<name>`. The name is sent as it is, because Pumbarr does all the cleaning:

| Selected item | Name |
| :--- | :--- |
| File | `Some Movie (2020) [1080p]/Some Movie.mkv` |
| File in a season, sample or similar folder | `Some Show (2020)/Season 1/Ep 01.mkv` |
| Directory | `Some Movie (2020) [1080p]` |
| Season, sample or similar directory | `Some Show (2020)/Season 1` |
| Message highlight | The highlighted text, or the name of the magnet link |

## Search item URLs

The search string is put at the end of the URL, unless the URL contains the `{{searchString}}` variable: `https://example.com/find/{{searchString}}/all`.

## What's new in each version

[Changelog](https://github.com/maksis/airdcpp-search-sites/blob/master/CHANGELOG.md)

## Troubleshooting

Enable extension debug mode from application settings and check the extension error logs (`Settings\extensions\airdcpp-search-sites\logs`) for additional information.

## Development

>### Help wanted

>Pull requests with new validation modules are welcome. When developing new modules, please write tests as well.

This extension is based on the [airdcpp-create-extension](https://github.com/airdcpp-web/airdcpp-create-extension) example project, that provides instructions for AirDC++ extension development.

You may run the tests with `npm run test`.



[build-badge]: https://github.com/maksis/airdcpp-search-sites/actions/workflows/node.js.yml/badge.svg
[build]: https://github.com/maksis/airdcpp-search-sites/actions/workflows/node.js.yml

[npm-badge]: https://img.shields.io/npm/v/airdcpp-search-sites.svg?style=flat-square
[npm]: https://www.npmjs.org/package/airdcpp-search-sites

[coverage-badge]: https://codecov.io/gh/maksis/airdcpp-search-sites/branch/master/graph/badge.svg
[coverage]: https://codecov.io/gh/maksis/airdcpp-search-sites
