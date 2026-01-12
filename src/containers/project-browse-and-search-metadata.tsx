/* eslint-disable no-lone-blocks */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useRef, useContext, useMemo, useCallback } from 'react';
import { Box, Button, IconButton, TextField, Tooltip, Typography, ListSubheader, MenuItem, Menu, FormControlLabel, Checkbox, Dialog, DialogContent, DialogActions, DialogTitle, CircularProgress, FormControl, Snackbar, Chip, RadioGroup, Grid, Radio } from '@material-ui/core';
import {
  InfoOutlined,
  InsertDriveFileRounded,
  FolderRounded,
  Close,
  ArrowUpwardRounded, ReplayOutlined, HomeOutlined,
  FileUploadOutlined,
  FileDownloadOutlined,
  ArrowDropDown,
  DoNotDisturbOnTotalSilenceOutlined
} from '@material-ui/icons';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import ArrowCircleRightSharpIcon from '@mui/icons-material/ArrowCircleRightSharp';
import { Divider, Link } from '@mui/material';
import { GRID_CHECKBOX_SELECTION_COL_DEF, GridColDef, GridFooterContainer, GridRowClassNameParams, GridSortModel, GridValueGetterParams, useGridApiRef } from '@mui/x-data-grid-pro';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { projectApi } from 'src/api/project';
import {
  darkPrimary,
  lightNeutral, darkWarning, darkSecondary, darkDisabled
} from 'src/colors';
import { useMounted } from 'src/hooks/use-mounted';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import debounce from 'src/shared/utils/debounce';
import { ProjectContext } from 'src/contexts/project-context';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import { MarkFile } from 'src/icons/mark-file';
import { useAuth } from 'src/hooks/use-auth';
import useToast from 'src/hooks/use-toast';
import { Retrieve } from 'src/icons/retrieve';
import { Reveal } from 'src/icons/reveal';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import { AutocompleteField } from 'src/components/autocomplete-field';
import { usePopover } from 'src/hooks/use-popover';
import { ChevronDown } from 'src/icons/chevron-down';
import { AppliedMetadataIcon } from 'src/icons/appliedMetadataIcon';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import StarIcon from '@mui/icons-material/Star';
import { FlagTrue } from 'src/icons/flagTrue';
import { FlagFalse } from 'src/icons/flagFalse';
import { FlagColumnIcon } from 'src/icons/flagColumnIcon';
import { FlagBrowse } from 'src/icons/FlagBrowse';
import { ExportAllIcon } from 'src/icons/exportAll';
import { ExportFlaggedIcon } from 'src/icons/exportFlagged';
import { WarningIcon } from 'src/icons/warningIcon';
import CloseIcon from '@mui/icons-material/Close';
import { FrameIO } from 'src/icons/frameIo';
import { formateDateTime } from 'src/shared/utils/commonFunctions';
import SaveIcon from '@mui/icons-material/Save';
import { SdInput } from 'src/shared/components/sd-input';
import { DeleteFilterIcon } from 'src/icons/delete-filter';
import { FieldSelectionIcon } from 'src/icons/fieldSelection';
import axios from 'axios';
import { SdGridFooter } from 'src/shared/components/sd-grid-footer';
import UndoIcon from '@mui/icons-material/Undo';
import { hideOptions } from 'src/shared/utils/hide-options';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { SubmitCostAnalysis } from 'src/components/settings/submit-cost-analysis';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import { CacheIcon } from 'src/icons/cache-icon';
import { TriggerActionIcons } from 'src/icons/trigger-action-icon';
import styled from '@emotion/styled';
import { AIReveal } from 'src/icons/aiReveal';
import { StorageService } from 'src/api/storage-service';
import { AIActions } from 'src/icons/aiActions';
import { AIWidget } from 'src/icons/aiWidget';
import { SdSelect } from 'src/shared/components/sd-select';
import OpenInBrowserIcon from '@mui/icons-material/OpenInBrowser';
import { AIJump } from 'src/icons/aiJumpIcon';
import { LockedCollection } from 'src/icons/locked-collection';
import { UnlockedCollection } from 'src/icons/unlocked-collection';
import { RetrieveFileDialog } from './retrieve-file-dialog';
import { AppliedMetadataView } from '../components/options/components/metadata/applied-metadata-view';
import { MetadataFieldPreview } from '../components/options/components/metadata/metadata-field-preview';
import { AnalysisFilter } from '../components/advancedSearch/analysis-filter';
import { MetadataFieldSelection } from './metadata-field-selection';
import { Retrieve as RetrieveIcon } from '../icons/retrieve';
import { Store as StoreIcon } from '../icons/store';
import { ExportTicketDialogs } from './export-ticket-dialog';
import { ViewJobDialogAdvance } from './project-view-job-advance-dialog';
import { UploadFileDialog } from './upload-file-dialog';
import { ChevronDown as ChevronDownIcon } from '../icons/chevron-down';
import { MetaTriggerDialog } from './manual-trigger-action-dialog';
import { AiWidgetDialog } from './ai-widget-dialog';

let suggestedSearchedTime;
let updatedPath;

