/* eslint-disable array-callback-return */
/* eslint-disable no-nested-ternary */
import { Box, Button, CircularProgress, Stack, Typography } from '@material-ui/core';
import { AccountCircle, Folder, Storage } from '@material-ui/icons';
import Grid2 from '@mui/material/Unstable_Grid2';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectApi } from 'src/api/project';
import useToast from 'src/hooks/use-toast';
import { SdBorderGrid2 } from 'src/shared/components/sd-border-grid-2';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { getLabel } from 'src/shared/utils/commonFunctions';
// import { CompressionLevelsConstant } from 'src/shared/constants/compression-levels-constant';
import { SdUtils } from 'src/shared/utils/sd-utils';

export const analysisTypes = {
  checksum: 'Checksum',
  'fuzzy-file-name': 'Fuzzy File Name',
  'fuzzy-clip-name': 'Fuzzy Clip Name'
};
interface IConfirmationStep {
  defaultData: any;
  backStep: any;
}

export const ConfirmationStep = (props: IConfirmationStep) => {
  const { defaultData, backStep } = props;
  const navigate = useNavigate();
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [tapeSerial, setTapeSerial] = useState([]);
  const tempStorage = [];
  const [showJsonPyload, setShowJsonPayload] = useState(false);

  const getPathMappingConfirmationStr = () => {
    const { stripPath, keepTop, pathLabel } = defaultData;
    if (!stripPath && !keepTop) return '---';
    const sb = [];
    if (stripPath) sb.push('strip source path');
    if (keepTop) sb.push('keep top level directory');
    if (pathLabel !== '') {
      sb.push(`keep last directory with media label "${pathLabel}"`);
    }
    const res = sb.join(' and ');
    return `${res.charAt(0).toUpperCase()}${res.substring(1)}`;
  };

  useEffect(() => {
    defaultData?.availableTapes?.map((item) => {
      tempStorage?.push({ id: item?.id, value: item?.serial });
      setTapeSerial(tempStorage);
    });
  }, [defaultData?.availableTapes]);

  const getSchedulingConfirmationStr = () => {
    const {
      scheduleType,
      daysOfWeek,
      interval,
      dailyStartTime,
      dailyStopTime,
      weeklyStartTime,
      weeklyStopTime,
    } = defaultData;

    if (scheduleType === 'Manual') return 'Manual, No scheduling';
    if (scheduleType === 'Interval') return `Run every ${interval} minutes`;

    const startTime = scheduleType === 'Weekly' ? weeklyStartTime : dailyStartTime;
    const stopTime = scheduleType === 'Weekly' ? weeklyStopTime : dailyStopTime;

    const dowStr = scheduleType === 'Weekly' ? daysOfWeek.join(', ') : 'day';

    return `Run every ${dowStr},<br/>Starting at ${startTime} ${stopTime ? `and ending at ${stopTime}` : ''
    }`;
  };

  const getOptionsConfirmationStr = () => {
    const {
      isSnapshots,
      count,
      // isObjectExtents,
      // compressionLevel,
      isStubLinks,
      // isAwsRetrieval,
      // awsRetrievals,
      // isAzureRetrieval,
      // azureRetrievals,
      isDeleteSource,
      isStorageAnalytics,
      probePercentage,
      isVerifyChecksum,
      aiLinkEnabled,
      // isUnpackObject,
    } = defaultData;
    const data = [];

    if ([1].includes(defaultData?.workflowId)) {
      data.push(isSnapshots ? `Snapshots enabled with ${count} copies` : 'Snapshots disabled');
    }

    if ([7].includes(defaultData?.workflowId)) {
      data.push(aiLinkEnabled ? 'AI Link enabled' : 'AI Link disabled');
    }
    // if ([2].includes(defaultData?.workflowId)) {
    //   data.push(isStorageAnalytics ? 'Storage Analytics enabled' : 'Storage Analytics disabled');
    // }
    if ([1, 3, 4, 33].includes(defaultData?.workflowId)) {
      // data.push(isStorageAnalytics ? 'Storage Analytics enabled' : 'Storage Analytics disabled');
      // data.push(
      //   isObjectExtents
      //     ? `Object Extents enabled with ${CompressionLevelsConstant[compressionLevel]} compression`
      //     : 'Object Extents disabled'
      // );

      if ([3, 4].includes(defaultData?.workflowId)) {
        data.push(isStubLinks ? `HTML Stub Links enabled with ${defaultData?.stubLinkPort}` : 'HTML Stub Links disabled');
        data.push((isStubLinks && defaultData?.isCheckedStubRetensionDays) ? `${defaultData?.stubRetensionDays} stub retension days` : '');
      }
      // } else if ([4].includes(defaultData?.workflowId) && defaultData?.sourceConfig?.toLowerCase().includes('aws')) {
      //   data.push(isAwsRetrieval ? `AWS Data Retrievals enabled : <br/> ${awsRetrievals.join(', ')}` : 'AWS Data Retrievals disabled');
      // } else if ([4].includes(defaultData?.workflowId) && defaultData?.sourceConfig?.toLowerCase().includes('azure')) {
      //   data.push(isAzureRetrieval ? `Azure Data Retrievals enabled : ${azureRetrievals.join(', ')}` : 'Azure Data Retrievals disabled');
    } else if ([5, 6].includes(defaultData?.workflowId)) {
      data.push(isDeleteSource ? 'Delete Source enabled' : 'Delete Source disabled');
      // data.push(isStorageAnalytics ? 'Storage Analytics enabled' : 'Storage Analytics disabled');
    } else if ([7, 8].includes(defaultData?.workflowId)) {
      data.push(isStorageAnalytics ? 'Storage Analytics enabled' : 'Storage Analytics disabled');
    } else if ([9].includes(defaultData?.workflowId)) {
      data.push(probePercentage > 0 ? `Probe Percentage is ${probePercentage}%` : '---');
    } else if ([19].includes(defaultData?.workflowId)) {
      data.push(isVerifyChecksum ? 'Verify Checksum enabled' : 'Verify Checkum disabled');
    // } else if ([17].includes(defaultData?.workflowId)) {
    //   data.push(isUnpackObject ? 'Unpack Object Extents set' : 'Unpack Object Extents not set');
    //   data.push(isStorageAnalytics ? 'Storage Analytics enabled' : 'Storage Analytics disabled');
    }

    return data.join(',<br/> ');
  };

  const getPayload = () => {
    const jobOptions = [];
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const timeZone = SdUtils.timeZoneAbbreviated();

    if ([1].includes(defaultData?.workflowId)) {
      jobOptions.push({
        optionName: 'snapshots',
        enabled: defaultData?.isSnapshots,
        optionValue: {
          name: 'count',
          value: defaultData?.count,
        },
      });
    }

    // if ([1, 3, 4, 33].includes(defaultData?.workflowId)) {
    //   jobOptions.push({
    //     optionName: 'extents',
    //     enabled: defaultData?.isObjectExtents,
    //     optionValue: {
    //       name: 'compression',
    //       value: defaultData?.compressionLevel,
    //     },
    //   });
    // }

    if ([3, 4].includes(defaultData?.workflowId)) {
      jobOptions.push({
        optionName: 'create-hyperlink-enabled',
        enabled: defaultData?.isStubLinks,
      },
      {
        optionName: 'create-hyperlink-ip-port',
        enabled: defaultData?.isStubLinks,
        optionValue: {
          name: 'ip-port',
          value: defaultData?.isStubLinks ? defaultData?.stubLinkPort : ''
        }
      },
      {
        optionName: 'stub-link-retention-enabled',
        enabled: defaultData?.isStubLinks ? defaultData?.isCheckedStubRetensionDays : false
      },
      {
        optionName: 'stub-link-retention-days',
        enabled: defaultData?.isStubLinks ? defaultData?.isCheckedStubRetensionDays : false,
        optionValue: {
          name: 'retention-days',
          value: (defaultData?.isStubLinks && defaultData?.isCheckedStubRetensionDays) ? `${defaultData?.stubRetensionDays}` : ''
        }
      });
    }

    // if ([4].includes(defaultData?.workflowId) && defaultData?.sourceConfig?.toLowerCase().includes('aws')) {
    //   jobOptions.push({
    //     optionName: 'aws-data-retrieval',
    //     enabled: defaultData?.isAwsRetrieval,
    //     optionValue: {
    //       name: 'compression',
    //       value: defaultData?.awsRetrievals?.join(', '),
    //     },
    //   });
    // }

    // if ([4].includes(defaultData?.workflowId) && defaultData?.sourceConfig?.toLowerCase().includes('azure')) {
    //   jobOptions.push({
    //     optionName: 'azure-data-retrieval',
    //     enabled: defaultData?.isAzureRetrieval,
    //     optionValue: {
    //       name: 'compression',
    //       value: defaultData?.azureRetrievals?.join(', '),
    //     },
    //   });
    // }

    if ([5, 6].includes(defaultData?.workflowId)) {
      jobOptions.push({
        optionName: 'delete-after-transfer',
        enabled: defaultData?.isDeleteSource,
      });
    }

    if ([7, 8].includes(defaultData?.workflowId)) {
      jobOptions.push({
        optionName: 'isStorageAnalytics',
        enabled: defaultData?.isStorageAnalytics,
      });
    }

    if ([9].includes(defaultData?.workflowId)) {
      jobOptions.push({
        optionName: 'file-system-probe-percentage',
        enabled: defaultData?.probePercentage > 0,
        optionValue: {
          name: 'probePercentage',
          value: defaultData?.probePercentage?.toString(),
        },
      });
    }

    if ([19].includes(defaultData?.workflowId)) {
      jobOptions.push({
        optionName: 'source-target-verify-rsync-checksum',
        enabled: defaultData?.isVerifyChecksum,
      });
    }

    if ([7].includes(defaultData?.workflowId)) {
      jobOptions.push({
        optionName: 'isAILinkEnabled',
        enabled: defaultData?.aiLinkEnabled,
      });
    }

    // if ([17].includes(defaultData?.workflowId)) {
    //   jobOptions.push({
    //     optionName: 'extents',
    //     enabled: defaultData?.isUnpackObject,
    //   });
    // }

    // if ([20].includes(defaultData?.workflowId)) {
    //   jobOptions.push({
    //     optionName: 'delete-after-transfer',
    //     enabled: true,
    //   });
    // }

    const reqBody: any = {
      workflowId: defaultData?.workflowId,
      jobName: defaultData?.jobName,
      dataManagerId: defaultData?.dataManager?.clientid,
      dataManagerOs: defaultData?.dataManager?.opersystem,
      dataManagerGuid: defaultData?.dataManager?.clientguid,
      dnaFabricOwner: defaultData?.dnaFabricOwner,
      localMachineUser: defaultData?.localMachineUser,
      ...(defaultData?.sourceConfig !== ''
          && defaultData?.sourceBucket !== '' && ![23, 34, 36, 41, 45]?.includes(defaultData?.workflowId) && {
        sourceConfig: defaultData?.sourceConfig,
        sourceBucket: defaultData?.sourceBucketId?.length > 0 ? `${defaultData?.sourceBucketId}:${defaultData?.sourceBucket}` : defaultData?.sourceBucket,
      }),
      ...([8, 17, 31]?.includes(defaultData?.workflowId) && ['frameio', 'filecatalyst', 'blackpearl', 'atempo', 'alto']?.includes(defaultData?.configPrvoider) && {
        sourceConfig: defaultData?.sourceConfig,
        sourceBucket: '',
      }),
      ...([10]?.includes(defaultData?.workflowId) && {
        duplicationType: defaultData?.duplicationType,
        fuzzyValue: defaultData?.fuzzyValue,
      }),
      ...([23, 45]?.includes(defaultData?.workflowId) && {
        sourceConfig: defaultData?.sourceConfig,
        sourceBucket: defaultData?.sourceBucketId?.length > 0 ? `${defaultData?.sourceBucketId}:${defaultData?.sourceBucket}` : defaultData?.sourceBucket,
      }),
      ...([24, 25, 32, 22]?.includes(defaultData?.workflowId) && {
        diskCache: '',
        jobTargets: {
          targetConfig: defaultData?.sourceProject?.name,
          targetBucket: '',
          targetExtractMeta: '',
          settings: {
            targetKeepTop: '',
            targetStripPath: '',
            targetLabel: '',
            ...([24, 25, 32]?.includes(defaultData?.workflowId) && {
              targetSuffix: defaultData?.downloadSuffix
            })
          },
          targetFolders: defaultData?.remoteFolder?.map(
            (data) => {
              if ([24, 25, 32]?.includes(defaultData?.workflowId)) {
                return `${defaultData?.sourceProject?.name}:${data?.path}`;
              }
              return data?.path;
            }
          ),
          // `['avid-eod-1:/AVID-EOD-01/Avid-Projects/Avid-EOD-Demo']
        },
      }),
      ...([23, 45]?.includes(defaultData?.workflowId) && {
        ...([23].includes(defaultData?.workflowId) && { diskCache: defaultData?.diskCachePath }),
        jobTargets: {
          targetConfig: defaultData?.targetConfig,
          targetBucket: defaultData?.targetBucketId?.length > 0 ? `${defaultData?.targetBucketId}:${defaultData?.targetBucket}` : defaultData?.targetBucket,
          targetExtractMeta: '',
          settings: {
            targetKeepTop: '',
            targetStripPath: '',
            targetLabel: '',
          },
          targetFolders: [defaultData?.browseTargetFolder],
          // `['avid-eod-1:/AVID-EOD-01/Avid-Projects/Avid-EOD-Demo']
        },
      }),

      extractMeta: defaultData?.extractMeta || false,
      ...([2, 4, 6, 34, 36, 41]?.includes(defaultData?.workflowId) && ['sdna-rest-api']?.includes(defaultData?.ltoConfig) && {
        evoApiProjectName: defaultData?.evolutionProject
      }),
      ...([33, 38, 39, 43]?.includes(defaultData?.workflowId) && {
        skipTapeAssignment: ['skipTapeSelection']?.includes(defaultData?.tapeSelection),
        ltoTapePullEnabled: !!['autoTapeSelection']?.includes(defaultData?.tapeSelection),
        ltoTapePullValue: ['skipTapeSelection']?.includes(defaultData?.tapeSelection) ? '' : ['autoTapeSelection']?.includes(defaultData?.tapeSelection) ? defaultData?.autoTapeInput : '',
        ltoTapeSerials: !['autoTapeSelection', 'skipTapeSelection']?.includes(defaultData?.tapeSelection) ? tapeSerial : []
      }),
      jobSources: {
        settings: {
          stripPath: defaultData?.stripPath || false,
          keepTop: defaultData?.keepTop || false,
          label: defaultData?.pathLabel || '',
          ...([24, 25, 32]?.includes(defaultData?.workflowId) && {
            sourceSuffix: defaultData?.path
          }),
          useCsvImport: defaultData?.useCsvImport || false,
        },
        folders: defaultData?.sourceFolders?.map((folder) => {
          if ([21].includes(defaultData?.workflowId)) {
            return `${defaultData?.foldersPath}${folder?.path}`;
          }

          if ([8, 17, 23, 31, 45].includes(defaultData?.workflowId) && ['frameio']?.includes(defaultData?.configPrvoider)) {
            const pathList = folder?.path?.split('/');
            const lastPath = pathList[pathList.length - 1];
            let res = '';
            defaultData?.FinalFrameIoAssetId?.forEach((item) => {
              if (lastPath === item?.name) {
                res = (`${folder?.path}##FrameioPathInfo##${item?.id}##SDNA##${defaultData?.frameIoProjectId}##SDNA##${defaultData?.sourceConfig}`);
              }
            });
            return res;
          }
          return folder?.path;
        }),
        ...(![23, 45]?.includes(defaultData?.workflowId) && defaultData?.sourceConfig !== ''
            && defaultData?.sourceBucket !== '' && {
          targetConfig: defaultData?.sourceConfig,
          targetBucket: defaultData?.sourceBucketId?.length > 0 ? `${defaultData?.sourceBucketId}:${defaultData?.sourceBucket}` : defaultData?.sourceBucket,
        }),
        ...([2, 4, 6, 34, 36, 41]?.includes(defaultData?.workflowId) && ['frameio', 'filecatalyst', 'atempo']?.includes(defaultData?.configPrvoider) && {
          targetConfig: defaultData?.sourceConfig,
          targetBucket: '',
        }),
        ...([2, 4, 6, 34, 36, 41]?.includes(defaultData?.workflowId) && ['sdna-rest-api']?.includes(defaultData?.ltoConfig) && {
          targetConfig: defaultData?.sourceConfig,
        }),
        ...(![23, 45]?.includes(defaultData?.workflowId) && ([24, 25, 32, 22, 42]?.includes(defaultData?.workflowId) ? {} : {
          targetFolder: [20].includes(defaultData?.workflowId)
            ? `${defaultData?.foldersPath}${defaultData?.browseTargetFolder}`
            : defaultData?.browseTargetFolder,
        }))
      },
      ...([42].includes(defaultData?.workflowId) && {
        targetFolders: defaultData?.browseTargetFolder
      }),
      jobSchedule: {
        scheduleType: defaultData?.scheduleType || 'Manual',
        ...(defaultData?.scheduleType === 'Interval' && {
          interval: defaultData?.interval.toString(),
        }),
        ...(defaultData?.scheduleType === 'Daily' && {
          startTime: `${defaultData?.dailyStartTime} ${timeZone}`,
          ...(defaultData?.dailyStopTime !== '' && {
            stopTime: `${defaultData?.dailyStopTime} ${timeZone}`,
          }),
        }),
        ...(defaultData?.scheduleType === 'Weekly' && {
          startTime: `${defaultData?.weeklyStartTime} ${timeZone}`,
          ...(defaultData?.weeklyStopTime !== '' && {
            stopTime: `${defaultData?.weeklyStopTime} ${timeZone}`,
          }),
          daysOfWeek: {
            sunday: defaultData?.daysOfWeek?.includes('Sunday'),
            monday: defaultData?.daysOfWeek?.includes('Monday'),
            tuesday: defaultData?.daysOfWeek?.includes('Tuesday'),
            wednesday: defaultData?.daysOfWeek?.includes('Wednesday'),
            thursday: defaultData?.daysOfWeek?.includes('Thursday'),
            friday: defaultData?.daysOfWeek?.includes('Friday'),
            saturday: defaultData?.daysOfWeek?.includes('Saturday'),
          },
        }),
      },
      jobOptions,
    };

    if (defaultData?.sourceProject) {
      if (Array.isArray(defaultData?.sourceProject)) {
        const archiveIds = defaultData?.sourceProject
          .map((project) => project?.archiveId)
          .filter(Boolean);

        if (archiveIds.length) {
          reqBody.sourceProjectId = archiveIds;
        }
      } else if (defaultData.sourceProject?.archiveId) {
        reqBody.sourceProjectId = defaultData?.sourceProject?.archiveId;
      }
    }
    return reqBody;
  };

  const getIconikTargetFolder = () => {
    const path = defaultData?.browseTargetFolder;
    if (path?.includes(':')) {
      return path?.split(':')?.map((v, i) => (i === 1 ? ':' : i === 2 ? v?.split('/')[0] : v))?.filter((e) => e)?.join('');
    }
    return path;
  };

  const applyTags = async (jobGuid) => {
    const ids = defaultData?.tags?.map((e) => e?._id)?.filter((e) => e);

    const payload = {
      tagIds: ids,
      jobGuids: [jobGuid]
    };
    try {
      const resp: any = await projectApi.applyTag(payload);
      return resp;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const onSubmit = async () => {
    setIsLoading(true);
    const details = {
      user: localStorage.getItem('userName'),
      localMachine: defaultData?.localMachineUser,
    };
    if (localStorage.getItem('userRole') === 'SDNA_NormalUser') {
      localStorage.setItem('localMachineUser', JSON.stringify(details));
    }

    try {
      const jobOptions = [];
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const timeZone = SdUtils.timeZoneAbbreviated();

      if ([1].includes(defaultData?.workflowId)) {
        jobOptions.push({
          optionName: 'snapshots',
          enabled: defaultData?.isSnapshots,
          optionValue: {
            name: 'count',
            value: defaultData?.count,
          },
        });
      }

      // if ([1, 3, 4, 33].includes(defaultData?.workflowId)) {
      //   jobOptions.push({
      //     optionName: 'extents',
      //     enabled: defaultData?.isObjectExtents,
      //     optionValue: {
      //       name: 'compression',
      //       value: defaultData?.compressionLevel,
      //     },
      //   });
      // }

      if ([3, 4].includes(defaultData?.workflowId)) {
        jobOptions.push({
          optionName: 'create-hyperlink-enabled',
          enabled: defaultData?.isStubLinks,
        },
        {
          optionName: 'create-hyperlink-ip-port',
          enabled: defaultData?.isStubLinks,
          optionValue: {
            name: 'ip-port',
            value: defaultData?.isStubLinks ? defaultData?.stubLinkPort : ''
          }
        },
        {
          optionName: 'stub-link-retention-enabled',
          enabled: defaultData?.isStubLinks ? defaultData?.isCheckedStubRetensionDays : false
        },
        {
          optionName: 'stub-link-retention-days',
          enabled: defaultData?.isStubLinks ? defaultData?.isCheckedStubRetensionDays : false,
          optionValue: {
            name: 'retention-days',
            value: (defaultData?.isStubLinks && defaultData?.isCheckedStubRetensionDays) ? `${defaultData?.stubRetensionDays}` : ''
          }
        });
      }

      // if ([4].includes(defaultData?.workflowId) && defaultData?.sourceConfig?.toLowerCase().includes('aws')) {
      //   jobOptions.push({
      //     optionName: 'aws-data-retrieval',
      //     enabled: defaultData?.isAwsRetrieval,
      //     optionValue: {
      //       name: 'compression',
      //       value: defaultData?.awsRetrievals?.join(', '),
      //     },
      //   });
      // }

      // if ([4].includes(defaultData?.workflowId) && defaultData?.sourceConfig?.toLowerCase().includes('azure')) {
      //   jobOptions.push({
      //     optionName: 'azure-data-retrieval',
      //     enabled: defaultData?.isAzureRetrieval,
      //     optionValue: {
      //       name: 'compression',
      //       value: defaultData?.azureRetrievals?.join(', '),
      //     },
      //   });
      // }

      if ([5, 6].includes(defaultData?.workflowId)) {
        jobOptions.push({
          optionName: 'delete-after-transfer',
          enabled: defaultData?.isDeleteSource,
        });
      }

      if ([7, 8].includes(defaultData?.workflowId)) {
        jobOptions.push({
          optionName: 'isStorageAnalytics',
          enabled: defaultData?.isStorageAnalytics,
        });
      }

      if ([9].includes(defaultData?.workflowId)) {
        jobOptions.push({
          optionName: 'file-system-probe-percentage',
          enabled: defaultData?.probePercentage > 0,
          optionValue: {
            name: 'probePercentage',
            value: defaultData?.probePercentage?.toString(),
          },
        });
      }

      if ([19].includes(defaultData?.workflowId)) {
        jobOptions.push({
          optionName: 'source-target-verify-rsync-checksum',
          enabled: defaultData?.isVerifyChecksum,
        });
      }

      if ([7].includes(defaultData?.workflowId)) {
        jobOptions.push({
          optionName: 'isAILinkEnabled',
          enabled: defaultData?.aiLinkEnabled,
        });
      }

      // if ([17].includes(defaultData?.workflowId)) {
      //   jobOptions.push({
      //     optionName: 'extents',
      //     enabled: defaultData?.isUnpackObject,
      //   });
      // }

      // if ([20].includes(defaultData?.workflowId)) {
      //   jobOptions.push({
      //     optionName: 'delete-after-transfer',
      //     enabled: true,
      //   });
      // }

      const reqBody: any = {
        workflowId: defaultData?.workflowId,
        jobName: defaultData?.jobName,
        dataManagerId: defaultData?.dataManager?.clientid,
        dataManagerOs: defaultData?.dataManager?.opersystem,
        dataManagerGuid: defaultData?.dataManager?.clientguid,
        dnaFabricOwner: defaultData?.dnaFabricOwner,
        localMachineUser: defaultData?.localMachineUser,
        ...(defaultData?.sourceConfig !== ''
          && defaultData?.sourceBucket !== '' && ![23, 34, 36, 41, 45]?.includes(defaultData?.workflowId) && {
          sourceConfig: defaultData?.sourceConfig,
          sourceBucket: defaultData?.sourceBucketId?.length > 0 ? `${defaultData?.sourceBucketId}:${defaultData?.sourceBucket}` : defaultData?.sourceBucket,
        }),
        ...([8, 17, 31]?.includes(defaultData?.workflowId) && ['frameio', 'filecatalyst', 'blackpearl', 'atempo', 'alto']?.includes(defaultData?.configPrvoider) && {
          sourceConfig: defaultData?.sourceConfig,
          sourceBucket: '',
        }),
        ...([10]?.includes(defaultData?.workflowId) && {
          duplicationType: defaultData?.duplicationType,
          fuzzyValue: defaultData?.fuzzyValue,
        }),
        ...([23, 45]?.includes(defaultData?.workflowId) && {
          sourceConfig: defaultData?.sourceConfig,
          sourceBucket: defaultData?.sourceBucketId?.length > 0 ? `${defaultData?.sourceBucketId}:${defaultData?.sourceBucket}` : defaultData?.sourceBucket,
        }),
        ...([24, 25, 32, 22]?.includes(defaultData?.workflowId) && {
          diskCache: '',
          jobTargets: {
            targetConfig: defaultData?.sourceProject?.name,
            targetBucket: '',
            targetExtractMeta: '',
            settings: {
              targetKeepTop: '',
              targetStripPath: '',
              targetLabel: '',
              ...([24, 25, 32]?.includes(defaultData?.workflowId) && {
                targetSuffix: defaultData?.downloadSuffix
              })
            },
            targetFolders: defaultData?.remoteFolder?.map(
              (data) => {
                if ([24, 25, 32]?.includes(defaultData?.workflowId)) {
                  return `${defaultData?.sourceProject?.name}:${data?.path}`;
                }
                return data?.path;
              }
            ),
            // `['avid-eod-1:/AVID-EOD-01/Avid-Projects/Avid-EOD-Demo']
          },
        }),
        ...([23, 45]?.includes(defaultData?.workflowId) && {
          diskCache: defaultData?.diskCachePath,
          jobTargets: {
            targetConfig: defaultData?.targetConfig,
            targetBucket: defaultData?.targetBucketId?.length > 0 ? `${defaultData?.targetBucketId}:${defaultData?.targetBucket}` : defaultData?.targetBucket,
            targetExtractMeta: '',
            settings: {
              targetKeepTop: '',
              targetStripPath: '',
              targetLabel: '',
            },
            targetFolders: [defaultData?.browseTargetFolder],
            // `['avid-eod-1:/AVID-EOD-01/Avid-Projects/Avid-EOD-Demo']
          },
        }),

        extractMeta: defaultData?.extractMeta || false,
        ...([2, 4, 6, 34, 36, 41]?.includes(defaultData?.workflowId) && ['sdna-rest-api']?.includes(defaultData?.ltoConfig) && {
          evoApiProjectName: defaultData?.evolutionProject
        }),
        ...([33, 38, 39, 43]?.includes(defaultData?.workflowId) && {
          skipTapeAssignment: ['skipTapeSelection']?.includes(defaultData?.tapeSelection),
          ltoTapePullEnabled: !!['autoTapeSelection']?.includes(defaultData?.tapeSelection),
          ltoTapePullValue: ['skipTapeSelection']?.includes(defaultData?.tapeSelection) ? '' : ['autoTapeSelection']?.includes(defaultData?.tapeSelection) ? defaultData?.autoTapeInput : '',
          ltoTapeSerials: !['autoTapeSelection', 'skipTapeSelection']?.includes(defaultData?.tapeSelection) ? tapeSerial : []
        }),
        jobSources: {
          settings: {
            stripPath: defaultData?.stripPath || false,
            keepTop: defaultData?.keepTop || false,
            label: defaultData?.pathLabel || '',
            ...([24, 25, 32]?.includes(defaultData?.workflowId) && {
              sourceSuffix: defaultData?.path
            }),
            useCsvImport: defaultData?.useCsvImport || false,
          },
          folders: defaultData?.sourceFolders?.map((folder) => {
            if ([21].includes(defaultData?.workflowId)) {
              return `${defaultData?.foldersPath}${folder?.path}`;
            }

            if ([8, 17, 23, 31, 45].includes(defaultData?.workflowId) && ['frameio']?.includes(defaultData?.configPrvoider)) {
              const pathList = folder?.path?.split('/');
              const lastPath = pathList[pathList.length - 1];
              let res = '';
              defaultData?.FinalFrameIoAssetId?.forEach((item) => {
                if (lastPath === item?.name) {
                  res = (`${folder?.path}##FrameioPathInfo##${item?.id}##SDNA##${defaultData?.frameIoProjectId}##SDNA##${defaultData?.sourceConfig}`);
                }
              });
              return res;
            }
            return folder?.path;
          }),
          ...(![23, 45]?.includes(defaultData?.workflowId) && defaultData?.sourceConfig !== ''
            && defaultData?.sourceBucket !== '' && {
            targetConfig: defaultData?.sourceConfig,
            targetBucket: defaultData?.sourceBucketId?.length > 0 ? `${defaultData?.sourceBucketId}:${defaultData?.sourceBucket}` : defaultData?.sourceBucket,
          }),
          ...([2, 4, 6, 34, 36, 41]?.includes(defaultData?.workflowId) && ['frameio', 'filecatalyst', 'atempo']?.includes(defaultData?.configPrvoider) && {
            targetConfig: defaultData?.sourceConfig,
            targetBucket: '',
          }),
          ...([2, 4, 6, 34, 36, 41]?.includes(defaultData?.workflowId) && ['sdna-rest-api']?.includes(defaultData?.ltoConfig) && {
            targetConfig: defaultData?.sourceConfig,
          }),
          ...(![23, 45]?.includes(defaultData?.workflowId) && ([24, 25, 32, 22, 42]?.includes(defaultData?.workflowId) ? {} : {
            targetFolder: [20].includes(defaultData?.workflowId)
              ? `${defaultData?.foldersPath}${defaultData?.browseTargetFolder}`
              : defaultData?.browseTargetFolder,
          }))
        },
        ...([42].includes(defaultData?.workflowId) && {
          targetFolders: defaultData?.browseTargetFolder
        }),
        jobSchedule: {
          scheduleType: defaultData?.scheduleType || 'Manual',
          ...(defaultData?.scheduleType === 'Interval' && {
            interval: defaultData?.interval.toString(),
          }),
          ...(defaultData?.scheduleType === 'Daily' && {
            startTime: `${defaultData?.dailyStartTime} ${timeZone}`,
            ...(defaultData?.dailyStopTime !== '' && {
              stopTime: `${defaultData?.dailyStopTime} ${timeZone}`,
            }),
          }),
          ...(defaultData?.scheduleType === 'Weekly' && {
            startTime: `${defaultData?.weeklyStartTime} ${timeZone}`,
            ...(defaultData?.weeklyStopTime !== '' && {
              stopTime: `${defaultData?.weeklyStopTime} ${timeZone}`,
            }),
            daysOfWeek: {
              sunday: defaultData?.daysOfWeek?.includes('Sunday'),
              monday: defaultData?.daysOfWeek?.includes('Monday'),
              tuesday: defaultData?.daysOfWeek?.includes('Tuesday'),
              wednesday: defaultData?.daysOfWeek?.includes('Wednesday'),
              thursday: defaultData?.daysOfWeek?.includes('Thursday'),
              friday: defaultData?.daysOfWeek?.includes('Friday'),
              saturday: defaultData?.daysOfWeek?.includes('Saturday'),
            },
          }),
        },
        jobOptions,
      };

      if (defaultData?.sourceProject) {
        if (Array.isArray(defaultData?.sourceProject)) {
          const archiveIds = defaultData?.sourceProject
            .map((project) => project?.archiveId)
            .filter(Boolean);

          if (archiveIds?.length) {
            reqBody.sourceProjectId = archiveIds;
          }
        } else if (defaultData.sourceProject?.archiveId) {
          reqBody.sourceProjectId = defaultData?.sourceProject?.archiveId;
        }
      }
      const resBody = await projectApi.saveNewProject(reqBody);
      if (defaultData?.tags?.length > 0) {
        await applyTags(resBody?.jobGuid);
      }
      if (resBody.success === 1) {
        handleToastOpen({
          status: true,
          message: resBody?.message,
        });
        localStorage.setItem('jobType', JSON.stringify({ all: ['All Jobs'], active: ['All Jobs'], failure: ['All Jobs'] }));
        localStorage.setItem('jobTags', JSON.stringify({ all: ['All Tags'], active: ['All Tags'], failure: ['All Tags'] }));
        localStorage.setItem('collection', JSON.stringify({ all: 'Collections', active: 'Collections', failure: 'Collections' }));
        setTimeout(() => {
          navigate('/dashboard/home/all', { state: { name: reqBody?.jobName } });
        }, 2000);
      } else {
        handleToastOpen({
          status: false,
          message: resBody?.message,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Toast />

      <SdBorderGrid2>
        <Grid2 md={12} lg={6} sx={{ px: 3, py: 2 }}>
          <Typography variant="subtitle2" color="secondary.main">
            Job Type
          </Typography>

          <Box sx={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
            <Storage fontSize="small" color="secondary" />

            <Typography variant="subtitle2" fontWeight={300}>
              {defaultData?.jobType}
            </Typography>
          </Box>
        </Grid2>

        <Grid2 md={12} lg={6} sx={{ px: 3, py: 2 }}>
          <Typography variant="subtitle2" color="secondary.main">
            Job Name
          </Typography>

          <Typography variant="subtitle2" fontWeight={300}>
            {defaultData?.jobName}
          </Typography>
        </Grid2>

        <Grid2 xs={12} sx={{ px: 3, py: 2 }}>
          <Typography variant="subtitle2" color="secondary.main">
            Data Manager
          </Typography>

          <Typography variant="subtitle2" fontWeight={300}>
            {defaultData?.dataManager?.clientdesc || '---'}
          </Typography>
        </Grid2>

        <Grid2 md={12} lg={6} sx={{ px: 3, py: 2 }}>
          <Typography variant="subtitle2" color="secondary.main">
            DNAfabic Owner
          </Typography>

          <Box sx={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
            <AccountCircle fontSize="small" color="secondary" />
            <Typography variant="subtitle2" fontWeight={300}>
              {defaultData?.dnaFabricOwner}
            </Typography>
          </Box>
        </Grid2>

        <Grid2 md={12} lg={6} sx={{ px: 3, py: 2 }}>
          <Typography variant="subtitle2" color="secondary.main">
            Local Machine User
          </Typography>

          <Typography variant="subtitle2" fontWeight={300}>
            {defaultData?.localMachineUser || '---'}
          </Typography>
        </Grid2>

        {[33, 38, 39, 43]?.includes(defaultData?.workflowId) && (
          <>
            {
              ['skipTapeSelection']?.includes(defaultData?.tapeSelection) ? (
                <Grid2 md={12} lg={12} sx={{ px: 3, py: 2 }}>
                  <Typography variant="subtitle2" color="secondary.main">
                    LTO Tape Pull
                  </Typography>

                  <Typography variant="subtitle2" fontWeight={300}>
                    Skipped Tape Assignment
                  </Typography>
                </Grid2>
              ) : (
                <>
                  <Grid2 md={12} lg={12} sx={{ px: 3, py: 2 }}>
                    <Typography variant="subtitle2" color="secondary.main">
                      LTO Tape Pull Enabled
                    </Typography>

                    <Typography variant="subtitle2" fontWeight={300}>
                      {['autoTapeSelection']?.includes(defaultData?.tapeSelection) ? 'true' : 'false'}
                    </Typography>
                  </Grid2>

                  <Grid2 md={12} lg={12} sx={{ px: 3, py: 2 }}>
                    <Typography variant="subtitle2" color="secondary.main">
                      {['autoTapeSelection']?.includes(defaultData?.tapeSelection) ? 'LTO Tape Pull Value' : 'LTO Tape Serials'}
                    </Typography>

                    {
                ['autoTapeSelection']?.includes(defaultData?.tapeSelection) ? (
                  <Typography variant="subtitle2" fontWeight={300}>{defaultData?.autoTapeInput}</Typography>
                )
                  : defaultData?.availableTapes?.map((item) => (
                    <>
                      <Typography variant="subtitle2" fontWeight={300}>
                        Id :
                        {' '}
                        {item?.id}
                        {' '}
                        , Serial :
                        {' '}
                        {item?.serial}
                      </Typography>
                    </>
                  ))
            }
                  </Grid2>
                </>
              )
             }
          </>
        )}

        {[24, 25, 32, 22].includes(defaultData?.workflowId) && (
          <>
            {[24, 25, 32].includes(defaultData?.workflowId) && (
              <Grid2 xs={12} sx={{ px: 3, py: 2 }}>
                <Typography variant="subtitle2" color="secondary.main">
                  Target Config
                </Typography>

                <Typography variant="subtitle2" fontWeight={300}>
                  {defaultData?.sourceProject?.name || '---'}
                </Typography>
              </Grid2>
            )}
            <Grid2 md={12} lg={6} sx={{ px: 3, py: 2 }}>
              <Typography variant="subtitle2" color="secondary.main">
                Local Folders
              </Typography>

              {defaultData?.sourceFolders?.length > 0
                ? defaultData?.sourceFolders?.map((folder) => (
                  <Box
                    key={`source-folder-index-${folder?.path}-key`}
                    sx={{ display: 'flex', gap: '5px', alignItems: 'center' }}
                  >
                    <Folder fontSize="small" color="secondary" />
                    <Typography variant="subtitle2" fontWeight={300}>
                      {folder?.path}
                    </Typography>
                  </Box>
                ))
                : '---'}
            </Grid2>

            <Grid2 md={12} lg={6} sx={{ px: 3, py: 2 }}>
              <Typography variant="subtitle2" color="secondary.main">
                Remote Folders
              </Typography>

              {defaultData?.remoteFolder?.length > 0
                ? defaultData?.remoteFolder?.map((folder) => (
                  <Box
                    key={`source-folder-index-${folder?.path}-key`}
                    sx={{ display: 'flex', gap: '5px', alignItems: 'center' }}
                  >
                    <Folder fontSize="small" color="secondary" />
                    <Typography variant="subtitle2" fontWeight={300}>
                      {[24, 25, 32].includes(defaultData?.workflowId) ? `${defaultData?.sourceProject?.name}:${folder?.path}` : folder?.path}
                    </Typography>
                  </Box>
                ))
                : '---'}
            </Grid2>

            {[24, 25, 32].includes(defaultData?.workflowId) && (
              <>
                <Grid2 md={12} lg={6} sx={{ px: 3, py: 2 }}>
                  <Typography variant="subtitle2" color="secondary.main">
                    Upload Suffix
                  </Typography>

                  <Box sx={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                    <Typography variant="subtitle2" fontWeight={300}>
                      {defaultData?.path || '---'}
                    </Typography>
                  </Box>
                </Grid2>

                <Grid2 md={12} lg={6} sx={{ px: 3, py: 2 }}>
                  <Typography variant="subtitle2" color="secondary.main">
                    Download Suffix
                  </Typography>

                  <Typography variant="subtitle2" fontWeight={300}>
                    {defaultData?.downloadSuffix || '---'}
                  </Typography>
                </Grid2>
              </>
            )}
          </>
        )}

        {/* {[16].includes(defaultData?.workflowId) && (
          <Grid2 xs={12} sx={{ px: 3, py: 2 }}>
            <Typography variant="subtitle2" color="secondary.main">
              Source Project
            </Typography>

            <Typography variant="subtitle2" fontWeight={300}>
              {defaultData?.sourceProject?.projectName || '---'}
            </Typography>
          </Grid2>
        )} */}

        {[10, 16].includes(defaultData?.workflowId) && (
          <Grid2 xs={12} sx={{ px: 3, py: 2 }}>
            <Typography variant="subtitle2" color="secondary.main">
              Source Project
            </Typography>
            <Typography variant="subtitle2" fontWeight={300}>
              {defaultData?.sourceProject?.length > 0
                ? defaultData?.sourceProject?.map((item) => item?.projectName)?.join(', ')
                : '---'}
            </Typography>
          </Grid2>
        )}

        {[2, 4, 6, 8, 12, 14, 17, 23, 31, 34, 36, 41, 45].includes(defaultData?.workflowId) && (
          <>
            <Grid2 md={12} lg={6} sx={{ px: 3, py: 2 }}>
              <Typography variant="subtitle2" color="secondary.main">
                {[8, 14, 17, 23, 31, 45].includes(defaultData?.workflowId)
                  ? 'Source Cloud Config'
                  : 'Target Cloud Config'}
              </Typography>

              <Typography variant="subtitle2" fontWeight={300}>
                {defaultData?.sourceConfig || '---'}
              </Typography>
            </Grid2>

            <Grid2 md={12} lg={6} sx={{ px: 3, py: 2 }}>
              <Typography variant="subtitle2" color="secondary.main">
                {[8, 14, 17, 23, 45].includes(defaultData?.workflowId)
                  ? 'Source Cloud Bucket'
                  : ([2, 4, 6, 34, 36, 41]?.includes(defaultData?.workflowId) && ['sdna-rest-api']?.includes(defaultData?.ltoConfig)) ? 'Evolution Project' : 'Target Cloud Bucket'}
              </Typography>

              <Typography variant="subtitle2" fontWeight={300}>
                {
  ([2, 4, 6, 34, 36, 41]?.includes(defaultData?.workflowId) && ['sdna-rest-api']?.includes(defaultData?.ltoConfig)) ? (defaultData?.evolutionProject || '---') : (defaultData?.sourceBucket?.includes('#SDNA#') ? getLabel(defaultData?.sourceBucket) : defaultData?.sourceBucket || '---')
  }
              </Typography>
            </Grid2>
          </>
        )}

        {[23, 45].includes(defaultData?.workflowId) && (
          <>
            <Grid2 md={12} lg={6} sx={{ px: 3, py: 2 }}>
              <Typography variant="subtitle2" color="secondary.main">
                Target Cloud Config
              </Typography>

              <Typography variant="subtitle2" fontWeight={300}>
                {defaultData?.targetConfig || '---'}
              </Typography>
            </Grid2>

            <Grid2 md={12} lg={6} sx={{ px: 3, py: 2 }}>
              <Typography variant="subtitle2" color="secondary.main">
                Target Cloud Bucket
              </Typography>

              <Typography variant="subtitle2" fontWeight={300}>
                {defaultData?.targetBucket || '---'}
              </Typography>
            </Grid2>
          </>
        )}
        {[23].includes(defaultData?.workflowId) && (
          <>
            <Grid2 md={12} lg={12} sx={{ px: 3, py: 2 }}>
              <Typography variant="subtitle2" color="secondary.main">
                Disk Cache Path
              </Typography>

              <Typography variant="subtitle2" fontWeight={300}>
                {defaultData?.diskCachePath || '---'}
              </Typography>
            </Grid2>
          </>
        )}

        {[20, 21].includes(defaultData?.workflowId) && (
          <>
            <Grid2 md={12} lg={6} sx={{ px: 3, py: 2 }}>
              <Typography variant="subtitle2" color="secondary.main">
                {[21].includes(defaultData?.workflowId) ? 'Source WAN Config' : 'Target WAN Config'}
              </Typography>

              <Typography variant="subtitle2" fontWeight={300}>
                {defaultData?.sourceConfig || '---'}
              </Typography>
            </Grid2>

            <Grid2 md={12} lg={6} sx={{ px: 3, py: 2 }}>
              <Typography variant="subtitle2" color="secondary.main">
                {[21].includes(defaultData?.workflowId)
                  ? 'Source WAN Base Directory'
                  : 'Target WAN Base Directory'}
              </Typography>

              <Typography variant="subtitle2" fontWeight={300}>
                {defaultData?.sourceBucket || '---'}
              </Typography>
            </Grid2>
          </>
        )}

        {![24, 25, 32, 22, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43]?.includes(defaultData?.workflowId) && (
          <Grid2 xs={12} sx={{ px: 3, py: 2 }}>
            <Typography variant="subtitle2" color="secondary.main">
              Source Folders
            </Typography>

            {defaultData?.sourceFolders?.length > 0
              ? defaultData?.sourceFolders?.map((folder) => (
                <Box
                  key={`source-folder-index-${folder?.path}-key`}
                  sx={{ display: 'flex', gap: '5px', alignItems: 'center' }}
                >
                  <Folder fontSize="small" color="secondary" />
                  <Typography variant="subtitle2" fontWeight={300}>
                    {(([21].includes(defaultData?.workflowId))
                      ? `${defaultData?.foldersPath}${folder?.path}`
                      : (([8, 17, 23, 31, 45]?.includes(defaultData?.workflowId) && defaultData?.sourceBucketId?.length > 0 && folder?.path?.includes(':'))
                        ? folder?.path?.substring(folder?.path?.indexOf(':') + 1)
                        : folder?.path))}
                  </Typography>
                </Box>
              ))
              : '---'}
          </Grid2>
        )}

        {
          (![7, 8, 9, 10, 13, 14, 15, 16, 22, 24, 25, 30, 31, 32, 33, 34, 36, 38, 39, 40, 41, 43].includes(defaultData?.workflowId) || ([34, 36, 41]?.includes(defaultData?.workflowId) && !['sdna-rest-api']?.includes(defaultData?.ltoConfig))) && (
            <Grid2 xs={12} sx={{ px: 3, py: 2 }}>
              <Typography variant="subtitle2" color="secondary.main">Target Location</Typography>

              <Box sx={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                <Folder fontSize="small" color="secondary" />
                <Typography variant="subtitle2" fontWeight={300}>
                  {([20].includes(defaultData?.workflowId)
                    ? `${defaultData?.foldersPath}${defaultData?.browseTargetFolder}`
                    : ((![23, 45]?.includes(defaultData?.workflowId) && defaultData?.sourceBucketId?.length > 0) || ([23, 45]?.includes(defaultData?.workflowId) && defaultData?.targetBucketId?.length > 0))
                      ? (getIconikTargetFolder() || '---')
                      : (defaultData?.browseTargetFolder) || '---')}
                </Typography>
              </Box>
            </Grid2>
          )
        }

        {![7, 8, 9, 10, 13, 14, 15, 16, 19, 24, 25, 30, 31, 32, 22, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43].includes(defaultData?.workflowId) && (
          <Grid2
            md={12}
            lg={[17, 19].includes(defaultData?.workflowId) ? 12 : 6}
            sx={{ px: 3, py: 2 }}
          >
            <Typography variant="subtitle2" color="secondary.main">
              Path Mapping
            </Typography>

            <Typography variant="subtitle2" fontWeight={300}>
              {getPathMappingConfirmationStr() || '---'}
            </Typography>
          </Grid2>
        )}

        {![34, 35, 36, 37, 38, 39, 40, 41, 42, 43].includes(defaultData?.workflowId) && (
        <Grid2
          md={12}
          lg={![7, 8, 9, 10, 13, 14, 15, 16, 24, 25, 30, 31, 32, 22].includes(defaultData?.workflowId) ? 6 : 12}
          sx={{ px: 3, py: 2 }}
        >
          <Typography variant="subtitle2" color="secondary.main">
            Scheduling
          </Typography>

          <Typography
            variant="subtitle2"
            fontWeight={300}
            dangerouslySetInnerHTML={{ __html: getSchedulingConfirmationStr() }}
          />
        </Grid2>
        )}

        {[10, 16].includes(defaultData?.workflowId) && (
          <Grid2 xs={12} sx={{ px: 3, py: 2 }}>
            <Typography variant="subtitle2" color="secondary.main">
              Duplication Analysis Type
            </Typography>

            <Typography
              variant="subtitle2"
              fontWeight={300}
            >
              {`Based on ${analysisTypes[defaultData?.duplicationType]} ${defaultData?.duplicationType !== 'checksum' ? `set at level ${defaultData?.fuzzyValue}` : ''}`}
            </Typography>
          </Grid2>
        )}

        {[1, 3, 4, 5, 6, 7, 8, 9, 19].includes(defaultData?.workflowId) && (
          <Grid2 xs={[17, 19].includes(defaultData?.workflowId) ? 6 : 12} sx={{ px: 3, py: 2 }}>
            <Typography variant="subtitle2" color="secondary.main">
              Recommended Options
            </Typography>

            <Typography
              variant="subtitle2"
              fontWeight={300}
              dangerouslySetInnerHTML={{ __html: getOptionsConfirmationStr() }}
            />
          </Grid2>
        )}
      </SdBorderGrid2>

      <Stack
        direction="row"
        sx={{ display: 'flex', justifyContent: 'end', pt: '24px', gap: '24px' }}
      >
        <Button data-testid="backConfirmationStep" variant="text" onClick={backStep}>
          Back
        </Button>
        {/* <Button
          data-testid="submitConfirmationStep"
          type="submit"
          color="success"
          onClick={onSubmit}
          startIcon={isLoading && <CircularProgress size="1rem" />}
          disabled={isLoading}
        >
          {isLoading ? 'Loading' : 'Confirm'}
        </Button> */}
        <SdButtonGroup
          variant="contained"
          data-testid="submitConfirmationStep"
          type="submit"
          color="success"
          onClick={onSubmit}
          startIcon={isLoading && <CircularProgress size="1rem" />}
          disabled={isLoading}
          label={isLoading ? 'Loading' : 'Confirm'}
          handleJsonClick={() => setShowJsonPayload(true)}
        />
      </Stack>

      {showJsonPyload && (
        <SdShowJsonDialog
          open={showJsonPyload}
          handleClose={() => setShowJsonPayload(false)}
          data={[{ jsonData: getPayload(),
            url: '/wildfly/saveNewProject',
            swaggerLink: '/wildfly/postWildflySavenewproject'
          }]}
          handleToastOpen={handleToastOpen}
        />
      )}
    </>
  );
};
