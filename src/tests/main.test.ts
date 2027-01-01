import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import { addContextMenuItems } from 'airdcpp-apisocket';

import Extension from 'src/main';
import { SettingDefinitions } from 'src/settings';
import { MockLogger } from './helpers';


jest.mock('airdcpp-apisocket', () => ({ addContextMenuItems: jest.fn() }));

const MENU_COUNT = 5;
const SEARCH_ITEMS = [{ name: 'Stored site', url: 'http://site/', clean: true }];

describe('Extension', () => {
  const addMock = addContextMenuItems as jest.Mock;
  const removeMenu = jest.fn();
  let configPath: string;

  beforeEach(() => {
    jest.clearAllMocks();
    addMock.mockResolvedValue(removeMenu);

    // Config saved by a version without the Pumbarr setting
    configPath = mkdtempSync(join(tmpdir(), 'search-sites-')) + '/';
    writeFileSync(configPath + 'config.json', JSON.stringify({ version: 1, settings: { search_items: SEARCH_ITEMS } }));
  });

  afterEach(() => {
    rmSync(configPath, { recursive: true });
  });

  // Starts the extension and returns a function for changing settings in the application
  const start = async () => {
    const values: any = Object.fromEntries(SettingDefinitions.map(({ key, default_value }) => [key, default_value]));
    let onUpdated: (values: object) => void;

    const warn = jest.fn();
    const socket: any = {
      logger: { ...MockLogger, warn },
      post: async () => {},
      patch: async (_: string, data: object) => { Object.assign(values, data); },
      get: async () => ({ ...values }),
      addListener: (_: string, _event: string, callback: typeof onUpdated) => { onUpdated = callback; },
    };

    const extension: any = { name: 'mock-extension', configPath };
    Extension(socket, extension);
    await extension.onStart({ system_info: { path_separator: '/' } });

    const update = async (updated: object) => {
      addMock.mockClear();
      onUpdated(updated);
      await new Promise(resolve => setTimeout(resolve, 20));
    };

    return { update, warn };
  };

  const getMenuTitles = () => addMock.mock.calls.map(([ , items ]) => items.map((item: any) => item.title));
  const allMenus = (titles: string[]) => Array(MENU_COUNT).fill(titles);

  test('stored settings keep working without the Pumbarr setting', async () => {
    const { warn } = await start();
    expect(getMenuTitles()).toEqual(allMenus(['Stored site']));
    expect(warn).not.toHaveBeenCalled();
  });

  test('the Pumbarr item comes and goes with the setting', async () => {
    const { update } = await start();

    await update({ pumbarr_url: 'http://pumbarr.test/' });
    expect(removeMenu).toHaveBeenCalledTimes(MENU_COUNT);
    expect(getMenuTitles()).toEqual(allMenus(['Pumbarr', 'Stored site']));

    await update({ pumbarr_url: '' });
    expect(getMenuTitles()).toEqual(allMenus(['Stored site']));
  });

  // The Web UI shows the only item of an extension directly in the menu, without a submenu
  test.each([[[]], [null]])('Pumbarr is the only item when there are no search items (%j)', async (searchItems) => {
    const { update } = await start();

    await update({ pumbarr_url: 'http://pumbarr.test', search_items: searchItems });
    expect(getMenuTitles()).toEqual(allMenus(['Pumbarr']));
  });

  test('the list of search items can be saved empty', () => {
    expect(SettingDefinitions.find(({ key }) => key === 'search_items')).toMatchObject({ optional: true });
  });

  test('an invalid address shows no item and warns once', async () => {
    const { update, warn } = await start();

    await update({ pumbarr_url: 'pumbarr.test' });
    expect(getMenuTitles()).toEqual(allMenus(['Stored site']));
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
