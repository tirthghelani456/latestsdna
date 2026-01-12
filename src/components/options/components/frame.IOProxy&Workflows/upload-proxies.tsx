/* eslint-disable array-callback-return */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Box, Button, Checkbox, Dialog, DialogContent, FormControl, FormControlLabel, FormHelperText, IconButton, MenuItem, Radio, RadioGroup, Select, styled, Switch, Tooltip, Typography } from '@material-ui/core';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { InfoOutlined } from '@material-ui/icons';
import { useDialog } from 'src/hooks/use-dialog';
import { FolderSelectSingle } from 'src/components/misc/folder-select-single';
import { SdInput } from 'src/shared/components/sd-input';
import { projectApi } from 'src/api/project';
import { useAuth } from 'src/hooks/use-auth';
import { ProjectContext } from 'src/contexts/project-context';
import { darkError } from 'src/colors';

const SectionDiv = styled('div')(
  (() => ({
    // display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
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

const UploadProxies = ({ data, input, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const { project } = useContext(ProjectContext);
  const { logout } = useAuth();
  const extensionCollection = [];
  const ExtensionRegex = /^[a-zA-Z0-9,.]+$/;
  const placeholderExtensionRegex = /^[a-zA-Z0-9,.*]+$/;
  const [allValidate, setAllValidate] = useState<any>({});
  const [isProxyFinalError, setIsProxyFinalError] = useState(false);
  const [extensionError, setExtensionError] = useState<any>(false);
  // const [regexError, setRegexError] = useState<any>(false);
  const [isUploadProxies, setIsUploadProxies] = useState(data?.value === 'true');
  const [frameIOTarget, setFrameIOTarget] = useState([]);
  const [selectTargetFolder, setSelectTargetFolder] = useState(input?.targetDropdownlist?.value.split(':')[0]);
  const [frameIOPath, setFrameIOPath] = useState(input?.targetDropdownlist?.value.split(':')[1]);
  const [ipHostname, setIpHostname] = useState(input?.frameIoIpHostname?.value);
  const [uploadProxiesInfoOpen, handleOpenUploadProxiesInfo, handleCloseUploadProxiesInfo] = useDialog();
  const [openProxyDirectory, setOpenProxyDirectory] = useState<boolean>(false);
  const [openBrowsePath, setOpenBrowsePath] = useState<boolean>(false);
  const [extensionCollectionList, setExtensionCollectionList] = useState([]);

  const [isPlaceholderEnable, setIsPlaceholderEnable] = useState(input?.isPlaceholderEnable?.value === 'true');
  const [isVideoEnable, setIsVideoEnable] = useState(input?.isVideoEnable?.value === 'true');
  const [isPdfEnable, setIsPdfEnable] = useState(input?.isPdfEnable?.value === 'true');
  const [isImageEnable, setIsImageEnable] = useState(input?.isImageEnable?.value === 'true');
  const [frameIoProjectId, setFrameIoProjectId] = useState('');
  // const portRegex = /^(http|https):\/\//i;
  const portRegex = /^(?:(?:[a-zA-Z0-9]|[a-zA-Z0-9][a-zA-Z0-9-]*[a-zA-Z0-9])\.)*(?:[A-Za-z0-9]|[A-Za-z0-9][A-Za-z0-9-]*[A-Za-z0-9]):\d+$/;

  const [error, setError] = useState<any>({});

  const [isDuplicateExtension, setIsDuplicateExtension] = useState<any>({
    placeholder: false,
    video: false,
    image: false,
    pdf: false
  });

  const initialPlaceholder = {
    proxyExtensions: input?.placeholderExtensions?.value,
    proxySize: input?.placeholderSize?.value,
    proxySizeUnit: (input?.placeholderSizeUnit?.value || 'KB'),
  };

  const initialPdf = {
    proxyExtensions: input?.pdfExtensions?.value,
    proxySize: input?.pdfSize?.value,
    proxySizeUnit: (input?.pdfSizeUnit?.value || 'KB')
  };

  const initialImage = {
    proxyExtensions: input?.imageExtensions?.value,
    proxySize: input?.imageSize?.value,
    proxySizeUnit: (input?.imageSizeUnit?.value || 'KB'),
  };

  const initialVideo = {
    proxyExtensions: input?.videoExtensions?.value,
    proxyDirectory: input?.videoDirectory?.value,
    proxySize: input?.videoSize?.value,
    proxySizeUnit: (input?.videoSizeUnit?.value || 'KB'),
  };

  const [placeholder, setPlaceholder] = useState({
    proxyExtensions: input?.placeholderExtensions?.value,
    proxySize: input?.placeholderSize?.value,
    proxySizeUnit: (input?.placeholderSizeUnit?.value || 'KB'),
  });

  const [pdf, setPdf] = useState({
    proxyExtensions: input?.pdfExtensions?.value,
    proxySize: input?.pdfSize?.value,
    proxySizeUnit: (input?.pdfSizeUnit?.value || 'KB')
  });

  const [image, setImage] = useState({
    proxyExtensions: input?.imageExtensions?.value,
    proxySize: input?.imageSize?.value,
    proxySizeUnit: (input?.imageSizeUnit?.value || 'KB'),
  });

  const [video, setVideo] = useState({
    proxyExtensions: input?.videoExtensions?.value,
    proxyDirectory: input?.videoDirectory?.value,
    proxySize: input?.videoSize?.value,
    proxySizeUnit: (input?.videoSizeUnit?.value || 'KB'),
  });

  // api
  const getFrameIOTarget = async () => {
    try {
      const result = await projectApi.getConfigProviderList('Frame.io');
      setFrameIOTarget(result);
      // setSelectTargetFolder(input?.dropdownList.value?.length ? input?.dropdownList.value : result[0]?.name);
      setSelectTargetFolder(input?.targetDropdownlist?.value?.length ? input?.targetDropdownlist?.value.split(':')[0] : result[0]?.name);
      if (input?.targetDropdownlist?.value?.length) {
        result?.map((item) => {
          if (item?.name === input?.targetDropdownlist?.value.split(':')[0]) {
            setFrameIoProjectId(item?.frameio_project_id);
          }
        });
      } else {
        setFrameIoProjectId(result[0]?.frameio_project_id);
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }
    }
  };

  useEffect(() => {
    getFrameIOTarget().catch(console.error);
  }, []);

  const isSaveChangeDisableOrNot = !!(isUploadProxies ? !!(selectTargetFolder && ipHostname && frameIOPath && (isPdfEnable || isImageEnable || isVideoEnable || isPlaceholderEnable)) : true);

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    setError({
      ...error,
      ...(isPlaceholderEnable && {
        isPlaceholderError: Object.values(placeholder).every((value) => value && placeholder?.proxySize !== '0')
      }),

      ...(isPdfEnable && {
        isPdfError: Object.values(pdf).every((value) => value && pdf?.proxySize !== '0')
      }),

      ...(isVideoEnable && {
        isVideoError: Object.values(video).every((value) => value && video?.proxySize !== '0')
      }),

      ...(isImageEnable && {
        isImageError: Object.values(image).every((value) => value && image?.proxySize !== '0')
      })
    });
  }, [isPlaceholderEnable, isPdfEnable, isVideoEnable, isImageEnable, placeholder, pdf, video, image]);

  useEffect(() => {
    if ((isUploadProxies !== (data?.value === 'true')) && !isProxyFinalError && !extensionError && ipHostname?.match(portRegex)) {
      handleChangeData(false);
    } else if (isUploadProxies && ((selectTargetFolder !== (input?.targetDropdownlist?.value.split(':')[0])) || (frameIOPath !== (input?.targetDropdownlist?.value.split(':')[1]))) && !isProxyFinalError && !extensionError && ipHostname?.match(portRegex)) {
      handleChangeData(false);
    } else if (isUploadProxies && ((ipHostname !== (input?.frameIoIpHostname?.value))) && !isProxyFinalError && !extensionError && ipHostname?.match(portRegex)) {
      handleChangeData(false);
    } else if (isUploadProxies && ((isPdfEnable !== (input?.isPdfEnable?.value === 'true') && !isPdfEnable && !isProxyFinalError && !extensionError) || (isPdfEnable && (JSON.stringify(pdf) !== JSON.stringify(initialPdf)) && !isProxyFinalError && !extensionError && ipHostname?.match(portRegex)))) {
      handleChangeData(false);
    } else if (isUploadProxies && ((isImageEnable !== (input?.isImageEnable?.value === 'true') && !isImageEnable && !isProxyFinalError && !extensionError) || (isImageEnable && (JSON.stringify(image) !== JSON.stringify(initialImage)) && !isProxyFinalError && !extensionError && ipHostname?.match(portRegex)))) {
      handleChangeData(false);
    } else if (isUploadProxies && ((isVideoEnable !== (input?.isVideoEnable?.value === 'true') && !isVideoEnable && !isProxyFinalError && !extensionError) || (isVideoEnable && (JSON.stringify(video) !== JSON.stringify(initialVideo)) && !isProxyFinalError && !extensionError && ipHostname?.match(portRegex)))) {
      handleChangeData(false);
    } else if (isUploadProxies && ((isPlaceholderEnable !== (input?.isPlaceholderEnable?.value === 'true') && !isPlaceholderEnable && !isProxyFinalError && !extensionError) || (isPlaceholderEnable && (JSON.stringify(placeholder) !== JSON.stringify(initialPlaceholder)) && !isProxyFinalError && !extensionError && ipHostname?.match(portRegex)))) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [selectTargetFolder, ipHostname, frameIOPath, isUploadProxies, pdf, image, video, placeholder, isImageEnable, isPdfEnable, isVideoEnable, isPlaceholderEnable, isProxyFinalError]);

  useMemo(() => {
    setIsProxyFinalError(Object.values(error).some((e) => !e));
    setExtensionError(Object.values(isDuplicateExtension).some((e) => e));
  }, [error]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        uploadFrameioProxiesEnabled: `${isUploadProxies}`,
        uploadFrameioProxyTarget: `${selectTargetFolder}:${frameIOPath}`,
        frameioTargetPath: '',
        frameioTargetAssetId: '',
        frameioLinkIpPort: `${ipHostname}`,

        uploadFrameioPlaceholderProxy: `${isPlaceholderEnable}`,
        uploadFrameioPlaceholderExtensions: isPlaceholderEnable ? placeholder?.proxyExtensions : '',
        uploadFrameioPlaceholderProxyDirectory: '',
        uploadFrameioPlaceholderProxySize: isPlaceholderEnable ? placeholder?.proxySize : '0',
        uploadFrameioPlaceholderProxySizeUnits: isPlaceholderEnable ? placeholder?.proxySizeUnit : '',

        uploadFrameioVideoProxy: `${isVideoEnable}`,
        uploadFrameioVideoProxyDirectory: isVideoEnable ? video?.proxyDirectory : '',
        uploadFrameioVideoProxyExtensions: isVideoEnable ? video?.proxyExtensions : '',
        uploadFrameioVideoProxySize: isVideoEnable ? video?.proxySize : '0',
        uploadFrameioVideoProxySizeUnits: isVideoEnable ? video?.proxySizeUnit : '',

        uploadFrameioPdfProxy: `${isPdfEnable}`,
        uploadFrameioPdfExtensions: isPdfEnable ? pdf?.proxyExtensions : '',
        uploadFrameioPdfProxyDirectory: '',
        uploadFrameioPdfProxySize: isPdfEnable ? pdf?.proxySize : '0',
        uploadFrameioPdfProxySizeUnits: isPdfEnable ? pdf?.proxySizeUnit : '',

        uploadFrameioImageProxy: `${isImageEnable}`,
        uploadFrameioImageExtensions: isImageEnable ? image?.proxyExtensions : '',
        uploadFrameioImageDirectory: '',
        uploadFrameioImageSize: isImageEnable ? image?.proxySize : '0',
        uploadFrameioImageSizeUnits: isImageEnable ? image?.proxySizeUnit : '',
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.value === 'placeholder') {
      if (event.target.checked) {
        delete error?.isPdfError;
        delete error?.isVideoError;
        delete error?.isImageError;
      } else if (!event.target.checked) { delete error?.isPlaceholderError; }
      setIsPlaceholderEnable(!isPlaceholderEnable);
      setIsImageEnable(false);
      setIsPdfEnable(false);
      setIsVideoEnable(false);
    } else if (event.target.value === 'video') {
      if (event.target.checked) {
        delete error?.isPlaceholderError;
      } else if (!event.target.checked) { delete error?.isVideoError; }
      setIsPlaceholderEnable(false);
      setIsImageEnable(isImageEnable);
      setIsPdfEnable(isPdfEnable);
      setIsVideoEnable(!isVideoEnable);
    } else if (event.target.value === 'pdf') {
      if (event.target.checked) {
        delete error?.isPlaceholderError;
      } else if (!event.target.checked) { delete error?.isPdfError; }
      setIsPlaceholderEnable(false);
      setIsImageEnable(isImageEnable);
      setIsPdfEnable(!isPdfEnable);
      setIsVideoEnable(isVideoEnable);
    } else if (event.target.value === 'image') {
      if (event.target.checked) {
        delete error?.isPlaceholderError;
      } else if (!event.target.checked) { delete error?.isImageError; }
      setIsPlaceholderEnable(false);
      setIsImageEnable(!isImageEnable);
      setIsPdfEnable(isPdfEnable);
      setIsVideoEnable(isVideoEnable);
    } else {
      setIsPlaceholderEnable(false);
      setIsImageEnable(false);
      setIsPdfEnable(false);
      setIsVideoEnable(false);
    }

    const temp = { ...allValidate };
    if (event.target.checked === false) {
      delete temp?.[event.target.value];
      setAllValidate(temp);
    }
  };

  useMemo(() => {
    if (isImageEnable && image?.proxyExtensions?.length) {
      const temp = image?.proxyExtensions?.split(',');
      extensionCollection.push(...temp);
    }
    if (isPlaceholderEnable && placeholder?.proxyExtensions?.length) {
      const temp = placeholder?.proxyExtensions?.split(',');
      extensionCollection.push(...temp);
    }
    if (isVideoEnable && video?.proxyExtensions?.length) {
      const temp = video?.proxyExtensions?.split(',');
      extensionCollection.push(...temp);
    }
    if (isPdfEnable && pdf?.proxyExtensions?.length) {
      const temp = pdf?.proxyExtensions?.split(',');
      extensionCollection.push(...temp);
    }
    setExtensionCollectionList(extensionCollection);
  }, [isUploadProxies, isImageEnable, isPlaceholderEnable, isVideoEnable, isPdfEnable, image?.proxyExtensions, pdf?.proxyExtensions, video?.proxyExtensions, placeholder?.proxyExtensions]);

  const checkUniqueExtensions = (event, type) => {
    const inputValue = event.target.value;
    const cursorPosition = event.target.selectionStart;
    const match = inputValue.substr(0, cursorPosition).match(/[^,]*$/);
    let currentWord = match ? match[0].trim() : '';
    if (inputValue[cursorPosition - 1] === ',') {
      currentWord = `${currentWord.trim()},`;
    }

    let flag = false;
    extensionCollectionList?.map((item) => {
      if (flag === false) {
        if (currentWord === item) {
          flag = true;
        }
      }
      setIsDuplicateExtension({ ...isDuplicateExtension, [type]: flag });
    });
  };

  const handlePlaceholderProxy = (e) => {
    if (e.target.name === 'proxyExtensions') {
      checkUniqueExtensions(e, 'placeholder');
    }

    if (e.target.name === 'proxyExtensions' && placeholder?.proxyExtensions === '*') {
      setPlaceholder({ ...placeholder, [e.target.name]: '' });
    }

    if (e.target.name === 'proxySize' && e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
      setPlaceholder({ ...placeholder, [e.target.name]: e.target.value.trim() });
    } else if (e.target.name === 'proxySize' && !e.target.value) {
      setPlaceholder({ ...placeholder, [e.target.name]: e.target.value.trim() });
    }

    if (e.target.name !== 'proxySize' && !(e.target.name === 'proxyExtensions' && placeholder?.proxyExtensions === '*')) {
      setPlaceholder({ ...placeholder, [e.target.name]: e.target.value.trim() });
    }
  };

  const handlePdfProxy = (e) => {
    if (e.target.name === 'proxyExtensions') {
      checkUniqueExtensions(e, 'pdf');
    }

    if (e.target.name === 'proxySize' && e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
      setPdf({ ...pdf, [e.target.name]: e.target.value.trim() });
    } else if (e.target.name === 'proxySize' && !e.target.value) {
      setPdf({ ...pdf, [e.target.name]: e.target.value.trim() });
    }

    if (e.target.name !== 'proxySize') {
      setPdf({ ...pdf, [e.target.name]: e.target.value.trim() });
    }
  };

  const handleVideoProxy = (e) => {
    if (e.target.name === 'proxyExtensions') {
      checkUniqueExtensions(e, 'video');
    }

    if (e.target.name === 'proxySize' && e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
      setVideo({ ...video, [e.target.name]: e.target.value.trim() });
    } else if (e.target.name === 'proxySize' && !e.target.value) {
      setVideo({ ...video, [e.target.name]: e.target.value.trim() });
    }

    if (e.target.name !== 'proxySize') {
      setVideo({ ...video, [e.target.name]: e.target.value.trim() });
    }
  };

  const handleImageProxy = (e) => {
    if (e.target.name === 'proxyExtensions') {
      checkUniqueExtensions(e, 'image');
    }

    if (e.target.name === 'proxySize' && e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
      setImage({ ...image, [e.target.name]: e.target.value.trim() });
    } else if (e.target.name === 'proxySize' && !e.target.value) {
      setImage({ ...image, [e.target.name]: e.target.value.trim() });
    }

    if (e.target.name !== 'proxySize') {
      setImage({ ...image, [e.target.name]: e.target.value.trim() });
    }
  };

  return (
    <SectionDiv id={data?.key}>
      {/* <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}> */}
      <Box sx={{ mb: '40px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          Upload Frame.IO Proxies

          <IconButton onClick={handleOpenUploadProxiesInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="body2" color="#FFFFFFB2">Upload a proxy or placeholder entry to Frame.IO for search and browse</Typography>
      </Box>

      {/* <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}> */}
      <Box>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success"
            checked={isUploadProxies}
            onChange={(event) => {
              if (!event.target.checked) {
                setError({});
                setIsImageEnable(false);
                setIsPlaceholderEnable(false);
                setIsVideoEnable(false);
                setIsPdfEnable(false);
              }
              setIsUploadProxies(event.target.checked);
            }}
          />
          <Typography color="#FFFFFFB2" variant="subtitle2" ml="18px">Enabling this option will upload proxies to Frame.IO</Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', mt: '24px', gap: '20px', pb: '24px' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', color: !isUploadProxies && 'text.disabled' }}>
            <Typography variant="subtitle2">Select Frame.IO target:</Typography>
            <Typography fontSize="12px" fontWeight="400" sx={{ whiteSpace: 'nowrap', color: !isUploadProxies ? 'text.disabled' : '#FFFFFFB2' }}>Frame.IO must be setup in cloud configs</Typography>
          </Box>

          <FormControl error fullWidth>
            <Select
              size="small"
              displayEmpty
              defaultValue=""
              disabled={!isUploadProxies}
              value={selectTargetFolder}
              sx={{ width: '100%' }}
              onChange={(e) => {
                setSelectTargetFolder(e.target.value);
                frameIOTarget?.map((item) => {
                  if (item?.name === e.target.value) setFrameIoProjectId(item?.frameio_project_id);
                });
              }}
              error={isUploadProxies && !frameIOTarget.map((i) => i.name).includes(selectTargetFolder)}
            >
              {
                frameIOTarget.map((item) => (
                  <MenuItem value={item.name}>{item.name}</MenuItem>
                ))
              }
            </Select>
            {
              isUploadProxies && !frameIOTarget.map((i) => i.name).includes(selectTargetFolder) && (
                <FormHelperText>Frame.IO target is required</FormHelperText>
              )
            }
          </FormControl>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', pb: '24px' }}>
          <Typography variant="subtitle2" sx={{ color: !isUploadProxies && 'text.disabled' }}>Select a Frame.IO path:</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', width: 'calc(100% - 248px)' }}>
            <FormControl
              sx={{ width: '100%' }}
            >
              <SdInput
                variant="outlined"
                error={isUploadProxies && !frameIOPath}
                helperText={isUploadProxies && !frameIOPath ? 'Frame.IO path is required' : ''}
                disabled={!isUploadProxies}
                value={frameIOPath}
                onChange={(e) => setFrameIOPath(e.target.value)}
                spellCheck={false}
                size="small"
              // InputProps={{
              //   readOnly: true
              // }}
                placeholder="Select a Frame.IO path"
                FormHelperTextProps={{ style: { fontSize: '13px', fontWeight: 200 } }}
              />
            </FormControl>
            <Button
              variant="outlined"
              disabled={!isUploadProxies}
              onClick={() => setOpenBrowsePath(true)}
            >
              Browse
            </Button>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', pb: '24px', borderBottom: '1px solid #2A2F3C' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Typography variant="subtitle2" sx={{ color: !isUploadProxies && 'text.disabled' }}>IP/Hostname of Controller:</Typography>
            <Tooltip title="A link will be created in Frame.IO that connects the Frame.IO asset to DNAfabric">
              <IconButton disabled={!isUploadProxies} sx={{ p: 0 }}>
                <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
              </IconButton>
            </Tooltip>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', pb: '16px', gap: '10px', width: 'calc(100% - 248px)' }}>
            <FormControl
              sx={{ width: '100%' }}
            >
              <SdInput
                variant="outlined"
                error={isUploadProxies && (!ipHostname?.length || !ipHostname?.match(portRegex))}
                helperText={isUploadProxies && (!ipHostname?.length ? 'Provide a valid hostname/ip:port of DNAfabric Controller' : (!ipHostname?.match(portRegex)) ? 'Provide a valid hostname/ip:port of DNAfabric Controller without "http://" or "https://"' : '')}
                disabled={!isUploadProxies}
                value={ipHostname}
                onChange={(e) => setIpHostname(e.target.value)}
                spellCheck={false}
                size="small"
                placeholder="Provide a valid hostname/ip:port of DNAfabric Controller"
                FormHelperTextProps={{ style: { fontSize: '13px', fontWeight: 200 } }}
              />
            </FormControl>
          </Box>
        </Box>

        <Typography variant="subtitle2" sx={{ pt: '20px', pl: '10px', color: !isUploadProxies && 'text.disabled' }}>Please select a proxy option: </Typography>

        <>
          <Box sx={{ display: 'flex', flexDirection: 'column', p: '28px 16px 10px' }}>
            <FormControlLabel value="placeholder" control={<Checkbox disabled={!isUploadProxies} checked={isPlaceholderEnable} />} onChange={handleChange} label={<Typography variant="body2" color={!isUploadProxies ? 'text.disabled' : '#FFFFFFB2'}>Enabling this option will create a placeholder file in Frame.IO</Typography>} />
            {
            isPlaceholderEnable && (
              <Box display="flex" flexDirection="column" rowGap="10px">
                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px' }}>
                  <FormControlLabel
                    label="Source file extensions:"
                    labelPlacement="start"
                    sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
                    control={(
                      <FormControl disabled={!isUploadProxies} sx={{ ml: '12px', width: '100%' }}>
                        <SdInput
                          disabled={!isUploadProxies}
                          variant="outlined"
                          size="small"
                          name="proxyExtensions"
                          value={placeholder?.proxyExtensions}
                          onChange={handlePlaceholderProxy}
                          error={isUploadProxies && (!placeholder?.proxyExtensions || isDuplicateExtension?.placeholder || (!placeholder?.proxyExtensions.match(placeholderExtensionRegex)))}
                          helperText={isUploadProxies && ((!placeholder?.proxyExtensions ? 'File extensions is required' : '') || (isDuplicateExtension?.placeholder && 'Extensions must be unique') || (!placeholder?.proxyExtensions.match(placeholderExtensionRegex) && 'Enter valid extension'))}
                          placeholder="Example: mov, mp4, wmv, avi, flv, bmp, pmg, jpg, dicom, ppt, pptx, doc, docx, xls, xlsx, txt, json, xml, csv"
                        />
                      </FormControl>
                    )}
                  />
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'baseline', mt: '10px' }}>
                  <Typography variant="subtitle2" mr="10px" fontWeight="light" sx={{ whiteSpace: 'nowrap', color: !isUploadProxies && 'text.disabled' }}>Create an empty asset when source files are larger than: </Typography>

                  <FormControl fullWidth>
                    <SdInput
                      disabled={!isUploadProxies}
                      variant="outlined"
                      size="small"
                      value={placeholder?.proxySize}
                      name="proxySize"
                      onChange={handlePlaceholderProxy}
                      error={isUploadProxies && (!placeholder?.proxySize || placeholder?.proxySize === '0')}
                      helperText={isUploadProxies && ((!placeholder?.proxySize && 'Size is required') || (placeholder?.proxySize === '0' && 'Must be greater than 0'))}
                    />
                  </FormControl>

                  <FormControl fullWidth sx={{ ml: '8px' }}>
                    <Select
                      size="small"
                      disabled={!isUploadProxies}
                      name="proxySizeUnit"
                      value={placeholder?.proxySizeUnit}
                      onChange={handlePlaceholderProxy}

                    >
                      {
                        sizeByteDropdown.map((item) => (
                          <MenuItem value={item}>{item}</MenuItem>
                        ))
                      }
                    </Select>
                  </FormControl>
                </Box>
              </Box>
            )
          }
          </Box>

          <OrDivider />

          <Box sx={{ display: 'flex', flexDirection: 'column', p: '24px 16px 0px' }}>
            <FormControlLabel value="video" control={<Checkbox disabled={!isUploadProxies} checked={isVideoEnable} />} onChange={handleChange} label={<Typography variant="body2" color={!isUploadProxies ? 'text.disabled' : '#FFFFFFB2'}>Enabling this option will upload a video proxy file in Frame.IO</Typography>} />

            {
            isVideoEnable && (
              <>
                <Typography variant="subtitle2" color={!isUploadProxies ? 'text.disabled' : '#FFFFFFB2'} fontWeight="400" fontSize="12px" mt="20px">The video proxy must be generated</Typography>

                <Box display="flex" flexDirection="column" rowGap="10px" sx={{ pl: '12px' }}>
                  <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px' }}>
                    <FormControlLabel
                      label="Video file extensions:"
                      labelPlacement="start"
                      sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
                      control={(
                        <FormControl disabled={!isUploadProxies} sx={{ ml: '12px', width: '100%' }}>
                          <SdInput
                            disabled={!isUploadProxies}
                            variant="outlined"
                            size="small"
                            value={video?.proxyExtensions}
                            name="proxyExtensions"
                            onChange={handleVideoProxy}
                            error={isUploadProxies && (!video?.proxyExtensions || isDuplicateExtension?.video || (!video?.proxyExtensions.match(ExtensionRegex)))}
                            helperText={isUploadProxies && ((!video?.proxyExtensions && 'File extensions is required') || (isDuplicateExtension?.video && 'Extensions must be unique') || (!video?.proxyExtensions.match(ExtensionRegex) && 'Enter valid extension'))}
                            placeholder="Example: mov, mp4, wmv, avi, flv"
                          />
                        </FormControl>
                      )}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px' }}>
                    <Typography variant="subtitle2" mr="10px" fontWeight="light" sx={{ whiteSpace: 'nowrap', color: !isUploadProxies && 'text.disabled' }}>Upload proxies when files are larger than: </Typography>

                    <FormControl fullWidth disabled={!isUploadProxies}>
                      <SdInput
                        disabled={!isUploadProxies}
                        variant="outlined"
                        size="small"
                        value={video?.proxySize}
                        name="proxySize"
                        onChange={handleVideoProxy}
                        error={isUploadProxies && (!video?.proxySize || video?.proxySize === '0')}
                        helperText={isUploadProxies && ((!video?.proxySize && 'Size is required') || (video?.proxySize === '0' && 'Must be greater than 0'))}
                      />
                    </FormControl>

                    <FormControl fullWidth sx={{ ml: '8px' }}>
                      <Select
                        size="small" disabled={!isUploadProxies}
                        name="proxySizeUnit"
                        value={video?.proxySizeUnit}
                        onChange={handleVideoProxy}
                      >
                        {
                          sizeByteDropdown.map((item) => (
                            <MenuItem value={item}>{item}</MenuItem>
                          ))
                        }
                      </Select>
                    </FormControl>
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '20px', mt: '10px' }}>
                    <FormControlLabel
                      label="Proxies Directory:"
                      labelPlacement="start"
                      sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
                      control={(
                        <FormControl disabled={!isUploadProxies} sx={{ ml: '12px', width: '100%' }}>
                          <SdInput
                            disabled={!isUploadProxies}
                            variant="outlined"
                            size="small"
                            name="proxyDirectory"
                            value={video?.proxyDirectory}
                            onChange={handleVideoProxy}
                            error={isUploadProxies && !video?.proxyDirectory}
                            helperText={isUploadProxies && !video?.proxyDirectory ? 'Proxy directory is required' : ''}
                            placeholder="Browse through the directory"
                          />
                        </FormControl>
                      )}
                    />
                    <Button
                      disabled={!isUploadProxies}
                      variant="outlined"
                      onClick={() => setOpenProxyDirectory(true)}
                    >
                      Browse
                    </Button>

                    {openProxyDirectory && (
                    <FolderSelectSingle
                      targetValue=""
                      onSubmit={(newFolder: string) => {
                        setVideo({ ...video, proxyDirectory: newFolder });
                        setOpenProxyDirectory(false);
                      }}
                      pathParts={[]}
                      clientMachine={project?.clientmachineId}
                      open={openProxyDirectory} onClose={() => setOpenProxyDirectory(false)}
                    />
                    )}

                  </Box>
                </Box>
              </>
            )
          }
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', p: '25px 16px 0px' }}>
            <FormControlLabel value="image" control={<Checkbox disabled={!isUploadProxies} checked={isImageEnable} />} onChange={handleChange} label={<Typography variant="body2" color={!isUploadProxies ? 'text.disabled' : '#FFFFFFB2'}>Enabling this option will upload a thumbnail file for images to Frame.IO</Typography>} />

            {
            isImageEnable && (
              <Box display="flex" flexDirection="column" rowGap="10px">
                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px' }}>
                  <FormControlLabel
                    label="Image file extensions:"
                    labelPlacement="start"
                    sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
                    control={(
                      <FormControl disabled={!isUploadProxies} sx={{ ml: '12px', width: '100%' }}>
                        <SdInput
                          disabled={!isUploadProxies}
                          variant="outlined"
                          size="small"
                          value={image?.proxyExtensions}
                          name="proxyExtensions"
                          onChange={handleImageProxy}
                          error={isUploadProxies && (!image?.proxyExtensions || isDuplicateExtension?.image || (!image?.proxyExtensions.match(ExtensionRegex)))}
                          helperText={isUploadProxies && ((!image?.proxyExtensions && 'File extensions is required') || (isDuplicateExtension?.image && 'Extensions must be unique') || (!image?.proxyExtensions.match(ExtensionRegex) && 'Enter valid extension'))}
                          placeholder="Example: bmp, pmg, jpg, dicom"
                        />
                      </FormControl>
                    )}
                  />
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px' }}>
                  <Typography variant="subtitle2" mr="10px" fontWeight="light" sx={{ whiteSpace: 'nowrap', color: !isUploadProxies && 'text.disabled' }}>Upload thumbnails when image files are larger than: </Typography>

                  <FormControl fullWidth>
                    <SdInput
                      disabled={!isUploadProxies}
                      variant="outlined"
                      size="small"
                      value={image?.proxySize}
                      name="proxySize"
                      onChange={handleImageProxy}
                      error={isUploadProxies && (!image?.proxySize || image?.proxySize === '0')}
                      helperText={isUploadProxies && ((!image?.proxySize && 'Size is required') || (image?.proxySize === '0' && 'Must be greater than 0'))}
                    />
                  </FormControl>

                  <FormControl fullWidth sx={{ ml: '8px' }}>
                    <Select
                      size="small" disabled={!isUploadProxies}
                      name="proxySizeUnit"
                      value={image?.proxySizeUnit}
                      onChange={handleImageProxy}

                    >
                      {
                        sizeByteDropdown.map((item) => (
                          <MenuItem value={item}>{item}</MenuItem>
                        ))
                      }
                    </Select>
                  </FormControl>
                </Box>
              </Box>
            )
          }
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', p: '25px 16px 0px' }}>
            <FormControlLabel value="pdf" control={<Checkbox disabled={!isUploadProxies} checked={isPdfEnable} />} onChange={handleChange} label={<Typography variant="body2" color={!isUploadProxies ? 'text.disabled' : '#FFFFFFB2'}>Enabling this option will upload a pdf proxy file for doc/sheets/presentations to Frame.IO</Typography>} />

            {
            isPdfEnable && (
              <Box display="flex" flexDirection="column" rowGap="10px">
                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px' }}>
                  <FormControlLabel
                    label="Document file extensions:"
                    labelPlacement="start"
                    sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
                    control={(
                      <FormControl disabled={!isUploadProxies} sx={{ ml: '12px', width: '100%' }}>
                        <SdInput
                          disabled={!isUploadProxies}
                          variant="outlined"
                          size="small"
                          value={pdf?.proxyExtensions}
                          name="proxyExtensions"
                          onChange={handlePdfProxy}
                          error={isUploadProxies && (!pdf?.proxyExtensions || isDuplicateExtension?.pdf || (!pdf?.proxyExtensions.match(ExtensionRegex)))}
                          helperText={isUploadProxies && ((!pdf?.proxyExtensions ? 'File extensions is required' : '') || (isDuplicateExtension?.pdf && 'Extensions must be unique') || (!pdf?.proxyExtensions.match(ExtensionRegex) && 'Enter valid extension'))}
                          placeholder="Example: ppt, pptx, doc, docx, xls, xlsx, txt, json, xml, csv"
                        />
                      </FormControl>
                    )}
                  />
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px' }}>
                  <Typography variant="subtitle2" mr="10px" fontWeight="light" sx={{ whiteSpace: 'nowrap', color: !isUploadProxies && 'text.disabled' }}>Upload proxies when files are larger than: </Typography>

                  <FormControl fullWidth>
                    <SdInput
                      disabled={!isUploadProxies}
                      variant="outlined"
                      size="small"
                      value={pdf?.proxySize}
                      name="proxySize"
                      onChange={handlePdfProxy}
                      error={isUploadProxies && (!pdf?.proxySize || pdf?.proxySize === '0')}
                      helperText={isUploadProxies && ((!pdf?.proxySize && 'Size is required') || (pdf?.proxySize === '0' && 'Must be greater than 0'))}
                    />
                  </FormControl>

                  <FormControl fullWidth sx={{ ml: '8px' }}>
                    <Select
                      size="small" disabled={!isUploadProxies}
                      name="proxySizeUnit"
                      value={pdf?.proxySizeUnit}
                      onChange={handlePdfProxy}
                    >
                      {
                        sizeByteDropdown.map((item) => (
                          <MenuItem value={item}>{item}</MenuItem>
                        ))
                      }
                    </Select>
                  </FormControl>
                </Box>
              </Box>
            )
          }
          </Box>
        </>

        {openBrowsePath && (
        <FolderSelectSingle
          targetValue=""
          onSubmit={(newFolder: string) => {
            if (newFolder) {
              setFrameIOPath(newFolder);
            }
            setOpenBrowsePath(false);
          }}
          type="OptionsFrame.IO"
          pathParts={[]}
          foldersPath="/"
          frameIoProjectId={frameIoProjectId}
          sourceConfig={`${selectTargetFolder}`}
          clientMachine={project?.clientmachineId}
          open={openBrowsePath}
          onClose={() => setOpenBrowsePath(() => false)}
        />
        )}
      </Box>
      <ConfirmationDialog
        message="The Frame.IO proxy option allows you to create a hybrid workflow where proxies are uploaded to Frame.IO whereas the hi-res asset can exist on premise (e.g. NAS) or on another cloud target e.g. AWS S3.\nIn addition to a proxy or placeholder, a metadata entry is also added to the Frame.IO asset which is an HTTP link back to the DNAfabric browse interface.\nAny job can be set up to upload proxies into Frame.IO.
      This can be used across both transfer jobs and index jobs.\nFor transfer jobs, after each file is transferred, the proxy is checked into Frame.IO. This allows you to transfer the file to another object target e.g. AWS S3 Glacier while uploading a proxy to Frame.IO.\nFor index jobs, as each file is indexed, the proxy is checked into Frame.IO.
      This allows you to keep the original asset in place (e.g. on a NAS) while uploading a proxy to Frame.IO.
      NOTE: This is available only for FS index jobs. For every asset checked into Frame.IO, a metadata field in Frame.IO is updated with a url back to DNAfabric’s interface.\nThe following types of proxies can be checked into Frame.IO:
      + Video Proxy: Video proxies are not auto-generated and must be generated using another application.
      + Image Proxy: Image proxies are auto-generated.
      + Document Proxy Document proxies are auto-generated.
      + Placeholder Proxy: Alternatively only a placeholder file can be checked in."
        open={uploadProxiesInfoOpen}
        onCancel={handleCloseUploadProxiesInfo}
      />
    </SectionDiv>
  );
};

export default UploadProxies;
