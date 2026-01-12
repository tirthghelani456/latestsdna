/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
// /* eslint-disable no-nested-ternary */
// /* eslint-disable @typescript-eslint/no-unused-vars */
// /* eslint-disable react/prop-types */
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, ButtonBase, CircularProgress, Dialog, DialogContent, DialogTitle, IconButton, InputBase, Menu, MenuItem, Select, styled, Table, TableBody, TableCell, TableHead, TableRow, Tooltip, Typography } from '@material-ui/core';
import React, { useContext, useEffect, useState } from 'react';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { NativeMetadataIcon } from 'src/icons/nativeMetadata';
import { ApplicationMetadata } from 'src/icons/applicationMetadataIcon';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { AppliedMetadataIcon } from 'src/icons/appliedMetadataIcon';
import { CalculatedIcon } from 'src/icons/calculated-icon';
import { InheritedMetadataIcon } from 'src/icons/inheritedMetadata';
import { ProjectContext } from 'src/contexts/project-context';
import { projectApi } from 'src/api/project';
import { darkPrimary, darkText, lightNeutral } from 'src/colors';
import { Close, FolderRounded, InsertDriveFileRounded, VerticalAlignBottomRounded } from '@material-ui/icons';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import { SdInput } from 'src/shared/components/sd-input';
import { Search as SearchIcon } from 'src/icons/search';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import DraggableBrowser from 'src/shared/utils/dragabbleBrowser';
import { Resizable } from 're-resizable';
import { getConnectionIcon } from 'src/shared/utils/cost-calculator-icons';
import axios from 'axios';
import oboe from 'oboe';
import { usePopover } from 'src/hooks/use-popover';
import { joinUrl } from 'src/shared/utils/commonFunctions';
import { NormalizedJSONIcon } from 'src/icons/normalizedJSONIcon';
import { RawJSONIcon } from 'src/icons/RawJSONIcon';
import { SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridFooterContainer, GridPaginationModel, GridRowClassNameParams, GridRowId, GridValueGetterParams, } from '@mui/x-data-grid-pro';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { AIEnriched } from 'src/icons/aiEnrichedIcon';
import AutoAwesomeMotionIcon from '@mui/icons-material/AutoAwesomeMotion';
import { Link } from 'react-router-dom';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import PieChartIcon from '@mui/icons-material/PieChart';
import ChevronLeftIcon from '@material-ui/icons/ChevronLeft';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import { ExtendMetadataSchemaDialog } from './extend-metadata-schema-dialog';
import { VideoPlayer } from './video-player';
import dummyData from './dummyData.json';

type AIEnrichedRow = {
  _id: string;
  providerName: string;
  eventValue: string;
  importedFrom: string | null;
  totalEventOccurrence: number;
};

