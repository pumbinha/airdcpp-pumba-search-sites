
// Which part of a selected item to use as the search term when a file is selected
export type SearchSource = 'auto' | 'file' | 'directory';

// 'raw' is not offered in the settings: the untouched name with its parent directory, for Pumbarr
export type NameSource = SearchSource | 'raw';

export interface SearchItem {
  name: string;
  url: string;
  clean: boolean;
  source?: SearchSource;
  icon?: string;
}
