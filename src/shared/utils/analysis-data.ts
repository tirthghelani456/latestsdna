// Probe Analysis
export const probeFilterProperties = [
  {
    label: 'File Name',
    name: 'fileName',
    type: 'string'
  },
  {
    label: 'File Path',
    name: 'filePath',
    type: 'string'
  },
  {
    label: 'Overall Status',
    name: 'overAllStatus',
    type: 'string'
  },
  {
    label: 'Hash Check Status',
    name: 'hashCheckStatus',
    type: 'string'
  },
  {
    label: 'HASH Value',
    name: 'hashValue',
    type: 'string'
  },
  {
    label: 'Hash Check Description',
    name: 'hashCheckDescription',
    type: 'string'
  },
  {
    label: 'M-DATA Probe Status',
    name: 'mDataProbeStatus',
    type: 'string'
  },
  {
    label: 'M-DATA Probe Description',
    name: 'mDataProbeDescription',
    type: 'string'
  },
  {
    label: 'Size',
    name: 'size',
    type: 'number'
  },
  {
    label: 'File Extension',
    name: 'fileExtension',
    type: 'string'
  },
  {
    label: 'Modified Date',
    name: 'modTime',
    type: 'date'
  },
];
// Duplication Analysis
export const duplicationFilterProperties = [
  {
    label: 'Checksum',
    name: 'checkSum',
    type: 'string'
  },
  {
    label: 'Source Path',
    name: 'fullSourcePath',
    type: 'string'
  },
  {
    label: 'No. of Instances',
    name: 'instances',
    type: 'number'
  },
  {
    label: 'Modified Date',
    name: 'modTime',
    type: 'date'
  },
  {
    label: 'File Name',
    name: 'fileName',
    type: 'string'
  },
  {
    label: 'Clip Name',
    name: 'clipName',
    type: 'string'
  },
  {
    label: 'Size',
    name: 'fileSizeBytes',
    type: 'number'
  },
  {
    label: 'Group Size',
    name: 'totalSize',
    type: 'number'
  },
];
// Storage Analysis
export const operatorsKey = {
  equal: 'eq',
  notEqual: 'ne',
  contains: 'contains',
  notContains: 'notContains',
  startsWith: 'startsWith',
  endsWith: 'endsWith',
  greaterThan: 'gt',
  lessThan: 'lt',
  isAfter: 'gt',
  isBefore: 'lt',
  success: '',
  warning: '',
  failed: '',
  disabledStatus: '',
  neverStarted: '',
  // isBlank: 'exists',
  // isPresent: 'exists',
};

export const storageNumberKeys = [
  'sdnaSourceDepth', 'filesCount', 'filesSize', 'datecreatedLessThan1wkCount',
  'datecreated1wkTo1moCount', 'datecreated1moTo6moCount',
  'datecreated6moTo1yrCount', 'datecreatedMoreThan1yrCount',
  'sdnaExtension1Files',
  'sdnaExtension2Files', 'sdnaExtension3Files',
  'sdnaExtension4Files', 'sdnaExtensionOtherFiles'
];

export const legends = {
  age: [
    {
      label: '< 1 wk',
      color: '#E7E34E',
      apiLabel: 'lessThan1Wk'
    },
    {
      label: '> 1 wk to 1 mo',
      color: '#EE9A3A',
      apiLabel: '1WkTo1Mo'
    },
    {
      label: '> 1 mo to 6 mo',
      color: '#EA7369',
      apiLabel: '1MoTo6Mo'
    },
    {
      label: '> 6 mo to 1 yr',
      color: '#19AADE',
      apiLabel: '6MoTo1Yr'
    },
    {
      label: '> 1 yr',
      color: '#AF4BCE',
      apiLabel: 'moreThan1Yr'
    }
  ],
  range: [
    {
      label: '< 500 kb',
      color: '#6500CB',
      apiLabel: 'lessThan500kb'
    },
    {
      label: '> 500 kb to 1 mb',
      color: '#C54A77',
      apiLabel: '500KbTo1Mb'
    },
    {
      label: '> 1 mb to 10 mb',
      color: '#19AADE',
      apiLabel: '1MbTo10Mb'
    },
    {
      label: '> 10 mb to 100 mb',
      color: '#25764E',
      apiLabel: '10MbTo100Mb'
    },
    {
      label: '> 100 mb to 500 mb',
      color: '#EA7369',
      apiLabel: '100MbTo500Mb'
    },
    {
      label: '> 500 mb to 1 gb',
      color: '#AF4BCE',
      apiLabel: '500MbTo1Gb'
    },
    {
      label: '> 1 gb to 10 gb',
      color: '#EE9A3A',
      apiLabel: '1GbTo10Gb'
    },
    {
      label: '> 10 gb to 20 gb',
      color: '#1BD4D4',
      apiLabel: '10GbTo20Gb'
    },
    {
      label: '> 20 gb',
      color: '#E7E34E',
      apiLabel: 'moreThan20Gb'
    }
  ],
  extension: [
    {
      label: 'ext 1',
      color: '#4A3EDA',
      apiLabel: 'extension1Ext'
    },
    {
      label: 'ext 2',
      color: '#C576E6',
      apiLabel: 'extension2Ext'
    },
    {
      label: 'ext 3',
      color: '#8B1BA7',
      apiLabel: 'extension3Ext'
    },
    {
      label: 'ext 4',
      color: '#8E7BDA',
      apiLabel: 'extension4Ext'
    },
    {
      label: 'mp4',
      color: '#4A3EDA',
      apiLabel: 'mp4'
    },
    {
      label: 'mov',
      color: '#C576E6',
      apiLabel: 'mov'
    },
    {
      label: 'jpg',
      color: '#8B1BA7',
      apiLabel: 'jpg'
    },
    {
      label: 'other(s)',
      color: '#672ACB',
      apiLabel: 'extensionOtherExt'
    }
  ]
};

