/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import { Accordion, AccordionDetails, AccordionSummary, Box, CircularProgress, IconButton, InputAdornment, Menu, MenuItem, Popper, Tooltip, Typography } from '@material-ui/core';
import CloseIcon from '@mui/icons-material/Close';
// import { FC } from 'react';
import { darkNeutral, darkPrimary, lightNeutral } from 'src/colors';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import SearchIcon from '@mui/icons-material/Search';
import { SdInput } from 'src/shared/components/sd-input';
import { DeleteFilterIcon } from 'src/icons/delete-filter';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import React, { useContext, useEffect, useState } from 'react';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import useToast from 'src/hooks/use-toast';
import { projectApi } from 'src/api/project';
import { ColorLabelsArray } from 'src/components/color-label-array';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { NativeMetadataIcon } from 'src/icons/nativeMetadata';
import { ApplicationMetadata } from 'src/icons/applicationMetadataIcon';
import { InheritedMetadataIcon } from 'src/icons/inheritedMetadata';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { metadataTypes } from 'src/shared/utils/metadataTypes';
import { Button, Link } from '@mui/material';
import { BrowsePathMetadataIcon } from 'src/icons/browsePathMetadataIcon';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import ThumbDownAltOutlinedIcon from '@mui/icons-material/ThumbDownAltOutlined';
import ThumbUpAltOutlinedIcon from '@mui/icons-material/ThumbUpAltOutlined';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import { Close, FolderRounded, InsertDriveFileRounded, ZoomOutMapRounded } from '@material-ui/icons';
import { RefreshAll } from 'src/icons/refresh-all';
import { AppliedMetadataIcon } from 'src/icons/appliedMetadataIcon';
import { CalculatedIcon } from 'src/icons/calculated-icon';
import WarningIcon from '@material-ui/icons/Warning';
import EditIcon from '@mui/icons-material/Edit';
import { useDialog } from 'src/hooks/use-dialog';
import { ProjectContext } from 'src/contexts/project-context';
import { warning } from 'src/shared/utils/filter-operators';
import { ExpandIcon } from 'src/icons/expandIcon';
import { getConnectionIcon } from 'src/shared/utils/cost-calculator-icons';
import { VerticalAlignBottomRounded } from '@mui/icons-material';
import axios from 'axios';
import { usePopover } from 'src/hooks/use-popover';
import { joinUrl } from 'src/shared/utils/commonFunctions';
import { ProxyPlayerIcon } from 'src/icons/proxyPlayerIcon';
import { NormalizedJSONIcon } from 'src/icons/normalizedJSONIcon';
import { RawJSONIcon } from 'src/icons/RawJSONIcon';
import { AIEnriched } from 'src/icons/aiEnrichedIcon';
import SmartDisplayIcon from '@mui/icons-material/SmartDisplay';
import { useNavigate } from 'react-router-dom';
import { MultiEditMetadata } from './multi-edit-metadata';
import { ExtendMetadataView } from './extend-metadata-view';
import { VideoPlayer } from './video-player';

