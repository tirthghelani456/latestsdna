/* eslint-disable array-callback-return */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Box, Button, Checkbox, CircularProgress, Dialog, DialogContent, FormControl, FormControlLabel, FormHelperText, IconButton, InputAdornment, MenuItem, Radio, RadioGroup, Select, styled, Switch, Tooltip, Typography } from '@material-ui/core';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { ArrowDropDown, InfoOutlined } from '@material-ui/icons';
import { useDialog } from 'src/hooks/use-dialog';
import { FolderSelectSingle } from 'src/components/misc/folder-select-single';
import { SdInput } from 'src/shared/components/sd-input';
import { projectApi } from 'src/api/project';
import { useAuth } from 'src/hooks/use-auth';
import { ProjectContext } from 'src/contexts/project-context';
import { darkError } from 'src/colors';
import { SdSelect } from 'src/shared/components/sd-select';
import { StorageService } from 'src/api/storage-service';
import { notRequireBucket } from 'src/shared/utils/constants';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C',
    width: '100%'
  }))
);

const OrDivider = styled('div')(
  (() => ({
    position: 'relative',
    display: 'flex',
    width: '440px',
    borderBottom: '1px solid #7E7F86',
    marginTop: '15px',
    ':after': {
      content: '"OR"',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '3px 4px',
      width: '38px',
      height: '24px',
      backgroundColor: '#7B61FF',
      borderRadius: '6px',
      position: 'absolute',
      left: 'calc(50% - (38px/2))',
      top: '-12px',
      fontSize: '12px'
    }
  }))
);
const sizeByteDropdown = ['KB', 'MB', 'GB'];

const proxyTypeOption = [
  { label: 'Video Proxy', value: 'video_proxy' },
  { label: 'Video Proxy (with frame sampling on scene change detection)', value: 'video_proxy_sample_scene_change' },
  { label: 'Video Proxy (with frame sampling on face detection)', value: 'video_sample_face' },
  { label: 'Video Proxy (with frame sampling on interval)', value: 'video_sample_interval' },
  { label: 'Audio Proxy', value: 'audio_proxy' },
  { label: 'Spritesheet', value: 'sprite_sheet' }
];

