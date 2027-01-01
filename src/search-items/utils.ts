
const extrawords = [ 
  'multisubs', 'multi', 'dvdrip', 'dvdr', 'real proper', 'proper', 'ultimate directors cut', 'directors cut', 'dircut', 'x264', 'x265', 'pal', 'complete', 'limited', 'ntsc', 'bd25',
  'bd50', 'bdr', 'bd9', 'retail', 'bluray', 'nordic', '720p', '1080p', 'read nfo', 'dts', 'hdtv', 'pdtv', 'hddvd', 'repack', 'internal', 'custom', 'subbed', 'unrated', 'recut',
  'extended', 'dts51', 'finsub', 'swesub', 'dksub', 'nosub', 'remastered', '2disc', 'rf', 'fi', 'swe', 'stv', 'r5', 'festival', 'anniversary edition', 'bdrip', 'ac3', 'xvid',
  'ws', 'int' 
];

// Episode/season markers are unambiguous release boundaries (a bare year is not:
// it may be the title itself, e.g. a title that is a number or ends with one)
const episodeReg = /(s[0-9][0-9]?(e|d)[0-9][0-9]?)|(season[.\s]?[0-9][0-9]?)/gi;

export const cleanTitle = (searchTerm: string) => {
  let ret = searchTerm.toLocaleLowerCase();

  // Drop everything after the last closing bracket (release group, "by X", etc.)
  {
    const lastClose = Math.max(ret.lastIndexOf(']'), ret.lastIndexOf(')'), ret.lastIndexOf('}'));
    if (lastClose !== -1) {
      ret = ret.substring(0, lastClose + 1);
    }
  }

  // Remove bracketed/parenthesized release tags, e.g. (2002) [1080p Blu-Ray x264]
  ret = ret.replace(/[\[({][^\])}]*[\])}]/g, ' ');

  // A dash surrounded by spaces is a title separator ("123 - Some Title"), not a group
  ret = ret.replace(/\s+-\s+/g, ' ');

  // Remove the trailing scene group name (e.g. "...x264-GROUP"), but keep dashes
  // that are part of a word ("Foo-Bar") by requiring a release tag before the dash
  {
    const pos = ret.lastIndexOf('-');
    if (pos > 0 && pos < ret.length - 1) {
      const beforeToken = ret.substring(0, pos).split(/[\s.]/).pop() || '';
      const afterToken = ret.substring(pos + 1).trim();
      const isSceneTag = /\d/.test(beforeToken) || extrawords.includes(beforeToken);
      if (isSceneTag && afterToken.length > 0 && !/\s/.test(afterToken)) {
        ret = ret.substring(0, pos);
      }
    }
  }

  // Replace separator chars with spaces
  ret = ret.replace(/\.|_/g, ' ');


  // Remove words after an episode/season marker (bare years are kept as title)
  {
    const match = ret.match(episodeReg);
    if (match) {
      const lastMatch = match.pop()!;
      ret = ret.substring(0, ret.lastIndexOf(lastMatch) - 1);
    }
  }

  // Remove extra words
  ret += ' ';
  for (const extraWord of extrawords) {
    ret = ret.replace(` ${extraWord} `, ' ');
  }

  // Collapse repeated whitespace and trim
  return ret.replace(/\s+/g, ' ').trim();
}


export const isDirectoryPath = (fullPath: string): boolean => {
  return fullPath ? !!fullPath.match(/[\\\/]$/) : false;
};

export const getParentPath = (fullPath: string): string => {
  if (isDirectoryPath(fullPath)) {
    return fullPath.replace(/[^\\\/]+[\\\/]$/, '');
  }

  return getFilePath(fullPath);
};

export const getLastDirectory = (fullPath: string): string => {
  const path = isDirectoryPath(fullPath) ? fullPath : getParentPath(fullPath);
  const result = path.match(/([^\\\/]+)[\\\/]$/);
  return result ? result[1] : fullPath;
};

export const getFilePath = (fullPath: string): string => {
  return fullPath.replace(/[^\\\/]*$/, '');
};

const fileExtensionReg = /\.[0-9a-z]{1,4}$/i;

export const removeFileExtension = (name: string): string => {
  return name.replace(fileExtensionReg, '');
};

// Last path segment (file or directory name) without any trailing extension
export const getFileName = (fullPath: string): string => {
  const name = fullPath.replace(/[\\\/]+$/, '').replace(/^.*[\\\/]/, '');
  return removeFileExtension(name);
};

const subDirReg = /^(((DVD|CD|DIS(K|C)).?([0-9](0-9)?))|Sample|Cover(s)?|.{0,5}Sub(s)?)$/i;

// A file/subdirectory name that carries no meaningful title (sample, cd1, subs...)
export const isJunkName = (name: string): boolean => {
  return name.search(subDirReg) !== -1;
};

// A season folder that doesn't carry the title, possibly followed by bracketed tags: "Season 1", "S01", "Temporada 2 [1080p]"
const seasonDirReg = /^(season|temporada|s)[\s._-]*[0-9]{1,4}(\s*[\[(].*)?$/i;

// Untouched name of an item, with "/" as the separator: "<parent>/<file>" for files, "<directory>" for directories.
// More levels are included while the topmost directory has no meaningful title (season or junk folder).
export const getRawName = (path: string, isDirectory: boolean, separator: string): string => {
  const segments = path.split(separator).filter((segment, i) => segment && !(i === 0 && /^[a-z]:$/i.test(segment)));

  let start = Math.max(segments.length - (isDirectory ? 1 : 2), 0);
  while (start > 0 && (isJunkName(segments[start]) || seasonDirReg.test(segments[start]))) {
    start--;
  }

  return segments.slice(start).join('/');
};

// Parse the last meaningful name from a directory path
export const getDirectoryPathName = (directoryPath: string, separator: string) => {
  if (directoryPath.length < 3) {
    return directoryPath;
  }

  // Get the directory to search for
  let i = directoryPath.length - 2;
  let j = 0;
  for (;;) {
    j = directoryPath.substring(0, i).lastIndexOf(separator);
    if (j === -1) {
      j = 0;
      break;
    }

    const directory = directoryPath.substring(j + 1, i + 1);
    if (directory.search(subDirReg) === -1) {
      j++;
      break;
    }

    i = j - 1;
  }

  return directoryPath.substring(j, i + 1);
};

export const ADC_PATH_SEPARATOR = '/';
