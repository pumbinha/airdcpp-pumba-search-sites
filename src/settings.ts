
export const SettingDefinitions = [
  {
    key: 'enable_queue_menu',
    title: 'Show in queue bundle context menu',
    default_value: true,
    type: 'boolean'
  }, {
    key: 'enable_search_menu',
    title: 'Show in search result context menu',
    default_value: true,
    type: 'boolean'
  }, {
    key: 'enable_filelist_menu',
    title: 'Show in filelist item context menu',
    default_value: true,
    type: 'boolean'
  }, {
    key: 'enable_message_highlight_menu',
    title: 'Show in message highlight context menu',
    default_value: true,
    type: 'boolean'
  }, {
    key: 'pumbarr_url',
    title: 'Pumbarr address',
    default_value: '',
    type: 'string',
    optional: true,
    help: 'Address of your Pumbarr, e.g. http://192.168.1.10:8787. When set, the menus start with a "Pumbarr" item that opens the selected film or series there. Leave empty to hide it.',
  }, {
    key: 'search_items',
    title: 'Search items',
    optional: true,
    type: 'list',
    help: 'Can be left empty. When the Pumbarr address is set and there are no search items, "Pumbarr" is shown directly in the context menu, without a submenu.',
    item_type: 'struct',
    definitions: [
      {
        key: 'name',
        title: 'Name',
        default_value: '',
        type: 'string',
      }, {
        key: 'clean',
        title: 'Attempt to clean extra words and separators from the search string',
        default_value: true,
        type: 'boolean',
      }, {
        key: 'source',
        title: 'Search term source',
        default_value: 'auto',
        type: 'string',
        help: 'Which part of a selected file to use as the search term. "Automatic" uses the file name for loose files and the release directory for grouped files (e.g. files inside a Sample/Subs folder).',
        options: [
          { id: 'auto', name: 'Automatic (file name, or release directory)' },
          { id: 'file', name: 'File name' },
          { id: 'directory', name: 'Directory name' },
        ],
      }, {
        key: 'url',
        title: 'URL',
        default_value: '',
        type: 'string',
        help: `Search string will be put at the end of the URL, unless there's {{searchString}} variable in the URL`,
      }, {
        key: 'icon',
        title: 'Icon',
        type: 'string',
        help: 'Icon names from https://semantic-ui.com/elements/icon.html can be shown in the Web UI',
        optional: true,
      },
    ],
    default_value: [
      {
        name: 'Google (full name)',
        url: 'https://www.google.com/search?q=',
        icon: 'google',
        clean: false,
      }, {
        name: 'Google (title)',
        icon: 'google',
        url: 'https://www.google.com/search?q=',
        clean: true,
      }, {
        name: 'IMDB',
        icon: 'yellow imdb',
        url: 'https://www.imdb.com/search/title/?title=',
        clean: true,
      }
    ],
  }
];

export const CONFIG_VERSION = 1;