const AILink = ({ data, input, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const { project } = useContext(ProjectContext);
  const { logout } = useAuth();
  const extensionCollection = [];
  const ExtensionRegex = /^[a-zA-Z0-9,.*]+$/;
  const [isAIlinkEnabled, setAIlinkEnabled] = useState(data?.value === 'true');
  const [selectAILinkConfig, setSelectAILinkConfig] = useState(input?.aiLinkConfig?.value);
  const [selectAILinkBucket, setSelectAILinkBucket] = useState(input?.aiLinkBucket?.value?.includes(':') ? input?.aiLinkBucket?.value?.split(':')[1] : input?.aiLinkBucket?.value);
  const [selectedBucketId, setSelectedBucketId] = useState(input?.aiLinkBucket?.value?.includes(':') ? input?.aiLinkBucket?.value?.split(':')[0] : '');
  const [selectTargetPath, setSelectTargetPath] = useState(input?.targetPath?.value);
  const [ipHostname, setIpHostname] = useState(input?.ipHostname?.value);
  const [uploadType, setUploadType] = useState((input?.proxyMode?.value === '0' || input?.proxyMode?.value === '') ? 'proxy' : 'original');
  const [selectedConfigProvider, setSelectedConfigProvider] = useState('');
  const [originalVideoDetails, setOriginalVideoDetails] = useState({
    extensions: input?.proxyMode?.value === '1' ? input?.videoExtensions?.value : '',
    size: input?.proxyMode?.value === '1' ? input?.videoSize?.value : '0',
    sizeUnit: input?.proxyMode?.value === '1' ? (input?.videoSizeUnit?.value || 'MB') : 'MB',
  });
  const [proxyVideo, setProxyVideo] = useState({
    extensions: input?.proxyMode?.value === '0' ? input?.videoExtensions?.value : '',
    directory: input?.proxyMode?.value === '0' ? input?.videoDirectory?.value : '',
    aiLinkProxyType: input?.proxyMode?.value === '0' ? input?.aiLinkProxyType?.value : 'video_proxy'
  });
  const [threadCount, setThreadCount] = useState(input?.threadCount?.value);
  const [configList, setConfigList] = useState([]);
  const [bucketList, setBucketList] = useState(null);
  const [opendirectory, setOpendirectory] = useState<boolean>(false);
  const [frameIoProjectId, setFrameIoProjectId] = useState('');
  const [openBrowsePath, setOpenBrowsePath] = useState<boolean>(false);
  const [isDuplicateVideoExtension, setIsDuplicateVideoExtension] = useState<any>(false);
  const [infoDialog, setInfoDialog] = useState('');
  const [error, setError] = useState<any>(false);
  const [isVideoSizeChecked, setIsVideoSizeChecked] = useState(+input?.videoSize?.value > 0);

  // const portRegex = /^(http|https):\/\//i;
  const portRegex = /^(?:(?:[a-zA-Z0-9]|[a-zA-Z0-9][a-zA-Z0-9-]*[a-zA-Z0-9])\.)*(?:[A-Za-z0-9]|[A-Za-z0-9][A-Za-z0-9-]*[A-Za-z0-9]):\d+$/;

  const initialVideo = {
    extensions: input?.videoExtensions?.value,
    ...(input?.proxyMode?.value === '0' && {
      directory: input?.videoDirectory?.value,
      aiLinkProxyType: input?.aiLinkProxyType?.value,
    }),
    ...(input?.proxyMode?.value === '1' && {
      size: input?.videoSize?.value,
      sizeUnit: (input?.videoSizeUnit?.value || 'MB')
    })
  };

  // api
  const getConfigList = async () => {
    try {
      const result = await StorageService.getObjectConfigsList('ailink');
      setConfigList(result?.filter((item) => item?.provider !== 'wan'));
      // setSelectTargetFolder(input?.dropdownList.value?.length ? input?.dropdownList.value : result[0]?.name);
      setSelectAILinkConfig(input?.aiLinkConfig?.value?.length ? input?.aiLinkConfig?.value : result[0]?.name);
      if (input?.aiLinkConfig?.value?.length) {
        result?.map((item) => {
          if (item?.name === input?.aiLinkConfig?.value) {
            setSelectedConfigProvider(item?.provider);
            if (['filecatalyst', 'frameio', 'atempo', 'sdna-rest-api'].includes(item?.provider)) {
              setSelectAILinkBucket('');
              setSelectedBucketId('');
            }
            if (item?.provider === 'frameio') {
              setFrameIoProjectId(item?.frameio_project_id);
            }
          }
        });
      } else {
        setFrameIoProjectId(result[0]?.frameio_project_id);
        setSelectedConfigProvider(result[0]?.provider);
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }
    }
  };

  useEffect(() => {
    if (isAIlinkEnabled) {
      getConfigList().catch(console.error);
    }
  }, [isAIlinkEnabled]);

  useEffect(() => {
    if (configList?.length > 0 && selectAILinkConfig && selectedConfigProvider?.length > 0 && !['filecatalyst', 'frameio', 'atempo', 'sdna-rest-api'].includes(selectedConfigProvider) && isAIlinkEnabled) {
      (async () => {
        setBucketList(null);
        try {
          const res = await projectApi.getCloudBuckets(project?.clientmachineId, selectAILinkConfig);
          setBucketList(res?.map((e) => e) || []);
        } catch (err) {
          console.error('error : ', err);
          setBucketList([]);
        }
      })();
    }
  }, [selectAILinkConfig, project?.clientmachineId, configList, selectedConfigProvider, isAIlinkEnabled]);

  const isSaveChangeDisableOrNot = !!(isAIlinkEnabled ? !!(selectAILinkConfig && ipHostname && threadCount && !error) : true);

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if (isAIlinkEnabled) {
      setError(
        uploadType === 'proxy'
          ? Object.keys(proxyVideo)?.some((e) => !proxyVideo[e]?.length) || isDuplicateVideoExtension || !proxyVideo?.extensions?.match(ExtensionRegex) || (['filecatalyst', 'frameio', 'atempo', 'sdna-rest-api', ...notRequireBucket].includes(selectedConfigProvider)) === !!(selectAILinkBucket === '0' ? 0 : selectAILinkBucket)?.length || (!threadCount?.toString()?.length || Number(threadCount) < 1 || Number(threadCount) > 20)
          : Object.keys(originalVideoDetails)?.some((e) => !originalVideoDetails[e]?.toString()?.length) || (isVideoSizeChecked && +originalVideoDetails?.size <= 0) || isDuplicateVideoExtension || !originalVideoDetails?.extensions?.match(ExtensionRegex) || (['filecatalyst', 'frameio', 'atempo', 'sdna-rest-api', ...notRequireBucket].includes(selectedConfigProvider)) === !!(selectAILinkBucket === '0' ? 0 : selectAILinkBucket)?.length || (!threadCount?.toString()?.length || Number(threadCount) < 1 || Number(threadCount) > 20)
      );
    }
  }, [isAIlinkEnabled, uploadType, proxyVideo, originalVideoDetails, isDuplicateVideoExtension, selectAILinkConfig, selectAILinkBucket, isVideoSizeChecked, threadCount, selectedConfigProvider]);

  useEffect(() => {
    if ((isAIlinkEnabled !== (data?.value === 'true')) && !error && ipHostname?.match(portRegex)) {
      handleChangeData(false);
    } else if (isAIlinkEnabled && (selectAILinkConfig !== input?.aiLinkConfig?.value) && !error && ipHostname?.match(portRegex)) {
      handleChangeData(false);
    } else if (isAIlinkEnabled && (selectTargetPath !== input?.targetPath?.value) && !error && ipHostname?.match(portRegex)) {
      handleChangeData(false);
    } else if (isAIlinkEnabled && (!['filecatalyst', 'frameio', 'atempo', 'sdna-rest-api', ...notRequireBucket].includes(selectedConfigProvider)) && (selectAILinkBucket !== (input?.aiLinkBucket?.value?.includes(':') ? input?.aiLinkBucket?.value?.split(':')[1] : input?.aiLinkBucket?.value)) && !error && ipHostname?.match(portRegex)) {
      handleChangeData(false);
    } else if (isAIlinkEnabled && ((ipHostname !== (input?.ipHostname?.value))) && !error && ipHostname?.match(portRegex)) {
      handleChangeData(false);
    } else if (isAIlinkEnabled && (uploadType && (JSON.stringify(uploadType === 'proxy' ? proxyVideo : originalVideoDetails) !== JSON.stringify(initialVideo)) && !error && ipHostname?.match(portRegex))) {
      handleChangeData(false);
    } else if (isAIlinkEnabled && (threadCount !== input?.threadCount?.value) && !error && (threadCount?.toString()?.length || (Number(threadCount) >= 1 && Number(threadCount) <= 20)) && ipHostname?.match(portRegex)) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isAIlinkEnabled, selectAILinkConfig, selectAILinkBucket, ipHostname, error, uploadType, selectTargetPath, proxyVideo, originalVideoDetails, isVideoSizeChecked, threadCount]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        aiLinkEnabled: `${isAIlinkEnabled}`,
        ...(isAIlinkEnabled && {
          aiLinkConfigName: selectAILinkConfig,
          aiLinkTargetBucket: selectAILinkBucket?.length > 0 ? selectedBucketId ? `${selectedBucketId}:${selectAILinkBucket}` : selectAILinkBucket : '0',
          aiLinkTargetPath: selectTargetPath,
          aiLinkIpController: `${ipHostname}`,
          aiLinkVideoExtensions: uploadType === 'proxy' ? proxyVideo.extensions : originalVideoDetails.extensions,
          ...(uploadType === 'proxy' && { aiLinkProxyDirectory: proxyVideo.directory }),
          aiLinkLimitSize: uploadType === 'original' && isVideoSizeChecked ? originalVideoDetails.size : '0',
          ...(uploadType === 'original' && { aiLinkLimitSizeUnits: uploadType === 'original' ? originalVideoDetails.sizeUnit : '' }),
          aiLinkProxyMode: uploadType === 'original' ? '1' : '0',
          aiLinkThreadCount: +threadCount,
          ...(uploadType === 'proxy' && { aiLinkProxyType: proxyVideo.aiLinkProxyType }),
        })
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  const checkUniqueExtensions = (val) => {
    const temp = val?.split(',')?.map((e) => e?.trim());
    const duplucateExts = temp?.filter((itm, index) => temp?.indexOf(itm) !== index);
    setIsDuplicateVideoExtension(!!duplucateExts?.length);
  };

  const handleVideoProxy = (e) => {
    if (uploadType === 'proxy') {
      if (e.target.name === 'extensions') {
        checkUniqueExtensions(e?.target?.value);
      }
      setProxyVideo({ ...proxyVideo, [e.target.name]: e.target.value.trim() });
    } else {
      if (e.target.name === 'extensions') {
        checkUniqueExtensions(e?.target?.value);
      }

      if (e.target.name === 'size' && e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
        setOriginalVideoDetails({ ...originalVideoDetails, [e.target.name]: e.target.value.trim() });
      } else if (e.target.name === 'size' && !e.target.value) {
        setOriginalVideoDetails({ ...originalVideoDetails, [e.target.name]: e.target.value.trim() });
      }

      if (e.target.name !== 'size') {
        setOriginalVideoDetails({ ...originalVideoDetails, [e.target.name]: e.target.value.trim() });
      }
      if (e.target.name !== 'aiLinkProxyType') {
        setOriginalVideoDetails({ ...originalVideoDetails, [e.target.name]: e.target.value.trim() });
      }
    }
  };

  const validateKey = (event) => {
    const { key } = event;
    const isNumeric = /^[0-9]$/.test(key);
    const controlKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'];

    if (!isNumeric && !controlKeys.includes(key)) {
      event.preventDefault();
    }
  };

  const getDialogContent = () => {
    if (infoDialog === 'proxy') {
      return (
        <ul style={{ paddingLeft: 16, fontSize: '14px' }}>
          <li>
            This workflow allows for lower resolution (and possibly watermarked) proxies to be uploaded. It can be undesirable to upload original files due to costs or organizational policies. In this option, DNAfabric will locate and utilize a lower-resolution proxy file for upload instead of the original.
          </li>
          <br />
          <li>
            For the file extensions specified, DNAfabric will look for a proxy file with the same name as the original file in the same tree structure. To locate the proxy, the original file name is used to perform a search in the proxy directory. E.g. If the original file was named DNAfabric_Original_Video.mov, then DNAfabric_Original_Video*.* is used as the search term. The search is performed in the following order:
            <ul style={{ paddingLeft: 16 }}>
              <br />
              <li>The first search is performed in the same directory/sub-directory location in the specified proxy directory.</li>
              <br />
              <li>If the file is not matched, a search is performed in the root directory of the proxy directory.</li>
              <br />
              <li>Finally, a search is performed across all directories and sub-directories. NOTE: This is an expensive operation. It is best to create the proxy directory structure utilizing the above highlighted first and second option.</li>
            </ul>
          </li>
        </ul>
      );
    }
    return (
      <ul style={{ paddingLeft: 16, fontSize: '14px' }}>
        <li>
          This workflow uploads the original assets in the same tree structure as the original.
        </li>
        <br />
        <li>An include only file extension list can be provided.</li>
      </ul>
    );
  };

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '80%', display: 'flex', flexDirection: 'column' }}>
        {/* <Box> */}
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success"
            checked={isAIlinkEnabled}
            onChange={(event) => {
              if (!event.target.checked) {
                setError(false);
                setIsDuplicateVideoExtension(false);
              }
              setAIlinkEnabled(event.target.checked);
            }}
          />
          <Typography color="#FFFFFFB2" variant="subtitle2" ml="18px">Enabling this option activates AI Link capabilities</Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', mt: '24px', gap: '5px', pl: '60px', pb: '10px', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', color: !isAIlinkEnabled && 'text.disabled', width: '100%' }}>
            <Typography variant="subtitle2">Select AI Link configuration:</Typography>
            <Typography fontSize="12px" fontWeight="400" sx={{ whiteSpace: 'nowrap', color: !isAIlinkEnabled ? 'text.disabled' : '#FFFFFFB2', mt: '5px' }}>AI Link must be setup in cloud configs</Typography>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%', gap: 2 }}>
            <FormControl error fullWidth>
              <SdSelect
                size="small"
                displayEmpty
                defaultValue=""
                placeholder="Select from list of configs"
                disabled={!isAIlinkEnabled}
                value={selectAILinkConfig}
                onChange={(e) => {
                  setSelectAILinkConfig(e.target.value);
                  setSelectAILinkBucket('');
                  setSelectedBucketId('');
                  const getProvider = configList?.find((item) => item?.name === e?.target?.value);
                  if (notRequireBucket?.includes(getProvider?.provider)) {
                    setSelectTargetPath('/');
                  } else {
                    setSelectTargetPath('');
                  }
                  configList?.map((item) => {
                    if (item?.name === e?.target?.value) setSelectedConfigProvider(item?.provider);
                    if (item?.name === e.target.value) setFrameIoProjectId(item?.frameio_project_id || '');
                  });
                }}
                sx={{ width: '100%' }}
                MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                error={isAIlinkEnabled && !input?.aiLinkConfig?.value && !configList.map((i) => i.name).includes(selectAILinkConfig)}
              >
                {
                configList.map((item) => (
                  <MenuItem value={item.name}>{item.name}</MenuItem>
                ))
              }
              </SdSelect>
              {
              isAIlinkEnabled && !input?.aiLinkConfig?.value && !configList.map((i) => i.name).includes(selectAILinkConfig) && (
                <FormHelperText>Config is required</FormHelperText>
              )
            }

            </FormControl>
            {!['filecatalyst', 'frameio', 'atempo', 'sdna-rest-api'].includes(selectedConfigProvider) && (
            <FormControl error fullWidth>
              <SdSelect
                size="small"
                displayEmpty
                defaultValue=""
                disabled={!isAIlinkEnabled}
                value={selectAILinkBucket}
                placeholder="Select remote bucket "
                onChange={(e) => {
                  const selectedId = bucketList?.find((itm) => itm?.name === e?.target?.value)?.id;
                  setSelectAILinkBucket(e.target.value);
                  setSelectedBucketId(selectedId);
                  setSelectTargetPath('');
                }}
                sx={{ width: '100%' }}
                MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                error={isAIlinkEnabled && bucketList !== null && !['filecatalyst', 'frameio', 'atempo', 'sdna-rest-api', ...notRequireBucket].includes(selectedConfigProvider) && !bucketList?.map((i) => i?.name)?.includes(selectAILinkBucket)}
                IconComponent={(iconProps) => (
                  (bucketList === null && configList?.length > 0) ? (
                    <CircularProgress
                      size={20}
                      color="primary"
                      {...iconProps}
                    />
                  ) : (
                    <ArrowDropDown {...iconProps} />
                  )
                )}
              >
                {
                bucketList?.map((item) => (
                  <MenuItem value={item?.name}>{item?.name}</MenuItem>
                ))
              }
              </SdSelect>
              {
              isAIlinkEnabled && bucketList !== null && !['filecatalyst', 'frameio', 'atempo', 'sdna-rest-api', ...notRequireBucket].includes(selectedConfigProvider) && !bucketList?.map((i) => i?.name)?.includes(selectAILinkBucket) && (
                <FormHelperText>This field is required</FormHelperText>
              )
            }
            </FormControl>
            )}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'baseline', pl: '60px', pb: '24px', flexDirection: 'column' }}>
          <Typography variant="subtitle2" sx={{ color: !isAIlinkEnabled && 'text.disabled' }}>
            Select a target path
            {' '}
            <span style={{ color: '#ffffffb2' }}> (optional)</span>
            :
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', width: '100%' }}>
            <FormControl
              sx={{ width: '100%' }}
            >
              <SdInput
                variant="outlined"
                // error={isAIlinkEnabled && !selectTargetPath}
                // helperText={isAIlinkEnabled && !selectTargetPath && (!['filecatalyst', 'frameio', 'atempo', 'sdna-rest-api'].includes(selectedConfigProvider)) === !!selectAILinkBucket?.length ? 'target path is required' : ''}
                disabled={!isAIlinkEnabled || (selectedConfigProvider === 'frameio') === !!selectAILinkBucket?.length}
                value={selectedBucketId?.length > 0 && selectTargetPath?.includes(':') ? selectTargetPath?.split(':')[1] : selectTargetPath}
                onChange={(e) => setSelectTargetPath(e.target.value)}
                spellCheck={false}
                size="small"
                placeholder="Select a target path"
                FormHelperTextProps={{ style: { fontSize: '13px', fontWeight: 200 } }}
              />
            </FormControl>
            <Button
              variant="outlined"
              disabled={!isAIlinkEnabled || (['filecatalyst', 'frameio', 'atempo', 'sdna-rest-api'].includes(selectedConfigProvider)) === !!selectAILinkBucket?.length}
              onClick={() => setOpenBrowsePath(true)}
            >
              Browse
            </Button>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', pl: '60px' }}>
          <Box sx={{ flexGrow: 1, mb: '25px' }}>
            <div style={{ display: 'flex', gap: '16px', width: '100%' }}>
              <div style={{ width: '100%' }}>
                <Typography variant="subtitle2" sx={{ color: !isAIlinkEnabled && 'text.disabled' }}>IP/Hostname of Controller:</Typography>
                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', width: '100%' }}>
                  <FormControl sx={{ width: '100%' }}>
                    <SdInput
                      variant="outlined"
                      error={isAIlinkEnabled && (!ipHostname?.length || !ipHostname?.match(portRegex))}
                      // helperText={isAIlinkEnabled && (!ipHostname?.length ? 'Provide a valid hostname/ip:port of DNAfabric Controller' : (!ipHostname?.match(portRegex)) ? 'Provide a valid hostname/ip:port of DNAfabric Controller without "http://" or "https://"' : '')}
                      disabled={!isAIlinkEnabled}
                      value={ipHostname}
                      onChange={(e) => setIpHostname(e.target.value)}
                      spellCheck={false}
                      size="small"
                      placeholder="A link will be created that connects the assets to DNAfabric"
                      FormHelperTextProps={{ style: { fontSize: '13px', fontWeight: 200 } }}
                    />
                    <Typography sx={{ display: 'flex', justifyContent: 'end', fontSize: '13px', fontWeight: '200', color: '#F44336' }}>{isAIlinkEnabled && (!ipHostname?.length ? 'Provide a valid hostname/ip:port of DNAfabric Controller' : (!ipHostname?.match(portRegex)) ? 'Provide a valid hostname/ip:port of DNAfabric Controller without "http://" or "https://"' : '')}</Typography>
                  </FormControl>
                </Box>
              </div>
              <div style={{ width: '100%' }}>
                <Typography variant="subtitle2" sx={{ color: !isAIlinkEnabled && 'text.disabled' }}> Thread Count</Typography>
                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', width: '100%' }}>
                  <FormControl
                    sx={{ width: '100%' }}
                  >
                    <SdInput
                      variant="outlined"
                      error={isAIlinkEnabled && (!threadCount?.length || Number(threadCount) < 1 || Number(threadCount) > 20)}
                      helperText={isAIlinkEnabled && (!threadCount?.length ? 'Thread Count is required' : Number(threadCount) < 1 ? 'Minimum value should be 1' : Number(threadCount) > 20 ? 'Maximum value should be 20' : '')}
                      disabled={!isAIlinkEnabled}
                      value={threadCount}
                      onKeyDown={validateKey}
                      onChange={(e) => setThreadCount(e.target.value)}
                      spellCheck={false}
                      size="small"
                      placeholder="Enter Thread Count"
                      FormHelperTextProps={{ style: { fontSize: '13px', fontWeight: 200 } }}
                    />
                  </FormControl>
                </Box>
              </div>
            </div>
          </Box>
        </Box>

        <>

          <RadioGroup
            onChange={(e) => {
              setUploadType(e?.target?.value);
              setIsDuplicateVideoExtension(false);
            }} value={uploadType}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', pl: '60px' }}>
              <Box>
                <FormControlLabel
                  disabled={!isAIlinkEnabled}
                  value="proxy" control={<Radio />} label={(
                    <Typography variant="body2" color={!isAIlinkEnabled && 'text.disabled'}>
                      Locate Proxy & Check-In
                    </Typography>
                )}
                  sx={{ mr: '0px' }}
                />
                <IconButton disabled={!isAIlinkEnabled} onClick={() => { setInfoDialog('proxy'); }}>
                  <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
                </IconButton>
              </Box>

              {
             isAIlinkEnabled && (
             <>
               <Typography variant="subtitle2" sx={{ pl: '12px' }} color={!isAIlinkEnabled ? 'text.disabled' : '#FFFFFFB2'} fontWeight="400" fontSize="12px" mt="10px">Set rules on how proxies generated by another application will be located and uploaded</Typography>

               <Box display="flex" flexDirection="column" rowGap="10px" sx={{ pl: '12px' }}>
                 <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px' }}>
                   <FormControlLabel
                     label="Upload proxies for matching file extensions:"
                     labelPlacement="start"
                     sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
                     control={(
                       <FormControl disabled={!isAIlinkEnabled || uploadType !== 'proxy'} sx={{ ml: '12px', width: '100%' }}>
                         <SdInput
                           disabled={!isAIlinkEnabled || uploadType !== 'proxy'}
                           variant="outlined"
                           size="small"
                           value={proxyVideo?.extensions}
                           name="extensions"
                           onChange={handleVideoProxy}
                           error={isAIlinkEnabled && uploadType === 'proxy' && (!proxyVideo?.extensions || isDuplicateVideoExtension || (!proxyVideo?.extensions.match(ExtensionRegex)))}
                           helperText={isAIlinkEnabled && uploadType === 'proxy' && ((!proxyVideo?.extensions && 'File extensions is required') || (isDuplicateVideoExtension && 'Extensions must be unique') || (!proxyVideo?.extensions.match(ExtensionRegex) && 'Enter valid extension'))}
                           placeholder="Example: mov, mp4, wmv, avi, flv"
                           InputProps={{
                             sx: { '& .MuiOutlinedInput-input:-webkit-autofill': {
                               color: (!isAIlinkEnabled || uploadType !== 'original') && 'grey !important'
                             } },
                           }}
                         />
                       </FormControl>
                      )}
                   />
                 </Box>

                 <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '20px', mt: '10px' }}>
                   <FormControlLabel
                     label="Proxies Directory:"
                     labelPlacement="start"
                     sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
                     control={(
                       <FormControl disabled={!isAIlinkEnabled || uploadType !== 'proxy'} sx={{ ml: '12px', width: '100%' }}>
                         <SdInput
                           disabled={!isAIlinkEnabled || uploadType !== 'proxy'}
                           variant="outlined"
                           size="small"
                           name="directory"
                           value={proxyVideo?.directory}
                           onChange={handleVideoProxy}
                           error={isAIlinkEnabled && !proxyVideo?.directory && uploadType === 'proxy'}
                           helperText={isAIlinkEnabled && uploadType === 'proxy' && !proxyVideo?.directory ? 'Proxy directory is required' : ''}
                           placeholder="Browse through the directory"
                           InputProps={{
                             sx: { '& .MuiOutlinedInput-input:-webkit-autofill': {
                               color: (!isAIlinkEnabled || uploadType !== 'original') && 'grey !important'
                             } },
                           }}
                         />
                       </FormControl>
                      )}
                   />
                   <Button
                     disabled={!isAIlinkEnabled || uploadType !== 'proxy'}
                     variant="outlined"
                     onClick={() => setOpendirectory(true)}
                   >
                     Browse
                   </Button>
                 </Box>

                 <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px' }}>
                   <FormControlLabel
                     label="Proxies Type:"
                     labelPlacement="start"
                     sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
                     control={(
                       <FormControl disabled={!isAIlinkEnabled || uploadType !== 'proxy'} sx={{ ml: '12px', width: '100%' }}>
                         <SdSelect
                           size="small"
                           displayEmpty
                           defaultValue=""
                           name="aiLinkProxyType"
                           disabled={!isAIlinkEnabled || uploadType !== 'proxy'}
                           value={proxyVideo?.aiLinkProxyType}
                           placeholder="Select proxy Type "
                           onChange={handleVideoProxy}
                           sx={{ width: '100%' }}
                           MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                           error={isAIlinkEnabled && !proxyVideo?.aiLinkProxyType && uploadType === 'proxy'}
                           helperText={isAIlinkEnabled && uploadType === 'proxy' && !proxyVideo?.aiLinkProxyType ? 'Proxy Type is required' : ''}
                         >
                           {
                             proxyTypeOption?.map((item) => (
                               <MenuItem value={item?.value}>{item?.label}</MenuItem>
                             ))
                           }
                         </SdSelect>
                       </FormControl>
                      )}
                   />
                 </Box>
               </Box>
             </>
             )
          }
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', pl: '60px', mt: '20px' }}>
              <Box>
                <FormControlLabel
                  disabled={!isAIlinkEnabled}
                  value="original" control={<Radio />} label={(
                    <Typography variant="body2" color={!isAIlinkEnabled && 'text.disabled'}>
                      Original Upload
                    </Typography>
                )}
                  sx={{ mr: '0px' }}
                />
                <IconButton disabled={!isAIlinkEnabled} onClick={() => { setInfoDialog('original'); }}>
                  <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
                </IconButton>
              </Box>
              {
            isAIlinkEnabled && (
              <>
                <Typography fontSize="12px" fontWeight="400" mt="10px" sx={{ whiteSpace: 'nowrap', pl: '12px', color: (!isAIlinkEnabled && uploadType !== 'original') ? 'text.disabled' : '#FFFFFFB2' }}>Set rules on how original files will be located and uploaded</Typography>

                <Box display="flex" flexDirection="column" rowGap="10px" sx={{ pl: '12px' }}>
                  <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px' }}>
                    <FormControlLabel
                      label="Upload original for matching file extensions:"
                      labelPlacement="start"
                      sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
                      control={(
                        <FormControl disabled={!isAIlinkEnabled || uploadType !== 'original'} sx={{ ml: '12px', width: '100%' }}>
                          <SdInput
                            autoFocus={false}
                            disabled={!isAIlinkEnabled || uploadType !== 'original'}
                            variant="outlined"
                            size="small"
                            value={originalVideoDetails?.extensions}
                            name="extensions"
                            onChange={handleVideoProxy}
                            error={isAIlinkEnabled && uploadType === 'original' && (!originalVideoDetails?.extensions || isDuplicateVideoExtension || (!originalVideoDetails?.extensions.match(ExtensionRegex)))}
                            helperText={isAIlinkEnabled && uploadType === 'original' && ((!originalVideoDetails?.extensions && 'File extensions is required') || (isDuplicateVideoExtension && 'Extensions must be unique') || (!originalVideoDetails?.extensions.match(ExtensionRegex) && 'Enter valid extension'))}
                            placeholder="Example: mov, mp4, wmv, avi, flv"
                            InputProps={{
                              sx: { '& .MuiOutlinedInput-input:-webkit-autofill': {
                                color: (!isAIlinkEnabled || uploadType !== 'original') && 'grey !important'
                              } },
                            }}
                          />
                        </FormControl>
                      )}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px' }}>
                    <FormControlLabel
                      disabled={!isAIlinkEnabled || uploadType !== 'original'}
                      name="isVideoSizeChecked"
                      label=""
                      labelPlacement="end"
                      sx={{
                        m: 0,
                        whiteSpace: 'nowrap',
                        justifyContent: 'space-between',
                      }}
                      control={(
                        <Checkbox
                          sx={{ pl: 0 }}
                          name="isVideoSizeChecked" checked={isVideoSizeChecked}
                          onChange={(e) => {
                            if (!e?.target?.checked) {
                              setOriginalVideoDetails((pre) => ({ ...pre, size: '0' }));
                            }
                            setIsVideoSizeChecked(e?.target?.checked);
                          }}
                        />
                      )}
                    />
                    <Typography variant="subtitle2" mr="10px" fontWeight="light" sx={{ whiteSpace: 'nowrap', color: (!isAIlinkEnabled || uploadType !== 'original') && 'text.disabled' }}>Do not upload files larger than </Typography>

                    <FormControl sx={{ width: '60%' }} disabled={!isAIlinkEnabled || uploadType !== 'original' || !isVideoSizeChecked}>
                      <SdInput
                        autoFocus={false}
                        disabled={!isAIlinkEnabled || uploadType !== 'original' || !isVideoSizeChecked}
                        variant="outlined"
                        size="small"
                        value={originalVideoDetails?.size}
                        name="size"
                        onChange={handleVideoProxy}
                        error={isAIlinkEnabled && uploadType === 'original' && isVideoSizeChecked && (!originalVideoDetails?.size || originalVideoDetails?.size === '0')}
                        helperText={isAIlinkEnabled && uploadType === 'original' && isVideoSizeChecked && ((!originalVideoDetails?.size && 'Size is required') || (originalVideoDetails?.size === '0' && 'Must be greater than 0'))}
                        FormHelperTextProps={{ style: { whiteSpace: 'nowrap' } }}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end" sx={{ '& p': { fontSize: '14px', marginRight: '10px' } }}>
                              MB
                            </InputAdornment>),
                          sx: { '& .MuiOutlinedInput-input:-webkit-autofill': {
                            color: (!isAIlinkEnabled || uploadType !== 'original') && 'grey !important'
                          } },
                        }}
                      />
                    </FormControl>

                    {/* <FormControl fullWidth sx={{ ml: '8px' }}>
                      <Select
                        size="small" disabled={!isAIlinkEnabled || uploadType !== 'original'}
                        name="sizeUnit"
                        value={originalVideoDetails?.sizeUnit}
                        onChange={handleVideoProxy}
                      >
                        {
                          sizeByteDropdown.map((item) => (
                            <MenuItem value={item}>{item}</MenuItem>
                          ))
                        }
                      </Select>
                    </FormControl> */}
                  </Box>
                </Box>
              </>
            )
          }
            </Box>

          </RadioGroup>
        </>
      </Box>
      {opendirectory && (
      <FolderSelectSingle
        targetValue=""
        clientMachine={project?.clientmachineId}
        onSubmit={(newFolder: string) => {
          setProxyVideo({ ...proxyVideo, directory: newFolder });
          setOpendirectory(false);
        }}
        pathParts={[]}
        open={opendirectory} onClose={() => setOpendirectory(false)}
      />
      )}
      {openBrowsePath && (
        <FolderSelectSingle
          targetValue=""
          jobOwner={project?.jobOwner}
          onSubmit={(newFolder: string) => {
            if (newFolder) {
              const updatedPath = newFolder?.replace(`${selectAILinkConfig}:${selectedBucketId ? `${selectedBucketId}:${selectAILinkBucket}` : selectAILinkBucket}`, '');
              setSelectTargetPath(updatedPath);
            }
            setOpenBrowsePath(false);
          }}
          configType={selectedConfigProvider}
          parent="options"
          pathParts={[]}
          foldersPath="/"
          frameIoProjectId={frameIoProjectId || ''}
          sourceConfig={selectAILinkConfig}
          sourceBucket={selectedBucketId ? `${selectedBucketId}:${selectAILinkBucket}` : selectAILinkBucket}
          clientMachine={project?.clientmachineId}
          open={openBrowsePath}
          onClose={() => setOpenBrowsePath(() => false)}
        />
      )}
      <ConfirmationDialog
        title={infoDialog === 'proxy' ? 'Locate Proxy & Upload' : 'Upload Original'}
        variant="info"
        message=""
        open={infoDialog.length > 0}
        onCancel={() => { setInfoDialog(''); }}
        extensionField={getDialogContent()}
      />
    </SectionDiv>
  );
};

export default AILink;