export const ProjectBrowseAndSearchMetadata = () => {
  const ref = useRef(null);
  const [pathFromStorage, setPathFromStorage] = useState(localStorage.getItem('sourcePath') || '');
  const mounted = useMounted();
  // const dontShowWarning = JSON.parse(localStorage.getItem('dontShowWarning')) || [];
  const metadataRef = useRef();
  const { project, setSearchedMetadataPath, setSearchMetadataFileName, reindexingStatus } = useContext(ProjectContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const [browseFiles, setBrowseFiles] = useState([]);
  const [browseMessage, setBrowseMessage] = useState('');
  const [isFrameIoOptionsEnable, setIsFrameIoOptionEnable] = useState('');
  const [searchedMessage, setSearchedMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const settings = JSON.parse(localStorage.getItem('settings'));
  const [searchedDataByUSer, setSearchedDataByUser] = useState('');
  const [pathParts, setPathParts] = useState<string[]>([]);
  const [searchedFiles, setSearchedFiles] = useState<string[]>([]);
  const [displayedPath, setDisplayedPath] = useState(localStorage.getItem('displayRecords') ? '/' : searchParams.get('path') || localStorage.getItem('displayedPath') || '/');
  // const [displayedPath, setDisplayedPath] = useState(searchParams.get('path') || pathFromStorage || '/');
  const [isRetrieveFileDialogOpen, setisRetrieveFileDialogOpen] = useState(false);
  const [checkedValue, setCheckedValue] = useState([]);
  const [IsInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [jobData, setJobData] = useState();
  const param = useParams();
  const { logout } = useAuth();
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [iscalled, setIsCalled] = useState(false);
  const { path, jobGuid } = param;
  const [urlFileName, setUrlFileName] = useState('');
  const [templateList, setTemplateList] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [appliedMetadataView, setAppliedMetadataView] = useState(false);
  const [metadataFields, setMetadataFields] = useState([]);
  const [calculatedFields, setCalculatedFields] = useState([]);
  const urlParams = new URLSearchParams(window.location.search);
  const fileName = urlParams.get('filename');
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [reload, setReload] = useState(false);
  const [parentTemplates, setParentsTemplates] = useState([]);
  const [dontShowModel, setDontShowModel] = useState(false);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: settings?.pageSize
  });
  const [sortModel, setSortModel] = useState<GridSortModel>([{
    field: 'file',
    sort: 'asc'
  }]);
  const [revealDialogOpen, handleOpenRevealDialog, handleCloseRevealDialog] = useDialog();
  const [infoReindexingOpen, handleOpenReindexing, handleCloseInfoReindexing] = useDialog();
  const [applyMetadataTemplateOpen, handleOpenApplyMetadataTemplate, handleCloseApplyMetadataTemplate] = useDialog();
  const [editMode, setEditMode] = useState(false);
  const [disableEscapeKeyDown, setDisableEscapeKeyDown] = useState(false);
  const [anchorRef, open, handleMenuOpen, handleMenuClose] = usePopover();
  const [flagRef, flagOpen, handleFlagOpen, handleFlagClose] = usePopover();
  const [aiOptionRef, aiOptionOpen, handleAIOptionOpen, handleAIOptionClose] = usePopover();
  const [actionMenuRef, OpenActionMenu, handleActionMenuOpen, handleActionMenuClose] = usePopover();
  const [isBookmarked, setBookmarked] = useState(false);
  const searchBrowse = localStorage.getItem('browse') ? JSON.parse(localStorage.getItem('browse')) : [];
  const [savedBookmarkList, setSavedBookmarkList] = useState([]);
  const [appliedMetadata, setAppliedMetadata] = useState([]);
  const [selectedCatalog, setSelectedCatalog]: any = useState({});
  const [selectedBookmark, setSelectedBookmark] = useState<any>({});
  const [isDeleteBookmarkDialog, handleOpenDeleteBookmarkDialog, handleCloseDeleteBookmarkDialog] = useDialog();
  const [isDeleteCatalogDialog, handleOpenDeleteCatalogDialog, handleCloseDeleteCatalogDialog] = useDialog();
  const [isCatalogLimitDialog, handleOpenCatalogLimitDialog, handleCloseCatalogLimitDialog] = useDialog();
  const [isUnflagAllDialogOpen, handleOpenUnflagAllDialog, handleCloseUnflagAll] = useDialog();
  const [savedViews, setSavedViews] = useState([]);
  const [newColumns, setNewColumns] = useState([]);
  const [selectedView, setSelectedView] = useState('Default View');
  const [searchedFileCount, setSearchedFileCount] = useState(0);
  const [isNextPageAvailbale, setIsNextPageAvailable] = useState(false);
  const [browseFileCount, setBrowseFileCount] = useState(0);
  const [nativeFields, setNativeFields] = useState([]);
  const [isAdvanceSearchApplied, setAdvanceSearchApplied] = useState(false);
  const [appliedFields, setAppliedFields] = useState([]);
  const [totalFlaggedRecord, setTotalFlaggedRecord] = useState<number>(0);
  const [exportDialog, setExportDialog] = useState({
    show: false,
    option: ''
  });
  const [advanceFilterData, setAdvanceFilterData] = useState({
    data: {},
    condition: ''
  });
  const [loadMetadata, setLoadMetadata] = useState(false);
  const [openExportRestore, setOpenExportRestore] = useState(false);
  const [exportType, setExportType] = useState('');
  const [frameIoUrl, setFrameIoUrl] = useState('');
  const [applicable, setApplicable] = useState({});
  const [applicableOpen, handleOpenApplicable, handleCloseApplicable] = useDialog();
  const [notApplicableMetadataFields, setNotApplicableMetadataFields] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isClose, setClose] = useState(false);
  const [allMetaFields, setAllMetaFields] = useState([]);
  const [isMetaFieldsLoading, setIsMetaFieldsLoading] = useState(false);
  const [isButtonPressed, setIsButtonPressed] = useState(false);
  const [deleteViewName, setDeleteViewName] = useState('');
  const [tempLoad, setTempLoad] = useState(true);
  const [anchorRefMetadata, openMenu, handleOpenMenu, handleCloseMenu] = usePopover();
  // const [actionMenuRef, OpenActionMenu, handleActionMenuOpen, handleActionMenuClose] = usePopover();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [saveColumnViewDialog, setSaveColumnViewDialog] = useState(false);
  const [viewDetail, setViewDetail] = useState({
    name: '',
    description: '',
  });
  const [isSavedClicked, setSaveClicked] = useState(false);
  const [cancelToken, setCancelToken] = useState(null);

  const [activeSearch, setActiveSearch] = useState('');
  const [isTagSearchApplied, setTagSearchApplied] = useState(false);
  const [searchedDataByTag, setSearchedDataByTag] = useState('');

  const navigate = useNavigate();
  const searchedCatalogText = localStorage.getItem('searchedAdvanceCatalogText') || '';
  const columnWidth = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};
  const clickCountRef = useRef(0);
  const getProviderSearchParams = localStorage.getItem('ProviderSearchParams') && localStorage.getItem('ProviderSearchParams')?.length > 0 ? JSON.parse(localStorage.getItem('ProviderSearchParams'))?.find((obj) => Object.keys(obj || {})[0] === jobGuid) || [] : [];

  const apiRef = useGridApiRef();
  const [parentFolder, setParentFolder] = useState('');
  const [highlightedRow, setHighlightedRow] = useState('');
  const gridContainer = apiRef?.current?.rootElementRef?.current?.querySelector('.MuiDataGrid-virtualScroller');
  const [retrieveWarningDialog, setRetrieveWarningDialog] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const [metaDataFieldJSON, setMetaDataFieldJSON] = useState([]);
  const [jsonAdvanceFilterPayload, setJsonAdvanceFilterPayload] = useState({
    data: {},
    condition: ''
  });
  const [jsonTagSearchPayload, setTagSearchPayload] = useState('');
  const [isCostAnalysis, setIsCostAnalysis] = useState(false);
  const [selectedRowForCalc, setSelectedRowForCalc] = useState(null);
  const [openUploadFilesDialog, setOpenUploadFilesDialog] = useState('');
  const [type, setType] = useState('');
  const [currentlyUploadedData, setCurrentlyUploadedData] = useState([]);
  const [uploadFileDialogue, setUploadFileDialogue] = useState(false);
  const [isUploadDownloadOngoing, setIsUploadDownloadOngoing] = useState(false);
  const [metaTriggerDialog, setMetaTriggerDialog] = useState(false);
  const [filteredBy, setFilteredBy] = useState<string>('filters');
  const [searchByProvider, setSearchByProvider] = useState<string>('normal');
  const [isProviderSearchAdd, setIsProviderSearchAdd] = useState(false);
  // const [aiSearchCapabilities, setAiSearchCapabilities] = useState([]);
  const [aiLinkConfigProvider, setAILinkConfigProvider] = useState('');
  const [aiLinkBucketName, setAILinkBucketName] = useState('');
  const [objectConfigList, setObjectConfigList] = useState([]);
  const [IsOpenAIWidget, setIsOpenAIWidget] = useState(false);
  const [getAIWidgetData, setAIWidgetData] = useState('');
  const [providerDynamicSchema, setProviderDynamicSchema] = useState<any>(Object.keys(getProviderSearchParams || {})?.length > 0 ? getProviderSearchParams[jobGuid] || {} : {});
  const [storeDynamicSchema, setStoreDynamicSchema] = useState<any>({});
  const [isJumpToProject, setIsJumpToProject] = useState(false);
  const [projectList, setProjectList] = useState([]);
  const [nonMatchingRecords, setNonMatchingRecords] = useState([]);
  const [matchingRecords, setMatchingRecords] = useState([]);
  const [getModes, setGetModes] = useState<any>([]);
  const [selectedJumpToProject, setSelectedJumpToProject] = useState(localStorage.getItem('lastJumpToProjectID') ? localStorage.getItem('lastJumpToProjectID') : '');
  const [selectedJumpToProjectRepoGuid, setSelectedJumpToProjectRepoGuid] = useState(localStorage.getItem('lastJumpToProjectRepoID') ? localStorage.getItem('lastJumpToProjectRepoID') : '');
  const [selectedJumpToProjectName, setSelectedJumpToProjectName] = useState(localStorage.getItem('lastJumpToProjectName') ? localStorage.getItem('lastJumpToProjectName') : '');
  const [revelByProviderResult, setRevealByProviderResult] = useState([]);
  const [selectedProjectObj, setSelectProjectObj] = useState(null);
  const [collectionOption, setCollectionOption] = useState([]);
  const [collection, setCollection] = useState('Collections');
  const [selectProjectReveal, setSelectProjectReveal] = useState('current');
  const [getCheckedValueFullPath, setCheckedValueFullPath] = useState('');
  const [getAlExportData, setAIExportData] = useState({});
  const [getAlProxyData, setAIProxyData] = useState({});
  const [getTotalRecord, settotalRecord] = useState(0);
  const [isApiCall, setIsApiCall] = useState(false);

  const exportMetaTypes = [
    { label: 'Default', value: 'default' },
    { label: 'Native', value: 'native' },
    { label: 'User Defined', value: 'user' },
    { label: 'Application', value: 'application' }
  ];
  const location = useLocation();

  const QueryRoot = styled('div')({
    overflowX: 'auto',
    overflowY: 'hidden',
    display: 'flex',
    width: '100%',
    height: '100%',
    '&::-webkit-scrollbar': { display: 'none', width: '0px' }
  });
  const displayRecords = JSON.parse(localStorage.getItem('displayRecords')) || [];
  // const selectedProjectObj = projectList?.find((proj) => proj?.storeJobGuid === selectedJumpToProject) || null;

  const getFlaggedUnflaggedCounts = async () => {
    const payload = {
      repoGuid: project.repoGuid,
      catalogPath: displayedPath,
      flag: true
    };

    try {
      const res = await projectApi.postFlaggedUnflaggedCount(payload);
      setTotalFlaggedRecord(res?.totalRecords);
    } catch (error) {
      console.error(error);
    }
  };

  const getSystemSetting = async () => {
    try {
      const res = await projectApi.getSystemSetting('frame.io');
      setFrameIoUrl(res?.systemSettings?.settings?.baseURL);
    } catch (error) {
      console.error(error);
    }
  };

  const getObjectConfigList = async () => {
    try {
      const result = await StorageService.getObjectConfigsList();
      setObjectConfigList([...result]);
    } catch (error) {
      console.error(error);
    }
  };

  // const getProviderData = async () => {
  //   try {
  //     const res = await projectApi.getProviderData();
  //     const aiSearchCapabilities = res?.data.filter((item) => item.capabilities.some((cap) => cap.capability === 'ai_search'));
  //     setAiSearchCapabilities([...aiSearchCapabilities]);
  //   } catch (error) {
  //     console.error(error);
  //   }
  // };

  const getProviderMode = async () => {
    const payload = {
      providerName: objectConfigList?.find((item) => item?.name === aiLinkConfigProvider)?.name
    };
    try {
      const res = await projectApi.getProviderModes(payload);
      setGetModes(res?.modes?.length ? res?.modes : []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getFlaggedUnflaggedCounts();
    getSystemSetting();
    getObjectConfigList();
    // getProviderData();
  }, []);

  useEffect(() => {
    if (objectConfigList?.length > 0 && aiLinkConfigProvider?.length > 0) {
      getProviderMode();
    }
  }, [objectConfigList, aiLinkConfigProvider]);

  const arr = () => {
    const groupByMetadatField = Object.keys(applicable).filter((e:any) => Array.isArray(applicable[e])).map((key: any) => (({
      name: key,
      data: applicable[key].filter((item: any, index: number, self: any) => index === self.findIndex((t: any) => (
        t.metadataField === item.metadataField && t.metadataTemplate === item.metadataTemplate
      )))
    })));
    return groupByMetadatField;
  };
  useEffect(() => {
    if (selectedTemplate) {
      const filteredData = arr();
      if (selectedTemplate?.templateType === 'calculatedFields') {
        setNotApplicableMetadataFields(filteredData);
      } else {
        setNotApplicableMetadataFields([]);
      }
    }
  }, [applicable, selectedTemplate, templateList]);

  // useEffect(() => {
  //   const uniqueArray = [];
  //   searchedFiles.forEach((item: any) => {
  //     if (!uniqueArray.includes(item.id)) {
  //       uniqueArray.push(item.id);
  //     }
  //   });
  // }, [searchedFiles]);

  useEffect(() => {
    if (selectedView === 'Default View' || selectedView === 'Tag View') {
      setNewColumns([]);
      setNativeFields([]);
      setAppliedFields([]);
      setSearchedDataByUser('');
    }
  }, [selectedView]);

  useEffect(() => {
    setUrlFileName(fileName);
    setSearchMetadataFileName(fileName);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        let projects = await projectApi.getCollectionProject('false');
        projects = projects?.sort((a: any, b: any) => (a?.projectName < b?.projectName ? -1 : 1));
        setProjectList([...projects]);
        const temp = projects?.find((proj) => proj?.storeJobGuid === selectedJumpToProject) || null;
        setSelectProjectObj(temp);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  // useEffect(() => {
  //   if (pathFromStorage) {
  //     setDisplayedPath(pathFromStorage);
  //     setSearchParams({ path: pathFromStorage });
  //     setSearchedMetadataPath(pathFromStorage);
  //     setPathParts([pathFromStorage]);
  //     localStorage.removeItem('sourcePath');
  //   }
  // }, [pathFromStorage]);

  useMemo(() => {
    const file = browseFiles?.filter((item) => (item?.file === urlFileName));
    if (file?.length > 0) {
      setRowSelectionModel([file[0]?.uniqueId]);
      const selectedIDs = new Set([file[0]?.uniqueId]);
      const displayRecord = (searchedDataByUSer?.length > 0 || isAdvanceSearchApplied || isTagSearchApplied) ? [...(searchedFiles || [])] : [...(browseFiles || [])];
      const selectedRows = displayRecord.filter((row) => selectedIDs.has(row.uniqueId));
      setCheckedValue(selectedRows);
    }
  }, [iscalled, browseFiles, searchedFiles]);
  // useEffect(() => {
  //   if (checkedValue.length > 0) {
  //     const { metadata } = checkedValue[0];
  //     const result = metadata.reduce((res, currVal) => {
  //       (res[currVal.templateType] = res[currVal.templateType] || []).push(currVal);
  //       return res;
  //     },
  //     {});
  //   }
  // }, [checkedValue]);

  const showSelectedID = (Id) => {
    const selectedID = Id;
    let pageNum = -1;
    const { pageSize } = settings;
    if (browseFiles?.length > 0) {
      browseFiles?.forEach((itm, index) => {
        if (index % pageSize === 0) {
          pageNum += 1;
        }
        if (selectedID === itm.file) {
          setPaginationModel({ page: pageNum, pageSize: settings.pageSize });
        }
      });
    }
  };

  const checkApplicableCalculated = async () => {
    const payload = {
      catalogIds: checkedValue?.map((e) => e?.id),
      templateId: selectedTemplate?._id
    };
    try {
      const res = await projectApi.checkApplicableCalculated(payload);
      const temp = {};
      res.forEach((item) => {
        item.applicableResult?.forEach((e) => {
          if (!e?.isApplicable) {
            temp[e?.name] = e?.notApplicableMetadataFields;
          } else {
            temp[e?.name] = true;
          }
        });
      });
      setApplicable(temp);
      setLoadMetadata(false);
    } catch (error) {
      console.log('Error : ', error);
    }
  };

  // API : Get Selected Template Details
  const getSelectedTemplateDetails = async () => {
    setLoadMetadata(true);
    try {
      const result = await projectApi.getMdataTemplateDetails(selectedTemplate?._id);
      if (mounted.current) {
        if (result?.metadata) { setMetadataFields(result?.metadata); }
        if (result?.calculatedFields) {
          setCalculatedFields(result?.calculatedFields);
          checkApplicableCalculated();
        }
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message,
      });
    } finally {
      setLoadMetadata(false);
    }
  };

  useEffect(() => {
    if (applyMetadataTemplateOpen && selectedTemplate) getSelectedTemplateDetails();
  }, [selectedTemplate, applyMetadataTemplateOpen]);

  // API : Get Template List
  useEffect(() => {
    (async () => {
      try {
        const result = await projectApi.getMdataTemplateList();
        if (mounted.current) {
          if (result?.length > 0) {
            result?.sort((a, b) => a?.templateName?.localeCompare(b?.templateName));
            const metadataTemplateList = result?.filter((e) => e?.templateType === 'metadata');
            const calculatedTemplateList = result?.filter((e) => e?.templateType === 'calculatedFields');
            if (result?.length > 0) {
              setTemplateList([...metadataTemplateList, ...calculatedTemplateList]);
            }
          } else {
            setTemplateList([]);
          }
        }
      } catch (err) {
        handleToastOpen({
          status: false,
          message: err?.data?.message,
        });
      }
    })();
  }, []);

  useEffect(() => {
    if (checkedValue.length > 0) {
      (async () => {
        try {
          const result = await projectApi.getParentTemplates(checkedValue[0].id);
          if (mounted.current && templateList?.length) {
            setParentsTemplates(result);
            if (result?.length > 0) {
              const firstSelected = templateList?.find((item) => !result?.includes(item?.templateName));
              setSelectedTemplate(firstSelected || null);
            } else {
              setSelectedTemplate(templateList[0]);
            }
          }
        } catch (err) {
          handleToastOpen({
            status: false,
            message: err?.data?.message
          });
        }
      })();
    }
  }, [checkedValue]);

  const handleLastFiveBrowseResult = (value) => {
    const searchedValue = (localStorage.getItem('browse') && JSON?.parse(localStorage.getItem('browse'))) || [];
    if (displayedPath !== '/' && value !== '/') {
      if (!searchedValue?.includes(value) && !savedBookmarkList?.some((e) => e?.browsePath === value)) {
        if (searchedValue?.length > 4) {
          searchedValue.pop();
          searchedValue.unshift(value);
          localStorage.setItem('browse', searchedValue && JSON?.stringify(searchedValue));
        } else {
          localStorage.setItem('browse', searchedValue && JSON?.stringify(!value ? searchedValue : [...new Set([value, ...searchedValue])]));
        }
      }
    }
  };

  // api
  // const getRootFolders = async () => {
  //   const payload = {
  //     repoGuid: project.repoGuid,
  //     browsePath: displayedPath,
  //     sortField: 'fileName',
  //     sortOrder: 1,
  //     startsFrom: paginationModel?.page * paginationModel?.pageSize,
  //     rowsPerPage: paginationModel?.pageSize
  //   };
  //   handleLastFiveBrowseResult(displayedPath);
  //   try {
  //     if (displayedPath) {
  //       setLoading(true);
  //       const foundFolders = await projectApi.postCatalogsBrowse(payload);
  //       if (mounted.current) {
  //         setBrowseFiles(foundFolders?.catalogs?.map((e, i) => ({ ...e, uniqueId: `${e?.id}${i}` })));
  //         // setBrowseMessage(foundFolders?.message);
  //         const data = displayedPath?.split('/');
  //         if (data[0] === '') {
  //           data?.splice(0, 1);
  //         }
  //         setPathParts(data);
  //       }
  //     }
  //   } catch (err) {
  //     setBrowseFiles([]);
  //     console.error(err.message);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // api

  const getRequiredDataFormat = (input, type) => {
    const allMetadata = [];
    const catalogs = input.reduce((acc, curr, ind, arr) => {
      const newMetadata = curr.metadata.map((item) => {
        if (['checkBox', 'keyword'].includes(item.dataType)) {
          return ({ id: ind, name: item?.name, template: item?.templateName, value: item?.value?.join(', '), fullPath: item?.fullPath, templateType: item?.templateType });
        }
        return ({ id: ind, name: item.name, template: item.templateName, value: item.value, fullPath: item?.fullPath, templateType: item?.templateType });
      });
      allMetadata.push(...newMetadata);
      acc.push({ ...curr, metadata: newMetadata });
      return acc;
    }, []);

    return type === 'catalogs' ? catalogs : allMetadata;
  };

  const getSortFieldName = (field) => {
    if (field === 'file') {
      return 'fileName';
    } if (field === 'size') {
      return 'size';
    } if (field === 'nativemodTime') {
      return 'modTime';
    } if (field === 'nativechecksum') {
      return 'checksum';
    } if (field === 'nativetargetPath' || field === 'tape') {
      return 'targetPath';
    } if (field === 'sourcePath') {
      return 'sourcePath';
    }
  };

  const getFolders = async (dPath = '', pageSize = paginationModel?.pageSize, startFrom = paginationModel?.page * paginationModel?.pageSize, sortField = sortModel[0]?.field, sortOrder = sortModel[0]?.sort) => {
    const currentPath = dPath || (`/${pathParts?.join('/')}`[1] === '/' ? `/${pathParts?.join('/')}`.slice(1) : `/${pathParts?.join('/')}`);
    const defaultMetadata = newColumns?.reduce((acc, e) => {
      if (acc?.every((f) => e?.field !== f?.field || e?.template !== f?.templateName)) {
        acc.push({ templateName: e?.template, field: e?.field });
      }
      return acc;
    }, []) ?? [];

    const payload = {
      repoGuid: project.repoGuid,
      browsePath: currentPath,
      ...(sortField?.length > 0 && { sortField: getSortFieldName(sortField) }),
      ...(sortField?.length > 0 && { sortOrder: sortOrder === 'desc' ? -1 : 1 }),
      startsFrom: startFrom,
      rowsPerPage: pageSize,
      ...((defaultMetadata?.length > 0 || (isFrameIoOptionsEnable === 'true')) && {
        metadata: [...(defaultMetadata?.length > 0 ? defaultMetadata : []), ...(isFrameIoOptionsEnable === 'true' && (!defaultMetadata?.some((e) => e?.templateName === 'application' && e?.field === 'frameio-proxy-asset-id'))
          ? [{
            templateName: 'application',
            field: 'frameio-proxy-asset-id'
          }] : [])]
      }),
    };
    // handleLastFiveBrowseResult(currentPath);
    // setSelectedView('Default View');

    try {
      if (cancelToken) cancelToken.cancel();
      setLoading(true);
      if (displayRecords && !displayRecords?.length && !displayRecords[jobGuid]) {
        setMatchingRecords([]);
        setNonMatchingRecords([]);
        const foundFolders = await projectApi.postCatalogsBrowse(payload);
        if (mounted.current) {
          if (newColumns?.length) {
            const allMetadata = getRequiredDataFormat(foundFolders?.catalogs, 'metadata');
            const catalogs = getRequiredDataFormat(foundFolders?.catalogs, 'catalogs');
            const inheritedMetadata = getRequiredDataFormat(foundFolders?.inheritedCatalogsMetadata, 'metadata');
            const inheritedCatalogs = getRequiredDataFormat(foundFolders?.inheritedCatalogsMetadata, 'catalogs');

            const newColumns = [];
            let newCatalogs = [];

            catalogs.forEach(({ metadata }, index, array) => {
              const newKeys = {};
              metadata.forEach((curr) => {
                const internalRepeat = allMetadata.filter((prev) => (prev.name === curr.name) && (prev.id === index));
                const externalRepeat = allMetadata.filter((prev) => (prev.name === curr.name) && (prev.template === curr.template) && (prev.id !== index));
                if (internalRepeat?.length > 1 || externalRepeat.length > 0) {
                  newKeys[`${curr.name}(${curr.template})`] = curr.value;
                  newColumns.push({ ...curr, name: `${curr.name}(${curr.template})`, field: curr.name, value: curr.value, type: curr?.template === 'application' ? 'Application' : 'User defined Metadata' });
                } else {
                  newKeys[curr.name] = curr.value;
                  newColumns.push({ ...curr, name: curr.name, field: curr?.name, value: curr.value, type: curr?.template === 'application' ? 'Application' : 'User defined Metadata' });
                }
              });
              newCatalogs.push({ ...array[index], ...newKeys });
            });

            inheritedCatalogs.forEach((e, index, array) => {
              const newKeys = {};
              e?.metadata.forEach((curr) => {
                const internalRepeat = inheritedMetadata.filter((prev) => (prev.name === curr.name) && (prev.id === index));
                const externalRepeat = inheritedMetadata.filter((prev) => (prev.name === curr.name) && (prev.template === curr.template) && (prev.id !== index));
                if (internalRepeat?.length > 1 || externalRepeat.length > 0) {
                  newKeys[`${curr.name}(${curr.template}) - ${e?.fullPath}`] = curr.value;
                  newColumns.push({ ...curr, name: `${curr.name}(${curr.template}) - ${e?.fullPath}`, field: curr.name, value: curr.value, path: e?.fullPath, type: 'Inherited Metadata' });
                } else {
                  newKeys[`${curr.name} - ${e?.fullPath}`] = curr.value;
                  newColumns.push({ ...curr, name: `${curr.name} - ${e?.fullPath}`, field: curr?.name, value: curr.value, path: e?.fullPath, type: 'Inherited Metadata' });
                }
              });
              const temp = newCatalogs?.map((e) => ({ ...e, ...newKeys }));
              newCatalogs = temp;
            });

            const filteredColumns = newColumns.reduce((acc, curr) => {
              if (!acc.some((item) => item.name === curr.name)) {
                acc.push(curr);
              }
              return acc;
            }, []);

            const remainingColumns = defaultMetadata?.reduce((acc, e, i) => {
              if (!filteredColumns?.some((f) => f?.template === e?.templateName)) {
                if (filteredColumns?.some((f) => f?.field === e?.field) || acc?.some((f) => f?.field === e?.field)) {
                  acc.push({ id: i, template: e?.templateName, name: `${e?.field} - ${e?.templateName}`, field: e?.field, value: '-', type: e?.templateName === 'application' ? 'Application' : 'User defined Metadata' });
                } else {
                  acc.push({ id: i, template: e?.templateName, name: e?.field, field: e?.field, value: '-', type: e?.templateName === 'application' ? 'Application' : 'User defined Metadata' });
                }
              }
              return acc;
            }, []);

            setNewColumns([...filteredColumns, ...remainingColumns]);
            setBrowseFiles(newCatalogs?.map((e, i) => ({ ...e, uniqueId: `${e?.id}${i}` })));
          } else {
            setBrowseFiles(foundFolders?.catalogs?.map((e, i) => ({ ...e, uniqueId: `${e?.id}${i}` })));
          }
          setCheckedValue([]);
          setBrowseFileCount(foundFolders?.totalRecords);
          // setBrowseMessage(foundFolders?.message);
          showSelectedID(urlFileName);
          setSearchedFiles([]);
          setSearchedMessage('');
          setDisplayedPath(currentPath);
          setSearchedMetadataPath(currentPath);
          setSearchParams({ path: currentPath }, { state: location?.state });
          setIsCalled(true);
        }
      } else {
        try {
          const matchPayload = {
            repoGuid: project.repoGuid,
            fullPaths: displayRecords[jobGuid]?.map((item) => item?.fullPath)
          };
          const foundFolders = await projectApi.getAllCatlogData(matchPayload);
          const matchedRecords = foundFolders.catalogs.filter((folder) => displayRecords[jobGuid]?.some((display) => display?.fullPath === folder?.fullPath));
          const nonMatchRecord = displayRecords[jobGuid]?.filter((displayItem) => !foundFolders?.catalogs.some((browseItem) => browseItem?.fullPath === displayItem?.fullPath));
          setNonMatchingRecords(nonMatchRecord?.map((item) => item?.id));
          setMatchingRecords(matchedRecords?.map((item) => item?.id));
          const temp = [...nonMatchRecord, ...matchedRecords, ...foundFolders?.catalogs];
          const addUniqeId = temp?.map((e, i) => ({ ...e, uniqueId: `${e.id}${i}` })) ?? [];
          setBrowseFiles(addUniqeId.filter((v, i, a) => a?.findIndex((t) => t?.id === v?.id) === i));
        } catch (err) {
          console.error(err.message);
          if (displayRecords && displayRecords[jobGuid] && currentPath === localStorage.getItem('displayedPath')) {
            setNonMatchingRecords(displayRecords[jobGuid]?.map((item) => item?.id));
            setBrowseFiles([...displayRecords[jobGuid]]);
          }
        } finally {
          setLoading(false);
          localStorage.removeItem('displayRecords');
          localStorage.removeItem('displayedPath');
          // localStorage.removeItem('RevealProviderCall');
        }
      }
    } catch (err) {
      if (displayRecords && displayRecords[jobGuid] && currentPath === localStorage.getItem('displayedPath')) {
        setNonMatchingRecords(displayRecords[jobGuid]?.map((item) => item?.id));
        setBrowseFiles([...displayRecords[jobGuid]]);
      } else {
        setBrowseFiles([]);
        setSearchedFiles([]);
      }
      console.error(err.message);
    } finally {
      setLoading(false);
      if (displayRecords && displayRecords[jobGuid]) {
        localStorage.removeItem('displayRecords');
        localStorage.removeItem('displayedPath');
      }
    }
  };

  const getOptions = async () => {
    try {
      let activeOptions;
      const result = await projectApi.getOptions(jobGuid);
      const res = Array.isArray(result) ? result : [];
      const aiLinkSection = res?.find(({ name }) => (name === 'AI Linking' || name === 'AI & Proxy'));
      const isAiExportenabled = aiLinkSection?.subOptions?.find((opt) => opt?.key === 'ai-export-enabled')?.value || '';
      const aiLinkExport = aiLinkSection?.subOptions?.find((opt) => opt?.key === 'ai-export-store-url') || {};

      setAIExportData(isAiExportenabled === 'true' ? aiLinkExport || {} : {});

      const isAiProxyenabled = aiLinkSection?.subOptions?.find((opt) => opt?.key === 'ai-proxy-store-enabled')?.value || '';
      const aiLinkProxy = aiLinkSection?.subOptions?.find((opt) => opt?.key === 'ai-proxy-store-url') || {};
      setAIProxyData(isAiProxyenabled === 'true' ? aiLinkProxy || {} : {});
      const aiLinkConfigName = aiLinkSection?.subOptions?.find((opt) => opt?.key === 'ai-link-enabled' && opt?.value === 'true')
        ? aiLinkSection?.subOptions?.find((opt) => opt?.key === 'ai-link-config-name')?.value || ''
        : '';
      const aiLinkBucketName = aiLinkSection?.subOptions?.find((opt) => opt?.key === 'ai-link-enabled' && opt?.value === 'true')
        ? aiLinkSection?.subOptions?.find((opt) => opt?.key === 'ai-link-target-bucket')?.value || ''
        : '';
      setAILinkConfigProvider(aiLinkConfigName);
      setAILinkBucketName(aiLinkBucketName);
      if (['Remote Source Index', 'Remote Target to FS', 'FS to Remote Target', 'Remote Source to Remote Target'].includes(project?.projectFlowDescription)) {
        activeOptions = hideOptions(res, project?.projectFlowDescription, project?.projectFlowDescription === 'FS to Remote Target' ? project?.targetObjectProvider : project?.sourceObjectProvider);
      } else {
        activeOptions = res;
      }
      const frameIOEnable = activeOptions?.map((e) => e?.subOptions?.find((item) => item?.key === 'upload-frameio-proxies-enabled')).filter((i) => i)?.[0]?.value === 'true';
      setIsFrameIoOptionEnable(`${frameIOEnable}`);
      // await getFolders();
    } catch (error) {
      console.error(error);
    }
  };

  const countApi = async (project, searchvalue) => {
    setIsApiCall(false);
    // eslint-disable-next-line no-debugger
    // debugger;
    try {
      const getCountData = await projectApi.getCatalogCount({ repoGuid: project.repoGuid, searchTerms: searchvalue });
      settotalRecord(getCountData?.totalCount);
    } catch (error) {
      console.error(error?.data?.message);
    } finally {
      setIsApiCall(true);
    }
  };

  // api
  const getSearchedFolders = async (searchvalue = '', pageSize, startFrom, sortField = sortModel[0]?.field, sortOrder = sortModel[0]?.sort, dynamicSchemasData = providerDynamicSchema, provider = searchByProvider, schema = storeDynamicSchema) => {
    setAdvanceSearchApplied(false);
    setMatchingRecords([]);
    setNonMatchingRecords([]);
    // eslint-disable-next-line no-debugger
    // debugger;
    if (cancelToken) cancelToken.cancel();
    const newCancelToken = axios.CancelToken.source();
    console.log('🚀 ~ newCancelToken:', newCancelToken);
    setCancelToken(newCancelToken);
    const formattedSearchOption = Array.isArray(dynamicSchemasData?.search_options)
      ? dynamicSchemasData?.search_options.join(',')
      : '';
    const formData = new FormData();
    formData.append('query', searchvalue);
    formData.append('rowsPerPage', pageSize);
    formData.append('startsFrom', startFrom);
    formData.append('repoGuid', project.repoGuid);
    formData.append('configName', objectConfigList?.find((item) => item?.provider === provider)?.name);

    const allvalue = Object.fromEntries(
      Object.entries(schema?.properties || {})?.map(([key, prop]) => {
        const property = prop as { default?: any };
        const valueFromProvider = dynamicSchemasData?.[key];

        if (key === 'index_id' || key === 'folder') {
          if (valueFromProvider !== undefined) { return [key, (key === 'folder' && valueFromProvider?.toString()?.includes(':')) ? valueFromProvider?.split(':')[1] : valueFromProvider]; }
          const fallbackValue = aiLinkBucketName?.includes(':') ? aiLinkBucketName.split(':')[0] : aiLinkBucketName;
          return [key, fallbackValue ?? property?.default];
        }
        return [key, valueFromProvider !== undefined ? valueFromProvider : property?.default];
      })
    );

    Object.entries(allvalue)?.forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value?.toString());
      }
    });
    const payload = {
      repoGuid: project.repoGuid,
      searchTerms: searchvalue,
      ...(sortField?.length > 0 && { sortField: getSortFieldName(sortField) }),
      ...(sortField?.length > 0 && { sortOrder: sortOrder === 'desc' ? -1 : 1 }),
      startsFrom: startFrom,
      rowsPerPage: pageSize
    };
    if (provider === 'normal') {
      // countApi(project, searchvalue, newCancelToken);
    }
    try {
      if (searchvalue) {
        setLoading(true);
        const foundSearchedFolders = provider === 'normal' ? await projectApi.getCatalogSearch(payload, { cancelToken: newCancelToken.token }) : await projectApi.aiSearch(provider, formData, { cancelToken: newCancelToken.token });

        if (mounted.current) {
          setSearchedFiles(foundSearchedFolders?.catalogs?.map((e, i) => ({ ...e, uniqueId: `${e?.id}${i}` })));
          // setDisplayedPath('/');
          // setPathParts([]);
          setIsNextPageAvailable(foundSearchedFolders?.isNextPageAvailable);
          // setSearchedFileCount(foundSearchedFolders?.totalRecords);
          // setSearchedMessage(foundSearchedFolders?.message);
          setBrowseFiles([]);
          // setSelectedView('Default View');
          setBrowseMessage('');
          if (provider !== 'normal') {
            const existing = JSON.parse(localStorage.getItem(provider) || '[]');
            const existingArray = Array.isArray(existing) ? existing : [];
            const newItem = foundSearchedFolders?.uiSearchLink;
            const updated = existingArray.includes(newItem)
              ? existingArray
              : [newItem, ...existingArray];
            if (updated.length > 4) {
              updated.splice(-1);
            }
            localStorage.setItem(provider, JSON.stringify(updated));
            setIsProviderSearchAdd(true);
          }
        }
        setLoading(false);
      }
    } catch (err) {
      console.error(err?.message);
      if (mounted) {
        if (err) {
          setBrowseFiles([]);
          setSearchedFiles([]);
          setBrowseMessage('');
          setLoading(false);
        }
      }
    } finally {
      if (displayRecords && displayRecords[jobGuid]) { localStorage.removeItem('displayRecords'); }
      if (searchedCatalogText?.length > 0) { localStorage.removeItem('searchedAdvanceCatalogText'); }
    }
  };

  useEffect(() => {
    if (searchedCatalogText?.length > 0) {
      setSearchedDataByUser(searchedCatalogText);
      console.log('call');
      getSearchedFolders(searchedCatalogText, paginationModel?.pageSize, paginationModel?.page * paginationModel?.pageSize);
    }
  }, []);

  useEffect(() => {
    const data = displayedPath?.split('/');
    setPathParts(data?.filter((e) => e));
  }, []);

  // ONE TIME CALLs
  useEffect(() => {
    // getRootFolders().catch(console.error);
    // getFolders(displayedPath);

    // API : Saved Column View
    (async () => {
      try {
        const result = await projectApi.getSavedSearchList('metadataView', project?.repoGuid);
        if (mounted.current) {
          result.length > 0 && setSavedViews(result);
        }
      } catch (err) {
        handleToastOpen({
          status: false,
          message: err?.data?.message
        });
      }
    })();
  }, []);

  const getDirStats = async (file) => {
    try {
      const result = await projectApi.getDirectoryStats(`${displayedPath === '/' ? '' : displayedPath}/${file}`, project?.repoGuid);
      setJobData(result);
      setIsInfoModalOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  const isInitial = useRef(false);

  useEffect(() => {
    if (pathParts && (!searchedDataByUSer?.length && !isAdvanceSearchApplied && !isTagSearchApplied)) {
      if (isInitial.current) {
        if (!isFrameIoOptionsEnable?.length) {
          getOptions().catch(console.error);
        } else {
          getFolders();
        }
      }
      isInitial.current = true;
    }
  }, [pathParts, isFrameIoOptionsEnable, searchedDataByUSer, isAdvanceSearchApplied]);

  const handleHomeFolder = () => {
    setSearchedDataByUser('');
    setActiveSearch('');
    setPathParts([]);
  };

  const handleRefreshFolder = () => {
    getFolders();
  };

  const handleSearchedFolders = (value, pageSize = paginationModel?.pageSize, startFrom = paginationModel?.page * paginationModel?.pageSize, schemaData, provider, schema) => {
    console.log('call');
    if (schemaData) {
      debounce(() => getSearchedFolders(value, pageSize, startFrom, sortModel[0]?.field, sortModel[0]?.sort, schemaData), 2000);
    } else if (provider?.length) {
      debounce(() => getSearchedFolders(value, pageSize, startFrom, sortModel[0]?.field, sortModel[0]?.sort, providerDynamicSchema, provider, schema), 2000);
    } else {
      // eslint-disable-next-line no-debugger
      // debugger;
      debounce(() => {
        getSearchedFolders(value, pageSize, startFrom);
        countApi(project, value);
      }, 2000);
    }
  };

  const handleGoPath = (selectedPath) => {
    const data = selectedPath?.split('/');
    if (data[0] === '') {
      data?.splice(0, 1);
    }
    setParentFolder('');
    setPathParts(data);
    handleLastFiveBrowseResult(selectedPath);
    setSearchedMetadataPath(selectedPath);
    setSearchParams({ path: selectedPath });
  };

  const handleUpFolder = () => {
    if (pathParts.length) {
      if (pathParts.join('/').includes('/')) {
        updatedPath = pathParts.join('/').split('/');
      } else {
        updatedPath = [...pathParts];
      }

      const test = updatedPath.splice(-1);
      setParentFolder(test[0]);
      setPathParts([...updatedPath?.filter((e) => e)]);
    }
  };

  const handleScrollToRow = (rowIndex) => {
    const ROW_HEIGHT = 36; // Assuming default row height is 52px
    if (gridContainer) {
      const offsetTop = rowIndex * ROW_HEIGHT;

      gridContainer.scrollTo({
        top: offsetTop,
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    let timer;
    if (parentFolder?.length) {
      if (browseFiles?.some((e) => e?.file === parentFolder)) {
        const rowIndex = browseFiles?.findIndex((e) => e?.file === parentFolder);
        timer = setTimeout(() => {
          setHighlightedRow(parentFolder);
          handleScrollToRow(rowIndex);
        }, 1000);
      }
    }
    return (() => clearTimeout(timer));
  }, [browseFiles, parentFolder]);

  useEffect(() => {
    let timer;
    if (highlightedRow?.length > 0) {
      timer = setTimeout(() => {
        setParentFolder('');
        setHighlightedRow('');
      }, 6000);
    }
    return (() => clearTimeout(timer));
  }, [highlightedRow]);

  useEffect(() => {
    let timer;
    if (currentlyUploadedData?.length > 0) {
      timer = setTimeout(() => {
        setCurrentlyUploadedData([]);
      }, 6000);
    }
    return (() => clearTimeout(timer));
  }, [currentlyUploadedData]);

  const handleCloseSearchBtn = () => {
    if (searchedDataByUSer?.length > 0 || isAdvanceSearchApplied || isTagSearchApplied) {
      setSearchedDataByUser('');
      setActiveSearch('');
      setAdvanceSearchApplied(false);
      setTagSearchApplied(false);
      setSearchedDataByTag('');
      setAdvanceFilterData({ data: {}, condition: '' });
      setPaginationModel({ ...paginationModel, page: 0 });
      getFolders(displayedPath, paginationModel?.pageSize, 0, '', 'asc');
    }
  };

  const handleFolderDirectory = (rowData) => {
    // // setLoading(true);
    // if (!rowData?.row?.isDir) {
    //   // setLoading(false);
    // }
    if (rowData?.row?.isDir) {
      setParentFolder('');
      setCheckedValue([]);
      if (rowData?.row?.isDir) {
        if (searchedDataByUSer?.length > 0) {
          setLoading(true);
          setActiveSearch(searchedDataByUSer);
          setSearchedDataByUser('');
          setPathParts(rowData?.row?.fullPath?.split('/'));
        } else {
          setPathParts([...pathParts, rowData?.row?.file]);
        }
      } else {
        setPathParts([rowData?.row?.sourcePath]);
      }
      handleLastFiveBrowseResult(rowData?.row?.sourcePath);
    }
    clickCountRef.current = 0;
  };

  const customLicenseOverlay = () => (
    <Box display="flex" justifyContent="center" alignItems="center" height="100%">
      {
        ((!browseFiles?.length) || (!searchedFiles?.length && (searchedDataByUSer?.length > 0 || isAdvanceSearchApplied || isTagSearchApplied))) ? (
          <Box>
            <Typography variant="body1" textAlign="center">No rows</Typography>
          </Box>
        ) : (
          <Box>
            <Typography variant="body1" textAlign="center">{browseMessage}</Typography>
          </Box>
        )
      }
    </Box>
  );

  const handleClose = () => {
    setAppliedMetadataView(false);
  };

  // useEffect(() => {
  // if (searchedDataByUSer && searchByProvider === 'normal') {
  // if (cancelToken) cancelToken.cancel();
  // const newCancelToken = axios.CancelToken.source();
  // setCancelToken(newCancelToken);
  // debounce(() => countApi(project, searchedDataByUSer), 2000);
  // }
  // }, [searchedDataByUSer, searchByProvider]);

  const handleFlagOptions = async (option = '', list = rowSelectionModel) => {
    handleClose();
    if (rowSelectionModel?.length > 50) {
      handleOpenCatalogLimitDialog();
    } else if (['flag', 'unflagSelected'].includes(option)) {
      setLoading(true);
      try {
        const result = await projectApi.applyFlagCatalog({ flagType: 'selected', listOfRecords: [...list.map((item) => item.substring(0, 24))], setFlag: option === 'flag' });
        const newData = browseFiles?.map((item) => {
          if (list.includes(item?.uniqueId)) {
            return { ...item, flag: option === 'flag' };
          }
          return item;
        });

        // getFolders();
        setBrowseFiles(newData);
        await getFlaggedUnflaggedCounts();

        handleToastOpen({
          status: true,
          message: result.message
        });
      } catch (err) {
        handleToastOpen({
          status: false,
          message: err.data.message
        });
      } finally {
        setLoading(false);
      }
    } else if (['exportAll', 'exportFlagged', 'exportUnflagged'].includes(option)) {
      const payload = {
        repoGuid: project.repoGuid,
        // runId: selectedJobRunTime,
        projectName: project.jobName,
        browsePath: displayedPath,
        flowType: project.projectFlowDescription,
        reportType: 'Files & Folders',
        projectionFields: [],
        exportOption: option === 'exportFlagged' ? 'flag' : (option === 'exportUnflagged' ? 'unflag' : 'all')
      };
      const result = await projectApi.exportReport(payload);
      handleToastOpen({
        status: true,
        message: result.message
      });
    } else if (option === 'unflagAll') {
      try {
        const payload = {
          flagType: 'all',
          setFlag: false,
          repoGuid: project.repoGuid,
          catalogPath: `/${pathParts?.join('/')}`[1] === '/' ? `/${pathParts?.join('/')}`.slice(1) : `/${pathParts?.join('/')}`,
        };
        const res = await projectApi.applyFlagCatalog(payload);
        if (mounted.current && res.message) {
          const newData = browseFiles?.map((item) => ({ ...item, flag: false }));
          setBrowseFiles(newData);
          await getFlaggedUnflaggedCounts();

          handleToastOpen({
            status: true,
            message: res.message
          });
        }
      } catch (err) {
        handleToastOpen({
          status: false,
          message: err.data.message
        });
      }
    }
  };

  const columns = useMemo(() => {
    const defaultColumns: GridColDef[] = [
      {
        field: 'flagIcon',
        sortable: false,
        width: 50,
        resizable: false,
        disableColumnMenu: true,
        renderHeader: () => (
          <FlagColumnIcon />
        ),
        renderCell: (params: GridValueGetterParams) => {
          const { row: { flag, uniqueId } } = params;
          return (
            <>
              {
                flag ? <FlagTrue onClick={() => handleFlagOptions(flag ? 'unflagSelected' : 'flag', [uniqueId])} /> : <FlagFalse onClick={() => handleFlagOptions(flag ? 'unflagSelected' : 'flag', [uniqueId])} />
              }
            </>
          );
        }
      },
      {
        field: 'fileIcon',
        headerName: 'Type',
        width: 57,
        sortable: false,
        resizable: false,
        disableColumnMenu: true,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { isDir } = row;
          return (
            <IconButton size="small" disabled={row?.primary === false}>
              {
                isDir ? (
                  <FolderRounded fontSize="small" sx={{ color: darkWarning.main }} />
                ) : (
                  <InsertDriveFileRounded fontSize="small" sx={{ color: lightNeutral[600] }} />
                )
              }
            </IconButton>
          );
        },
      },
      {
        field: 'file',
        headerName: 'File/Folder Name',
        headerClassName: 'lastPinnedColumn',
        width: columnWidth?.browseSearchAdvance?.['File/Folder Name'] || 300,
        sortable: true,
        pinnable: false,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { file, metadata } = row;
          const element = (
            <Typography
              variant="subtitle2"
              fontWeight={400}
              noWrap
              color={row?.primary === false ? 'text.disabled' : 'white'}
            >
              {file}
            </Typography>
          );
          return (
            file?.length > 20
              ? <Tooltip title={file || ''} arrow>{element}</Tooltip> : element
          );
        },
      },
      {
        field: 'infoIcon',
        headerName: 'Info',
        width: 40,
        sortable: false,
        resizable: false,
        disableColumnMenu: true,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { isDir, file, metadata } = row;
          const data = metadata?.find((item) => (item?.name === 'frameio-proxy-asset-id' && item?.templateType === 'application'));

          return (
            (data?.value?.length) ? (
              <Link
                href={`${frameIoUrl}${data?.value}`}
                target="_blank"
                underline="none"
              >
                <FrameIO />
              </Link>
            ) : (
              <IconButton
                size="small"
                disabled={row?.primary === false}
                onClick={() => {
                  setCheckedValueFullPath(row?.fullPath);
                  if (isDir) {
                    if (reindexingStatus !== 'Not running') {
                      handleOpenReindexing();
                    } else {
                      getDirStats(file);
                    }
                  }
                }}
              >
                {
                  isDir ? (
                    <InfoOutlined
                      fontSize="small"
                      color="disabled"
                    />
                  ) : ''
                }
              </IconButton>
            )
          );
        },
      },
      {
        field: 'size',
        headerName: 'Size',
        width: columnWidth?.browseSearchAdvance?.Size || 100,
        sortable: true,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { size, isDir } = row;

          return (
            <Tooltip title={size || ''} arrow>
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
                color={row?.primary === false ? 'text.disabled' : 'white'}
              >
                {/* {isDir ? (reindexingStatus !== 'Not running') ? 'Calculating...' : size : size} */}
                {isDir ? '-' : size}
              </Typography>
            </Tooltip>
          );
        },
      },
      {
        field: 'metaData',
        headerName: 'Metadata',
        width: columnWidth?.browseSearchAdvance?.Metadata || 100,
        sortable: false,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          return (
            <IconButton sx={{ pl: 2, }} onClick={() => { setAppliedMetadataView(true); setSelectedCatalog(row); }}>
              <AppliedMetadataIcon sx={{ color: darkSecondary.main, paddingTop: '3px', }} />
            </IconButton>
          );
        },
      },
      {
        field: 'taggedTags',
        headerName: 'Action Tags',
        width: (selectedView === 'Tag View' || isTagSearchApplied) ? 400 : columnWidth?.browseSearchAdvance?.['Action Tags'] || 120,
        sortable: true,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { taggedTags } = row;

          return (
            <QueryRoot>
              {taggedTags?.length > 0 && taggedTags?.map((item, index) => (
                <Tooltip title={item || ''}>
                  <Chip style={{ cursor: 'pointer', marginTop: '5px' }} label={item} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                </Tooltip>
              ))}
            </QueryRoot>
          );
        },
      },
    ];

    const nativeColumns = [

      // {
      //   field: 'nataiveCount',
      //   headerName: 'Count',
      //   width: 100,
      //   sortable: true,
      //   disableColumnMenu: false,
      //   renderCell: (params: GridValueGetterParams) => {
      //     const { row } = params;
      //     const { numberOfFiles } = row;

      //     return (
      //       <Typography
      //         variant="subtitle2"
      //         fontWeight={400}
      //         noWrap
      //         color={row?.primary === false ? 'text.disabled' : 'white'}
      //       >
      //         {numberOfFiles}
      //       </Typography>
      //     );
      //   },
      // },
      {
        field: 'nativemodTime',
        headerName: 'Last Modified',
        width: columnWidth?.browseSearchAdvance?.['Last Modified'] || 165,
        sortable: true,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { lastModified } = row;

          return (
            <Tooltip title={formateDateTime(lastModified) ?? ''} arrow>
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
                color={row?.primary === false ? 'text.disabled' : 'white'}
              >
                {formateDateTime(lastModified)}
              </Typography>
            </Tooltip>
          );
        },
      },
      {
        field: 'nativechecksum',
        headerName: 'Checksum',
        width: columnWidth?.browseSearchAdvance?.Checksum || 120,
        sortable: true,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { checksum } = row;

          return (
            <Tooltip title={checksum || ''} arrow>
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
                color={row?.primary === false ? 'text.disabled' : 'white'}
              >
                {checksum}
              </Typography>
            </Tooltip>
          );
        },
      },
      {
        field: [47, 48]?.includes(project?.projectTypeId) ? 'tape' : 'nativetargetPath',
        headerName: [47, 48]?.includes(project?.projectTypeId) ? 'Tape' : 'Target Path',
        width: columnWidth?.browseSearchAdvance?.[[47, 48]?.includes(project?.projectTypeId) ? 'Tape' : 'Target Path'] || 250,
        sortable: true,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { tape } = row;

          return (
            <Tooltip title={tape || ''} arrow>
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
                color={row?.primary === false ? 'text.disabled' : 'white'}
              >
                {tape}
              </Typography>
            </Tooltip>
          );
        },
      },
    ];
    if ((selectedView === 'Tag View' || isTagSearchApplied) && !(searchedDataByUSer?.length || isAdvanceSearchApplied)) {
      return defaultColumns;
    }
    if (nativeFields.length > 0 && !(searchedDataByUSer?.length || isAdvanceSearchApplied || isTagSearchApplied)) {
      nativeColumns.forEach((item) => {
        if (nativeFields.includes(item.field)) {
          defaultColumns.push(item);
        }
      });
    } else {
      defaultColumns.push(...nativeColumns);
    }

    defaultColumns.push({
      field: 'inCache',
      headerName: 'In Cache',
      width: columnWidth?.browseSearchAdvance?.['In Cache'] || 100,
      sortable: false,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return row?.inCache ? (
          <CacheIcon />
        ) : '';
      },
    },);

    if (searchedDataByUSer?.length || isAdvanceSearchApplied || isTagSearchApplied) {
      defaultColumns.push({
        field: 'sourcePath',
        headerName: 'Path',
        width: columnWidth?.browseSearchAdvance?.Path || 350,
        sortable: true,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { sourcePath } = row;

          return (
            <Tooltip title={sourcePath || ''} arrow>
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
                color={row?.primary === false ? 'text.disabled' : 'white'}
              >
                {sourcePath}
              </Typography>
            </Tooltip>
          );
        },
      });
    }

    if (newColumns.length > 0 && !(searchedDataByUSer?.length || isAdvanceSearchApplied || isTagSearchApplied)) {
      const metadataColumns = newColumns.map((item) => {
        const templateName = item?.name?.includes('(') ? item?.name?.substring((item?.name)?.indexOf('(') + 1, (item?.name).indexOf(')')) : '';
        const headerName = item?.name?.split(' - ')[0]?.replace('(', ' - ')?.replace(')', '');
        return (
          {
            field: item.name,
            headerName,
            renderHeader: (params) => (
              <Tooltip title={(
                <pre style={{ fontSize: '11px', margin: '0px', fontFamily: 'Inter,sans-serif' }}>
                  {`${item?.type?.length ? item?.type : ''} ${templateName?.length ? `\nMetadata template: ${templateName}` : ''} ${item?.path?.length ? `\nInherited from: ${item?.path}` : ''}`}
                </pre>
              )}
              >
                <Typography variant="body2">
                  {headerName}
                </Typography>
              </Tooltip>
            ),
            width: 150,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => {
              const { row } = params;
              return (
                <Box>
                  {
                    Array.isArray(row[item.name])
                      ? (
                        <Box display="flex" position="relative">
                          {
                            row[item.name].map(({ colorCode, label }, index) => (
                              <Tooltip key={`${item.name}${index}`} title={label}>
                                <Box border="2px solid #1B1B23" position="absolute" left={`${(index + 1) * 15}px`} top="-12px" height="23px" width="23px" bgcolor={colorCode} borderRadius="50%" />
                              </Tooltip>
                            ))
                          }
                        </Box>
                      ) : (
                        <Tooltip title={row[item?.name]?.toString()?.toLowerCase()}>
                          <Typography
                            variant="subtitle2"
                            fontWeight={400}
                          >
                            {
                              typeof row[item.name] === 'string' ? (!row[item.name].toLowerCase().includes('http')
                                ? `${row[item.name] ? row[item.name] : '-'}` : (
                                  <Link
                                    href={row[item.name]} underline="none"
                                    sx={{ color: '#1B90FF', fontWeight: 400, fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                                    target="_blank" rel="noreferrer"
                                  >
                                    {row[item.name].toLowerCase()}

                                  </Link>
                                )) : (`${row[item.name] || '-'}`)
                            }

                          </Typography>
                        </Tooltip>
                      )
                  }

                </Box>
              );
            },
          }
        );
      });

      return [...defaultColumns, ...metadataColumns];
    }

    return defaultColumns;
  }, [browseFiles, newColumns, searchedDataByUSer, appliedMetadataView, nativeFields, isAdvanceSearchApplied, displayedPath]);

  const handleLastFiveSearchResult = (value) => {
    const searchedValue = (localStorage?.getItem('search') && JSON?.parse(localStorage?.getItem('search'))) || [];
    clearTimeout(suggestedSearchedTime);
    suggestedSearchedTime = setTimeout(() => {
      if (searchedValue?.length > 4) {
        searchedValue.splice(-1);
        localStorage.setItem('search', searchedValue && JSON?.stringify(searchedValue));
      } else {
        localStorage.setItem('search', searchedValue && JSON?.stringify(!value ? searchedValue : [...new Set([value, ...searchedValue])]));
      }
    }, 2000);
  };

  const handleSearchedData = (val, schemaData, provider, schema) => {
    console.log('🚀 ~ val:', val);
    handleLastFiveSearchResult(val);
    setSearchedDataByUser(val);
    setPaginationModel({ ...paginationModel, page: 0 });
    if (val) {
      handleSearchedFolders(val, paginationModel?.pageSize, 0, schemaData, provider, schema);
    } else { getFolders(); }
  };

  const handleReveal = () => {
    handleActionMenuClose();
    if (searchedFiles?.length) {
      if (checkedValue?.length > 1) {
        handleOpenRevealDialog();
      }
      if (checkedValue?.length === 1) {
        const data = checkedValue[0]?.sourcePath;
        setSearchedDataByUser('');
        setDisplayedPath(data);
        setPathParts([data]);
      }
    }
  };

  const markFiles = async () => {
    const files = checkedValue?.map((item) => `${(item?.isDir ? 'd:' : 'f:')}${displayedPath}${displayedPath === '/' ? '' : '/'}${item?.file}`).join('|||');

    const payload1 = {
      repoGuid: project?.repoGuid,
      archiveName: project?.repoName,
      files
    };

    const payload = {
      catalogIds: [...checkedValue.map((item) => (item.id))],
      projectName: project.jobName,
      flowType: project.projectFlowDescription,
    };

    try {
      const res = await projectApi.deleteCatalog(payload);
      await projectApi.postMarkFiles(payload1);
      setBrowseFiles(browseFiles.filter((item) => ![...checkedValue.map((item) => (item.id))].includes(item.id)));
      handleToastOpen({
        status: true,
        message: res?.message
      });
      setCheckedValue([]);
      // await getFolders();
    } catch (err) {
      console.error(err);
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
      if (err?.response?.status === 401) { await logout(); }
    }
  };

  const handleMarkFile = () => {
    if (browseFiles?.length) {
      markFiles();
    }
    handleCloseDeleteCatalogDialog();
  };

  const handleMetadata = () => {
    handleActionMenuClose();
    handleOpenApplyMetadataTemplate();
    // setSelectedTemplate(templateList[0]._id);  };
  };
  const handleFiltersApply = async (data, conditionType, rowsPerPage = paginationModel?.pageSize, startFrom = paginationModel?.page * paginationModel?.pageSize, isShowJson = false, tagvalue = '') => {
    if (filteredBy === 'filters') {
      if (isShowJson) {
        setShowJsonPayload('advance');
        setJsonAdvanceFilterPayload({ data, condition: conditionType });
      } else {
        if (cancelToken) cancelToken.cancel();
        const newCancelToken = axios.CancelToken.source();
        setCancelToken(newCancelToken);
        const filteredData = {
          repoGuid: project?.repoGuid,
          conditionType,
          query: {
            ...data,
            startFrom,
            rowsPerPage
          },
        };
        setPaginationModel({ pageSize: rowsPerPage || paginationModel?.pageSize, page: startFrom / (rowsPerPage || paginationModel?.pageSize) });
        try {
          setLoading(true);
          setAdvanceSearchApplied(true);
          setSearchedDataByUser('');
          const result = await projectApi.applySearch(filteredData, { cancelToken: newCancelToken.token });
          if (mounted.current) {
            setSearchedFiles(result?.catalogs?.map((e, i) => ({ ...e, uniqueId: `${e?.id}${i}` })));
            // setSearchedFileCount(result?.totalRecords);
            setIsNextPageAvailable(result?.isNextPageAvailable);
            setAdvanceFilterData({ data, condition: conditionType });
            // setSearchedMessage(foundSearchedFolders?.message);
            setBrowseFiles([]);
            setBrowseMessage('');
            setLoading(false);
          }
          setLoading(false);
        } catch (err) {
          console.error(err?.data);
          if (mounted) {
            if (err) {
              setBrowseFiles([]);
              setSearchedFiles([]);
              setBrowseMessage('');
              setLoading(false);
            }
          }
        }
      }
    } else if (isShowJson) {
      setShowJsonPayload('advance');
      setTagSearchPayload(tagvalue);
    } else {
      const payload = {
        repoGuid: project?.repoGuid,
        searchTerms: data,
        startFrom,
        rowsPerPage
      };
      setPaginationModel({ pageSize: rowsPerPage || paginationModel?.pageSize, page: startFrom / (rowsPerPage || paginationModel?.pageSize) });
      try {
        setLoading(true);
        setTagSearchApplied(true);
        setSearchedDataByUser('');
        const result = await projectApi.tagSearch(payload);
        if (mounted.current) {
          setSearchedFiles(result?.response?.result?.map((e, i) => ({ ...e, uniqueId: `${e?.id}${i}` })));
          setIsNextPageAvailable(result?.response?.result?.isNextPageAvailable);
          setSearchedDataByTag(data);
          setBrowseFiles([]);
          setBrowseMessage('');
          setLoading(false);
        }
        setLoading(false);
      } catch (err) {
        console.error(err?.data);
        if (mounted) {
          if (err) {
            setBrowseFiles([]);
            setSearchedFiles([]);
            setBrowseMessage('');
            setLoading(false);
          }
        }
      }
    }
  };

  const handleSearchResult = (value) => {
    setPaginationModel({ ...paginationModel, page: 0 });
    // @ts-ignore
    handleLastFiveSearchResult(value);
    // @ts-ignore
    setSearchedDataByUser(value);
    // @ts-ignore
    handleSearchedFolders(value, paginationModel?.pageSize, 0);
  };

  localStorage.setItem('displayedPath', displayedPath);
  useEffect(() => {
    if (savedBookmarkList?.some((e) => e?.browsePath === displayedPath)) {
      const selectedData = savedBookmarkList?.find((data) => data?.browsePath === displayedPath);
      setSelectedBookmark(selectedData);
      setBookmarked(true);
    } else {
      setBookmarked(false);
    }
  }, [displayedPath]);

  useEffect(() => {
    if (isBookmarked && savedBookmarkList?.some((e) => e?.browsePath === displayedPath) && searchBrowse?.length > 0) {
      const persistedBrowseList = searchBrowse?.filter((val) => val !== displayedPath);
      localStorage.setItem('browse', JSON.stringify(persistedBrowseList));
      setSelectedBookmark(savedBookmarkList?.find((e) => e?.browsePath === displayedPath));
    } else if (!isBookmarked && searchBrowse?.every((e) => e !== displayedPath) && displayedPath !== '/') {
      // const persistedBrowseList = searchBrowse?.every((e) => e?.browsePath !== displayedPath) && [...searchBrowse, displayedPath];
      // localStorage.setItem('browse', JSON.stringify(persistedBrowseList));
      handleLastFiveBrowseResult(displayedPath);
    }
  }, [isBookmarked, savedBookmarkList]);

  // useEffect(() => {
  //   if (appliedMetadataView && ((searchedDataByUSer?.length > 0 || isAdvanceSearchApplied) ? !searchedFiles?.length : !browseFiles?.length)) {
  //     // setAppliedMetadataView(false);
  //   }
  // }, [appliedMetadataView, searchedFiles, browseFiles, searchedDataByUSer, isAdvanceSearchApplied]);
  // console.log('project : ', project.jobName);

  const applyMetadata = async () => {
    try {
      const payload: any = {
        catalogs: [...(checkedValue.map((e) => e.id))],
        projectName: project.jobName,
        flowType: project.projectFlowDescription,
        repoGuid: project?.repoGuid
      };

      if (selectedTemplate?.templateType === 'metadata') {
        payload.metadata = appliedMetadata.length > 0 ? appliedMetadata : metadataFields;
        payload.templateName = selectedTemplate?.templateName;
      } else {
        payload.templateId = selectedTemplate?._id;
      }

      localStorage.setItem('prevTemplate', JSON.stringify({ templateName: payload.templateName, metadata: payload.metadata }));

      const result: any = selectedTemplate?.templateType === 'metadata' ? await projectApi.applyMetadata(payload) : await projectApi.applyCalculatedFields(payload);

      if (appliedMetadataView) setReload(true);
      if (selectedTemplate?.templateType === 'metadata') {
        if (result?.every((e) => e?.isAlreadyApplied)) {
          handleToastOpen({
            status: true,
            message: 'Template is already applied.'
          });
        } else {
          handleToastOpen({
            status: true,
            message: 'Template applied successfully.'
          });
        }
      } else {
        handleToastOpen({
          status: true,
          message: 'Successfully applied the template.',
          note: 'Note: It may take longer to calculate all field values.',
          duration: 5000

        });
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    } finally {
      setReload(false);
    }
  };

  const getBookmarkData = async () => {
    try {
      const res = await projectApi.getBookmarkList(project?.repoGuid);
      if (mounted.current) {
        setSavedBookmarkList(res);
        setBookmarked(!!res?.some((e) => e?.browsePath === displayedPath));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const saveNewFilter = async () => {
    const payload = {
      repoGuid: project?.repoGuid,
      browsePath: displayedPath
    };

    try {
      const result = await projectApi.saveBookmark(payload);
      handleToastOpen({
        status: true,
        message: result?.message
      });
      // setBookmarked(true);
      getBookmarkData();
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    }
  };

  const deleteSearchData = async () => {
    try {
      const res = await projectApi.deleteBookmark(selectedBookmark?._id);
      const filterDetail = savedBookmarkList?.filter((e) => e?._id !== selectedBookmark?._id);
      handleToastOpen({
        status: true,
        message: res?.message
      });
      setSavedBookmarkList(filterDetail);
      setBookmarked(false);
    } catch (err) {
      handleToastOpen({
        status: true,
        message: err?.message
      });
    }
  };

  useEffect(() => {
    if (savedBookmarkList?.every((e) => e?.browsePath !== selectedBookmark?.browsePath)) {
      setSelectedBookmark({});
    }
  }, [savedBookmarkList]);

  useEffect(() => {
    getBookmarkData();
  }, []);

  const getInheritedPath = (value) => {
    handleGoPath(value);
    setDisplayedPath(value);
    // handleClose();
  };

  const getMetadataFields = async () => {
    try {
      setIsMetaFieldsLoading(true);
      const res = await projectApi.getMetadataFields(project?.repoGuid, 1);
      setAllMetaFields(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsMetaFieldsLoading(false);
    }
  };

  useEffect(() => {
    getMetadataFields();
  }, []);

  useEffect(() => {
    if (!metaTriggerDialog) {
      setCheckedValue([]);
      setRowSelectionModel([]);
    }
  }, [metaTriggerDialog]);

  // useEffect(() => {
  //   if (searchedDataByUSer?.length || isAdvanceSearchApplied) {
  //     setSelectedView('Default View');
  //   }
  // }, [searchedDataByUSer, isAdvanceSearchApplied]);

  // Apply Selected metadata columns to Browse Path
  const applyFieldsToPath = async (fields, isJson = false) => {
    if (isJson) {
      setShowJsonPayload('browse');
      setMetaDataFieldJSON(fields);
    } else {
      try {
        const payload = {
          repoGuid: project?.repoGuid,
          browsePath: `/${pathParts?.join('/')}`[1] === '/' ? `/${pathParts?.join('/')}`.slice(1) : `/${pathParts?.join('/')}`,
          sortField: getSortFieldName(sortModel[0]?.field),
          sortOrder: sortModel[0]?.sort === 'desc' ? -1 : 1,
          startsFrom: paginationModel?.page * paginationModel?.pageSize,
          rowsPerPage: paginationModel?.pageSize,
          ...((fields?.length > 0 || isFrameIoOptionsEnable === 'true') && {
            metadata: [...(fields?.length > 0 ? fields : []), ...(isFrameIoOptionsEnable === 'true'
              ? [{
                templateName: 'application',
                field: 'frameio-proxy-asset-id'
              }] : [])]
          }),
        };
        const result = await projectApi.postCatalogsBrowse(payload);
        const allMetadata = getRequiredDataFormat(result?.catalogs, 'metadata');
        const catalogs = getRequiredDataFormat(result?.catalogs, 'catalogs');
        const inheritedMetadata = getRequiredDataFormat(result?.inheritedCatalogsMetadata, 'metadata');
        const inheritedCatalogs = getRequiredDataFormat(result?.inheritedCatalogsMetadata, 'catalogs');

        const newColumns = [];
        let newCatalogs = [];

        catalogs.forEach(({ metadata }, index, array) => {
          const newKeys = {};
          metadata.forEach((curr) => {
            const internalRepeat = allMetadata.filter((prev) => (prev.name === curr.name) && (prev.id === index));
            const externalRepeat = allMetadata.filter((prev) => (prev.name === curr.name) && (prev.template === curr.template) && (prev.id !== index));
            if (internalRepeat?.length > 1 || externalRepeat.length > 0) {
              newKeys[`${curr.name}(${curr.template})`] = curr.value;
              newColumns.push({ ...curr, name: `${curr.name}(${curr.template})`, field: curr.name, value: curr.value, type: curr?.template === 'application' ? 'Application' : 'User defined Metadata' });
            } else {
              newKeys[curr.name] = curr.value;
              newColumns.push({ ...curr, name: curr.name, field: curr?.name, value: curr.value, type: curr?.template === 'application' ? 'Application' : 'User defined Metadata' });
            }
          });
          newCatalogs.push({ ...array[index], ...newKeys });
        });

        inheritedCatalogs.forEach((e, index, array) => {
          const newKeys = {};
          e?.metadata.forEach((curr) => {
            const internalRepeat = inheritedMetadata.filter((prev) => (prev.name === curr.name) && (prev.id === index));
            const externalRepeat = inheritedMetadata.filter((prev) => (prev.name === curr.name) && (prev.template === curr.template) && (prev.id !== index));
            const inheritedRepeat = allMetadata?.filter((prev) => (prev.name === curr.name) && (prev.template === curr.template));
            if (internalRepeat?.length > 1 || externalRepeat.length > 0 || inheritedRepeat?.length > 0) {
              newKeys[`${curr.name}(${curr.template}) - ${e?.fullPath}`] = curr.value;
              newColumns.push({ ...curr, name: `${curr.name}(${curr.template}) - ${e?.fullPath}`, field: curr.name, value: curr.value, path: e?.fullPath, type: 'Inherited Metadata' });
            } else {
              newKeys[`${curr.name} - ${e?.fullPath}`] = curr.value;
              newColumns.push({ ...curr, name: `${curr.name} - ${e?.fullPath}`, field: curr?.name, value: curr.value, path: e?.fullPath, type: 'Inherited Metadata' });
            }
          });
          const temp = newCatalogs?.map((e) => ({ ...e, ...newKeys }));
          newCatalogs = temp;
        });

        const filteredColumns = newColumns.reduce((acc, curr) => {
          if (!acc.some((item) => item.name === curr.name)) {
            acc.push(curr);
          }
          return acc;
        }, []);

        const remainingColumns = fields?.reduce((acc, e, i) => {
          if (!filteredColumns?.some((f) => f?.template === e?.templateName)) {
            if (filteredColumns?.some((f) => f?.field === e?.field) || acc?.some((f) => f?.field === e?.field)) {
              acc.push({ id: i, template: e?.templateName, name: `${e?.field} - ${e?.templateName}`, field: e?.field, value: '-', type: e?.templateName === 'application' ? 'Application' : 'User defined Metadata' });
            } else {
              acc.push({ id: i, template: e?.templateName, name: e?.field, field: e?.field, value: '-', type: e?.templateName === 'application' ? 'Application' : 'User defined Metadata' });
            }
          }
          return acc;
        }, []);

        setBrowseFiles(newCatalogs?.map((e, i) => ({ ...e, uniqueId: `${e?.id}${i}` })));
        setNewColumns([...filteredColumns, ...remainingColumns]);
      } catch (err) {
        handleToastOpen({
          status: false,
          message: err?.data?.message
        });
      } finally {
        setLoading(false);
      }
    }
  };

  const saveColumnView = async (isCustom = false, searchedData, details) => {
    const payload = {
      repoGuid: project?.repoGuid,
      name: details?.name,
      searchType: 'metadataView',
      searchedData,
      ...(details?.description?.length && { description: details?.description })
    };

    try {
      const result = await projectApi.saveSearchList(payload);
      handleToastOpen({
        status: true,
        message: result?.message
      });
      setSavedViews([...savedViews, { _id: result.savedSearch._id, description: payload.description, name: payload.name }]);
      isCustom && setSelectedView(result?.savedSearch?.name);
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }
  };

  const handleSaveColumnView = async () => {
    saveColumnView(selectedView === 'Custom View', appliedFields, viewDetail);
    setSaveColumnViewDialog(false);
    setViewDetail({ name: '', description: '' });
    setSaveClicked(false);
  };

  const handleViewChange = async (value) => {
    setSelectedView(value);
    handleCloseMenu();
    try {
      let result;
      if (value !== 'Default View' && value !== 'Tag View') {
        setLoading(true);
        result = await projectApi.getSavedSearchDetail(savedViews.find((item) => item.name === value)._id);
        if (result._id) {
          setAppliedFields(result.searchedData);
          const nativeData = [];
          const filedsArray = [];
          result.searchedData.forEach((item) => {
            const [templateName, field] = item.split(':');
            if (templateName === 'Native') {
              nativeData.push(`native${field}`);
            } else {
              filedsArray.push({ templateName, field });
            }
          });
          setNativeFields(nativeData);
          applyFieldsToPath(filedsArray);
        }
      } else {
        setAppliedFields([]);
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    }
  };

  const handleDeleteView = async (value) => {
    handleCloseMenu();
    try {
      const result = await projectApi.deleteSearchView(savedViews.find((item) => item.name === value)._id);
      if (result?.message) {
        handleToastOpen({
          status: true,
          message: result.message
        });
        setSavedViews(savedViews.filter((item) => item.name !== value));
        if (value === selectedView) { handleViewChange('Default View'); }
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    }
  };

  const getSizeAndCount = async () => {
    try {
      const res = await projectApi.getSizeAndCountOfFolder(project?.repoGuid, checkedValue[0]?.fullPath);
      setSelectedRowForCalc(res[0]);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (isButtonPressed && !isMetaFieldsLoading) {
      setTimeout(() => {
        setIsDialogOpen(true);
      }, 1000);
    }
  }, [isButtonPressed, isMetaFieldsLoading]);

  const handlePaginationModelChange = (page, pageSize) => {
    setPaginationModel({ page, pageSize });
    if (searchedDataByUSer?.length > 0) {
      console.log('call');
      getSearchedFolders(searchedDataByUSer, pageSize, page * pageSize, sortModel[0]?.field, sortModel[0]?.sort);
    } else if (isAdvanceSearchApplied) {
      handleFiltersApply(advanceFilterData?.data, advanceFilterData?.condition, pageSize, page * pageSize);
    } else if (isTagSearchApplied) {
      handleFiltersApply(searchedDataByTag, '', pageSize, page * pageSize);
    } else {
      getFolders(displayedPath, pageSize, page * pageSize, sortModel[0]?.field, sortModel[0]?.sort);
    }
  };

  const handleSortModelChange = (e) => {
    setSortModel(e);
    if (searchedDataByUSer?.length > 0) {
      console.log('call');
      getSearchedFolders(searchedDataByUSer, paginationModel?.pageSize, paginationModel?.page * paginationModel?.pageSize, e?.length > 0 ? e[0]?.field : '', e?.length > 0 ? e[0]?.sort : '');
    } else if (isAdvanceSearchApplied) {
      handleFiltersApply(advanceFilterData?.data, advanceFilterData?.condition, paginationModel?.pageSize, paginationModel?.page * paginationModel?.pageSize);
    } else if (isTagSearchApplied) {
      handleFiltersApply(searchedDataByTag, '', paginationModel?.pageSize, paginationModel?.page * paginationModel?.pageSize);
    } else {
      getFolders(displayedPath, paginationModel?.pageSize, paginationModel?.page * paginationModel?.pageSize, e?.length > 0 ? e[0]?.field : '', e?.length > 0 ? e[0]?.sort : '');
    }
  };

  const handleColumnResize = (newColumns) => {
    const headerName = newColumns?.colDef?.headerName;
    const existingData = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};

    // Merge existing data with new data
    const mergedData = {
      ...existingData,
      browseSearchAdvance: {
        ...existingData?.browseSearchAdvance,
        [headerName]: newColumns?.width
      }
    };

    // Update localStorage with the merged data
    localStorage.setItem('projectColumnWidth', JSON.stringify(mergedData));
  };

  const getMetaDataPayload = () => {
    const payload: any = {
      catalogs: [...(checkedValue.map((e) => e.id))],
      projectName: project.jobName,
      flowType: project.projectFlowDescription,
      repoGuid: project?.repoGuid
    };

    if (selectedTemplate?.templateType === 'metadata') {
      payload.metadata = appliedMetadata.length > 0 ? appliedMetadata : metadataFields;
      payload.templateName = selectedTemplate?.templateName;
    } else {
      payload.templateId = selectedTemplate?._id;
    }
    return payload;
  };

  const CustomFooter = () => (
    <GridFooterContainer>
      <Box display="flex" alignItems="center">
        <Typography marginLeft="10px" fontSize="13px">{rowSelectionModel.length > 0 ? `${rowSelectionModel.length} record(s) selected.` : 'No record(s) selected.'}</Typography>
      </Box>
      <Box display="flex" alignItems="center">
        {/* {createSelectionModel()} */}
        <Box display="flex" gap="5px">
          {!(searchedDataByUSer?.length > 0 || isAdvanceSearchApplied || isTagSearchApplied) && (
            <Box display="flex" alignItems="center" gap="10px">
              {/* <LoadingButton
                onClick={() => { setIsButtonPressed(true); }}
                loading={isButtonPressed && (isMetaFieldsLoading || tempLoad)}
                size="small"
                variant="outlined"
                style={{ padding: '0px', minWidth: '48px', height: '36px', marginLeft: '6px' }}
              >
                {(!isButtonPressed || !isMetaFieldsLoading || !tempLoad) && <FieldSelectionIcon />}
              </LoadingButton> */}
              <Tooltip title={(isMetaFieldsLoading || (isButtonPressed && tempLoad)) ? 'Please wait metadata fields are loading' : ((!isMetaFieldsLoading && !isDialogOpen) ? 'Select Columns' : '')}>
                <span>
                  <Button variant="outlined" disabled={(isMetaFieldsLoading || (isButtonPressed && tempLoad)) || (searchedDataByUSer?.length > 0 || isAdvanceSearchApplied || isTagSearchApplied)} onClick={() => { setTempLoad(true); setIsButtonPressed(true); }} style={{ padding: '0px', minWidth: '48px', height: '36px', marginLeft: '6px' }}>
                    {(isMetaFieldsLoading || (isButtonPressed && tempLoad)) ? <CircularProgress sx={{ color: darkDisabled?.contrast }} size={16} /> : <FieldSelectionIcon />}
                  </Button>
                </span>
              </Tooltip>
              <Box>
                <Box ref={anchorRefMetadata}>
                  <SdInput
                    autoFocus={false}
                    variant="outlined"
                    value={selectedView || null}
                    // onChange={(event) => {}}
                    onClick={handleOpenMenu}
                    InputProps={{
                      readOnly: true,
                      style: { cursor: 'pointer' },
                      endAdornment: (
                        <IconButton sx={{ p: 0 }} onClick={handleOpenMenu}>
                          <ChevronDown fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
                        </IconButton>
                      ),
                    }}
                    sx={{ width: '100%', input: { cursor: 'pointer' } }}
                  />
                </Box>
                <Menu
                  anchorEl={anchorRefMetadata.current}
                  anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'left'
                  }}
                  open={openMenu}
                  onClose={handleCloseMenu}
                  transformOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left'
                  }}
                  sx={{ '& .MuiPaper-root': { width: anchorRefMetadata?.current?.clientWidth, maxHeight: '300px' } }}
                >
                  <MenuItem key="Default View" value="Default View" style={{ display: 'flex', alignItems: 'center', paddingRight: '9px' }}>
                    <Box width="80%" onClick={() => handleViewChange('Default View')}>
                      Default View
                    </Box>
                  </MenuItem>
                  <MenuItem key="Tag View" value="Tag View" style={{ display: 'flex', alignItems: 'center', paddingRight: '9px' }}>
                    <Box width="80%" onClick={() => handleViewChange('Tag View')}>
                      Tag View
                    </Box>
                  </MenuItem>
                  {
                    savedViews?.map(({ name }, ind) => (
                      <MenuItem key={name} value={name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: '9px' }}>
                        <Box width="80%" onClick={() => handleViewChange(name)} sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {name}
                        </Box>
                        {/* <IconButton size="small" sx={{ position: 'absolute', right: 0, marginRight: '12px' }} onClick={() => handleDeleteView(name)}> */}
                        <DeleteFilterIcon onClick={() => setDeleteViewName(name)} />
                        {/* </IconButton> */}
                      </MenuItem>
                    ))
                  }

                </Menu>
              </Box>
              <Button
                sx={{ height: '36px' }}
                size="small"
                startIcon={<SaveIcon sx={{ color: selectedView !== 'Custom View' ? darkDisabled?.contrast : '#7B61FF' }} />}
                variant="outlined"
                onClick={() => { setSaveColumnViewDialog(true); }}
                disabled={selectedView !== 'Custom View'}
              >
                Save View
              </Button>
            </Box>
          )}
        </Box>
      </Box>
      <Box sx={{ display: 'flex', minWidth: 'fit-content' }}>
        { searchedDataByUSer?.length > 0 && (
        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', mr: '36px' }}>
          Total records:
          &nbsp;&nbsp;
          {!isApiCall ? <CircularProgress size={16} /> : `${getTotalRecord}`}
        </Typography>
        )}
        {(searchedDataByUSer?.length > 0 || isAdvanceSearchApplied || isTagSearchApplied) ? (
          <SdGridFooter
            pagination={paginationModel}
            // startCount={(paginationModel.page * paginationModel.pageSize) + 1}
            startCount={loading ? (paginationModel.page * paginationModel.pageSize) + 1 : (searchedFiles?.length > 0 ? (paginationModel.page * paginationModel.pageSize) + 1 : 0)}
            // endCount={(paginationModel.page + 1) * paginationModel.pageSize}
            endCount={loading ? (paginationModel.page + 1) * paginationModel.pageSize : (paginationModel.page * paginationModel.pageSize) + searchedFiles?.length}
            handlePaginationModelChange={handlePaginationModelChange}
            isNextDisable={!isNextPageAvailbale || loading}
          />
        ) : <CustomPagination />}
      </Box>
    </GridFooterContainer>
  );

  const getRowClassName = (params: any) => {
    if ((appliedMetadataView && selectedCatalog?.id === params?.row?.id) || (matchingRecords?.includes(params?.row?.id))) {
      return 'rowHighlighted';
    }
    if ((highlightedRow === params?.row?.file) || currentlyUploadedData?.includes(params?.row?.file)) {
      return 'blink';
    }

    if (nonMatchingRecords?.includes(params?.row?.id)) {
      return 'danger-row';
    }

    return 'selectedRow';
  };

  const handleRowClick = (params) => {
    clickCountRef.current += 1;

    setTimeout(() => {
      if (clickCountRef?.current === 1) {
        if (appliedMetadataView) { setSelectedCatalog(params?.row); }
      }
      clickCountRef.current = 0;
    }, 300);
  };

  const getJsonPayload = (type) => {
    let payload;
    if (type === 'search') {
      payload = {
        repoGuid: project.repoGuid,
        searchTerms: searchedDataByUSer,
        ...(sortModel[0]?.field?.length > 0 && { sortField: getSortFieldName(sortModel[0]?.field) }),
        ...(sortModel[0]?.field?.length > 0 && { sortOrder: sortModel[0]?.sort === 'desc' ? -1 : 1 }),
        startsFrom: paginationModel?.page * paginationModel?.pageSize,
        rowsPerPage: paginationModel?.pageSize
      };
    }

    if (type === 'advance') {
      if (filteredBy === 'filters') {
        payload = {
          repoGuid: project?.repoGuid,
          conditionType: jsonAdvanceFilterPayload?.condition,
          query: {
            ...jsonAdvanceFilterPayload?.data,
            startFrom: paginationModel?.page * paginationModel?.pageSize,
            rowsPerPage: paginationModel?.pageSize
          },
        };
      } else {
        payload = {
          repoGuid: project?.repoGuid,
          searchTerms: jsonTagSearchPayload?.length > 0 ? jsonTagSearchPayload : searchedDataByTag,
          startFrom: paginationModel?.page * paginationModel?.pageSize,
          rowsPerPage: paginationModel?.pageSize,
        };
      }
    }

    if (type === 'browse') {
      const defaultMetadata = newColumns?.reduce((acc, e) => {
        if (acc?.every((f) => e?.field !== f?.field || e?.template !== f?.templateName)) {
          acc.push({ templateName: e?.template, field: e?.field });
        }
        return acc;
      }, []) ?? [];

      const fields = metaDataFieldJSON.length > 0 ? metaDataFieldJSON : defaultMetadata;

      payload = {
        repoGuid: project.repoGuid,
        browsePath: displayedPath,
        ...(sortModel[0]?.field?.length > 0 && { sortField: getSortFieldName(sortModel[0]?.field) }),
        ...(sortModel[0]?.field?.length > 0 && { sortOrder: sortModel[0]?.sort === 'desc' ? -1 : 1 }),
        startsFrom: paginationModel?.page * paginationModel?.pageSize,
        rowsPerPage: paginationModel?.pageSize,
        ...((fields?.length > 0 || (isFrameIoOptionsEnable === 'true')) && {
          metadata: [...(fields?.length > 0 ? fields : []), ...(isFrameIoOptionsEnable === 'true' && (!fields?.some((e) => e?.templateName === 'application' && e?.field === 'frameio-proxy-asset-id'))
            ? [{
              templateName: 'application',
              field: 'frameio-proxy-asset-id'
            }] : [])]
        })
      };
    }
    return payload;
  };

  const isDisabledFromProviderDetails = (providerDetails: any, providerName: string): boolean => {
    if (providerName === 'aireveal') {
      const hasUiLink = Object.values(providerDetails || {})?.some((data: any) => data?.providerUiLink);
      return !hasUiLink;
    } if (providerName === 'aiwidget') {
      const haswidgetUiLink = Object.values(providerDetails || {})?.some((data: any) => data?.embedURL);
      return !haswidgetUiLink;
    }
  };

  useEffect(() => {
    if (isJumpToProject && checkedValue?.length === 1) {
      (async () => {
        try {
          const matchPayload = {
            repoGuid: selectedJumpToProjectRepoGuid,
            fullPaths: checkedValue?.map((item) => item?.fullPath)
          };
          const foundFolders = await projectApi.getAllCatlogData(matchPayload);
          setRevealByProviderResult([...foundFolders?.catalogs]);
        } catch (err) {
          console.error(err);
        }
      })();
    }
  }, [isJumpToProject, selectedJumpToProjectRepoGuid]);

  useEffect(() => {
    if (isJumpToProject) {
      setSelectedJumpToProject(localStorage.getItem('lastJumpToProjectID') ? localStorage.getItem('lastJumpToProjectID') : '');
      setSelectedJumpToProjectRepoGuid(localStorage.getItem('lastJumpToProjectRepoID') ? localStorage.getItem('lastJumpToProjectRepoID') : '');
      setSelectedJumpToProjectName(localStorage.getItem('lastJumpToProjectName') ? localStorage.getItem('lastJumpToProjectName') : '');
      const temp = projectList?.find((proj) => (proj?.storeJobGuid === localStorage.getItem('lastJumpToProjectID') ? localStorage.getItem('lastJumpToProjectID') : '')) || null;
      setSelectProjectObj(temp);
      (async () => {
        try {
          const resp = await projectApi.getProjectCollection();
          if (mounted.current) {
            const nogroup = resp?.find((item) => item?.groupId === 1);
            const respWithoutNogroup = resp?.filter((item) => item?.groupId !== 1);
            respWithoutNogroup?.sort((a, b) => a?.groupName - b?.groupName);
            const allCollectionOptions = [{ groupName: 'Collections', groupId: 0 }, nogroup, ...respWithoutNogroup];
            setCollectionOption(allCollectionOptions);
          }
        } catch (err) {
          console.error(err);
        }
      })();
    }
  }, [isJumpToProject]);

  useEffect(() => {
    setSelectProjectObj(null);
  }, [collection]);

  return (
    <>
      <Toast />
      <SdPageContainer>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center' }}>
          <AnalysisFilter
            onFiltersApply={handleFiltersApply}
            onFiltersClear={() => { }}
            setEditMode={setEditMode}
            editMode={editMode}
            repoGuid={project?.repoGuid}
            handleSearchResult={handleSearchResult}
            getSearchedValue={handleSearchedData}
            searchedDataByUSer={searchedDataByUSer}
            handleCloseSearch={handleCloseSearchBtn}
            setShowJsonPayload={setShowJsonPayload}
            setFilteredBy={setFilteredBy}
            filteredBy={filteredBy}
            searchByProvider={searchByProvider}
            setSearchByProvider={setSearchByProvider}
            isProviderSearchAdd={isProviderSearchAdd}
            setIsProviderSearchAdd={setIsProviderSearchAdd}
            // aiSearchCapabilities={aiSearchCapabilities}
            objectConfigList={objectConfigList}
            setProviderDynamicSchema={setProviderDynamicSchema}
            aiLinkConfigProvider={aiLinkConfigProvider}
            aiLinkBucketName={aiLinkBucketName}
            storeDynamicSchema={storeDynamicSchema}
            setStoreDynamicSchema={setStoreDynamicSchema}
            providerDynamicSchema={providerDynamicSchema}
            getModes={getModes}
          />
        </Box>

        <Box
          sx={{
            display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center', margin: '20px 0px'
          }}
        >
          <Box
            sx={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '60%'
            }}
          >
            <IconButton
              sx={{ color: 'text.secondary' }}
              onClick={handleHomeFolder}
            >
              <HomeOutlined />
            </IconButton>
            {activeSearch?.length > 0 && (
            <Tooltip title="Jump to previous search">
              <span>
                <IconButton
                  sx={{ color: 'text.secondary' }}
                  onClick={() => { setSearchedDataByUser(activeSearch); setActiveSearch(''); getSearchedFolders(activeSearch, paginationModel?.pageSize, paginationModel?.page * paginationModel?.pageSize); }}
                >
                  <UndoIcon />
                </IconButton>
              </span>
            </Tooltip>
            )}
            <IconButton
              sx={{ color: 'text.secondary' }}
              onClick={() => { if (activeSearch?.length && pathParts?.length === 1) { setSearchedDataByUser(activeSearch); setActiveSearch(''); getSearchedFolders(activeSearch, paginationModel?.pageSize, paginationModel?.page * paginationModel?.pageSize); } else { handleUpFolder(); } }}
            >
              <ArrowUpwardRounded />
            </IconButton>
            <IconButton
              sx={{ color: 'text.secondary' }}
              onClick={handleRefreshFolder}
            >
              <ReplayOutlined />
            </IconButton>

            <Box
              sx={{
                width: '100%'
              }}
            >
              <Box ref={anchorRef}>
                <TextField
                  fullWidth
                  // focused={!searchedDataByUSer?.length}
                  value={displayedPath}
                  disabled={searchedDataByUSer?.length > 0 || isAdvanceSearchApplied}
                  onChange={(event) => setDisplayedPath(event.target.value)}
                  InputProps={{
                    sx: {
                      height: '42px',
                      '& input::placeholder': {
                        fontSize: '16px',
                        fontWeight: '400'
                      }
                    },
                    endAdornment:
                      (
                        <Box display="flex">
                          <IconButton
                            sx={{ p: 0 }}
                            onClick={(e) => {
                              e.preventDefault();
                              handleGoPath(displayedPath);
                            }}
                            disabled={searchedDataByUSer?.length > 0 || isAdvanceSearchApplied}
                          >
                            <ArrowCircleRightSharpIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                          </IconButton>
                          {isBookmarked ? (
                            <IconButton onClick={() => handleOpenDeleteBookmarkDialog()} disabled={searchedDataByUSer?.length > 0 || isAdvanceSearchApplied}>
                              <StarIcon fontSize="small" color="primary" />
                            </IconButton>
                          ) : (
                            <IconButton onClick={() => saveNewFilter()} disabled={searchedDataByUSer?.length > 0 || isAdvanceSearchApplied}>
                              <StarBorderIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                            </IconButton>
                          )}
                          <IconButton onClick={() => { if ((searchBrowse?.length > 0 || savedBookmarkList?.length > 0)) { handleMenuOpen(); } }} sx={{ p: 0 }} disabled={searchedDataByUSer?.length > 0 || isAdvanceSearchApplied}>
                            <ChevronDown fontSize="small" sx={{ color: 'text.secondary' }} />
                          </IconButton>
                        </Box>
                      )
                  }}
                />
              </Box>
              <Menu
                anchorEl={anchorRef.current}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'center'
                }}
                open={open && (searchBrowse?.length > 0 || savedBookmarkList?.length > 0)}
                onClose={handleMenuClose}
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'center'
                }}
                sx={{ '& .MuiPaper-root': { width: 'fit-content', minWidth: anchorRef?.current?.clientWidth, maxHeight: '300px' }, paddingTop: '0px !important' }}
              >
                <Box>
                  {searchBrowse?.length > 0 && (
                    <ListSubheader sx={{
                      opacity: 1,
                      color: 'rgba(126, 127, 134, 0.85)',
                      lineHeight: '30px',
                      fontSize: '12px',
                      backgroundColor: '#1E212A',
                    }}
                    >
                      Browse History
                    </ListSubheader>
                  )}
                  {searchBrowse?.map((option) => (
                    <MenuItem
                      key={option} value={option} selected={option === displayedPath && (savedBookmarkList?.every((e) => e?.browsePath !== displayedPath)) && searchBrowse?.includes(displayedPath)}
                      onClick={() => {
                        handleGoPath(option);
                        setDisplayedPath(option);
                        handleMenuClose();
                      }}
                      sx={{ paddingLeft: '30px' }}
                    >
                      {option}
                    </MenuItem>
                  ))}
                </Box>
                <Box>
                  {savedBookmarkList?.length > 0 && (
                    <ListSubheader sx={{
                      opacity: 1,
                      color: 'rgba(126, 127, 134, 0.85)',
                      lineHeight: '30px',
                      fontSize: '12px',
                      backgroundColor: '#1E212A',
                    }}
                    >
                      Bookmarks
                    </ListSubheader>
                  )}
                  {savedBookmarkList?.map((option) => (
                    <MenuItem
                      key={option} value={option} selected={option?.browsePath === displayedPath && savedBookmarkList?.some((e) => e?.browsePath === displayedPath)}
                      onClick={() => {
                        // setBookmarked(true);
                        handleGoPath(option?.browsePath);
                        setDisplayedPath(option?.browsePath);
                        setSelectedBookmark(option);
                        handleMenuClose();
                      }}
                      sx={{ paddingLeft: '30px' }}
                    >
                      {option?.browsePath}
                    </MenuItem>
                  ))}
                </Box>
              </Menu>
            </Box>
            <Tooltip title="Show Browse JSON">
              <span style={{ marginLeft: '10px' }}>
                <Button size="medium" sx={{ width: '50px', minWidth: '50px' }} onClick={() => setShowJsonPayload('browse')} variant="outlined"><GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} /></Button>
              </span>
            </Tooltip>
          </Box>
          <Box display="flex" justifyContent="space-between" gap="10px">
            {
              !['Remote Target to FS', 'Remote Source to Remote Target']?.includes(project?.projectFlowDescription) && (
              <Button
                startIcon={<Retrieve viewBox="0 0 19 19" sx={{ height: '24px', width: '24px', ...(checkedValue?.length === 0 && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } }) }} />}
                size="large"
                onClick={() => {
                  if (checkedValue?.some((e) => e?.isDir === true) && checkedValue?.some((e) => e?.isDir === false)) {
                    setRetrieveWarningDialog(true);
                  } else {
                    setisRetrieveFileDialogOpen(true);
                  }
                }}
                disabled={checkedValue?.length === 0}
              >
                Retrieve
              </Button>
              )
            }
            <Button
              color="primary"
              onClick={handleActionMenuOpen}
              ref={actionMenuRef}
              size="large"
              endIcon={<ChevronDownIcon />}
              variant="outlined"
          // {...other}
              sx={{
                backgroundColor: 'rgba(86, 100, 210, 0.5)',
                borderRadius: '4px',
                border: 'none',
                minWidth: 150,
                '&:hover': {
                  backgroundColor: 'rgba(86, 100, 210, 0.5)',
                  border: 'none'
                },
                padding: '8px 10px',
                color: '#FFFFFF',
                display: 'flex',
                justifyContent: 'center',
                boxShadow: '0px 3px 1px -2px rgb(0 0 0 / 20%), 0px 2px 2px rgb(0 0 0 / 14%), 0px 1px 5px rgb(0 0 0 / 12%)'
              }}
            >
              ACTIONS
            </Button>
            <Menu
              anchorEl={actionMenuRef.current}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right'
              }}
              open={OpenActionMenu}
              onClose={handleActionMenuClose}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right'
              }}
              sx={{ '& .MuiPaper-root': { width: actionMenuRef?.current?.clientWidth, minWidth: '230px' } }}
            >
              {project?.projectPrefix === 'Store' && (
                <>
                  <MenuItem
                    sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px' }}
                    disabled={isUploadDownloadOngoing}
                    onClick={() => { setOpenUploadFilesDialog('upload'); setType('upload'); handleActionMenuClose(); }}
                  >
                    <FileUploadOutlined sx={{ color: !isUploadDownloadOngoing && '#7B61FF' }} />
                    Upload via S3
                  </MenuItem>
                  <MenuItem
                    sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px' }}
                    disabled={checkedValue?.length === 0 || !checkedValue.some((item) => !item?.isDir) || isUploadDownloadOngoing}
                    onClick={() => {
                      if (checkedValue?.some((item) => item?.isDir)) {
                        setUploadFileDialogue(true);
                      } else {
                        setOpenUploadFilesDialog('download'); setType('download');
                      }
                      handleActionMenuClose();
                    }}
                  >
                    <FileDownloadOutlined sx={{ color: (checkedValue?.length !== 0 && checkedValue.some((item) => !item?.isDir) && !isUploadDownloadOngoing) && '#7B61FF' }} />
                    Download via S3
                  </MenuItem>
                </>
              )}
              <MenuItem
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px' }} disabled={checkedValue?.length !== 1}
                onClick={() => { getSizeAndCount(); setIsCostAnalysis(true); handleActionMenuClose(); }}
              >
                <MonetizationOnIcon sx={{ height: '24px', width: '24px', color: checkedValue?.length === 1 && '#7B61FF' }} />
                Submit for Cost Analysis
              </MenuItem>
              <MenuItem
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px' }} disabled={checkedValue?.length === 0}
                onClick={handleMetadata}
              >
                <LocalOfferIcon viewBox="0 0 24 24" sx={{ height: '24px', width: '24px', color: checkedValue?.length > 0 && '#7B61FF' }} />
                Add Metadata
              </MenuItem>
              <MenuItem
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px' }} disabled={((filteredBy === 'filter' ? !searchedDataByUSer?.length : !searchedDataByTag?.length) && browseFiles?.length >= 0) || ((searchedFiles?.length >= 0) && !checkedValue?.length)}
                onClick={handleReveal}
              >
                <Reveal
                  viewBox="0 0 24 24"
                  sx={{
                    height: '24px',
                    width: '24px',
                    ...(((!searchedDataByUSer?.length && browseFiles?.length >= 0) || (searchedFiles?.length >= 0 && !checkedValue?.length)) && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } })
                  }}
                />
                Reveal File
              </MenuItem>
              <MenuItem
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px' }}
                disabled={(searchedDataByUSer?.length && searchedFiles?.length >= 0) || (browseFiles?.length <= 0) || (browseFiles?.length && !checkedValue?.length)}
                onClick={() => {
                  handleActionMenuClose();
                  if (rowSelectionModel?.length > 50) {
                    handleOpenCatalogLimitDialog();
                  } else {
                    handleOpenDeleteCatalogDialog();
                  }
                }}
              >
                <MarkFile sx={{ ...(((searchedDataByUSer?.length && searchedFiles?.length === 1) || (browseFiles?.length <= 0) || (browseFiles?.length && !checkedValue?.length)) && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } }) }} />
                Delete Catalog
              </MenuItem>
              {/* <MenuItem
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px' }} disabled={!checkedValue?.length}
                onClick={() => {
                  // if (checkedValue?.filter((item) => item?.isDir)?.length === 1) {
                  setMetaTriggerDialog(true);
                  // } else {
                  // setTriggerInfoModelOpen(true);
                  // }
                }}
              >
                <TriggerActionIcons sx={{ height: '24px', width: '24px', color: checkedValue?.length > 0 ? '#7B61FF' : 'inherit' }} />
                Trigger Action
              </MenuItem> */}
            </Menu>

            {/* <Tooltip title={checkedValue?.length !== 0 ? 'Metadata' : ''}>
              <span>
                <Button
                  variant="outlined"
                  startIcon={(
                    <LocalOfferIcon
                      viewBox="0 0 24 24"
                      sx={{
                        height: '24px',
                        width: '24px'
                      }}
                    />
                  )}
                  size="large"
                  sx={{
                    height: '24px',
                    width: '24px',
                    ...(((!searchedDataByUSer?.length && browseFiles?.length >= 0) || (searchedFiles?.length >= 0 && !checkedValue?.length)) && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } })
                  }}
                />
              </span>
            </Tooltip> */}
            <Tooltip title="Trigger Action">
              <Button
                sx={{ '& .MuiButton-startIcon': { mr: '4px', ml: '0px', mt: 'auto' } }}
                startIcon={<TriggerActionIcons sx={{ height: '24px', width: '24px', color: checkedValue?.length > 0 ? '#7B61FF' : 'inherit' }} />}
                disabled={!checkedValue?.length}
                variant="outlined"
                onClick={() => {
                  // if (checkedValue?.filter((item) => item?.isDir)?.length === 1) {
                  setMetaTriggerDialog(true);
                  // } else {
                  // setTriggerInfoModelOpen(true);
                  // }
                }}
              />
            </Tooltip>

            <Tooltip title="Reveal">
              <Button
                variant="outlined" startIcon={<AIActions sx={{ ...((checkedValue?.length !== 1 || checkedValue[0]?.isDir) && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } }) }} />} size="large"
                sx={{ '& .MuiButton-startIcon': { marginRight: '0px' } }}
                disabled={checkedValue?.length !== 1 || checkedValue.some((item) => item?.isDir)}
                onClick={() => setIsJumpToProject(true)}
              />
            </Tooltip>

            <Tooltip title={`Reveal in ${selectedJumpToProjectName} project`}>
              <Button
                variant="outlined" startIcon={<AIJump sx={{ ...((checkedValue?.length > 0 && checkedValue.every((item) => !item?.isDir && selectedProjectObj !== null)) ? { color: '#7B61FF' } : { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } }) }} />} size="large"
                sx={{ '& .MuiButton-startIcon': { marginRight: '0px' } }}
                disabled={checkedValue?.length === 0 || checkedValue.every((item) => item?.isDir) || selectedProjectObj === null}
                onClick={() => {
                  localStorage.setItem('lastJumpToProjectID', selectedJumpToProject);
                  localStorage.setItem('lastJumpToProjectRepoID', selectedJumpToProjectRepoGuid);
                  localStorage.setItem('lastJumpToProjectName', selectedJumpToProjectName);
                  // if (searchedDataByUSer?.length > 0) {
                  // localStorage.setItem('searchedAdvanceCatalogText', searchedDataByUSer);
                  // }
                  const targetUrl = `/dashboard/projects/${selectedJumpToProject}/browse&searchMetadata?path=&filename=`;
                  localStorage.setItem('displayRecords', JSON.stringify({ [selectedJumpToProject]: [...checkedValue] }));
                  // localStorage.setItem('displayedPath', checkedValue[0]?.sourcePath);
                  window.open(targetUrl, '_blank');
                  setIsJumpToProject(false);
                  setRowSelectionModel([]);
                  setCheckedValue([]);
                }}
              />
            </Tooltip>

            {/* <Tooltip title="AI Options">
              <Button
                variant="outlined" startIcon={<AIActions />} size="large"
                sx={{ '& .MuiButton-startIcon': { marginRight: '0px' } }}
                ref={aiOptionRef}
                onClick={handleAIOptionOpen}
              />
            </Tooltip> */}
            {/* </Tooltip> */}
            {/* <Menu
              anchorEl={aiOptionRef.current}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              open={aiOptionOpen}
              onClose={handleAIOptionClose}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              sx={{ '& .MuiPaper-root': { width: '160px', maxHeight: '300px' } }}
            > */}
            {/* {['aireveal'].some((item) => getModes?.includes(item)) && (
              <MenuItem
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px' }}
                disabled={(checkedValue?.length !== 1 || checkedValue[0]?.isDir || isDisabledFromProviderDetails(checkedValue[0]?.providerDetails))}
                onClick={() => {
                  const providerDetails: any = checkedValue[0]?.providerDetails;
                  Object.entries(providerDetails || {}).forEach(([_, providerData], index) => {
                    const data = providerData as any;
                    if (data?.providerUiLink) {
                      window.open(data?.providerUiLink, '_blank');
                    }
                  });
                }}
              >
                <AIReveal sx={{ ...((checkedValue?.length !== 1 || checkedValue[0]?.isDir || isDisabledFromProviderDetails(checkedValue[0]?.providerDetails)) && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } }) }} />
                AI Reveal
              </MenuItem>
              )} */}

            {/* <MenuItem
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px' }}
                disabled={(checkedValue?.length !== 1 || checkedValue[0]?.isDir || !checkedValue[0]?.providerDetails?.box?.embedURL?.length)}
                onClick={() => {
                  setIsOpenAIWidget(true);
                  const data = checkedValue[0]?.providerDetails;
                  setAIWidgetData(data);
                }}
              >
                <AIWidget sx={{ ...((checkedValue?.length !== 1 || checkedValue[0]?.isDir || !checkedValue[0]?.providerDetails?.box?.embedURL?.length) && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } }) }} />
                AI Widget
              </MenuItem>
            </Menu> */}

            <Tooltip title="Flag Options">
              <Button
                variant="outlined"
                startIcon={<FlagBrowse />}
                size="large"
                sx={{
                  '& .MuiButton-startIcon': {
                    marginRight: '0px'
                  }
                }}
                ref={flagRef}
                onClick={handleFlagOpen}
              />
            </Tooltip>
            {/* </Tooltip> */}
            <Menu
              anchorEl={flagRef.current}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right'
              }}
              open={flagOpen}
              onClose={handleFlagClose}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right'
              }}
              sx={{ '& .MuiPaper-root': { width: '230px', maxHeight: '300px' } }}
            >
              <MenuItem
                disabled={checkedValue?.length === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => {
                  handleFlagOptions('flag');
                  setRowSelectionModel([]);
                }}
              >

                <FlagColumnIcon
                  sx={{
                    'svg path': { fill: checkedValue?.length === 0 && 'gray', stroke: checkedValue?.length === 0 && 'gray' }, marginRight: '8px'
                  }}
                />
                Flag Selected
              </MenuItem>

              <MenuItem
                disabled={checkedValue?.length === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => {
                  handleFlagOptions('unflagSelected');
                  setRowSelectionModel([]);
                }}
              >

                <FlagFalse
                  sx={{
                    'svg path': { fill: checkedValue?.length === 0 && 'gray', stroke: checkedValue?.length === 0 && 'gray' }, marginRight: '8px'
                  }}
                />
                Unflag Selected
              </MenuItem>

              <MenuItem
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => {
                  handleFlagClose();
                  handleOpenUnflagAllDialog();
                }}
              >
                <FlagFalse
                  sx={{
                    'svg path': { fill: rowSelectionModel?.length === 0 && 'gray', stroke: rowSelectionModel?.length === 0 && 'gray' }, marginRight: '8px'
                  }}
                />
                Unflag All
              </MenuItem>

              {/* <MenuItem
                disabled={browseFiles.length === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => {
                  setExportDialog({ show: true, option: 'exportAll' });
                }}
              >
                <ExportAllIcon sx={{ color: '#ffffffb3', marginRight: '8px' }} />
                Export All to CSV
              </MenuItem> */}

              <MenuItem
                disabled={browseFiles.length === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => {
                  setExportDialog({ show: true, option: 'exportFlagged' });
                }}
              >
                <ExportFlaggedIcon sx={{ color: '#ffffffb3', marginRight: '8px' }} />
                Export Flagged to CSV
              </MenuItem>

              <MenuItem
                disabled={browseFiles.length === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => setExportDialog({ show: true, option: 'exportUnflagged' })}
              >
                <ExportFlaggedIcon sx={{ color: '#ffffffb3', marginRight: '8px' }} />
                Export Unflagged to CSV
              </MenuItem>

              <MenuItem
                // disabled={rowSelectionModel?.length === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => { setOpenExportRestore(true); setExportType('Retrieve'); }}
              >
                <RetrieveIcon sx={{ marginRight: '8px' }} />
                Retrieve Flagged
              </MenuItem>

              <MenuItem
                // disabled={rowSelectionModel?.length === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => { setOpenExportRestore(true); setExportType('Store'); }}
              >
                <StoreIcon sx={{ marginRight: '8px' }} />
                Store Flagged
              </MenuItem>
            </Menu>
          </Box>
        </Box>
        <Box sx={{ height: '100%', width: '100%', '& .MuiDataGrid-pinnedColumnHeaders': { borderRight: '1px solid #2A2F3C', boxShadow: '2px 0px 4px 0px #000000CC !important' } }}>
          <SdTable
            apiRef={apiRef}
            loading={loading}
            columns={columns}
            getRowClassName={getRowClassName}
            keepNonExistentRowsSelected
            rows={(searchedFiles?.length > 0 && (searchedDataByUSer?.length > 0 || isAdvanceSearchApplied || isTagSearchApplied)) ? searchedFiles : browseFiles}
            checkboxSelection
            headerColor={darkPrimary.dark}
            pinnedColumns={{ left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'flagIcon', 'fileIcon', 'file'] }}
            // rowUniqFieldName="file"
            rowUniqFieldName="uniqueId"
            density="compact"
            paginationMode="server"
            getRowId={(params) => `${params?.uniqueId}`}
            disableRowSelectionOnClick
            onRowClick={(params) => handleRowClick(params)}
            autoHeight={false}
            isRowSelectable={(params) => !nonMatchingRecords?.some((item) => item === params?.row?.id)}
            // apiRef={}
            onRowSelectionModelChange={(ids) => {
              setRowSelectionModel(ids);
              const selectedIDs = new Set(ids);
              const displayRecord = (searchedDataByUSer?.length > 0 || isAdvanceSearchApplied || isTagSearchApplied) ? searchedFiles : browseFiles;
              const selectedRows = displayRecord.filter((row) => selectedIDs.has(row?.uniqueId));
              setCheckedValue(selectedRows);
            }}
            rowSelectionModel={rowSelectionModel}
            paginationModel={paginationModel}
            rowCount={(searchedDataByUSer?.length > 0 || isAdvanceSearchApplied || isTagSearchApplied) ? searchedFileCount : browseFileCount}
            onPaginationModelChange={(e) => handlePaginationModelChange(e?.page, e?.pageSize)}
            sortingMode="server"
            sortModel={sortModel}
            onSortModelChange={(newSortModel) => handleSortModelChange(newSortModel)}
            onColumnResize={(newColumns) => handleColumnResize(newColumns)}
            onRowDoubleClick={(rowData) => handleFolderDirectory(rowData)}
            slots={{
              noRowsOverlay: customLicenseOverlay,
              footer: () => <CustomFooter />
            }}
          />
        </Box>
        {
          openExportRestore ? (
            <ExportTicketDialogs
              onClose={() => setOpenExportRestore(false)}
              open={openExportRestore}
              exportType={exportType}
              displayedPath={displayedPath}
              totalFlaggedRecord={totalFlaggedRecord}
              setOpenExportRestore={setOpenExportRestore}
              setRowSelectionModel={setRowSelectionModel}
            />
          ) : ''
        }
        {
          isRetrieveFileDialogOpen ? (
            <RetrieveFileDialog
              onClose={() => setisRetrieveFileDialogOpen(false)}
              open={isRetrieveFileDialogOpen}
              data={checkedValue}
              path={displayedPath}
              searchedData={searchedFiles}
              checkedValue={checkedValue}
              parent="browseSearchAdvance"
            />
          ) : ''
        }
        {IsInfoModalOpen && (
          <ViewJobDialogAdvance
            onClose={() => setIsInfoModalOpen(false)}
            open={IsInfoModalOpen}
            jobData={jobData}
            showSearch={false}
            IsInfoModalOpen={IsInfoModalOpen}
            getCheckedValueFullPath={getCheckedValueFullPath}
          />
        )}
        {IsOpenAIWidget && (
        <AiWidgetDialog
          open={IsOpenAIWidget}
          handleClose={() => setIsOpenAIWidget(false)}
          widgetData={getAIWidgetData}
        />
        )}
        <ConfirmationDialog
          message="Please select single file to reveal."
          onCancel={handleCloseRevealDialog}
          onConfirm={handleCloseRevealDialog}
          open={revealDialogOpen}
          cancelText=""
          confirmText="Ok"
          cancelBtnColor=""
          cancelVariant=""
          confirmBtncolor="success"
          confirmVariant="contained"
          title="Warning"
          variant="warning"
        />

        <ConfirmationDialog
          message="Please wait until the job indexer has finished calculating statistics."
          onCancel={handleCloseInfoReindexing}
          onConfirm={handleCloseInfoReindexing}
          open={infoReindexingOpen}
          cancelText=""
          confirmText="Ok"
          cancelBtnColor=""
          cancelVariant=""
          confirmBtncolor="primary"
          confirmVariant="contained"
          title="Info"
          variant="info"
        />

        {/* is Applicable confirmation */}
        <ConfirmationDialog
          disableEscapeKeyDown={disableEscapeKeyDown}
          message=""
          maxWidth="sm"
          onCancel={() => { handleCloseApplicable(); setClose(false); }}
          onConfirm={() => {
            if (!(appliedMetadata?.some((e) => (!['colorLabel']?.includes(e?.fieldType) && e?.required && !(Array.isArray(e?.defaultValue) ? e?.defaultValue?.length : e?.defaultValue?.toString()?.length))))) {
              applyMetadata();
              handleCloseApplicable();
              handleCloseApplyMetadataTemplate();
              setClose(false);
            }
          }}
          open={applicableOpen}
          confirmText="Yes"
          cancelText="No"
          cancelBtnColor="error"
          cancelVariant="contained"
          confirmBtncolor="success"
          confirmVariant="contained"
          title="Warning"
          variant="warning"
          isCancelIcon={false}
          extensionField={(
            <span>
              Some calculated fields may not be applicable as one or more user-defined metadata fields are missing in the selected file/folder.
              <Typography sx={{ mt: 1 }}>
                {checkedValue.length > 1 ? 'Do you want to proceed with multiple catalog?' : 'Do you want to proceed?'}
              </Typography>
              {
              notApplicableMetadataFields.length > 0
             && (
             <Box>

               <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', my: 2 }}>
                 <Typography variant="body2" sx={{ textAlign: 'center', display: 'flex', gap: '5px', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} onClick={() => setClose(!isClose)}>
                   <span style={{ color: darkPrimary.main, }}> Show Details</span>
                   {
                      isClose
                        ? <KeyboardArrowDownIcon />

                        : <KeyboardArrowUpIcon />

                    }

                 </Typography>
               </Box>

               {
                  !isClose
                    ? (

                      <Box sx={{ border: '1px solid gray', borderRadius: '5px', p: 2, maxHeight: '300px', overflowY: 'scroll' }}>
                        {
                          notApplicableMetadataFields.map((elem: any) => (
                            <Box>

                              <Typography variant="body1" sx={{ color: darkWarning.main, mb: 1 }}>{elem?.name}</Typography>

                              {

                                elem?.data.map((d: any) => (
                                  <>

                                    <Box sx={{ display: 'flex', width: '100%' }}>
                                      <Typography variant="body2" sx={{ width: '50%' }}>{d?.metadataField}</Typography>
                                      <Typography variant="body2" sx={{ width: '50%' }}>{d?.metadataTemplate}</Typography>

                                    </Box>
                                    <Divider sx={{ my: 1 }} />
                                  </>
                                ))

                              }

                            </Box>
                          ))

                        }

                      </Box>
                    )
                    : ''
                }
             </Box>
             )
}
            </span>

          )}

        />

        <ConfirmationDialog
          disableEscapeKeyDown={disableEscapeKeyDown}
          message=""
          maxWidth="lg"
          onCancel={() => { handleCloseApplyMetadataTemplate(); if (!rowSelectionModel?.length) { setCheckedValue([]); } }}
          onConfirm={() => {
            if (appliedMetadata?.length > 0 && !(appliedMetadata?.some((e) => (!['colorLabel']?.includes(e?.fieldType) && e?.required && !(Array.isArray(e?.defaultValue) ? e?.defaultValue?.length : e?.defaultValue?.toString()?.length))))) {
              handleOpenApplicable();
            }
          }}
          open={applyMetadataTemplateOpen}
          cancelText="Cancel"
          confirmText="Apply"
          cancelBtnColor="primary"
          cancelVariant="text"
          confirmBtncolor="primary"
          confirmVariant="contained"
          title=""
          isCancelIcon={false}
          additionalBtnText="Json"
          handleAdditionalBtn={() => setShowJsonPayload('metadata-apply')}
          extensionField={(
            <>
              <Box display="flex" sx={{ height: '56px', backgroundColor: '#363089', mb: 2, borderRadius: '6px', alignItems: 'center', px: 2 }} justifyContent="space-between">
                <Box display="flex" gap="10px" alignItems="center">
                  <Typography sx={{ my: '10px' }}>Apply Template</Typography>
                </Box>
                <Box display="flex" alignItems="center">
                  {
                    templateList?.length > 1
                    && (
                      <Box display="flex" alignItems="center" gap="8px">
                        <Typography variant="body2">Select Template </Typography>
                        <Box width="inherit">
                          <AutocompleteField
                            placeholder="Select metadata from the list"
                            getOptionDisabled={(e: any) => parentTemplates.includes(e?.templateName)}
                            options={templateList}
                            style={{ width: '345px', height: '36px', minHeight: '36px', marginRight: '18px' }}
                            groupBy={(e: any) => e.templateType}
                            getOptionLabel={(option: any) => option?.templateName}
                            renderGroup={(params: any) => (
                              <>
                                <Typography sx={{ color: '#a3a0a0', p: '8px 16px 4px', fontSize: '13px', fontWeight: 400 }}>{params?.group === 'metadata' ? 'Metadata Templates' : 'Calculated Fields'}</Typography>
                                {params.children}
                              </>
                            )}
                            value={selectedTemplate || null}
                            onChange={(e, val: any) => {
                              setSelectedTemplate(val);
                            }}
                            renderOption={(props, option: any) => (
                              <Tooltip
                                disableInteractive placement="bottom-start" title={parentTemplates?.includes(option?.templateName) ? 'Already inherited from parent path' : ''}
                              >
                                <Box sx={{ width: '100%' }}>
                                  <li
                                    {...props}
                                    style={{
                                      pointerEvents: parentTemplates.includes(option?.templateName) ? 'none' : 'auto',
                                      paddingLeft: '30px'
                                    }}
                                  >
                                    {option?.templateName}
                                  </li>
                                </Box>
                              </Tooltip>
                            )}
                            isOptionEqualToValue={(option: any, value: any) => option?._id === value?._id}
                          />

                        </Box>
                      </Box>
                    )
                  }
                  <IconButton sx={{ p: '0px', cursor: 'pointer' }} onClick={handleCloseApplyMetadataTemplate}>
                    <Close />
                  </IconButton>
                </Box>
              </Box>
              {templateList?.length > 0 ? (
                <Box>
                  {selectedTemplate
                    ? (
                      <MetadataFieldPreview
                        templateName={selectedTemplate?.templateName}
                        templateType={selectedTemplate?.templateType}
                        metadataFields={selectedTemplate?.templateType === 'calculatedFields' ? calculatedFields : metadataFields}
                        setAppliedMetadata={setAppliedMetadata}
                        setDisableEscapeKeyDown={(e: any) => setDisableEscapeKeyDown(e)}
                        loadMetadata={(loadMetadata || templateList === null)}
                        setLoadMetadata={setLoadMetadata}
                        applicable={applicable || {}}
                      />
                    ) : (
                      <Box sx={{ display: 'flex', height: '200px', alignItems: 'center', border: '1px solid #7030A0', borderRadius: '6px', backgroundColor: 'rgba(30,33,52,0.5)', pb: 3, justifyContent: 'center', color: 'silver' }}>
                        <Typography variant="subtitle1">
                          {templateList?.some((e) => !parentTemplates?.includes(e?.templateName)) ? 'No Template is selected' : 'Templates are already applied to parent'}
                        </Typography>
                      </Box>
                    )}
                </Box>
              ) : (
                <Box sx={{ display: 'flex', height: '200px', alignItems: 'center', border: '1px solid #7030A0', borderRadius: '6px', backgroundColor: 'rgba(30,33,52,0.5)', pb: 3, justifyContent: 'center', color: 'silver' }}>
                  <Typography variant="subtitle1">
                    No Templates Available
                  </Typography>
                </Box>
              )}
            </>
          )}
        />

        {
          appliedMetadataView
          && (
            <AppliedMetadataView
              key={selectedCatalog?.id}
              target={flagRef?.current}
              open={appliedMetadataView}
              handleClose={handleClose}
              catalogDetail={selectedCatalog}
              repoGuid={project?.repoGuid}
              showApplyMetadata={() => { if (!rowSelectionModel?.length) { setCheckedValue([selectedCatalog]); } handleOpenApplyMetadataTemplate(); }}
              isReload={reload}
              getInheritedPath={getInheritedPath}
              getAlExportData={getAlExportData}
              getAlProxyData={getAlProxyData}
            />
          )
        }
        {
          isDialogOpen && (
            <MetadataFieldSelection
              isDialogOpen={isDialogOpen}
              handleClose={() => { setIsDialogOpen(false); setIsButtonPressed(false); }}
              appliedFields={appliedFields}
              setAppliedFields={setAppliedFields}
              handleToastOpen={handleToastOpen}
              savedViews={savedViews}
              setSavedViews={(e: []) => setSavedViews(e)}
              selectedView={selectedView}
              setSelectedView={setSelectedView}
              setNativeFields={setNativeFields}
              repoGuid={project?.repoGuid}
              isFrameIoOptionsEnable={isFrameIoOptionsEnable}
              allMetaFields={allMetaFields}
              isMetaFieldsLoading={isMetaFieldsLoading}
              setTempLoad={setTempLoad}
              applyFieldsToPath={applyFieldsToPath}
              saveColumnView={saveColumnView}
            />
          )
        }
      </SdPageContainer>

      <ConfirmationDialog
        message="Save currently active columns"
        onCancel={() => {
          setSaveColumnViewDialog(false);
          setViewDetail({
            name: '',
            description: '',
          });
          setSaveClicked(false);
        }}
        disabled={false}
        onConfirm={() => {
          setSaveClicked(true);
          if (viewDetail?.name?.length > 0 && !(savedViews?.some((e) => e?.name === viewDetail?.name))) {
            handleSaveColumnView();
          }
        }}
        open={saveColumnViewDialog}
        cancelText="Cancel"
        confirmText="Confirm"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Save Column View"
        extensionField={(
          <Box sx={{
            width: '530px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '22px',
            mt: 2.5
          }}
          >
            <FormControlLabel
              label="Name: "
              labelPlacement="start"
              sx={{
                ml: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexDirection: 'row-reverse',
              }}
              control={(
                <FormControl sx={{ flexGrow: 1, ml: '70px' }} variant="outlined">
                  <SdInput
                    autoFocus
                    variant="outlined"
                    placeholder="Enter a unique column view name"
                    value={viewDetail?.name}
                    onChange={(e) => setViewDetail({ ...viewDetail, name: e.target.value })}
                    size="small"
                    error={isSavedClicked && (!viewDetail?.name?.length || (savedViews?.some((e) => e?.name === viewDetail?.name)))}
                    helperText={isSavedClicked && ((!viewDetail?.name?.length && 'This field is required')
                    || ((savedViews?.some((e) => e?.name === viewDetail?.name)) && 'Name already exist')
                    )}
                  />
                </FormControl>
              )}
            />
            <FormControlLabel
              label="Description: "
              labelPlacement="start"
              sx={{
                ml: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexDirection: 'row-reverse',
              }}
              control={(
                <FormControl sx={{ flexGrow: 1, ml: '32px' }} variant="outlined">
                  <SdInput
                    autoFocus={false}
                    variant="outlined"
                    placeholder="Add a description here"
                    value={viewDetail?.description}
                    onChange={(e) => setViewDetail({ ...viewDetail, description: e.target.value })}
                    size="small"
                    // error={isSavedClicked && !viewDetail?.description?.length}
                    // helperText={isSavedClicked && !viewDetail?.description?.length && 'This field is required'}
                  />
                </FormControl>
              )}
            />
          </Box>
        )}
      />

      <ConfirmationDialog
        message="Are you sure you want to delete selected column view?"
        onCancel={() => setDeleteViewName('')}
        onConfirm={() => {
          handleDeleteView(deleteViewName);
          setDeleteViewName('');
        }}
        open={Boolean(deleteViewName?.length)}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      {/* Bookmark removal dialog */}
      <ConfirmationDialog
        message={`Are you sure you want to remove bookmark for ${selectedBookmark?.browsePath}.`}
        onCancel={handleCloseDeleteBookmarkDialog}
        onConfirm={() => {
          deleteSearchData();
          handleCloseDeleteBookmarkDialog();
        }}
        open={isDeleteBookmarkDialog}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      {/* Unflag All records */}
      <ConfirmationDialog
        message="Are you sure you want to unflag all items?"
        onConfirm={() => {
          handleFlagOptions('unflagAll');
          handleCloseUnflagAll();
          setRowSelectionModel([]);
          setCheckedValue([]);
        }}
        onCancel={handleCloseUnflagAll}
        open={isUnflagAllDialogOpen}
        confirmText="Yes"
        confirmBtncolor="success"
        cancelText="No"
        cancelVariant="contained"
        cancelBtnColor="error"
        title="Warning"
        variant="warning"
      />

      {/* Mark selected files for deletion dialog */}
      <ConfirmationDialog
        message="Are you sure you want mark selected file(s) for deletion?\n
        Note: The data will not be deleted. It will only delete the file from the catalog so it gets picked up from the next job run."
        onCancel={handleCloseDeleteCatalogDialog}
        onConfirm={() => handleMarkFile()}
        open={isDeleteCatalogDialog}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      {/* Max 10 entries for catalog deletion dialog */}
      <ConfirmationDialog
        message="You can only select a max of 10 entries for catalog deletion."
        onConfirm={handleCloseCatalogLimitDialog}
        onCancel={handleCloseCatalogLimitDialog}
        open={isCatalogLimitDialog}
        confirmText="Ok"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      {/* Export Confirmation Dialog */}
      <ConfirmationDialog
        title="Warning"
        variant="warning"
        message=""
        open={exportDialog.show}
        onConfirm={() => { setExportDialog({ show: false, option: '' }); handleFlagOptions(exportDialog.option); setRowSelectionModel([]); }}
        onCancel={() => setExportDialog({ show: false, option: '' })}
        confirmText="Yes"
        confirmBtncolor="success"
        confirmVariant="contained"
        cancelText="No"
        cancelBtnColor="error"
        cancelVariant="contained"
        extensionField={(
          <Box>
            <Typography color="textPrimary" variant="body1" mb="10px">{`Total ${totalFlaggedRecord} flagged files/folders.`}</Typography>
            <Typography color="textPrimary" variant="body1">Selected export may take longer and will be added to queue which is accessible under 'Queued Tasks'. Do you want to continue?</Typography>
          </Box>
        )}
      />
      <ConfirmationDialog
        title="Warning"
        variant="warning"
        // message="Currently, we don't support submitting files and folders in the same request. You must either select folders or files."
        message="Folders can't be added for download. Please select files only."
        open={uploadFileDialogue}
        onCancel={() => setUploadFileDialogue(false)}
        onConfirm={() => setUploadFileDialogue(false)}
        confirmText="Ok"
        confirmBtncolor="primary"
        confirmVariant="contained"
      />
      {/* Warning dialog to prevent if both files and folders are selected for restore */}
      <ConfirmationDialog
        title="Warning"
        variant="warning"
        // message="Currently, we don't support submitting files and folders in the same request. You must either select folders or files."
        message="Please ensure that either files or folders are selected for retrieve, not both."
        open={retrieveWarningDialog}
        onConfirm={() => setRetrieveWarningDialog(false)}
        onCancel={() => setRetrieveWarningDialog(false)}
        confirmText="Ok"
        confirmBtncolor="primary"
        confirmVariant="contained"
      />

      {!!showJsonPyload?.length && (
      <SdShowJsonDialog
        open={showJsonPyload?.length > 0}
        handleClose={() => { setShowJsonPayload(''); setJsonAdvanceFilterPayload({ data: {}, condition: '' }); setMetaDataFieldJSON([]); }}
        data={[
          ...(['browse', 'search', 'advance'].includes(showJsonPyload) ? [{
            jsonData: getJsonPayload(showJsonPyload),
            url: showJsonPyload === 'browse' ? '/catalogs/browse' : showJsonPyload === 'search' ? '/catalogs/search' : filteredBy === 'filters' ? '/catalogs/search/advance' : '/tags/search',
            swaggerLink: showJsonPyload === 'search'
              ? '/catalogs/postCatalogsSearch' : showJsonPyload === 'advance' ? '/catalogs/postCatalogsSearchAdvance'
                : '/catalogs/postCatalogsBrowse'
          }] : []),
          ...(['metadata-apply'].includes(showJsonPyload) ? [{
            jsonData: getMetaDataPayload(),
            url: '/catalogs/metadata/template',
          }] : [])
        ]}
        handleToastOpen={handleToastOpen}
      />
      )}

      {isCostAnalysis
        && (
          <SubmitCostAnalysis
            isCostAnalysis={isCostAnalysis}
            handleCostClose={() => { setIsCostAnalysis(false); setSelectedRowForCalc(null); }}
            projectName={project?.jobName}
            url=""
            path={checkedValue[0]?.fullPath}
            fileCount={Number(selectedRowForCalc?.filesCount) || 0}
            fileSize={Number((selectedRowForCalc?.totalSize || 0) / (1024 * 1024 * 1024))?.toFixed(2) || 0}
            isCost={false}
          />
        )}

      <UploadFileDialog
        open={openUploadFilesDialog?.length > 0}
        handleClose={() => { setOpenUploadFilesDialog(''); setCheckedValue([]); setRowSelectionModel([]); }}
        handleOpen={() => setOpenUploadFilesDialog('upload')}
        type={type}
        repoGuid={project?.repoGuid}
        displayedPath={displayedPath}
        browseData={type === 'upload' ? [] : checkedValue?.filter((item) => !item?.isDir)}
        handleRefreshFolder={handleRefreshFolder}
        setCurrentlyUploadedData={setCurrentlyUploadedData}
        setDialogType={setType}
        setIsUploadDownloadOngoing={setIsUploadDownloadOngoing}
      />

      {metaTriggerDialog && (
        <MetaTriggerDialog
          open={metaTriggerDialog}
          handleClose={() => setMetaTriggerDialog(false)}
          catalogIds={checkedValue?.map((item) => item)}
          handleToastOpen={handleToastOpen}
        />
      )}
      <ConfirmationDialog
        message=""
        maxWidth="md"
        onCancel={() => { setIsJumpToProject(false); setSelectProjectReveal('current'); setCollection('Collections'); }}
        onConfirm={() => {
          // localStorage.setItem('lastJumpToProjectID', selectedJumpToProject);
          // if (searchedDataByUSer?.length > 0) {
          // localStorage.setItem('searchedAdvanceCatalogText', searchedDataByUSer);
          // }
          // const targetUrl = `/dashboard/projects/${selectedJumpToProject}/browse&searchMetadata?path=&filename=`;
          // localStorage.setItem('displayRecords', JSON.stringify({ [selectedJumpToProject]: [...checkedValue] }));
          // localStorage.setItem('displayedPath', checkedValue[0]?.sourcePath);
          // window.open(targetUrl, '_blank');
          // setIsJumpToProject(false);
          // setRowSelectionModel([]);
        }}
        open={isJumpToProject}
        // cancelText="Cancel"
        // confirmText="Ok"
        // cancelBtnColor="error"
        // cancelVariant="contained"
        // confirmBtncolor="success"
        // confirmVariant="contained"
        title=""
        variant="info"
        extensionField={(
          <>
            <Box>
              <Typography key="customized-message-title" sx={{ fontSize: '1.1667rem', fontFamily: 'Inter,sans-serif', fontWeight: 600 }} color="textPrimary" variant="body1">
                Reveal
              </Typography>
              <Box sx={{ width: '100%', padding: '20px 0px', display: 'flex', gap: '20px' }}>
                <RadioGroup
                  name="filterby"
                  value={selectProjectReveal}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSelectProjectReveal(e?.target?.value)}
                  sx={{ display: 'contents' }}
                >
                  <Grid container direction="row" spacing={0}>
                    <Grid item xs={6} md={6} sx={{ display: 'flex' }}>
                      <FormControlLabel
                        label="Current Project" value="current" sx={{ fontWeight: '300' }}
                        control={(<Radio />)}
                      />
                      <FormControlLabel
                        label="Another Project" value="another" sx={{ fontWeight: '300' }}
                        control={(<Radio />)}
                      />
                    </Grid>
                  </Grid>
                </RadioGroup>
              </Box>
              <Box sx={{ width: '100%', padding: '20px 0px', display: 'flex', gap: '20px' }}>
                {/* {selectProjectReveal === 'another' && ( */}
                <Box>
                  <AutocompleteField
                                  // placeholder="Please select collection"
                    options={collectionOption || []}
                    disabled={selectProjectReveal !== 'another'}
                    getOptionLabel={(option: any) => (option?.groupName ? option?.groupName : option)}
                    isOptionEqualToValue={(option: any, value) => option?.groupName === value}
                    value={collection}
                    onChange={(e, newValue: any) => {
                      const temp = collectionOption?.find((ele) => ele?.groupName === newValue?.groupName)?.groupName;
                      setCollection(temp?.length ? temp : 'No Group');
                    }}
                    MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                    sx={{
                      '& .MuiInputBase-root .MuiOutlinedInput-input': {
                        height: '28px !important',
                        minHeight: '28px !important'
                      },
                      '& .MuiOutlinedInput-input': {
                        fontWeight: '400 !important',
                        fontSize: '14px !important'
                      },
                      width: '200px',
                    }}
                    renderOption={(props, option: any) => (
                      <MenuItem key={option?.groupName} value={option?.groupName !== 'Collections' ? option?.groupName : 'Collections'} {...props}>
                        {option?.groupName !== 'Collections' ? (option?.groupName !== 'No Group' ? (option?.singleMode ? <LockedCollection /> : <UnlockedCollection />)
                          : <DoNotDisturbOnTotalSilenceOutlined color="disabled" sx={{ margin: '0px 2px 0px 0px', fontSize: '1.20rem' }} />) : ''}
                                      &nbsp;&nbsp;
                        <Tooltip disableInteractive title={option?.groupName}>
                          <span style={{
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                          >
                            {option?.groupName}
                          </span>
                        </Tooltip>
                      </MenuItem>
                    )}
                  />
                </Box>
                {/* )} */}

                {/* {selectProjectReveal === 'another' && ( */}
                <Box sx={{ width: '612px' }}>
                  <AutocompleteField
                    id="source"
                    name="source"
                    disabled={selectProjectReveal !== 'another'}
                    placeholder="Select a project from the list"
                    options={collection === 'Collections' ? projectList : projectList?.filter((item) => (item?.groupName === collection)) || []}
                    style={{ width: '100%', height: '40px', minHeight: '40px', marginRight: '18px' }}
                    getOptionLabel={(option: any) => option?.projectName || ''}
                    value={selectedProjectObj}
                    sx={{
                      '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
                        padding: '2px',
                      },
                      '&.css-1fm1qu-MuiAutocomplete-root': {
                        '& .MuiOutlinedInput-root': {
                          padding: '3px !important',
                          '& .MuiOutlinedInput-input, & .MuiOutlinedInput-input.MuiSelect-select': {
                            minWidth: '30px',
                            width: '30px',
                          },
                        },
                      },
                    }}
                    onChange={(e, val: any) => {
                      setSelectProjectObj(val);
                      setSelectedJumpToProject(val?.storeJobGuid || null);
                      setSelectedJumpToProjectRepoGuid(val?.repoGuid || null);
                      setSelectedJumpToProjectName(val?.projectName || null);
                    }}
                    renderOption={(props, option: any) => (
                      <Box sx={{ width: '100%' }}>
                        <li
                          {...props}
                          style={{
                            paddingLeft: '30px'
                          }}
                        >
                          {option?.projectName}
                        </li>
                      </Box>
                    )}
                  />
                </Box>
                {/* )} */}
              </Box>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'end', marginTop: '40px' }}>
                  <Button variant="text" onClick={() => setIsJumpToProject(false)}>
                    Cancel
                  </Button>
                  <Box sx={{ display: 'flex', gap: '16px' }}>
                    { selectProjectReveal === 'current' && (
                    <Button
                      startIcon={<AIReveal sx={{ ...((checkedValue?.length !== 1 || checkedValue[0]?.isDir || isDisabledFromProviderDetails(checkedValue[0]?.providerDetails, 'aireveal')) && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } }) }} />}
                      disabled={(checkedValue?.length !== 1 || checkedValue[0]?.isDir || isDisabledFromProviderDetails(checkedValue[0]?.providerDetails, 'aireveal'))}
                      variant="outlined" onClick={() => {
                        const providerDetails: any = checkedValue[0]?.providerDetails;
                        Object.entries(providerDetails || {}).forEach(([_, providerData], index) => {
                          const data = providerData as any;
                          if (data?.providerUiLink) {
                            window.open(data?.providerUiLink, '_blank');
                          }
                        });
                        setIsJumpToProject(false);
                        setRowSelectionModel([]);
                        setCheckedValue([]);
                      }}
                    >
                      AI Reveal
                    </Button>
                    )}
                    {selectProjectReveal === 'another' && (
                    <Button
                      disabled={selectedProjectObj === null}
                      startIcon={<AIJump sx={{ ...((checkedValue?.length > 0 && checkedValue.every((item) => !item?.isDir && selectedProjectObj !== null)) ? { color: '#7B61FF' } : { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } }) }} />}
                      variant="outlined" onClick={() => {
                        localStorage.setItem('lastJumpToProjectID', selectedJumpToProject);
                        localStorage.setItem('lastJumpToProjectRepoID', selectedJumpToProjectRepoGuid);
                        localStorage.setItem('lastJumpToProjectName', selectedJumpToProjectName);
                        // if (searchedDataByUSer?.length > 0) {
                        // localStorage.setItem('searchedAdvanceCatalogText', searchedDataByUSer);
                        // }
                        const targetUrl = `/dashboard/projects/${selectedJumpToProject}/browse&searchMetadata?path=&filename=`;
                        localStorage.setItem('displayRecords', JSON.stringify({ [selectedJumpToProject]: [...checkedValue] }));
                        // localStorage.setItem('displayedPath', checkedValue[0]?.sourcePath);
                        window.open(targetUrl, '_blank');
                        setIsJumpToProject(false);
                        setRowSelectionModel([]);
                        setCheckedValue([]);
                      }}
                    >
                      Reveal in Project
                    </Button>
                    )}
                    {selectProjectReveal === 'another' && (
                    <Button
                      variant="outlined"
                      disabled={(selectedProjectObj === null || checkedValue?.length !== 1 || checkedValue[0]?.isDir || isDisabledFromProviderDetails(revelByProviderResult[0]?.providerDetails, 'aireveal'))}
                      startIcon={<AIReveal sx={{ ...((selectedProjectObj === null || checkedValue?.length !== 1 || checkedValue[0]?.isDir || isDisabledFromProviderDetails(revelByProviderResult[0]?.providerDetails, 'aireveal')) && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } }) }} />}
                      onClick={() => {
                        localStorage.setItem('lastJumpToProjectID', selectedJumpToProject);
                        localStorage.setItem('lastJumpToProjectRepoID', selectedJumpToProjectRepoGuid);
                        localStorage.setItem('lastJumpToProjectName', selectedJumpToProjectName);
                        // localStorage.setItem('RevealProviderCall', JSON.stringify(true)); // if (searchedDataByUSer?.length > 0) {
                        // localStorage.setItem('searchedAdvanceCatalogText', searchedDataByUSer);
                        // }

                        const providerDetails: any = revelByProviderResult[0]?.providerDetails;
                        Object.entries(providerDetails || {}).forEach(([_, providerData], index) => {
                          const data = providerData as any;
                          if (data?.providerUiLink) {
                            window.open(data?.providerUiLink, '_blank');
                          }
                        });
                        setIsJumpToProject(false);
                        setRowSelectionModel([]);
                        setCheckedValue([]);
                      }}

                    >
                      Reveal in Provider
                    </Button>
                    )}
                    { selectProjectReveal === 'current' && (
                      <Button
                        variant="outlined"
                        startIcon={<AIWidget sx={{ ...((checkedValue?.length !== 1 || checkedValue[0]?.isDir || isDisabledFromProviderDetails(checkedValue[0]?.providerDetails, 'aiwidget')) && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } }) }} />}
                        disabled={(checkedValue?.length !== 1 || checkedValue[0]?.isDir || isDisabledFromProviderDetails(checkedValue[0]?.providerDetails, 'aiwidget'))}
                        onClick={() => {
                          setIsOpenAIWidget(true);
                          setIsJumpToProject(false);
                          const data = checkedValue[0]?.providerDetails;
                          setAIWidgetData(data);
                        }}
                      >
                        AI Widget
                      </Button>
                    )}
                  </Box>
                </Box>
              </Box>
            </Box>
          </>
        )}
      />
    </>
  );
};
