import { CardOption } from 'src/components/options/option-menu-cards';

export const JobOptionsMenus: CardOption[] = [
  {
    header: 'Delete & Skips',
    isShowOption: true,
    options: [
      {
        subHeader: 'Delete Source',
        isEnabled: false,
        isShowOption: true
      },
      {
        subHeader: 'Skip, if Exists on Target',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Mirror Deletes',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Skip Duplicates',
        isEnabled: true,
        isShowOption: true
      }
    ]
  },
  {
    header: 'Filters & Policies',
    isShowOption: true,
    options: [
      {
        subHeader: 'Filters',
        isEnabled: true,
        isShowOption: true,
      },
      {
        subHeader: 'Policies',
        isEnabled: true,
        isShowOption: true
      }
    ]
  },
  {
    header: 'Logging & Notification',
    isShowOption: true,
    options: [
      {
        subHeader: 'Allow Log Cleanup',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Email Notification',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Logging',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Scripting',
        isEnabled: true,
        isShowOption: true
      }
    ],
  },
  {
    header: 'Performance',
    isShowOption: true,
    options: [
      {
        subHeader: 'Bandwidth Limit',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Multi-Streaming',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Object Extents',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Object Retrieval Priority',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Transfer Block Size',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Copy to Temp File',
        isEnabled: true,
        isShowOption: true
      }
    ],
  },
  {
    header: 'Permissions',
    isShowOption: true,
    options: [
      {
        subHeader: 'Preserve Permissions',
        isEnabled: false,
        isShowOption: true
      },
      {
        subHeader: 'Local Machine User',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'DNAfabric Ownership',
        isEnabled: true,
        isShowOption: true
      }
    ],
  },
  {
    header: 'Frame.IO Proxy & Workflows',
    isShowOption: true,
    options: [
      {
        subHeader: 'Upload Frame.IO Proxies',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Download Frame.IO Resolution',
        isEnabled: false,
        isShowOption: true
      }
    ],
  },
  {
    header: 'Snaps, Links & Stubs',
    isShowOption: true,
    options: [
      {
        subHeader: 'Create Soft/Hard Links',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Local Machine User',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'DNAfabric Ownership',
        isEnabled: false,
        isShowOption: true
      }
    ],
  },
  {
    header: 'Verification & Probe',
    isShowOption: true,
    options: [
      {
        subHeader: 'Compute Checksum',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Probe Percentage',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Target Verification Percentage',
        isEnabled: false,
        isShowOption: true
      },
      {
        subHeader: 'Source Target FS Verification',
        isEnabled: false,
        isShowOption: true
      }
    ],
  },
  {
    header: 'Volume Management',
    isShowOption: true,
    options: [
      {
        subHeader: 'Check Target Mounted',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Nexis Workspace Matching',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Set Object Tier',
        isEnabled: false,
        isShowOption: true
      }
    ],
  },
  {
    header: 'Data Store & Transfer Quotas',
    isShowOption: true,
    options: [
      {
        subHeader: 'Data Write Quotas',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Data Read Quotas',
        isEnabled: false,
        isShowOption: true
      },
      {
        subHeader: 'File Count Write Quotas',
        isEnabled: false,
        isShowOption: true
      },
      {
        subHeader: 'File Count Read Quotas',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Source Files Scan Count Quotas',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'AWS Data Retrievals',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Azure Data Retrievals',
        isEnabled: true,
        isShowOption: true
      },
    ],
  },
  {
    header: 'FS Intelliscan',
    isShowOption: true,
    options: [
      {
        subHeader: 'ZFS Intelliscan',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Isilon Intelliscan',
        isEnabled: true,
        isShowOption: true
      },
      {
        subHeader: 'Qumulo Intelliscan',
        isEnabled: false,
        isShowOption: true
      },
      {
        subHeader: 'StorNext Intelliscan',
        isEnabled: true,
        isShowOption: true
      }
    ],
  },
];
