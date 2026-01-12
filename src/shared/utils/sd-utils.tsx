/* eslint-disable no-param-reassign */
const strToArrObj = (str: string, keys: Array<string> = [], splitBy: string = ',', subSplitBy: string = ':'): Array<object> | null => {
  if (!str) {
    return null;
  }

  return str.split(splitBy).map((subStr) => subStr.split(subSplitBy).reduce((obj, val, index) => ({ ...obj, [keys[index]]: val.trim() }), {}));
};

const strToArrOfObjSingleKey = (str: string, splitBy: string = ',', key: string = 'name'): Array<object> | null => (str ? str.split(splitBy)?.filter((e) => e).map((val) => ({ [key]: val?.trim() })) : null);

const arrObjToStr = (arr: Array<Object> = [], joinBy: string = ',', subJoinBy: string = ':'): string | null => {
  if (arr.length === 0) {
    return null;
  }

  return arr.map((val: any) => Object.values(val).join(subJoinBy)).join(joinBy);
};

const timeZoneAbbreviated = () => {
  const { 1: tz } = new Date().toString().match(/\((.+)\)/);

  if (tz.includes(' ')) {
    return tz
      .split(' ')
      .map(([first]) => first)
      .join('');
  }
  return tz;
};

const formatBytesForTransfered = (bytes, decimals = 2) => {
  if (!+bytes) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / (k ** i)).toFixed(dm))} ${sizes[i]}`;
};

const formatBytesForBandwidth = (bytes, decimals = 2) => {
  if (!+bytes) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bits/s', 'KBits/s', 'MBits/s', 'GBits/s', 'TBits/s', 'PBits/s', 'EBits/s', 'ZBits/s', 'YBits/s'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat(((bytes * 8) / (k ** i)).toFixed(dm))} ${sizes[i]}`;
};

export const SdUtils = { strToArrObj, strToArrOfObjSingleKey, arrObjToStr, timeZoneAbbreviated, formatBytesForTransfered, formatBytesForBandwidth };