export const ExtendMetadataView = (props) => {
  const {
    open,
    handleClose,
    isLoading,
    nativeMetadata,
    calculatedFields,
    udMetadata,
    expanded,
    handleChange,
    renderTemplate,
    renderCalculatedFields,
    appMetadata,
    inheritedMetadata,
    catalogDetail,
    getExtendData,
    isExtendedDataLoading,
    setISExtendedDataLoading,
    setGetExtendMetaData,
    handleToastOpen,
    getAlExportData,
    getProxyPlayerData,
    getAlProxyData,
    getAIEnrichedData,
    setOuterPagination,
    outerPagination,
    getAiEnrichedMetadata,
    totalCount
  } = props;
  console.log('🚀 ~ getAIEnrichedData:', getAIEnrichedData);
  console.log('🚀 ~ nativeMetadata:', nativeMetadata);
  const { project } = useContext(ProjectContext);
  console.log('🚀 ~ project:', project);
  const [templateWithSearchText, setTemplateWithSearchText] = useState([]);
  const [actionMenuRef, OpenActionMenu, handleActionMenuOpen, handleActionMenuClose] = usePopover();
  const [searchText, setSearchText] = useState(null);

  const [currentHighlighted, setCurrentHighlighted] = useState<any>({});
  const [activeMetadata, setActiveMetadata] = useState('all');
  const [isExtendedSchemaDialogOpen, setIsExtendedSchemaDialogOpen] = useState(false);
  const [downloadProgressData, setDownloadProgressData] = useState({});
  const [chunks, setChunks] = useState([]);
  const [flatData, setFlatData] = useState({});
  const [selectedItem, setSelectedItem] = useState(null);
  const [clickedAnchor, setClickedAnchor] = useState<HTMLElement | null>(null);
  const [expandedRowIds, setExpandedRowIds] = useState<GridRowId[]>([]);
  const [expandedEventValue, setExpandedEventValue] = useState('');
  console.log('🚀 ~ expandedEventValue:', expandedEventValue);
  const [getEventOccurenceList, setGetEventOccurenceList] = useState([]);
  console.log('🚀 ~ getEventOccurenceList:', getEventOccurenceList);
  const [getTotalEventOccurence, setGetTotalEventOccurence] = useState(0);
  const [innerPaginationModel, setInnerPaginationModel] = useState({ page: 0, pageSize: 25 });
  const [chapterData, setChapterData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiEnrichedView, setAIEnrichedView] = useState('grid');
  console.log('🚀 ~ expandedRowIds:', expandedRowIds);
  const { page, rowsPerPage } = outerPagination;
  const getStart = (page, rowsPerPage) => page * rowsPerPage;

  // derived values
  const start = page * rowsPerPage + 1;
  const end = Math.min(start + rowsPerPage - 1, totalCount);

  const isPrevDisabled = page === 0;
  const isNextDisabled = end >= totalCount;

  const metadataTypeList = [
    { label: 'All', value: 'all' },
    // { label: 'Default', value: 'default' },
    { label: 'Native', value: 'native' },
    { label: 'User defined', value: 'user' },
    { label: 'Application', value: 'application' },
    { label: 'Extended', value: 'extended' },
    { label: 'Proxy', value: 'proxy' },
  ];

  const CustomInput = styled(InputBase)(({ theme }) => ({
    'label + &': {
      marginTop: theme.spacing(3),
    },
    '& .MuiInputBase-input': {
      borderRadius: 4,
      position: 'relative',
      border: 'none',
      fontSize: '14px',
      fontWeight: 400,
      padding: '10px 26px 10px 12px',
      transition: theme.transitions.create(['border-color', 'box-shadow']),
      '&:focus': {
        borderRadius: 4,
        borderColor: 'transparent',
        boxShadow: 'none',
      },
    },
  }));

  // const CHUNK_SIZE = 1024 * 1; // 256 KB
  // const OBJECTS_PER_CHUNK = 15;
  // const FILE_URL = getExtendData?.metadataFilePath
  const scrollFunc = (id) => {
    const element = document.getElementById(id || 'native0');
    element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleUpTemplate = () => {
    const currIndex = templateWithSearchText?.findIndex((d) => d?.id === currentHighlighted?.id);
    if (currIndex === 0) {
      setCurrentHighlighted(templateWithSearchText[templateWithSearchText?.length - 1]);
    } else {
      setCurrentHighlighted(templateWithSearchText[currIndex - 1]);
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
    const timestamp = Date.now();
    const isAbsolute = isAbsoluteUrl(url1);
    let urlObject = null;

    if (isAbsolute) {
      urlObject = new URL(url1);
    }

    if (isAbsolute && urlObject?.protocol === currentProtocol && urlObject?.host === currentHost) {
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

      // Extract file name from the response URL
      // const fileName = decodeURIComponent(
      //   response.request.responseURL.substring(catalogName.lastIndexOf('.') + 1)
      // );
      const fileName = `${catalogDetails?.fileName?.replace(/\.[^/.]+$/, '')}-${catalogDetails?.providerName}-${timestamp}-${type}.json`;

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

  const handleDownTemplate = () => {
    const currIndex = templateWithSearchText?.findIndex((d) => d?.id === currentHighlighted?.id);
    if (currIndex === (templateWithSearchText?.length - 1)) {
      setCurrentHighlighted(templateWithSearchText[0]);
    } else {
      setCurrentHighlighted(templateWithSearchText[currIndex + 1]);
    }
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

  const eventColumn: GridColDef[] = [
    {
      field: 'eventValue',
      headerName: 'Events',
      flex: 2,
      sortable: false,
      resizable: false,
      renderHeader: () => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AutoAwesomeMotionIcon fontSize="small" sx={{ color: 'white' }} />
          <Typography variant="body2" fontWeight={500}>Events</Typography>
        </Box>
      ),
    },
  ];

  const columns: GridColDef[] = [
    {
      field: 'confidence_score',
      headerName: 'Score',
      resizable: false,
      sortable: false,
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        console.log('🚀 ~ row:', row);
        return (
          <Box sx={{ ml: '0px' }}>
            {row?.confidence_score}
          </Box>
        );
      },
    },
    {
      field: 'start',
      headerName: 'Start',
      resizable: false,
      sortable: false,
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <span>
            {row?.start}
          </span>
        );
      }

    },
    {
      field: 'end',
      headerName: 'End',
      resizable: false,
      sortable: false,
      // width: 100,
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <span>
            {row?.end}
          </span>
        );
      }
    },
    {
      field: 'jumpto',
      headerName: 'Jump To',
      resizable: false,
      sortable: false,
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const val = [{ startTime: row?.start, title: expandedEventValue, endTime: row?.end }];
        return (
          <Typography
            onClick={() => { scrollFunc('videoplayer'); setChapterData(val); }}
            style={{ textDecoration: 'underline', cursor: 'pointer', color: '#7B61FF' }}
          >
            here
          </Typography>
        );
      },
    },

  ];

  useEffect(() => {
    const temp = [];
    if (searchText?.length > 4) {
      if (activeMetadata === 'all' || activeMetadata === 'native') {
        const nData = nativeMetadata?.filter((e) => isMatched('native', e?.label, e?.value))?.map((e) => ({ id: `nativemetadata${e?.label}`, name: e?.label, value: e?.value }));
        temp?.push(...nData);
      }
      if (activeMetadata === 'all' || activeMetadata === 'user') {
        udMetadata?.map((e) => temp?.push(...e?.templateValue?.map((f) => isMatched(f?.fieldType, f?.name, f?.value)
        && ({ id: `udmetadata${e?.templateName}-${f?.name}`, name: f?.name, value: f?.value }))));
      }
      inheritedMetadata?.map((e) => temp?.push(...e?.templateValue?.map((f) => isMatched(f?.fieldType, f?.name, f?.value)
        && ({ id: `inmetadata${e?.templateName}-${f?.name}`, name: f?.name, value: f?.value }))));
      if (activeMetadata === 'all' || activeMetadata === 'application') {
        const appData = appMetadata?.filter((e) => isMatched('native', e?.name, e?.value))?.map((e) => ({ id: `appmetadata${e?.name}`, name: e?.name, value: e?.value }));
        temp?.push(...appData);
      }
      if (activeMetadata === 'all' || activeMetadata === 'extended') {
        const extendedData = Object.entries(flatData || {})?.filter(([keys, values], index) => isMatched('native', keys, values))?.map((entry, index) => ({ id: `extendedData${entry[0]}`, name: entry[0], value: entry[1] }));
        temp?.push(...extendedData);
      }
      setTemplateWithSearchText(temp?.filter((e) => e));
      setCurrentHighlighted(temp?.filter((e) => e)[0]);
    } else {
      setTemplateWithSearchText([]);
    }
  }, [searchText]);

  useEffect(() => {
    const currExpanded = currentHighlighted?.id?.substring(0, currentHighlighted?.id?.lastIndexOf('-'));
    // setExpanded(currExpanded);
    scrollFunc(currentHighlighted?.id);
  }, [currentHighlighted]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      scrollFunc('native11');
    }, 100);
  }, [open]);

  const handlePageSizeChange = (event) => {
    const rowsPerPage = Number(event?.target?.value);
    const page = 0;
    console.log('getStart(page, rowsPerPage), rowsPerPage', getStart(page, rowsPerPage), rowsPerPage);
    setOuterPagination((prev) => ({
      ...prev,
      rowsPerPage,
      page,
    }));

    getAiEnrichedMetadata(getStart(page, rowsPerPage), rowsPerPage);
  };

  const handlePrev = () => {
    const nextPage = Math.max(outerPagination.page - 1, 0);
    console.log('🚀 ~ nextPage:', nextPage);
    console.log('test', getStart(nextPage, outerPagination.rowsPerPage),
      outerPagination.rowsPerPage);
    setOuterPagination((prev) => ({
      ...prev,
      page: nextPage,
    }));

    getAiEnrichedMetadata(
      getStart(nextPage, outerPagination.rowsPerPage),
      outerPagination.rowsPerPage
    );
  };

  const handleCloseDialog = () => {
    setChapterData([]);
    handleClose();
  };

  const handleNext = () => {
    const maxPage = Math.ceil(totalCount / outerPagination.rowsPerPage) - 1;
    console.log('🚀 ~ maxPage:', maxPage);

    const nextPage = Math.min(outerPagination.page + 1, maxPage);
    console.log('🚀 ~ nextPage:', nextPage);

    setOuterPagination((prev) => ({
      ...prev,
      page: nextPage,
    }));
    console.log('test', getStart(nextPage, outerPagination.rowsPerPage),
      outerPagination.rowsPerPage);
    getAiEnrichedMetadata(outerPagination?.page * outerPagination?.rowsPerPage, outerPagination.rowsPerPagez);
  };
  const getEventOccurenceData = async (eventID = expandedRowIds, startsFrom = innerPaginationModel.page * innerPaginationModel.pageSize, rowsPerPage = innerPaginationModel.pageSize) => {
    try {
      setLoading(true);
      const result = await projectApi.getAiEnrichedEventOccurence(eventID, startsFrom, rowsPerPage);
      console.log('🚀 ~ result:', result);
      setGetEventOccurenceList(result?.data?.eventOccurrence?.map((item, index) => ({ ...item, _id: `${item?.confidence_score}_${index}_${item?.end}` })));
      setGetTotalEventOccurence(result?.data?.totalEventOccurrence);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (expandedRowIds?.length > 0) {
      setInnerPaginationModel({ page: 0, pageSize: 25 });
      getEventOccurenceData(expandedRowIds, 0, 25);
      setGetEventOccurenceList([]);
    }
  }, [expandedRowIds]);

  const handlePaginationModelChange = (e) => {
    setInnerPaginationModel(e);
    getEventOccurenceData(expandedRowIds, e.page * e.pageSize, e.pageSize);
  };

  const DetailPanel = ({ row }) => {
    console.log('call', row);
    const positions = row?.positions ?? [];
    const hasData = Array.isArray(getEventOccurenceList) && getEventOccurenceList.length > 0;

    const minStart = hasData ? Math.min(...getEventOccurenceList.map((d) => Number(d.start))) : 0;
    console.log('🚀 ~ minStart:', minStart);
    const maxEnd = hasData ? Math.max(...getEventOccurenceList.map((d) => Number(d.end))) : 0;
    console.log('🚀 ~ maxEnd:', maxEnd);
    const derivedDuration = hasData && maxEnd > minStart ? maxEnd - minStart : 1;
    console.log('🚀 ~ derivedDuration:', derivedDuration);
    return (
      <>
        {aiEnrichedView === 'grid' && (
        <div style={{ padding: 16, height: getEventOccurenceList?.length === 1 ? '200px' : getEventOccurenceList?.length === 2 ? '300px' : '500px' }}>
          <SdTable
            loading={loading}
            rows={getEventOccurenceList}
            columns={columns}
            rowCount={getTotalEventOccurence}
            checkboxSelection={false}
            rowUniqFieldName="_id"
            getRowId={(row) => row?._id}
            disableRowSelectionOnClick
            hideFooterSelectedRowCount
            autoHeight={false}
            paginationModel={{ page: innerPaginationModel?.page, pageSize: innerPaginationModel?.pageSize }}
            onPaginationModelChange={(e) => handlePaginationModelChange(e)}
            paginationMode="server"
            sx={{
              bgcolor: 'background.paper',
              borderRadius: '7px',
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: darkPrimary.dark,
                color: '#fff',
                fontWeight: 500,
              },
              '& .MuiDataGrid-cell': {
                py: '6px',
              },
            }}
          />
        </div>
        )}

        {aiEnrichedView === 'bar' && (
          <div className="timeline-wrapper">
            <ButtonBase
              disabled={innerPaginationModel?.page === 0}
              onClick={() => { handlePaginationModelChange({ page: innerPaginationModel?.page - 1, pageSize: 25 }); }}
              className="timeline-nav"
            >
              <ChevronLeftIcon fontSize="small" />
            </ButtonBase>
            <div className="timeline-time">
              {minStart}
              s
            </div>
            <div className="timeline-bar">
              {hasData && getEventOccurenceList.map((item, index) => {
                const left = ((item.start - minStart) / derivedDuration) * 100;
                const width = ((item.end - item.start) / derivedDuration) * 100;
                const val = [{ startTime: item?.start, title: expandedEventValue, endTime: item?.end }];
                return (
                  <Tooltip
                    key={index}
                    arrow
                    placement="top"
                    title={(
                      <Box>
                        <Typography variant="caption">
                          <strong>Confidence:</strong>
                          {' '}
                          {' '}
                          {' '}
                          {item.confidence_score}
                          {' '}
                          %
                        </Typography>
                        <br />
                        <Typography variant="caption">
                          <strong>Start:</strong>
                          {' '}
                          {item.start}
                          s
                        </Typography>
                        <br />
                        <Typography variant="caption">
                          <strong>End:</strong>
                          {' '}
                          {item.end}
                          s
                        </Typography>
                      </Box>
              )}
                  >
                    <ButtonBase
                      className="timeline-segment"
                      style={{ position: 'absolute', left: `${left}%`, width: `${Math.max(width, 0.2)}%` }}
                      onClick={() => { scrollFunc('videoplayer'); setChapterData(val); }}
                    />
                  </Tooltip>
                );
              })}
            </div>
            {/* END TIME */}
            <div className="timeline-time">
              {maxEnd}
              s
            </div>
            <ButtonBase
              className="timeline-nav"
              disabled={(innerPaginationModel?.page + 1) * innerPaginationModel?.pageSize >= getTotalEventOccurence}
              onClick={() => { handlePaginationModelChange({ page: innerPaginationModel?.page + 1, pageSize: 25 }); }}
            >
              {' '}
              <ChevronRightIcon fontSize="small" />
            </ButtonBase>
          </div>
        )}
      </>
    );
  };

  const videoSrc = React.useMemo(() => {
    if (!getProxyPlayerData?.length || !getAlProxyData?.value) return '';

    const path = getProxyPlayerData[0]?.metadataFilePath;
    if (!path) return '';

    return `${getAlProxyData.value}${path
      ?.substring(
        path.lastIndexOf(
          '/',
          (path.includes('/AI-Pxy')
            ? path.indexOf('/AI-Pxy')
            : path.indexOf('/ProxyDropBox')
          ) - 1
        )
      )
      ?.replace(/\/[^/]+\/(AI-Pxy|ProxyDropBox)/, '')}`;
  }, [getProxyPlayerData, getAlProxyData]);

  // const memoizedVideoPlayer = React.useMemo(() => {
  //   if (
  //     !videoSrc
  //   || !getProxyPlayerData?.length
  //   || !['all', 'proxy'].includes(activeMetadata)
  //   ) {
  //     return null;
  //   }

  //   return (
  //     <VideoPlayer
  //       videoSrc={videoSrc}
  //       chaptersData={chapterData}
  //       isAccordianView={false}
  //       boundingData={[
  //         {
  //           x1: 828.6769866943359,
  //           y1: 564.0046548843384,
  //           x2: 889.9305868148804,
  //           y2: 625.4728549718857
  //         },
  //         {
  //           x1: 771.0009002685547,
  //           y1: 178.08865785598755,
  //           x2: 815.4810619354248,
  //           y2: 220.49875438213348
  //         }
  //       ]}
  //     />
  //   );
  // }, [videoSrc, activeMetadata, getProxyPlayerData, chapterData]);

  return (
    <>
      <Dialog
        open={open}
        onClose={() => {
          handleCloseDialog();
        }}
        PaperComponent={DraggableBrowser}
        PaperProps={{ style: { overflow: 'visible', backgroundColor: '#1E212A', border: '1px solid black' } }} hideBackdrop
        // PaperProps={{ sx: { maxWidth: '950px', width: '950px', height: '850px' } }}
      >
        <Resizable
          defaultSize={{ width: 1000, height: 850, }}
          minWidth={960}
          minHeight={850}
          enable={{ top: false, right: false, bottom: false, left: false, topRight: true, bottomRight: true, bottomLeft: true, topLeft: true }}
          style={{ backgroundColor: 'black', borderRadius: 8, border: '2px solid #7B61FF', boxShadow: '0 0 10px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
        >
          <DialogTitle style={{ padding: '14px 16px 10px 50px' }}>
            <Box id="draggableDialog" sx={{ cursor: 'move', display: 'flex', gap: '10px', alignItems: 'center' }}>
              {
              catalogDetail?.isDir ? <FolderRounded fontSize="small" sx={{ color: lightNeutral[600] }} />
                : <InsertDriveFileRounded fontSize="small" sx={{ color: lightNeutral[600] }} />
            }
              <Typography key="customized-message-title" sx={{ fontSize: '1.1667rem', fontFamily: 'Inter,sans-serif', fontWeight: 600, width: '846px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} color="textPrimary" variant="body1">
                <Tooltip title={catalogDetail?.file || ''}><span>{catalogDetail?.file}</span></Tooltip>
              </Typography>
            </Box>
          </DialogTitle>
          <IconButton
            onClick={() => { handleCloseDialog(); }} sx={{
              position: 'absolute',
              right: 0,
              top: 0,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <Close />
          </IconButton>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            <Box>
              {/* <Box display="flex" alignItems="center" justifyContent="space-between" position="sticky" top={0} zIndex={10} gap="10px" marginRight="16px" marginLeft="16px" marginTop="20px"> */}
              <Box display="flex" alignItems="center" justifyContent="space-between" gap="10px" marginRight="16px" marginLeft="16px" marginTop="20px">

                {/* Search bar */}
                <Box display="flex" gap="10px">
                  <SdInput
                    variant="outlined"
                    placeholder="Search a metadata"
                    size="small"
                    autoFocus={false}
                    value={searchText}
                          // onChange={(e) =>  setSearchedText(e.target.value.trim().toLowerCase())}
                    onChange={(e) => setSearchText(e.target.value.trim().toLowerCase())}
                    sx={{
                      width: '430px'
                    }}
                    InputProps={{
                      //   sx: { backgroundColor: '#000000' },
                      startAdornment: (
                        <SearchIcon
                          sx={{
                            color: 'gray',
                            mr: 1,
                            mt: '7px'
                          }}
                        />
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
                        <IconButton sx={{ p: 0 }} onClick={() => { setSearchText(''); setCurrentHighlighted({}); }}>
                          <Close sx={{ fontSize: '1.1rem' }} />
                        </IconButton>
                      </Box>
                      )
                    }}
                  />
                  <Select sx={{ width: '260px' }} value={activeMetadata} onChange={(e) => setActiveMetadata(e?.target?.value)}>
                    {
                metadataTypeList?.map((e) => (<MenuItem key={e?.value} value={e?.value}>{e?.label}</MenuItem>))
               }
                  </Select>
                </Box>
                <Button onClick={() => setIsExtendedSchemaDialogOpen(true)}>Create Action Schema</Button>

                {/* <IconButton sx={{ cursor: 'pointer' }} onClick={() => { handleClos
                e(); }}>
                <Close />
                </IconButton> */}
              </Box>
              {/* <Box sx={{ position: 'sticky', top: 0, zIndex: 10 }} id="videoplayer"> */}
              <Box id="videoplayer">
                {videoSrc && getProxyPlayerData?.length && ['all', 'proxy'].includes(activeMetadata) && (
                <VideoPlayer
                  videoSrc={videoSrc}
                  chaptersData={chapterData}
                  isAccordianView={false}
                  // boundingData={[
                    // {
                    //   x1: 828.6769866943359,
                    //   y1: 564.0046548843384,
                    //   x2: 889.9305868148804,
                    //   y2: 625.4728549718857
                    // },
                    // {
                    //   x1: 771.0009002685547,
                    //   y1: 178.08865785598755,
                    //   x2: 815.4810619354248,
                    //   y2: 220.49875438213348
                    // }
                  // ]}
                  boundingData={[]}
                  transcriptions={dummyData}
                />
                )}
              </Box>
              {/* {(activeMetadata === 'all' || activeMetadata === 'proxy') && getProxyPlayerData.length > 0 && (
              <VideoPlayer
                videoSrc={`${getAlProxyData?.value}${getProxyPlayerData[0]?.metadataFilePath?.substring(getProxyPlayerData[0]?.metadataFilePath?.lastIndexOf('/', (getProxyPlayerData[0]?.metadataFilePath?.includes('/AI-Pxy') ? getProxyPlayerData[0]?.metadataFilePath.indexOf('/AI-Pxy') : getProxyPlayerData[0]?.metadataFilePath.indexOf('/ProxyDropBox')) - 1))?.replace(/\/[^/]+\/(AI-Pxy|ProxyDropBox)/, '')}`}
                chaptersData={[]}
                isAccordianView={false}
              />
              )} */}

              {isLoading ? <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100vh - 670px)', width: '100%' }}><CircularProgress /></Box> : (
                <Box sx={{ p: '15px 15px 12px 15px' }} display="flex" flexDirection="column" gap="10px">
                  {/* Native Metadata */}
                  {(activeMetadata === 'all' || activeMetadata === 'native') && (
                  <Box>
                    <Box
                      sx={{ backgroundColor: '#363089', padding: '2px 8px 2px 8px', height: '36px', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }}
                      display="flex"
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      <Box display="flex" alignItems="center">
                        <NativeMetadataIcon sx={{ margin: '0px 8px 0px 5px' }} />
                        <Typography variant="body1">
                          Native Metadata
                        </Typography>
                      </Box>
                      {/* <IconButton
                              color="primary"
                              onClick={() => setMetadataType('Native Metadata')}
                      sx={{ padding: '0px', marginRight: '10px' }}
                    >
                      <InfoOutlinedIcon sx={{ fontSize: '20px' }} />
                    </IconButton> */}
                    </Box>
                    <Box sx={{ padding: '6px 18px', border: '2px solid #363089', borderBottomLeftRadius: '7px', borderBottomRightRadius: '7px' }}>
                      {nativeMetadata?.map(({ label, value }) => (
                        <Box
                          key={`nativemetadata${label}`}
                          id={`nativemetadata${label}`}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            height: '30px',
                            borderBottom: '1px solid #7E7F86',
                            backgroundColor: searchText && isMatched('native', label, value) && '#323669',
                            border: searchText && currentHighlighted?.id === `nativemetadata${label}` && '2px solid orange'
                          // backgroundColor: searchedText && isMatched('native', label, value) && '#323669',
                          // border: searchedText && currentHighlighted?.id === `native${label}` && '2px solid orange'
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
                    </Box>
                  </Box>
                  )}
                  {/* User Defined Metadata */}

                  {
                                ((activeMetadata === 'all' || activeMetadata === 'user') && (udMetadata.length > 0 || calculatedFields.length > 0)) && (
                                  <Box>
                                    <Box sx={{ backgroundColor: '#363089', padding: '2px 8px 2px 8px', height: '36px', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }} display="flex" alignItems="center" justifyContent="space-between">
                                      <Box display="flex" alignItems="center">
                                        <AccountCircleIcon sx={{ margin: '0px 8px 0px 5px' }} />
                                        <Typography variant="body1">
                                          User Defined Metadata
                                        </Typography>
                                      </Box>
                                      <Box marginRight="10px">
                                        {/* <IconButton onClick={() => { setMultiEditDialog(true); }} sx={{ p: 0, marginRight: '12px' }}>
                                          <EditAccessIcon sx={{ fontSize: '22px' }} />
                                        </IconButton> */}
                                        {/* <IconButton
                                          // color="primary"
                                          onClick={() => setMetadataType('User Defined Metadata')}
                                          sx={{ padding: '0px' }}
                                        > */}
                                        {/* <InfoOutlinedIcon sx={{ fontSize: '20px' }} /> */}
                                        {/* </IconButton> */}
                                      </Box>
                                    </Box>
                                    <Box sx={{ border: '2px solid #363089', padding: '5px 5px 0px 5px', borderBottomLeftRadius: '7px', borderBottomRightRadius: '7px' }}>
                                      {
                                        udMetadata?.map(({ templateName, templateValue, templateType }) => (
                                          <Accordion
                                            key={`udmetadata${templateName}`}
                                            sx={{
                                              '&.Mui-expanded': { marginTop: '0px' }
                                            }} style={{ marginBottom: '5px' }} expanded={expanded === `udmetadata${templateName}`} onChange={handleChange(`udmetadata${templateName}`)}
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
                                                {/* <IconButton
                                                  sx={{ marginTop: '2px' }}
                                                  onClick={(event) => { setDeleteDialog({ status: true, name: templateName, type: templateType, itemName: 'metadata' }); event.stopPropagation(); }}
                                                >
                                                  <DeleteFilterIcon />
                                                </IconButton> */}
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
                                                    {/* <IconButton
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
                                                    </IconButton> */}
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
                                    </Box>

                                  </Box>
                                )
                              }

                  {/* Inherited Metadata */}
                  {
                                (inheritedMetadata.length > 0)
                                && (
                                  <Box>
                                    <Box sx={{ backgroundColor: '#363089', padding: '2px 8px 2px 8px', height: '36px', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }} display="flex" alignItems="center" justifyContent="space-between">
                                      <Box display="flex" alignItems="center">
                                        <InheritedMetadataIcon sx={{ margin: '0px 8px 0px 5px' }} />
                                        <Typography variant="body1">
                                          Inherited Metadata
                                        </Typography>
                                      </Box>
                                      {/* <IconButton
                                        onClick={() => setMetadataType('Inherited Metadata')}
                                        sx={{ padding: '0px', marginRight: '10px' }}
                                      >
                                        <InfoOutlinedIcon sx={{ fontSize: '20px' }} />
                                      </IconButton> */}
                                    </Box>
                                    <Box sx={{ border: '2px solid #363089', padding: '5px 5px 0px 5px', borderBottomLeftRadius: '7px', borderBottomRightRadius: '7px' }}>
                                      {inheritedMetadata?.map(({ templateName, templateValue, templateType }) => (
                                        <Accordion sx={{ marginBottom: '5px', '&.Mui-expanded': { marginTop: '0px' } }} key={`inherited${templateName}`} expanded={expanded === `inherited${templateName}`} onChange={handleChange(`inherited${templateName}`)}>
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
                                    </Box>
                                  </Box>
                                )
                              }
                  {/* Application Metadata */}
                  {
                               (activeMetadata === 'all' || activeMetadata === 'application') && (appMetadata.length > 0)
                                && (
                                  <Box>
                                    <Box sx={{ backgroundColor: '#363089', padding: '2px 8px 2px 8px', height: '36px', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }} display="flex" alignItems="center" justifyContent="space-between">
                                      <Box display="flex" alignItems="center">
                                        <ApplicationMetadata sx={{ margin: '8px 8px 0px 5px' }} />
                                        <Typography variant="body1">
                                          Application Metadata
                                        </Typography>
                                      </Box>
                                      {/* <IconButton
                                        onClick={() => setMetadataType('Application Metadata')}
                                        sx={{ padding: '0px' }}
                                      >
                                        <InfoOutlinedIcon sx={{ fontSize: '20px' }} />
                                      </IconButton> */}
                                    </Box>
                                    <Box sx={{ padding: '6px 18px', border: '2px solid #363089', borderBottomLeftRadius: '7px', borderBottomRightRadius: '7px' }}>
                                      {
                                        appMetadata?.map(({ name, value }) => (
                                          <Box
                                            key={`appmetadata${name}`}
                                            id={`appmetadata${name}`}
                                            sx={{
                                              display: 'flex',
                                              alignItems: 'center',
                                              height: '30px',
                                              borderBottom: '1px solid #7E7F86',
                                              backgroundColor: searchText && isMatched('application', name, value) && '#323669',
                                              border: searchText && currentHighlighted?.id === `appmetadata${name}` && '2px solid orange'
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
                                    </Box>
                                  </Box>
                                )
                              }

                  {(activeMetadata === 'all' || activeMetadata === 'extended') && getExtendData?.map((item) => (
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

                  <Box>
                    <Box
                      sx={{ backgroundColor: '#363089', padding: '2px 8px 2px 8px', height: '36px', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }}
                      display="flex"
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      <Box display="flex" alignItems="center">
                        <AIEnriched sx={{ margin: '0px 8px 0px 5px' }} />
                        <Typography variant="body1">
                          AI Enriched Metadata
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                        <IconButton sx={{ cursor: 'pointer', p: 0 }} onClick={() => { setInnerPaginationModel({ page: 0, pageSize: 25 }); setAIEnrichedView('grid'); }}>
                          <FormatListBulletedIcon sx={{ backgroundColor: aiEnrichedView === 'grid' && 'white', color: aiEnrichedView === 'grid' && 'rgb(123, 97, 255)', borderRadius: '6px' }} />
                        </IconButton>
                        <IconButton sx={{ cursor: 'pointer', p: 0 }} onClick={() => { setInnerPaginationModel({ page: 0, pageSize: 25 }); setAIEnrichedView('bar'); }}>
                          <PieChartIcon sx={{ backgroundColor: aiEnrichedView === 'bar' && 'white', color: aiEnrichedView === 'bar' && 'rgb(123, 97, 255)', borderRadius: '6px' }} />
                        </IconButton>
                      </Box>
                    </Box>
                    <Box sx={{ padding: '6px 18px', border: '2px solid #363089', borderBottomLeftRadius: '7px', borderBottomRightRadius: '7px' }}>
                      {Object.entries(getAIEnrichedData || {})?.map(([key, value], index, array) => {
                        const rows: readonly AIEnrichedRow[] = Array.isArray(value) ? value : [];
                        console.log('🚀 ~ checkVal:', rows);
                        return (
                          <Accordion key={`aienrichedData${key}_${index}`} sx={{ '&.Mui-expanded': { marginTop: '0px' } }} style={{ marginBottom: index === array.length - 1 ? '0px' : '5px' }} expanded={expanded === `aienrichedData${key}_${index}`} onChange={handleChange(`aienrichedData${key}_${index}`)}>
                            <AccordionSummary
                              expandIcon={<ExpandMoreIcon />}
                              style={{ backgroundColor: '#7030A0', height: '36px', minHeight: '36px', borderTopLeftRadius: '7px', borderTopRightRadius: '7px', padding: '0px 10px' }}
                            >
                              {console.log('value', value)}
                              <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Box sx={{ display: 'flex', gap: '10px' }}>
                                  <AutoAwesomeMotionIcon fontSize="small" sx={{ color: 'white' }} />
                                  <Typography>
                                    {key}
                                  </Typography>
                                </Box>
                              </Box>
                            </AccordionSummary>
                            <AccordionDetails sx={{ p: '8px 10px 0px 10px' }}>
                              <Box>
                                <SdTable
                                  rows={rows}
                                  columns={eventColumn}
                                  autoHeight
                                  checkboxSelection={false}
                                  rowUniqFieldName="_id"
                                  getRowId={(row) => row?._id}
                                  disableRowSelectionOnClick
                                  hideFooter
                                  pagination={false}
                                        // hideFooterSelectedRowCount
                                  getDetailPanelContent={({ row }) => <DetailPanel row={row} />}
                                  getDetailPanelHeight={() => 'auto'}
                                  detailPanelExpandedRowIds={expandedRowIds}
                                  onDetailPanelExpandedRowIdsChange={(newIds) => {
                                    setExpandedRowIds(newIds.slice(-1));
                                    const filteredRows = rows?.find((row) => newIds?.includes(row?._id));
                                    setExpandedEventValue(filteredRows?.eventValue || '');
                                  }}
                                  slots={{
                                    columnHeaders: () => null,
                                  }}
                                  sx={{
                                    bgcolor: 'background.paper',
                                    borderRadius: '7px',
                                    '& .MuiDataGrid-columnHeaders': {
                                      backgroundColor: darkPrimary.dark,
                                      color: '#fff',
                                      fontWeight: 500,
                                    },
                                    '& .MuiDataGrid-cell': {
                                      py: '6px',
                                    },
                                  }}
                                />
                              </Box>
                            </AccordionDetails>
                          </Accordion>
                        );
                      })}
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        minHeight: '52px',
                        height: '52px',
                        backgroundColor: lightNeutral[900],
                        px: 2,
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'flex-end',
                          alignItems: 'center',
                          width: '100%',
                        }}
                      >
                        <Typography variant="body2">
                          Rows per page:
                          <Select
                            value={rowsPerPage}
                            onChange={handlePageSizeChange}
                            sx={{
                              ml: '8px',
                              mr: '24px',
                              fontSize: '0.875rem',
                              minWidth: '16px',
                            }}
                            input={<CustomInput />}
                          >
                            {[25, 50, 100, 250, 500, 1000].map((e) => (
                              <MenuItem key={e} value={e}>
                                {e}
                              </MenuItem>
                            ))}
                          </Select>
                        </Typography>

                        <Typography variant="body2" sx={{ display: 'flex' }}>
                          {start}
                          {' '}
                          -
                          {end}
                          {' '}
                          of
                          {' '}
                          {totalCount}
                        </Typography>

                        <Box sx={{ ml: '20px', pr: '2px' }}>
                          <IconButton disabled={isPrevDisabled} onClick={handlePrev}>
                            <KeyboardArrowLeftIcon />
                          </IconButton>
                          <IconButton disabled={isNextDisabled} onClick={handleNext}>
                            <KeyboardArrowRightIcon />
                          </IconButton>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              )}
            </Box>
          </DialogContent>
        </Resizable>
      </Dialog>

      {isExtendedSchemaDialogOpen && (
        <ExtendMetadataSchemaDialog
          open={isExtendedSchemaDialogOpen}
          handleClose={() => setIsExtendedSchemaDialogOpen(false)}
          showdata={{ native: nativeMetadata?.length, user_defined: udMetadata?.length, application: appMetadata?.length, inherited: inheritedMetadata?.length }}
          isEditSchema={false}
          handleRefresh={() => {}}
          handleToastOpen={handleToastOpen}
          getExtendData={getExtendData}
        />
      )}
    </>

  );
};