export const fileOptionStorage = [
  {
    label: 'All',
    value: 'all'
  },
  {
    label: 'Count',
    value: 'count'
  },
  {
    label: 'File Count',
    value: 'fileCount'
  },
  {
    label: 'File Age Count',
    value: 'fileAgeCount'
  },
  {
    label: 'File Range Count',
    value: 'fileRangeCount'
  }, {
    label: 'File Extension Count',
    value: 'fileExtensionCount'
  }, {
    label: 'Size',
    value: 'size'
  },
  {
    label: 'File Size',
    value: 'fileSize'
  },
  {
    label: 'File Age Size',
    value: 'fileAgeSize'
  },
  {
    label: 'File Range Size',
    value: 'fileRangeSize'
  },
  {
    label: 'File Extension Size',
    value: 'fileExtensionSize'
  },
];

export const storageFilterProperties = [
  {
    label: 'Path',
    name: 'sdnaSourcePath',
    type: 'string'
  },
  {
    label: 'File Count',
    name: 'filesCount',
    type: 'number'
  },
  {
    label: 'File Size',
    name: 'filesSize',
    type: 'number'
  },
  {
    label: '< 1 Week Count',
    name: 'datecreatedLessThan1wkCount',
    type: 'number'
  },
  {
    label: '< 1 Wk Size',
    name: 'datecreatedLessThan1wkSize',
    type: 'number'
  },
  {
    label: '1 Wk - 1 Mo Count',
    name: 'datecreated1wkTo1moCount',
    type: 'number'
  },
  {
    label: '1 Wk - 1 Mo Size',
    name: 'datecreated1wkTo1moSize',
    type: 'number'
  },
  {
    label: '1 Mo - 6 Mo Count',
    name: 'datecreated1moTo6moCount',
    type: 'number'
  },
  {
    label: '1 Mo - 6 Mo Size',
    name: 'datecreated1moTo6moSize',
    type: 'number'
  },
  {
    label: '6 Mo - 1 Yr Count',
    name: 'datecreated6moTo1yrCount',
    type: 'number'
  },
  {
    label: '6 Mo - 1 Yr Size',
    name: 'datecreated6moTo1yrSize',
    type: 'number'
  },
  {
    label: '> 1 Yr Count',
    name: 'datecreatedMoreThan1yrCount',
    type: 'number'
  },
  {
    label: '> 1 Yr Size',
    name: 'datecreatedMoreThan1yrSize',
    type: 'number'
  },
  {
    label: 'File Ext 1',
    name: 'sdnaExtension1Ext',
    type: 'string'
  },
  {
    label: 'File Ext 1 Count',
    name: 'sdnaExtension1Files',
    type: 'number'
  },
  {
    label: 'File Ext 1 Size',
    name: 'sdnaExtension1Size',
    type: 'number'
  },
  {
    label: 'File Ext 2',
    name: 'sdnaExtension2Ext',
    type: 'string'
  },
  {
    label: 'File Ext 2 Count',
    name: 'sdnaExtension2Files',
    type: 'number'
  },
  {
    label: 'File Ext 2 Size',
    name: 'sdnaExtension2Size',
    type: 'number'
  },
  {
    label: 'File Ext 3',
    name: 'sdnaExtension3Ext',
    type: 'string'
  },
  {
    label: 'File Ext 3 Count',
    name: 'sdnaExtension3Files',
    type: 'number'
  },
  {
    label: 'File Ext 3 Size',
    name: 'sdnaExtension3Size',
    type: 'number'
  },
  {
    label: 'File Ext 4',
    name: 'sdnaExtension4Ext',
    type: 'string'
  },
  {
    label: 'File Ext 4 Count',
    name: 'sdnaExtension4Files',
    type: 'number'
  },
  {
    label: 'File Ext 4 Size',
    name: 'sdnaExtension4Size',
    type: 'number'
  },
  {
    label: 'File Ext Others',
    name: 'sdnaExtensionOtherExt',
    type: 'string'
  },
  {
    label: 'File Ext Others Count',
    name: 'sdnaExtensionOtherFiles',
    type: 'number'
  },
  {
    label: 'File Ext Others Size',
    name: 'sdnaExtensionOtherSize',
    type: 'number'
  }
];