export const AppliedMetadataView = (props) => {
  const { project } = useContext(ProjectContext);
  const { target, open, handleClose, catalogDetail, repoGuid, showApplyMetadata, isReload = false, getInheritedPath, getAlExportData, getAlProxyData } = props;
  console.log('🚀 ~ catalogDetail:', catalogDetail);
  const { Toast, handleOpen: handleToastOpen, handleToastClose } = useToast();
  const [actionMenuRef, OpenActionMenu, handleActionMenuOpen, handleActionMenuClose] = usePopover();
  const navigate = useNavigate();
  const [udMetadata, setUdMetadata] = useState([]);
  // console.log('udMetadata : ', udMetadata);
  const [udMetadataFull, setUdMetadataFull] = useState([]);
  // console.log('udMetadataFull : ', udMetadataFull);
  const [calculatedFields, setCalculatedFields] = useState([]);
  const [isCalculating, setIsCalculating] = useState({ tempName: '', status: false, isLoading: false });
  const [appMetadata, setAppMetadata] = useState([]);
  const [inheritedMetadata, setInheritedMetadata] = useState([]);
  const [catalogId, setCatalogId] = useState();
  const [multiEditDialog, setMultiEditDialog] = useState(false);
  const [metadataType, setMetadataType] = useState('');
  const [reloadAfterUpdate, setReloadAfterUpdate] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({
    status: false,
    name: '',
    type: '',
    itemName: ''
  });
  const [expanded, setExpanded] = useState<string | false>(udMetadata[0]?.templateName || false);
  const nativeMetadata = [
    { label: 'Size', value: catalogDetail?.size || '-' },
    { label: 'Last Modified', value: catalogDetail?.lastModified || '-' },
    { label: 'Checksum', value: catalogDetail?.checksum || '-' },
    { label: 'Target', value: catalogDetail?.abstargetpath || '-' }
  ];
  const [searchText, setSearchText] = useState(null);
  const [templateWithSearchText, setTemplateWithSearchText] = useState([]);
  const [currentHighlighted, setCurrentHighlighted] = useState<any>({});
  const [isLoading, setLoading] = useState(false);
  const [isLoadingField, setIsLoadingField] = useState([]);
  const [dialogOpen, handleOpenDialog, handleCloseDialog] = useDialog();
  const [isExtendMetaDataView, setIsExtendMetaDataView] = useState(false);
  const [isExtendedDataLoading, setISExtendedDataLoading] = useState(false);
  const [getExtendData, setGetExtendMetaData] = useState<any>([]);
  const [getAIEnrichedData, setAIEnrichedData] = useState<any>({});
  const [getProxyPlayerData, setGetProxyPlayerData] = useState<any>([]);
  const [selectedExtendedData, setSelectedExtendedData] = useState({});
  const [isExpandeble, setIsExpandeble] = useState({ native: false, userDefined: false, inherited: false, application: false, proxy: true });
  const [downloadProgressData, setDownloadProgressData] = useState({});
  const [selectedItem, setSelectedItem] = useState(null);
  const [clickedAnchor, setClickedAnchor] = useState<HTMLElement | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [outerPagination, setOuterPagination] = useState({
    page: 0,
    rowsPerPage: 25,
  });

  const handleChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };

  const getAppliedMetadata = async (preventLoad = false) => {
    !preventLoad && setLoading(true);
    try {
      const result = await projectApi.getAppliedMetadata(repoGuid, encodeURIComponent(catalogDetail.fullPath));
      setCatalogId(result.find((item) => item.catalogPath === catalogDetail.fullPath).catalogId);
      const inMetadata = result.filter((item) => item.catalogPath !== catalogDetail.fullPath);
      const currentMetadata: any = result.find((item) => item.catalogPath === catalogDetail.fullPath);
      const udMetadata: any = currentMetadata?.metadata.filter((item) => item.templateType === 'user');
      setCalculatedFields(currentMetadata?.calculatedFields ?? []);
      setUdMetadataFull(udMetadata);
      const appData = currentMetadata?.metadata.find((item) => item.templateType === 'application')?.metadata || [];
      setAppMetadata(appData);
      const finalData = [];
      udMetadata.forEach((mdata: any) => {
        const arr = [];
        mdata.metadata.forEach((e) => {
          if (['date', 'string', 'timeCode', 'dropdown', 'radioButton', 'like', 'currency', 'number'].includes(e.dataType)) {
            arr.push({ name: e?.name, value: e?.value, editable: e?.editable, required: e?.required, fieldType: e.dataType });
          }
          if (['checkBox', 'keyword'].includes(e.dataType)) {
            if (!e.value) {
              arr.push({ name: e?.name, value: '', editable: e?.editable, required: e?.required, fieldType: e.dataType });
            } else {
              arr.push({ name: e?.name, value: e?.value.join(', '), editable: e?.editable, required: e?.required, fieldType: e.dataType });
            }
          }
          if (['switch'].includes(e.dataType) && e.value === 'Enabled') {
            arr.push({ name: e?.name, value: e?.enabledValue, editable: e?.editable, required: e?.required, fieldType: e.dataType });
          }
          if (['switch'].includes(e.dataType) && e.value === 'Disabled') {
            arr.push({ name: e?.name, value: e?.disabledValue, editable: e?.editable, required: e?.required, fieldType: e.dataType });
          }
          if (['colorLabel'].includes(e.dataType)) {
            arr.push({ name: e?.name, value: e?.value, editable: e?.editable, required: e?.required, fieldType: e.dataType });
          }
          if (['URL'].includes(e.dataType)) {
            arr.push({ name: e?.name, value: e?.value, editable: e?.editable, required: e?.required, fieldType: e.dataType, linkText: e?.linkText });
          }
        });
        finalData.push({ templateName: mdata.templateName, templateValue: arr, templateType: mdata.templateType });
      });
      setUdMetadata(finalData);

      const finalInheritedData = [];
      inMetadata.forEach((items) => {
        items.metadata.forEach((mdata: any) => {
          const arr = [];
          arr.push({ name: 'Path', value: items.catalogPath, fieldType: 'path' });
          mdata.metadata.forEach((e) => {
            if (['date', 'string', 'timeCode', 'dropdown', 'URL', 'radioButton', 'like', 'currency', 'number'].includes(e.dataType)) {
              arr.push({ name: e?.name, value: e?.value, fieldType: e.dataType });
            }
            if (['checkBox', 'keyword'].includes(e.dataType)) {
              if (!e.value) {
                arr.push({ name: e?.name, value: '', fieldType: e.dataType });
              } else {
                arr.push({ name: e?.name, value: e?.value.join(', '), fieldType: e.dataType });
              }
            }
            if (['switch'].includes(e.dataType) && e.value === 'Enabled') {
              arr.push({ name: e?.name, value: e?.enabledValue, fieldType: e.dataType });
            }
            if (['switch'].includes(e.dataType) && e.value === 'Disabled') {
              arr.push({ name: e?.name, value: e?.disabledValue, fieldType: e.dataType });
            }
            if (['colorLabel'].includes(e.dataType)) {
              arr.push({ name: e?.name, value: e?.value, fieldType: e.dataType });
            }
          });
          finalInheritedData.push({ templateName: mdata.templateName, templateValue: arr, templateType: mdata.templateType });
        });
      });
      setInheritedMetadata(finalInheritedData);
    } catch (err) {
      err?.data?.message && handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    } finally {
      setLoading(false);
    }
  };

  const isAbsoluteUrl = (url) => /^(https?:)?\/\//i.test(url);

  const downloadReport = async (url1, catalogDetails, type) => {
    // const link1 = 'https://192.168.3.105/sdna_fs/REPORTS/GenerateReports/Run_Report-1733688001120.zip';

    // Dynamically determine the base URL from the current location
    // const baseUrl = `${window.location.protocol}//${window.location.host}`;
    const baseUrl = getAlExportData?.value;

    // Construct the full URL
    let absoluteUrl;

    const currentProtocol = window.location.protocol;
    const currentHost = window.location.host;

    const isAbsolute = isAbsoluteUrl(url1);
    let urlObject = null;

    if (isAbsolute) {
      urlObject = new URL(url1);
    }

    if (isAbsolute && urlObject.protocol === currentProtocol && urlObject.host === currentHost) {
      absoluteUrl = url1;
    } else if (!isAbsolute) {
      absoluteUrl = joinUrl(baseUrl, url1);
    } else {
      absoluteUrl = url1;
    }

    try {
      const response = await axios.get(absoluteUrl, {
        responseType: 'blob',
        onDownloadProgress: (progressEvent) => {
          const { total } = progressEvent;
          const current = progressEvent.loaded;
          const percentCompleted = Math.round((current / total) * 100);
          // const urlId = reports?.data?.filter((e) => e?.downloadURL?.toString() === url1?.toString());
          // setDownloadProgress((prevProgress) => ({ ...prevProgress, [id]: percentCompleted }));
          setDownloadProgressData((prev) => ({ ...prev, [catalogDetails._id]: percentCompleted }));
        },
      });

      // Create a Blob and download the file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      const timestamp = Date.now();

      // Extract file name from the response URL
      // const fileName = decodeURIComponent(
      //   response.request.responseURL.substring(response.request.responseURL.lastIndexOf('/') + 1)
      // );
      const fileName = `${catalogDetails?.fileName.replace(/\.[^/.]+$/, '')}-${catalogDetails?.providerName}-${timestamp}-${type}.json`;

      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Revoke Blob URL to free memory
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  };

  useEffect(() => {
    getAppliedMetadata();
  }, [catalogDetail]);

  useEffect(() => {
    if (isReload || reloadAfterUpdate) {
      getAppliedMetadata();
    }
  }, [isReload, reloadAfterUpdate]);

  //  Delete Applied metadata API
  const deleteAppliedMetadata = async (templateName = '', templateType = '', itemName = '') => {
    try {
      const payload = {
        catalogId,
        templateType,
        templateName,
        itemName
      };
      const result = await projectApi.deleteAppliedMetadata(payload);
      if (payload.itemName === 'metadata') {
        setUdMetadata(udMetadata.filter((item) => item.templateName !== templateName));
      } else {
        setCalculatedFields(calculatedFields.filter((item) => item.templateName !== templateName));
      }
      handleToastOpen({
        status: true,
        message: result.message
      });
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    }
  };

  const getExtendedData = async () => {
    try {
      setISExtendedDataLoading(true);
      const payload = {
        repoGuid: project.repoGuid,
        fullPath: catalogDetail?.fullPath
      };
      const result = await projectApi.getExtendedMetaData(payload);
      const proxyPlayerData = result?.data?.filter((item) => item?.providerName === 'Fabric AI-Proxy');
      const extendedMetaData = result?.data?.filter((item) => item?.providerName !== 'Fabric AI-Proxy');
      setGetExtendMetaData(extendedMetaData);
      setGetProxyPlayerData(proxyPlayerData);
    } catch (error) {
      console.error(error);
    } finally {
      setISExtendedDataLoading(false);
    }
  };

  const getAiEnrichedMetadata = async (startsFrom = outerPagination.page * outerPagination.rowsPerPage, rowsPerPage = outerPagination.rowsPerPage) => {
    try {
      // setISExtendedDataLoading(true);
      const payload = {
        repoGuid: project.repoGuid,
        fullPath: catalogDetail?.fullPath,
        startsFrom,
        rowsPerPage
      };
      const res = await projectApi.getAiEnrichedMetadata(payload);
      console.log('🚀 ~ result:', res);
      setAIEnrichedData(res?.result);
      setTotalCount(res?.totalCount);
    } catch (error) {
      console.error(error);
    } finally {
      // setISExtendedDataLoading(false);
    }
  };

  const browseInheritedPath = (value) => {
    const parentPath = value?.substring(0, value?.lastIndexOf('/'));
    getInheritedPath(parentPath?.length ? parentPath : '/');
  };

  const isMatched = (type, name, value) => {
    if (name.toLowerCase().includes(searchText)) return true;
    if (['date', 'string', 'timeCode', 'keyword', 'URL', 'radioButton', 'like', 'checkBox', 'switch', 'native', 'application'].includes(type) && value?.toString()?.toLowerCase()?.includes(searchText)) return true;
    if (['currency', 'number'].includes(type) && value?.toString().includes(searchText)) return true;
    if (['colorLabel'].includes(type)) {
      return value?.some(({ label }) => label.toLowerCase().includes(searchText));
    }
    return false;
  };

  const scrollFunc = (id) => {
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleUpTemplate = () => {
    const currIndex = templateWithSearchText?.findIndex((d) => d?.id === currentHighlighted?.id);
    if (currIndex === 0) {
      setCurrentHighlighted(templateWithSearchText[templateWithSearchText?.length - 1]);
      // scrollFunc(templateWithSearchText[templateWithSearchText?.length - 1]?.id);
    } else {
      setCurrentHighlighted(templateWithSearchText[currIndex - 1]);
      // scrollFunc(templateWithSearchText[currIndex - 1]?.id);
    }
  };

  const handleDownTemplate = () => {
    const currIndex = templateWithSearchText?.findIndex((d) => d?.id === currentHighlighted?.id);
    if (currIndex === (templateWithSearchText?.length - 1)) {
      setCurrentHighlighted(templateWithSearchText[0]);
      // scrollFunc(templateWithSearchText[0]?.id);
    } else {
      setCurrentHighlighted(templateWithSearchText[currIndex + 1]);
      // scrollFunc(templateWithSearchText[currIndex + 1]?.id);
    }
  };

  const calculateResult = async (templateName = '', fieldName = '', calculateAll = false) => {
    try {
      calculateAll && setIsCalculating({ ...isCalculating, isLoading: true });
      const catalogId = '';
      const payload = {
        catalogId: catalogDetail.id,
        calculateAll,
        calculatedFieldName: fieldName,
        calculatedTemplateName: templateName,
        flowType: project?.projectTypeName || '',
        projectName: project?.jobName || ''
      };
      await projectApi.calculateResult(catalogId, payload);
      setIsLoadingField(isLoadingField?.filter((e) => e !== `${templateName}-${fieldName}`));
      getAppliedMetadata(true);
      handleToastOpen({
        status: true,
        message: 'Calculation is done successfully.'
      });
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    } finally {
      setIsCalculating({ tempName: '', status: false, isLoading: false });
    }
  };

  useEffect(() => {
    const temp = [];
    if (searchText?.length > 0) {
      setIsExpandeble({ native: true, userDefined: true, inherited: true, application: true, proxy: false });
      const nData = nativeMetadata?.filter((e) => isMatched('native', e?.label, e?.value))?.map((e) => ({ id: `native${e?.label}`, name: e?.label, value: e?.value }));
      temp?.push(...nData);
      udMetadata?.map((e) => temp?.push(...e?.templateValue?.map((f) => isMatched(f?.fieldType, f?.name, f?.value)
        && ({ id: `ud${e?.templateName}-${f?.name}`, name: f?.name, value: f?.value }))));
      inheritedMetadata?.map((e) => temp?.push(...e?.templateValue?.map((f) => isMatched(f?.fieldType, f?.name, f?.value)
        && ({ id: `in${e?.templateName}-${f?.name}`, name: f?.name, value: f?.value }))));
      const appData = appMetadata?.filter((e) => isMatched('native', e?.name, e?.value))?.map((e) => ({ id: `app${e?.name}`, name: e?.name, value: e?.value }));
      if (appData?.length > 0) {
        setIsExpandeble((prev) => ({ ...prev, application: true }));
      }
      temp?.push(...appData);
      setTemplateWithSearchText(temp?.filter((e) => e));
      setCurrentHighlighted(temp?.filter((e) => e)[0]);
    } else {
      setTemplateWithSearchText([]);
    }
  }, [searchText]);

  useEffect(() => {
    if (catalogDetail?.fullPath?.length > 0) {
      getExtendedData();
      getAiEnrichedMetadata();
    }
  }, [catalogDetail?.fullPath]);

  useEffect(() => {
    const currExpanded = currentHighlighted?.id?.substring(0, currentHighlighted?.id?.lastIndexOf('-'));
    setExpanded(currExpanded);
    scrollFunc(currentHighlighted?.id);
  }, [currentHighlighted]);

  const renderTemplate = (templateValue, templateName, type) => templateValue?.map(({ name, value, fieldType, linkText }) => (
    <Box
      id={`${type}${templateName}-${name}`}
      sx={{
        display: 'flex',
        alignItems: 'center',
        height: '30px',
        borderBottom: '1px solid #7E7F86',
        backgroundColor: searchText && isMatched(fieldType, name, value) && '#323669',
        border: searchText && currentHighlighted?.id === `${type}${templateName}-${name}` && '2px solid orange'
      }}
    >
      <Tooltip title={name?.length > 20 ? name : ''}>
        <Typography
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          sx={{ width: '33%', fontWeight: 400, fontSize: '13px', margin: '0px 12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
        >
          {name}
          {
            fieldType === 'path' && (
              <Tooltip title="Go to Path">
                <IconButton sx={{ padding: '0px' }} onClick={() => browseInheritedPath(value)}>
                  <BrowsePathMetadataIcon />
                </IconButton>
              </Tooltip>
            )
          }
        </Typography>
      </Tooltip>
      {
        ['path'].includes(fieldType)
        && (
          <Tooltip title={`Browse path : ${value?.substring(0, value?.lastIndexOf('/')) || '/'}`}>
            <Typography onClick={() => browseInheritedPath(value)} sx={{ cursor: 'pointer', fontSize: '13px', '&:hover ': { color: darkPrimary.main }, width: '70%' }}>
              {value?.substring(0, value?.lastIndexOf('/')) || '/'}
            </Typography>
          </Tooltip>
        )
      }
      {
        ['colorLabel'].includes(fieldType) && <Box sx={{ display: 'flex', alignItems: 'center', width: '70%' }}>{value && value?.length ? <ColorLabelsArray colorLabels={value === null ? [] : value} /> : '-' }</Box>
      }
      {
        ['URL'].includes(fieldType)
        && (
          <Tooltip title={value ? `Go to : ${value?.toLowerCase()}` : ''}>
            <Box sx={{ width: '70%', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
              {value ? (
                <Link
                  href={value} underline="none"
                  sx={{ color: '#1B90FF', fontWeight: 400, fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  target="_blank" rel="noreferrer"
                >
                  {linkText || value?.toLowerCase()}
                </Link>
              ) : <p style={{ fontSize: '13px', width: '70%' }}>-</p>}
            </Box>
          </Tooltip>
        )
      }
      {fieldType === 'like' && value === 'Like' && <Box sx={{ display: 'flex', alignItems: 'center', width: '70%' }}><ThumbUpIcon sx={{ fill: '#D9822B', color: 'yellow' }} /></Box>}
      {fieldType === 'like' && value === 'Dislike' && <Box sx={{ display: 'flex', alignItems: 'center', width: '70%' }}><ThumbDownIcon sx={{ fill: '#D9822B', color: 'yellow' }} /></Box>}
      {fieldType === 'like' && value === 'None'
        && (
          <Box sx={{ display: 'flex', alignItems: 'center', width: '70%' }}>
            <ThumbUpAltOutlinedIcon sx={{ marginRight: '10px' }} />
            <ThumbDownAltOutlinedIcon />
          </Box>
        )}
      {
        !['colorLabel', 'URL', 'path', 'like'].includes(fieldType)
        && (
          <Tooltip title={value?.length > 40 ? value : ''}>
            <Typography sx={{ fontWeight: 400, fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '70%' }}>
              {value || '-'}
            </Typography>
          </Tooltip>
        )
      }
    </Box>
  ));

  // const renderCalculatedFields = (templateValue, templateName, type,) => templateValue?.map(({ name, result, resultDate }) => (
  const renderCalculatedFields = (templateValue, templateName, type,) => templateValue?.map((formula) => (

    <Box
      id={`${type}${templateName}-${formula?.name}`}
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: '30px',
        borderBottom: '1px solid #7E7F86',
        // backgroundColor: searchText && isMatched(fieldType, name, value) && '#323669',
        border: searchText && currentHighlighted?.id === `${type}${templateName}-${formula?.name}` && '2px solid orange'
      }}
    >

      {/* {console.log(templateValue, 'templateValue')} */}
      <Tooltip title={formula?.name?.length > 20 ? formula?.name : ''}>
        <Typography
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          sx={{ width: '33%', fontWeight: 400, fontSize: '13px', margin: '0px 12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
        >
          {formula?.name}
        </Typography>
      </Tooltip>
      {/* {
        result?.toString()
          ? (
            <Tooltip title={resultDate?.length > 0 ? <pre style={{ fontFamily: 'Inter,sans-serif', margin: 0 }}>{`Last calculated on : \n${resultDate.replace('T', ' ').substring(0, resultDate.length - 5)}`}</pre> : ''}>
              <Box display="flex" alignItems="center" justifyContent="space-between" width="70%">
                <Typography sx={{ fontWeight: 400, fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {result === 'Not applicable' ? <WarningIcon color="warning" fontSize="small" /> : ''}
                  {result?.toString()?.length > 0 ? result?.toString() : '-'}
                  {console.log(name, 'result : ', result?.toString()?.length > 0 ? result?.toString() : '-')}
                </Typography>
                {isLoadingField?.includes(`${templateName}-${name}`) ? <Box sx={{ pr: '20px' }}><CircularProgress sx={{ color: darkPrimary?.main }} size={20} /></Box> : <Button variant="text" onClick={() => { calculateResult(templateName, name); setIsLoadingField([...isLoadingField, `${templateName}-${name}`]); }}>Re-Calculate</Button>}
              </Box>
            </Tooltip>
          ) : (
            <Tooltip title="Calculate the result">
              {/* <Typography sx={{ fontWeight: 400, fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '70%' }} /> */}
      {/* {isLoadingField?.includes(`${templateName}-${name}`) ? <Box sx={{ pr: '20px' }}><CircularProgress sx={{ color: darkPrimary?.main }} size={20} /></Box> : <Button variant="text" onClick={() => { calculateResult(templateName, name); setIsLoadingField([...isLoadingField, `${templateName}-${name}`]); }}>Calculate</Button>} */}
      {/* </Tooltip> */}
      {/* ) */}
      {/* }  */}

      {
        formula?.result?.toString()
          ? (
            formula?.result?.toString()?.length > 0
              ? formula?.result === 'N/A' ? (
                <Box display="flex" alignItems="center" justifyContent="space-between" width="70%">
                  <Tooltip title={('notApplicableMetadataFields' in formula) ? ` Metadata field ${formula?.notApplicableMetadataFields?.length >= 1 && formula.notApplicableMetadataFields.map((e) => ` "${e?.metadataField} - ${e?.metadataTemplate}" `).join(' , ')} is missing.` : 'Not applicable'}>

                    <Typography fontSize="small" sx={{ width: '50%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>

                      {isLoadingField?.includes(`${templateName}-${formula?.name}`) ? <CircularProgress sx={{ color: darkPrimary?.main }} size={20} />
                        : (
                          <>
                            <WarningIcon color="warning" fontSize="small" />
                            {formula?.result.toString()}
                          </>
                        )}
                    </Typography>
                  </Tooltip>
                  {isLoadingField?.includes(`${templateName}-${formula?.name}`) ? <Box sx={{ pr: '20px' }}><Typography sx={{ fontWeight: 400, fontSize: '14px', overflow: 'hidden', color: 'orange' }}>Recalculating...</Typography></Box> : <Button variant="text" onClick={() => { calculateResult(templateName, formula?.name); setIsLoadingField([...isLoadingField, `${templateName}-${formula?.name}`]); }}>Re-Calculate</Button>}
                </Box>

              )

                : (
                  <Tooltip title={formula?.resultDate?.length > 0 ? <pre style={{ fontFamily: 'Inter,sans-serif', margin: 0 }}>{`Last calculated on : \n${formula?.resultDate.replace('T', ' ').substring(0, formula?.resultDate.length - 5)}`}</pre> : ''}>
                    <Box display="flex" alignItems="center" justifyContent="space-between" width="70%">
                      <Typography sx={{ width: '50%', fontWeight: 400, fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                        {' '}
                        {isLoadingField?.includes(`${templateName}-${formula?.name}`) ? <CircularProgress sx={{ color: darkPrimary?.main }} size={20} /> : ` ${formula?.result?.toString()} GB`}
                      </Typography>
                      {/* {isLoadingField?.includes(`${templateName}-${name}`) ? <Box sx={{ pr: '20px' }}><CircularProgress sx={{ color: darkPrimary?.main }} size={20} /></Box> : <Button variant="text" onClick={() => { calculateResult(templateName, name); setIsLoadingField([...isLoadingField, `${templateName}-${name}`]); }}>Re-Calculate</Button>} */}
                      {isLoadingField?.includes(`${templateName}-${formula?.name}`) ? <Box sx={{ pr: '20px' }}><Typography sx={{ fontWeight: 400, fontSize: '14px', overflow: 'hidden', color: 'orange' }}>Recalculating...</Typography></Box> : <Button variant="text" onClick={() => { calculateResult(templateName, formula?.name); setIsLoadingField([...isLoadingField, `${templateName}-${formula?.name}`]); }}>Re-Calculate</Button>}
                    </Box>
                  </Tooltip>
                )
              : '-'

          )
          : (
            <Tooltip title="Calculate the result">
              <Box display="flex" alignItems="center" justifyContent="space-between" width="70%">
                <Typography sx={{ width: '50%', fontWeight: 400, fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  {' '}
                  {isLoadingField?.includes(`${templateName}-${formula?.name}`) ? <CircularProgress sx={{ color: darkPrimary?.main }} size={20} /> : ''}
                </Typography>
                {isLoadingField?.includes(`${templateName}-${formula?.name}`) ? <Box sx={{ pr: '20px' }}><Typography sx={{ fontWeight: 400, fontSize: '14px', overflow: 'hidden', color: 'orange' }}>Calculating...</Typography></Box> : <Button variant="text" onClick={() => { calculateResult(templateName, formula?.name); setIsLoadingField([...isLoadingField, `${templateName}-${formula?.name}`]); }}>Calculate</Button>}
              </Box>
            </Tooltip>
          )
      }
    </Box>
  ));

  const videoSrc = React.useMemo(() => {
    if (!getProxyPlayerData?.length || !getAlProxyData?.value) return '';

    const path = getProxyPlayerData[0]?.metadataFilePath;
    if (!path) return '';

    const getData = path.includes('/AI-Pxy') ? `${getAlProxyData?.value}${path?.substring(path?.lastIndexOf('/', path?.indexOf('/AI-Pxy') - 1))}` : `${getAlProxyData.value}${path?.substring(path.lastIndexOf('/', (path.indexOf('/ProxyDropBox')) - 1))?.replace(/\/[^/]+\/(AI-Pxy|ProxyDropBox)/, '')}`;
    console.log('🚀 ~ getData:', getData);

    return getData;
  }, [getProxyPlayerData, getAlProxyData]);

  const memoizedVideoPlayer = React.useMemo(() => {
    console.log('call');
    if (!videoSrc || !getProxyPlayerData?.length) {
      return null;
    }

    return (
      <VideoPlayer
        videoSrc={videoSrc}
        chaptersData={[]}
        isAccordianView
      />
    );
  }, [videoSrc, getProxyPlayerData]);
  console.log('getProxyPlayerData', getProxyPlayerData);
  console.log('videoSrc', videoSrc);
  return (
    <>
      <Toast />
      <Popper
        anchorEl={target} open={open} placement="bottom-end"
        style={{ zIndex: 9 }}
      >
        <Box
          sx={{
            mt: '22px',
            mb: 6,
            backgroundColor: darkNeutral[100],
            width: '500px',
            minHeight: '432px',
            height: 'calc(100vh - 490px)',
            borderRadius: '6px',
            boxShadow: '0px 0px 0px 1px #65676E',
            '&::-webkit-scrollbar': {
              width: 0
            },
            overflow: 'auto'
          }}
        >
          <Box sx={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: '#1e212a' }}>
            <Box height="50px" sx={{ backgroundColor: lightNeutral[800], p: 2 }} display="flex" alignItems="center" justifyContent="space-between">
              <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                {
                  catalogDetail?.isDir ? <FolderRounded fontSize="small" sx={{ color: lightNeutral[600] }} />
                    : <InsertDriveFileRounded fontSize="small" sx={{ color: lightNeutral[600] }} />
                }
                <Typography sx={{ width: '358px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} variant="body1"><Tooltip title={catalogDetail?.file || ''}><span>{catalogDetail?.file}</span></Tooltip></Typography>
              </Box>
              <Box display="flex" gap={2} alignItems="center" justifyContent="space-between">
                <IconButton onClick={() => { showApplyMetadata(); handleClose(); }} sx={{ p: 0 }}>
                  <AddCircleOutlineIcon />
                </IconButton>
                <IconButton onClick={handleClose} sx={{ p: 0 }}>
                  <CloseIcon />
                </IconButton>
              </Box>
            </Box>
            <Box sx={{ p: '12px 15px 12px 15px' }}>
              <SdInput
                variant="outlined"
                value={searchText}
                onChange={(e) => {
                  // debounce(() => {
                  setSearchText(e.target.value.trim().toLowerCase());
                  // }, 2000);
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start"><SearchIcon /></InputAdornment>
                  ),
                  endAdornment: searchText && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Typography sx={{ fontSize: '12px', padding: '4px 6px 0px 0px', letterSpacing: '1px' }}>
                        {templateWithSearchText?.findIndex((d) => d?.id === currentHighlighted?.id) + 1}
                        /
                        {templateWithSearchText?.length}
                      </Typography>
                      <hr style={{ height: '18px', width: '0px', border: '0.01px solid rgba(126, 127, 134, 0.85)', margin: '0px 2px' }} />
                      <IconButton sx={{ p: 0 }} onClick={() => handleUpTemplate()}>
                        <KeyboardArrowUpRoundedIcon fontSize="small" />
                      </IconButton>
                      <IconButton sx={{ p: 0 }} onClick={() => handleDownTemplate()}>
                        <KeyboardArrowDownRoundedIcon fontSize="small" />
                      </IconButton>
                      <IconButton sx={{ p: 0 }} onClick={() => setSearchText('')}>
                        <Close sx={{ fontSize: '1.1rem' }} />
                      </IconButton>
                    </Box>
                  )
                }}
                placeholder="Search a metadata applied here"
              />
            </Box>
          </Box>

          {/* Metadata listing */}
          {isLoading ? <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100vh - 670px)', width: '100%' }}><CircularProgress /></Box> : (
            <Box sx={{ p: '0px 15px 12px 15px' }} display="flex" flexDirection="column" gap="10px">

              {getProxyPlayerData?.length > 0 && (
              <Accordion expanded={isExpandeble?.proxy} onChange={() => setIsExpandeble((prev) => ({ ...prev, proxy: !prev?.proxy }))} sx={{ '&.Mui-expanded': { marginTop: '0px' } }}>
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon key="outer" />}
                  sx={{ '&.Mui-expanded': { minHeight: '36px  !important' }, '& .MuiAccordionSummary-content': { justifyContent: 'space-between' }, backgroundColor: '#363089', padding: '2px 8px 2px 8px', height: '36px', minHeight: '36px !important', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }}
                >
                  <Box display="flex" alignItems="center">
                    <ProxyPlayerIcon sx={{ margin: '4px 8px 0px 5px' }} />
                    <Typography variant="body1">
                      Proxy
                    </Typography>
                  </Box>
                  <IconButton
                    onClick={(e) => { e?.stopPropagation(); setIsExtendMetaDataView(true); setIsExpandeble((prev) => ({ ...prev, proxy: false })); }}
                    sx={{ padding: '0px', marginRight: '5px', marginLeft: '10px' }}
                  >
                    <ExpandIcon />
                  </IconButton>
                </AccordionSummary>
                <AccordionDetails sx={{ padding: '6px 18px', border: '2px solid #363089', borderBottomLeftRadius: '7px', borderBottomRightRadius: '7px' }}>
                  {/* {isExpandeble?.proxy && ( */}
                  {memoizedVideoPlayer}
                  {/* <VideoPlayer
                    // videoSrc={`${getAlProxyData?.value}${getProxyPlayerData[0]?.metadataFilePath?.substring(getProxyPlayerData[0]?.metadataFilePath?.lastIndexOf('/', (getProxyPlayerData[0]?.metadataFilePath?.includes('/AI-Pxy') ? getProxyPlayerData[0]?.metadataFilePath.indexOf('/AI-Pxy') : getProxyPlayerData[0]?.metadataFilePath.indexOf('/ProxyDropBox')) - 1))?.replace(/\/AI-Pxy|\/ProxyDropBox/, '/AI-Pxt')}`}
                  videoSrc={`${getAlProxyData?.value}${getProxyPlayerData[0]?.metadataFilePath?.substring(getProxyPlayerData[0]?.metadataFilePath?.lastIndexOf('/', (getProxyPlayerData[0]?.metadataFilePath?.includes('/AI-Pxy') ? getProxyPlayerData[0]?.metadataFilePath.indexOf('/AI-Pxy') : getProxyPlayerData[0]?.metadataFilePath.indexOf('/ProxyDropBox')) - 1))?.replace(/\/[^/]+\/(AI-Pxy|ProxyDropBox)/, '')}`}
                  chaptersData={[]}
                  isAccordianView
                /> */}
                  {/* )} */}
                </AccordionDetails>
              </Accordion>
              )}

              {/* Native Metadata */}
              <Accordion expanded={isExpandeble?.native} onChange={() => setIsExpandeble((prev) => ({ ...prev, native: !prev?.native }))} sx={{ '&.Mui-expanded': { marginTop: '0px' } }}>
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  sx={{ '&.Mui-expanded': { minHeight: '36px  !important' }, '& .MuiAccordionSummary-content': { justifyContent: 'space-between' }, display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#363089', padding: '2px 8px 2px 8px', margin: 0, minHeight: '36px !important', height: '36px', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }}
                >
                  <Box display="flex" alignItems="center">
                    <NativeMetadataIcon sx={{ margin: '0px 8px 0px 0px' }} />
                    <Typography variant="body1">
                      Native Metadata
                    </Typography>
                  </Box>
                  <Box display="flex" alignItems="center" gap="10px">
                    <IconButton
                    // color="primary"
                      onClick={() => setMetadataType('Native Metadata')}
                      sx={{ padding: '0px', marginRight: '0px' }}
                    >
                      <InfoOutlinedIcon sx={{ fontSize: '20px' }} />
                    </IconButton>
                    <IconButton
                      onClick={(e) => { e?.stopPropagation(); setIsExtendMetaDataView(true); setIsExpandeble((prev) => ({ ...prev, proxy: false })); }}
                      sx={{ padding: '0px', marginRight: '5px', marginLeft: '0px' }}
                    >
                      <ExpandIcon />
                    </IconButton>
                  </Box>
                </AccordionSummary>
                <AccordionDetails sx={{ padding: '6px 18px', border: '2px solid #363089', borderBottomLeftRadius: '7px', borderBottomRightRadius: '7px' }}>
                  {nativeMetadata?.map(({ label, value }) => (
                    <Box
                      key={`native${label}`}
                      id={`native${label}`}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        height: '30px',
                        borderBottom: '1px solid #7E7F86',
                        backgroundColor: searchText && isMatched('native', label, value) && '#323669',
                        border: searchText && currentHighlighted?.id === `native${label}` && '2px solid orange'
                      }}
                    >
                      <Typography sx={{ width: '33%', fontWeight: 400, fontSize: '13px', margin: '0px 12px' }}>
                        {label}
                      </Typography>
                      <Typography sx={{ fontWeight: 400, fontSize: '13px', width: '70%' }}>
                        {value}
                      </Typography>
                    </Box>
                  ))}
                </AccordionDetails>
              </Accordion>
              {/* User Defined Metadata */}

              {
                (udMetadata.length > 0 || calculatedFields.length > 0) && (
                  <Accordion expanded={isExpandeble?.userDefined} onChange={() => setIsExpandeble((prev) => ({ ...prev, userDefined: !prev?.userDefined }))} sx={{ '&.Mui-expanded': { marginTop: '0px' } }}>
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{ '&.Mui-expanded': { minHeight: '36px  !important' }, '& .MuiAccordionSummary-content': { justifyContent: 'space-between' }, display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: '36px !important', backgroundColor: '#363089', padding: '2px 8px 2px 8px', height: '36px', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }}
                    >
                      <Box display="flex" alignItems="center">
                        <AccountCircleIcon sx={{ margin: '0px 8px 0px 5px' }} />
                        <Typography variant="body1">
                          User Defined Metadata
                        </Typography>
                      </Box>
                      <Box>
                        <IconButton onClick={() => { setMultiEditDialog(true); }} sx={{ p: 0, marginRight: '12px' }}>
                          <EditIcon sx={{ fontSize: '22px' }} />
                        </IconButton>
                        <IconButton
                          // color="primary"
                          onClick={() => setMetadataType('User Defined Metadata')}
                          sx={{ padding: '0px', mr: '10px' }}
                        >
                          <InfoOutlinedIcon sx={{ fontSize: '20px' }} />
                        </IconButton>
                        <IconButton
                          onClick={(e) => { e?.stopPropagation(); setIsExtendMetaDataView(true); setIsExpandeble((prev) => ({ ...prev, proxy: false })); }}
                          sx={{ padding: '0px', marginRight: '5px', marginLeft: '0px' }}
                        >
                          <ExpandIcon />
                        </IconButton>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails sx={{ border: '2px solid #363089', padding: '5px 5px 0px 5px', borderBottomLeftRadius: '7px', borderBottomRightRadius: '7px' }}>
                      {
                        udMetadata?.map(({ templateName, templateValue, templateType }) => (
                          <Accordion
                            key={`ud${templateName}`}
                            sx={{
                              '&.Mui-expanded': { marginTop: '0px' }
                            }} style={{ marginBottom: '5px' }} expanded={expanded === `ud${templateName}`} onChange={handleChange(`ud${templateName}`)}
                          >
                            <AccordionSummary
                              expandIcon={<ExpandMoreIcon />}
                              style={{
                                backgroundColor: '#7030A0',
                                height: '36px',
                                minHeight: '36px',
                                padding: '0px 10px'
                              }}
                            >
                              <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Box sx={{ display: 'flex', gap: '10px' }}>
                                  <AppliedMetadataIcon sx={{ 'svg path': { fill: '#FFFFFFB2' }, mt: '2px', ml: '2px' }} />
                                  <Typography>
                                    {templateName}
                                  </Typography>
                                </Box>
                                <IconButton
                                  sx={{ marginTop: '2px' }}
                                  onClick={(event) => { setDeleteDialog({ status: true, name: templateName, type: templateType, itemName: 'metadata' }); event.stopPropagation(); }}
                                >
                                  <DeleteFilterIcon />
                                </IconButton>
                              </Box>
                            </AccordionSummary>
                            <AccordionDetails>
                              <Box>
                                {
                                  renderTemplate(templateValue, templateName, 'ud')
                                }
                              </Box>
                            </AccordionDetails>
                          </Accordion>
                        ))
                      }
                      {

                        calculatedFields?.map(({ templateName, calculatedFields, templateType }) => (
                          <>
                            <Accordion
                              key={`calFields${templateName}`}
                              sx={{
                                '&.Mui-expanded': { marginTop: '0px' }
                              }} style={{ marginBottom: '5px' }} expanded={expanded === `calFields${templateName}`} onChange={handleChange(`calFields${templateName}`)}
                            >
                              <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                style={{
                                  backgroundColor: '#7030A0',
                                  height: '36px',
                                  minHeight: '36px',
                                  padding: '0px 10px'
                                }}
                              >
                                <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                  <Box sx={{ display: 'flex', gap: '10px' }}>
                                    <CalculatedIcon sx={{ 'svg path': { fill: '#FFFFFFB2' }, fontSize: '26px' }} />
                                    <Typography>
                                      {templateName}
                                    </Typography>
                                  </Box>
                                  <Box>
                                    <IconButton
                                      sx={{ marginTop: '2px' }}
                                      onClick={() => setIsCalculating({ ...isCalculating, status: true, tempName: templateName, })}
                                    >
                                      {
                                        isCalculating.tempName === templateName && isCalculating?.isLoading ? <CircularProgress sx={{ color: darkPrimary?.main }} size={20} /> : <RefreshAll />
                                      }

                                    </IconButton>
                                    <IconButton
                                      sx={{ marginTop: '2px' }}
                                      onClick={(event) => { setDeleteDialog({ status: true, name: templateName, type: templateType, itemName: 'calculatedFields' }); event.stopPropagation(); }}
                                    >
                                      <DeleteFilterIcon />
                                    </IconButton>
                                  </Box>
                                </Box>
                              </AccordionSummary>
                              <AccordionDetails>
                                <Box>
                                  {
                                    renderCalculatedFields(calculatedFields, templateName, 'calFields')
                                  }
                                </Box>
                              </AccordionDetails>
                            </Accordion>
                          </>
                        ))
                      }
                    </AccordionDetails>

                  </Accordion>
                )
              }

              {/* Inherited Metadata */}
              {
                inheritedMetadata.length > 0
                && (
                  <Accordion key="outer" expanded={isExpandeble?.inherited} onChange={(e) => { e?.stopPropagation(); setIsExpandeble((prev) => ({ ...prev, inherited: !prev?.inherited })); }} sx={{ '&.Mui-expanded': { marginTop: '0px' } }}>
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon key="outer" />}
                      sx={{ '&.Mui-expanded': { minHeight: '36px  !important' }, '& .MuiAccordionSummary-content': { justifyContent: 'space-between' }, backgroundColor: '#363089', padding: '2px 8px 2px 8px', minHeight: '36px !important', height: '36px', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }}
                    >
                      <Box display="flex" alignItems="center">
                        <InheritedMetadataIcon sx={{ margin: '0px 8px 0px 5px' }} />
                        <Typography variant="body1">
                          Inherited Metadata
                        </Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap="10px">
                        <IconButton
                          onClick={() => setMetadataType('Inherited Metadata')}
                          sx={{ padding: '0px', marginRight: '0px' }}
                        >
                          <InfoOutlinedIcon sx={{ fontSize: '20px' }} />
                        </IconButton>
                        <IconButton
                          onClick={(e) => { e?.stopPropagation(); setIsExtendMetaDataView(true); setIsExpandeble((prev) => ({ ...prev, proxy: false })); }}
                          sx={{ padding: '0px', marginRight: '5px', marginLeft: '0px' }}
                        >
                          <ExpandIcon />
                        </IconButton>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails sx={{ border: '2px solid #363089', padding: '5px 5px 0px 5px', borderBottomLeftRadius: '7px', borderBottomRightRadius: '7px' }}>
                      {inheritedMetadata?.map(({ templateName, templateValue, templateType }) => (
                        <Accordion sx={{ marginBottom: '5px', '&.Mui-expanded': { marginTop: '0px' } }} key={`in${templateName}`} expanded={expanded === `in${templateName}`} onChange={handleChange(`in${templateName}`)}>
                          <AccordionSummary
                            expandIcon={<ExpandMoreIcon key={`in${templateName}`} />}
                            style={{
                              backgroundColor: '#7030A0',
                              height: '36px',
                              minHeight: '36px',
                              padding: '0px 10px'
                            }}
                          >
                            <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <Typography>
                                {templateName}
                              </Typography>
                            </Box>
                          </AccordionSummary>
                          <AccordionDetails>
                            {
                              renderTemplate(templateValue, templateName, 'in')
                            }
                          </AccordionDetails>
                        </Accordion>
                      ))}
                    </AccordionDetails>
                  </Accordion>
                )
              }
              {/* Application Metadata */}
              {
                appMetadata.length > 0
                && (
                  <Accordion expanded={isExpandeble?.application} onChange={() => setIsExpandeble((prev) => ({ ...prev, application: !prev?.application }))} sx={{ '&.Mui-expanded': { marginTop: '0px' } }}>
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon key="outer" />}
                      sx={{ '&.Mui-expanded': { minHeight: '36px  !important' }, '& .MuiAccordionSummary-content': { justifyContent: 'space-between' }, backgroundColor: '#363089', padding: '2px 8px 2px 8px', height: '36px', minHeight: '36px !important', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }}
                    >
                      <Box display="flex" alignItems="center">
                        <ApplicationMetadata sx={{ margin: '8px 8px 0px 5px' }} />
                        <Typography variant="body1">
                          Application Metadata
                        </Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap="10px">
                        <IconButton
                          onClick={() => setMetadataType('Application Metadata')}
                          sx={{ padding: '0px', marginRight: '0px' }}
                        >
                          <InfoOutlinedIcon sx={{ fontSize: '20px' }} />
                        </IconButton>
                        <IconButton
                          onClick={(e) => { e?.stopPropagation(); setIsExtendMetaDataView(true); setIsExpandeble((prev) => ({ ...prev, proxy: false })); }}
                          sx={{ padding: '0px', marginRight: '5px', marginLeft: '0px' }}
                        >
                          <ExpandIcon />
                        </IconButton>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails sx={{ padding: '6px 18px', border: '2px solid #363089', borderBottomLeftRadius: '7px', borderBottomRightRadius: '7px' }}>
                      {
                        appMetadata?.map(({ name, value }) => (
                          <Box
                            key={`app${name}`}
                            id={`app${name}`}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              height: '30px',
                              borderBottom: '1px solid #7E7F86',
                              backgroundColor: searchText && isMatched('application', name, value) && '#323669',
                              border: searchText && currentHighlighted?.id === `app${name}` && '2px solid orange'
                            }}
                          >
                            <Tooltip title={name?.length > 18 ? name : ''}>
                              <Typography
                                sx={{
                                  width: '33%',
                                  fontWeight: 400,
                                  fontSize: '13px',
                                  margin: '0px 12px',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap'
                                }}
                              >
                                {name === 'tape-path' ? 'Target Path' : name}
                              </Typography>
                            </Tooltip>
                            <Tooltip title={value?.length > 32 ? value : ''}>
                              <Typography sx={{ fontWeight: 400, fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '70%' }}>
                                {value || '-'}
                              </Typography>
                            </Tooltip>
                          </Box>
                        ))
                      }
                    </AccordionDetails>
                  </Accordion>
                )
              }

              {/* Extended Metadata */}
              {getExtendData?.map((item) => (
                <Box key={item?._id}>
                  <Box sx={{ backgroundColor: '#363089', padding: '2px 8px 2px 8px', height: '36px', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }} display="flex" alignItems="center" justifyContent="space-between">
                    <Box display="flex" alignItems="center">
                      <Tooltip title={item?.providerName || ''}>
                        <IconButton sx={{ padding: '0px', marginRight: '10px' }}>

                          {item?.providerName && getConnectionIcon(item?.providerName)}
                        </IconButton>
                      </Tooltip>
                      <Typography variant="body1">
                        {`Extended Metadata - ${item?.providerName ? item?.providerName : ''}`}
                      </Typography>
                    </Box>
                    <Box display="flex" alignItems="center">
                      <IconButton
                        onClick={(e) => { e?.stopPropagation(); setIsExtendMetaDataView(true); setIsExpandeble((prev) => ({ ...prev, proxy: false })); }}
                        sx={{ padding: '0px', marginRight: '10px', marginLeft: '10px' }}
                      >
                        <ExpandIcon />
                      </IconButton>
                      {
                        downloadProgressData[item?._id] > 0
                          ? (
                            <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                              <CircularProgress size="30px" value={downloadProgressData[item?._id]} variant="determinate" />
                              <Box
                                top={0}
                                left={0}
                                bottom={0}
                                right={0}
                                position="absolute"
                                display="flex"
                                alignItems="center"
                                justifyContent="center"
                              >
                                <IconButton
                                  onClick={(e: any) => {
                                    setSelectedItem(item);
                                    setClickedAnchor(e?.currentTarget);
                                    handleActionMenuOpen();
                                  }}
                                  // ref={actionMenuRef}
                                >
                                  <VerticalAlignBottomRounded fontSize="small" />
                                </IconButton>
                              </Box>
                            </Box>
                          ) : (
                            <>
                              {/* // <IconButton
                            //   onClick={() => downloadReport(item?.metadataFilePath, item)}
                            //   sx={{ padding: '0px' }}
                            // >
                            //   <VerticalAlignBottomRounded fontSize="small" />
                            // </IconButton> */}
                              <IconButton
                                onClick={(e: any) => {
                                  setSelectedItem(item);
                                  setClickedAnchor(e.currentTarget);
                                  handleActionMenuOpen();
                                }}
                                // ref={clickedAnchor}
                                sx={{ padding: '0px' }}
                              >
                                <VerticalAlignBottomRounded fontSize="small" />
                              </IconButton>
                            </>
                          )
                        }
                    </Box>
                    <Menu
                      key={item?._id}
                      anchorEl={clickedAnchor}
                      anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'right'
                      }}
                      open={OpenActionMenu}
                      onClose={() => {
                        handleActionMenuClose();
                        setClickedAnchor(null);
                      }}
                      transformOrigin={{
                        vertical: 'top',
                        horizontal: 'right'
                      }}
                      sx={{ '& .MuiPaper-root': { width: actionMenuRef?.current?.clientWidth, minWidth: '120px' } }}
                    >
                      <MenuItem
                        key={selectedItem?._id}
                        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px' }}
                        disabled={!selectedItem?.metadataRawJsonFilePath || !getAlExportData?.value}
                        onClick={() => { handleActionMenuClose(); downloadReport(selectedItem?.metadataRawJsonFilePath, selectedItem, 'raw'); }}
                      >
                        <RawJSONIcon sx={{ ...((!selectedItem?.metadataRawJsonFilePath || !getAlExportData?.value) && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } }) }} />
                        Raw
                      </MenuItem>
                      <MenuItem
                        key={selectedItem?._id}
                        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px' }}
                        disabled={!selectedItem?.metadataFilePath || !getAlExportData?.value}
                        onClick={() => { handleActionMenuClose(); downloadReport(selectedItem?.metadataFilePath, selectedItem, 'normalized'); }}
                      >
                        <NormalizedJSONIcon sx={{ ...((!selectedItem?.metadataFilePath || !getAlExportData?.value) && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } }) }} />
                        Normalized
                      </MenuItem>
                    </Menu>
                  </Box>
                </Box>
              ))}
              {/* {getExtendData?.metadataFilePath?.length > 0 && (
              <Box>
                <Box sx={{ backgroundColor: '#363089', padding: '2px 8px 2px 8px', height: '36px', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }} display="flex" alignItems="center" justifyContent="space-between">
                  <Box display="flex" alignItems="center">
                    <Tooltip title={getExtendData?.providerName || ''}>
                      <IconButton sx={{ padding: '0px', marginRight: '10px' }}>

                        {getExtendData?.providerName && getConnectionIcon(getExtendData?.providerName)}
                      </IconButton>
                    </Tooltip>
                    <Typography variant="body1">
                      {`Extended Metadata - ${getExtendData?.providerName ? getExtendData?.providerName : ''}`}
                    </Typography>
                  </Box>
                  <Box display="flex" alignItems="center">
                    {
                      downloadProgressdata > 0
                        ? (
                          <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                            <CircularProgress size="30px" value={downloadProgressdata} variant="determinate" />
                            <Box
                              top={0}
                              left={0}
                              bottom={0}
                              right={0}
                              position="absolute"
                              display="flex"
                              alignItems="center"
                              justifyContent="center"
                            >
                              <IconButton
                                onClick={() => downloadReport(getExtendData?.metadataFilePath, getExtendData)}
                              >
                                <VerticalAlignBottomRounded fontSize="small" />
                              </IconButton>
                            </Box>
                          </Box>
                        ) : (
                          <IconButton
                            onClick={() => downloadReport(getExtendData?.metadataFilePath, getExtendData)}
                            sx={{ padding: '0px' }}
                          >
                            <VerticalAlignBottomRounded fontSize="small" />
                          </IconButton>
                        )
                      }
                    <IconButton
                      onClick={() => setIsExtendMetaDataView(true)}
                      sx={{ padding: '0px', marginRight: '0px', marginLeft: '10px' }}
                    >
                      <ExpandIcon />
                    </IconButton>
                  </Box>
                </Box>
              </Box>
              )} */}

              {Object.keys(getAIEnrichedData || {})?.length > 0 && (
                <Box>
                  <Box sx={{ backgroundColor: '#363089', padding: '2px 8px 2px 8px', height: '36px', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }} display="flex" alignItems="center" justifyContent="space-between">
                    <Box display="flex" alignItems="center">
                      {/* <Tooltip title={item?.providerName || ''}> */}
                      <IconButton sx={{ padding: '0px', marginRight: '0px' }}>

                        <AIEnriched sx={{ margin: '0px 8px 0px 0px' }} />
                      </IconButton>
                      {/* </Tooltip> */}
                      <Typography variant="body1">
                        AI Enriched Metadata
                      </Typography>
                    </Box>
                    <Box display="flex" alignItems="center">
                      <IconButton
                        onClick={(e) => { e?.stopPropagation(); setIsExtendMetaDataView(true); setIsExpandeble((prev) => ({ ...prev, proxy: false })); }}
                        sx={{ padding: '0px', marginRight: '5px', marginLeft: '10px' }}
                      >
                        <ExpandIcon />
                      </IconButton>
                      <IconButton
                        sx={{ padding: '0px', marginRight: '0px' }} onClick={() => {
                          navigate(`/dashboard/proxyplayer/${project?.jobGuid}?path=${catalogDetail?.sourcePath}&filename=${catalogDetail?.file}`);
                        }}
                      >
                        <SmartDisplayIcon />
                      </IconButton>
                    </Box>
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Popper>
      {
        multiEditDialog
        && (
          <MultiEditMetadata
            open={multiEditDialog}
            close={() => setMultiEditDialog(false)}
            catalogId={catalogId}
            metadatas={udMetadataFull}
            handleToastOpen={handleToastOpen}
            setReloadAfterUpdate={getAppliedMetadata}
          />
        )
      }

      <ConfirmationDialog
        message="Do you want to continue? It may take long time to calculate."
        onCancel={() => setIsCalculating({ ...isCalculating, tempName: '', status: false })}
        onConfirm={() => {
          calculateResult(isCalculating?.tempName, '', true);
          handleCloseDialog();
        }}
        open={isCalculating?.status}
        confirmText="Yes"
        confirmVariant="contained"
        confirmBtncolor="success"
        cancelText="No"
        cancelVariant="contained"
        title="Confirmation"
        variant="warning"

      />

      {/* Delete Metadata Dialog */}
      <ConfirmationDialog
        message="Are you sure you want to delete metadata?"
        onCancel={() => setDeleteDialog({ ...deleteDialog, status: false })}
        onConfirm={() => { deleteAppliedMetadata(deleteDialog.name, deleteDialog.type, deleteDialog.itemName); setDeleteDialog({ ...deleteDialog, status: false }); }}
        open={deleteDialog.status}
        cancelText="Cancel"
        confirmText="Delete"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
      {/* {isExtendMetaDataView
            && ( */}
      <ExtendMetadataView
        open={isExtendMetaDataView}
        handleClose={() => { setIsExtendMetaDataView(false); setSelectedExtendedData({}); }}
        isLoading={isLoading}
        nativeMetadata={nativeMetadata}
        calculatedFields={calculatedFields}
        udMetadata={udMetadata}
        expanded={expanded}
        handleChange={handleChange}
        renderTemplate={renderTemplate}
        renderCalculatedFields={renderCalculatedFields}
        inheritedMetadata={inheritedMetadata}
        appMetadata={appMetadata}
        catalogDetail={catalogDetail}
        getExtendData={getExtendData}
        isExtendedDataLoading={isExtendedDataLoading}
        setISExtendedDataLoading={setISExtendedDataLoading}
        setGetExtendMetaData={setGetExtendMetaData}
        handleToastOpen={handleToastOpen}
        selectedExtendedData={selectedExtendedData}
        getAlExportData={getAlExportData}
        getProxyPlayerData={getProxyPlayerData}
        getAlProxyData={getAlProxyData}
        getAIEnrichedData={getAIEnrichedData}
        outerPagination={outerPagination}
        setOuterPagination={setOuterPagination}
        getAiEnrichedMetadata={getAiEnrichedMetadata}
        totalCount={totalCount}
      />
      {/* )} */}
      {
        metadataType
        && (
          <ConfirmationDialog
            message=""
            confirmText="Okay"
            confirmVariant="contained"
            title={metadataType}
            open={!!metadataType}
            onCancel={() => setMetadataType('')}
            onConfirm={() => setMetadataType('')}
            extensionField={(
              <Box onMouseLeave={() => setMetadataType('')}>
                <Typography>
                  {metadataTypes[metadataType]}
                </Typography>
              </Box>
            )}
          />
        )
      }
    </>
  );
};
