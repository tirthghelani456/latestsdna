/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useRef, useContext, useMemo } from 'react';
import { Box, Button, IconButton, TextField, Tooltip, Typography, InputAdornment } from '@material-ui/core';
import {
  InfoOutlined,
  InsertDriveFileRounded,
  Search,
  FolderRounded,
  Close,
  ArrowUpwardRounded, ReplayOutlined, HomeOutlined
} from '@material-ui/icons';
import ArrowCircleRightSharpIcon from '@mui/icons-material/ArrowCircleRightSharp';
import { GridColDef, GridFooterContainer, GridPagination, GridRowClassNameParams, GridSortModel, GridValueGetterParams, useGridApiRef } from '@mui/x-data-grid-pro';
import { useParams, useSearchParams } from 'react-router-dom';
import { projectApi } from 'src/api/project';
import {
  darkPrimary,
  lightNeutral, darkWarning, darkSecondary, darkNeutral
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
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import { AutocompleteField } from 'src/components/autocomplete-field';
import TablePaginationActions from '@mui/material/TablePagination/TablePaginationActions';
import { SdInput } from 'src/shared/components/sd-input';
import UndoIcon from '@mui/icons-material/Undo';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { GetJsonIcon } from 'src/icons/get-json';
import { TapeIcon } from 'src/icons/tape-icon';
import { StorageService } from 'src/api/storage-service';
import { RetrieveFileDialog } from './retrieve-file-dialog';
import { ViewJobDialog } from './project-view-job-dialog';
import { AppliedMetadataView } from '../components/options/components/metadata/applied-metadata-view';
import { MetadataFieldPreview } from '../components/options/components/metadata/metadata-field-preview';
import { AnalysisFilter } from '../components/advancedSearch/analysis-filter';

let suggestedSearchedTime;
let updatedPath;

export const ProjectBrowseAndSearch = () => {
  const [pathFromStorage, setPathFromStorage] = useState(localStorage.getItem('sourcePath') || '');
  const mounted = useMounted();
  const metadataRef = useRef();
  const { project, setSearchedPath, setSearchFileName, reindexingStatus } = useContext(ProjectContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const [browseFiles, setBrowseFiles] = useState([]);
  const [browseMessage, setBrowseMessage] = useState('');
  const [searchedMessage, setSearchedMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const settings = JSON.parse(localStorage.getItem('settings'));
  const [searchedDataByUSer, setSearchedDataByUser] = useState('');
  const [pathParts, setPathParts] = useState<string[]>([]);
  const [searchedFiles, setSearchedFiles] = useState<string[]>([]);
  const [searchedFileCount, setSearchedFileCount] = useState(0);
  const [browseFileCount, setBrowseFileCount] = useState(0);
  const [displayedPath, setDisplayedPath] = useState(searchParams.get('path') || pathFromStorage || '/');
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
  const [templateList, setTemplateList] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [appliedMetadataView, setAppliedMetadataView] = useState(false);
  const [metadataFields, setMetadataFields] = useState([]);
  const urlParams = new URLSearchParams(window.location.search);
  const fileName = urlParams.get('filename');
  const [rowSelectionModal, setRowSelectionModal] = useState([]);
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
  const [isDeleteCatalogDialog, handleOpenDeleteCatalogDialog, handleCloseDeleteCatalogDialog] = useDialog();
  const [isCatalogLimitDialog, handleOpenCatalogLimitDialog, handleCloseCatalogLimitDialog] = useDialog();

  const searchedCatalogLuceneText = localStorage.getItem('searchedCatalogLuceneText') || '';

  const filteredSelectedRows = rowSelectionModal.filter((e) => e);

  const columnWidth = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};

  const apiRef = useGridApiRef();

  const [parentFolder, setParentFolder] = useState('');
  const [highlightedRow, setHighlightedRow] = useState('');
  const gridContainer = apiRef?.current?.rootElementRef?.current?.querySelector('.MuiDataGrid-virtualScroller');
  const [activeSearch, setActiveSearch] = useState('');
  const [retrieveWarningDialog, setRetrieveWarningDialog] = useState(false);
  const [tapesForDir, setTapesForDir] = useState('');
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const [tapeList, setTapeList] = useState([]);

  useEffect(() => {
    setUrlFileName(fileName);
    setSearchFileName(fileName);
  }, []);

  useEffect(() => {
    if (pathFromStorage) {
      setDisplayedPath(pathFromStorage);
      setSearchParams({ path: pathFromStorage });
      setSearchedPath(pathFromStorage);
      setPathParts([pathFromStorage]);
      localStorage.removeItem('sourcePath');
    }
  }, [pathFromStorage]);

  useMemo(() => {
    const file = browseFiles?.filter((item) => (item?.file === urlFileName));
    setRowSelectionModal([file[0]?.uniqueId]);
    const selectedIDs = new Set([file[0]?.uniqueId]);
    const displayRecord = searchedDataByUSer?.length ? [...(searchedFiles || [])] : [...(browseFiles || [])];
    const selectedRows = displayRecord.filter((row) => selectedIDs.has(row.uniqueId));
    setCheckedValue(selectedRows);
  }, [iscalled, browseFiles, searchedFiles]);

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

  // API : Get Template List
  const getTemplateList = async () => {
    try {
      const result = await projectApi.getMdataTemplateList();
      if (result.length > 0) {
        setTemplateList(result);
      }

      // // Initially set 1st item as selected template
      // if (result?.length) {
      //   setSelectedTemplate(result);
      // }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message,
      });
    }
  };

  // API : Get Selected Template Details
  const getSelectedTemplateDetails = async () => {
    try {
      const result = await projectApi.getMdataTemplateDetails(selectedTemplate);
      setMetadataFields(result?.metadata);
      // if (result.length > 0) {
      //   setTemplateList(result);
      // }

      // // Initially set 1st item as selected template
      // if (result?.length) {
      //   setSelectedTemplate(result);
      // }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message,
      });
    }
  };

  useEffect(() => {
    if (applyMetadataTemplateOpen && selectedTemplate?.length) getSelectedTemplateDetails();
  }, [selectedTemplate, applyMetadataTemplateOpen]);

  useEffect(() => {
    getTemplateList();
  }, []);

  // api
  // const getRootFolders = async () => {
  //   const payload = {
  //     repoGuid: project?.repoGuid,
  //     searchTags: '',
  //     includeDeletes: false,
  //     path: encodeURIComponent(displayedPath),
  //     sortField: '',
  //     sortDirection: '',
  //     hitsPerPage: paginationModel?.pageSize,
  //     currentPage: paginationModel?.page
  //   };

  //   try {
  //     setLoading(true);
  //     if (displayedPath) {
  //       // const foundFolders = await projectApi.getBrowse(project?.repoGuid, '', false, displayedPath, paginationModel?.pageSize, paginationModel?.page);
  //       const foundFolders = await projectApi.getBrowse(payload);
  //       if (mounted.current) {
  //         setBrowseFiles(foundFolders?.fileList);
  //         setBrowseFileCount(foundFolders?.totalCount);
  //         setBrowseMessage(foundFolders?.message);
  //         const data = displayedPath?.split('/');
  //         if (data[0] === '') {
  //           data?.splice(0, 1);
  //         }
  //         setPathParts(data);
  //       }
  //     }
  //   } catch (err) {
  //     console.error(err.message);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const getSortFieldName = (field) => {
    if (field === 'file') {
      return 'filename';
    } if (field === 'size') {
      return 'size';
    } if (field === 'lastModified') {
      return 'mod-time';
    } if (field === 'checksum') {
      return 'checksum';
    } if (field === 'target') {
      return 'targetPath';
    } if (field === 'sourcePath') {
      return 'sourcePath';
    }
  };

  // api
  const getFolders = async (pageSize = paginationModel?.pageSize, currentPage = paginationModel?.page, sortField = sortModel[0]?.field, sortDirection = sortModel[0]?.sort) => {
    const currentPath = `/${pathParts.join('/')}`[1] === '/' ? `/${pathParts.join('/')}`.slice(1) : `/${pathParts.join('/')}`;
    const payload = {
      repoGuid: project?.repoGuid,
      searchTags: '',
      includeDeletes: false,
      path: encodeURIComponent(currentPath),
      sortField: sortField?.length > 0 ? getSortFieldName(sortField) : '',
      sortDirection: sortField?.length > 0 ? (sortDirection === 'desc' ? 'descending' : 'ascending') : '',
      hitsPerPage: pageSize,
      currentPage: currentPage + 1
    };

    try {
      setLoading(true);
      // const foundFolders = await projectApi.getBrowse(project?.repoGuid, '', false, encodeURIComponent(currentPath), pageSize, currentPage + 1);
      const foundFolders = await projectApi.getBrowse(payload);
      if (mounted.current) {
        setBrowseFiles(foundFolders?.fileList);
        setBrowseFileCount(foundFolders?.totalCount);
        setBrowseMessage(foundFolders?.message);
        showSelectedID(urlFileName);
        setSearchedFiles([]);
        setSearchedMessage('');
        setDisplayedPath(currentPath);
        setSearchedPath(currentPath);
        setSearchParams({ path: currentPath });
        setIsCalled(true);
      }
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  // api
  const getSearchedFolders = async (searchvalue = '', repoGuid, pageSize, currentPage) => {
    try {
      setLoading(true);
      if (searchvalue) {
        const foundSearchedFolders = await projectApi.getBrowseSearch(repoGuid, searchvalue, pageSize, currentPage + 1);

        if (mounted.current) {
          setSearchedFiles(foundSearchedFolders?.fileList);
          setDisplayedPath('/');
          setPathParts([]);
          setSearchedFileCount(foundSearchedFolders?.totalCount);
          setSearchedMessage(foundSearchedFolders?.message);
          setBrowseFiles([]);
          setBrowseMessage('');
        }
      }
    } catch (err) {
      console.error(err.message);
      if (mounted) {
        setBrowseFiles([]);
        setBrowseMessage('');
      }
    } finally {
      setLoading(false);
      if (searchedCatalogLuceneText?.length > 0) localStorage.removeItem('searchedCatalogLuceneText');
    }
  };

  useEffect(() => {
    if (searchedCatalogLuceneText?.length > 0) {
      setSearchedDataByUser(searchedCatalogLuceneText);
      getSearchedFolders(searchedCatalogLuceneText, project?.repoGuid, paginationModel?.pageSize, paginationModel?.page);
    }
  }, []);

  const getDirStats = async (file, sourcePath) => {
    try {
      const result = await projectApi.getDirectoryStats(searchedDataByUSer?.length > 0 ? encodeURIComponent(sourcePath) : encodeURIComponent(`${displayedPath === '/' ? '' : displayedPath}/${file}`), project?.repoGuid);
      setJobData(result);
      setIsInfoModalOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  const getTapesForDir = async (file, sourcePath) => {
    setTapesForDir(null);
    try {
      const result = await projectApi.getDirectoryStats(searchedDataByUSer?.length > 0 ? encodeURIComponent(sourcePath) : encodeURIComponent(`${displayedPath === '/' ? '' : displayedPath}/${file}`), project?.repoGuid);
      const temp = result && result?.targets?.length > 0 ? result?.targets?.map((e) => e?.split('-')?.[0]?.trim())?.join(', ') : '';
      setTapesForDir(temp);
    } catch (err) {
      console.error(err);
      setTapesForDir('');
    }
  };

  // lifecycle hooks
  useEffect(() => {
    // getRootFolders().catch(console.error);
    const data = displayedPath?.split('/');
    setPathParts(data?.filter((e) => e));
  }, []);

  const isInitial = useRef(false);

  useEffect(() => {
    if (pathParts && !searchedDataByUSer?.length) {
      if (isInitial.current) {
        getFolders();
      }
      isInitial.current = true;
    }
  }, [pathParts, searchedDataByUSer]);

  useEffect(() => {
    (async () => {
      try {
        const result = await StorageService.getTapeList({
          clientNameFilter: '',
          tapeGeneration: '',
          tapeArchiveInput: '',
          tapeFilterType: 'ALL',
          isShowVerifiedTapes: '',
          tapeFilterInput: '',
          isShowOnlineTapes: '',
          isShowImportedTapes: ''
        });
        setTapeList(() => result?.result);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  const handleHomeFolder = () => {
    setSearchedDataByUser('');
    setActiveSearch('');
    setPathParts([]);
  };

  const handleRefreshFolder = () => {
    getFolders().catch(console.error);
  };

  const handleSearchedFolders = (value) => {
    debounce(() => getSearchedFolders(value, project?.repoGuid, paginationModel?.pageSize, paginationModel?.page), 2000);
  };

  const handleGoPath = () => {
    const data = displayedPath?.split('/');
    if (data[0] === '') {
      data?.splice(0, 1);
    }
    setParentFolder('');
    setPathParts(data);
    setSearchedPath(displayedPath);
    setSearchParams({ path: displayedPath });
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

  const handleCloseSearchBtn = () => {
    setSearchedDataByUser('');
    setActiveSearch('');
    getFolders();
  };

  const handleFolderDirectory = (rowData) => {
    if (rowData?.row?.isDir === 'true') {
      setParentFolder('');
      setCheckedValue([]);
      if (rowData?.row?.isDir === 'true') {
        if (searchedDataByUSer?.length > 0) {
          setLoading(true);
          setActiveSearch(searchedDataByUSer);
          setSearchedDataByUser('');
          setPathParts(rowData?.row?.sourcePath?.split('/'));
        } else {
          setPathParts([...pathParts, rowData?.row?.file]);
        }
      } else {
        setPathParts([rowData?.row?.sourcePath]);
      }
    }
  };

  const customLicenseOverlay = () => (
    <Box display="flex" justifyContent="center" alignItems="center" height="100%">
      {
        ((!browseFiles?.length && browseMessage === 'Success.') || (!searchedFiles?.length && searchedMessage === 'Success.')) ? (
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

  const columns: GridColDef[] = [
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
          <IconButton size="small" disabled={row?.primary === 'false'}>
            {
              isDir === 'true' ? (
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
      width: columnWidth?.browseSearch?.['File/Folder Name'] || 350,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { file } = row;
        const element = (
          <Typography
            variant="subtitle2"
            fontWeight={400}
            noWrap
            color={row?.primary === 'false' ? 'text.disabled' : 'white'}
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
        const { isDir, file, sourcePath } = row;
        return (
          <IconButton size="small" disabled={row?.primary === 'false'}>
            {
              isDir === 'true' ? (
                <InfoOutlined
                  fontSize="small"
                  color="disabled"
                  onClick={() => {
                    if (reindexingStatus !== 'Not running') {
                      handleOpenReindexing();
                    } else {
                      getDirStats(file, sourcePath);
                    }
                  }}
                />
              ) : ''
            }
          </IconButton>
        );
      },
    },
    {
      field: 'size',
      headerName: 'Size',
      width: columnWidth?.browseSearch?.Size || 100,
      sortable: false,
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
              color={row?.primary === 'false' ? 'text.disabled' : 'white'}
            >
              {isDir === 'true' ? (reindexingStatus !== 'Not running') ? 'Calculating...' : size : size}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'lastModified',
      headerName: 'Last Modified',
      width: columnWidth?.browseSearch?.['Last Modified'] || 165,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { lastModified } = row;

        return (
          <Tooltip title={lastModified || ''} arrow>
            <Typography
              variant="subtitle2"
              fontWeight={400}
              noWrap
              color={row?.primary === 'false' ? 'text.disabled' : 'white'}
            >
              {lastModified}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'checksum',
      headerName: 'Checksum',
      width: columnWidth?.browseSearch?.Checksum || 120,
      sortable: false,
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
              color={row?.primary === 'false' ? 'text.disabled' : 'white'}
            >
              {checksum}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'tape',
      headerName: 'Target',
      width: columnWidth?.browseSearch?.Target || 250,
      sortable: false,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { tape, isDir, file, sourcePath } = row;
        const temp = [47, 48]?.includes(project?.projectTypeId) ? tape?.split(',')?.map((e) => e?.trim()) : tape;
        const handleTapeIdColor = (ele) => {
          if (ele?.online === 'true') {
            return '#27AB6E';
          } if (ele?.online === 'false') {
            return '#C23869';
          }
          return '#FFF';
        };

        return (
          <>
            {(isDir === 'true' && [47, 48]?.includes(project?.projectTypeId))
              ? (
                <Tooltip title={tapesForDir === null ? 'Fetching Tapes...' : (tapesForDir || '')} arrow>
                  <IconButton onMouseEnter={() => {
                    if (reindexingStatus === 'Not running') {
                      getTapesForDir(file, sourcePath);
                    }
                  }}
                  >
                    <TapeIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )
              : (
                <Tooltip title={[47, 48]?.includes(project?.projectTypeId) ? tapeList?.filter((ele, i) => temp?.includes(ele?.serial))?.map((ele) => (ele?.online === 'true' ? 'Online' : 'Offline'))?.join(', ') : (tape || '')} arrow>
                  <Typography
                    variant="subtitle2"
                    fontWeight={400}
                    noWrap
                    color={row?.primary === 'false' ? 'text.disabled' : 'white'}
                  >
                    {
                      [47, 48]?.includes(project?.projectTypeId) ? temp?.map((ele, i) => (
                        <span style={{ color: handleTapeIdColor(tapeList?.find((e) => e?.serial === ele?.trim())) }}>
                          {ele}
                          {i < tape?.split(', ').length - 1 && ', '}
                        </span>
                      )) : tape
                    }
                  </Typography>
                </Tooltip>
              )}
          </>
        );
      },
    },
    {
      field: 'sourcePath',
      headerName: 'Path',
      width: columnWidth?.browseSearch?.Path || 350,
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
              color={row?.primary === 'false' ? 'text.disabled' : 'white'}
            >
              {sourcePath}
            </Typography>
          </Tooltip>
        );
      },
    },
    // {
    //   field: 'metaData',
    //   headerName: 'Metadata',
    //   width: 100,
    //   sortable: true,
    //   disableColumnMenu: false,
    //   renderCell: (params: GridValueGetterParams) => {
    //     const { row } = params;
    //     return (
    //       <IconButton sx={{ pl: 2 }} onClick={() => setAppliedMetadataView(true)}>
    //         <RemoveRedEyeIcon sx={{ color: darkSecondary.main }} />
    //       </IconButton>
    //     );
    //   },
    // },
  ];

  const filterColumn = columns.filter((column) => {
    if (!searchedDataByUSer.length && !appliedMetadataView) {
      return column.headerName !== 'Path';
    }

    if (appliedMetadataView) {
      return ['File/Folder Name', 'Type']?.includes(column.headerName);
    }

    return column;
  });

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

  const handleSearchedData = (value) => {
    handleLastFiveSearchResult(value);
    setSearchedDataByUser(value);
    if (value) handleSearchedFolders(value);
    else getFolders();
  };

  const handleReveal = () => {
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

  const markFiles = (): void => {
    const files = checkedValue?.map((item) => `${(item?.isDir === 'true' ? 'd:' : 'f:')}${displayedPath}${displayedPath === '/' ? '' : '/'}${item?.file}`).join('|||');

    // api
    const response = {
      repoGuid: project?.repoGuid,
      archiveName: project?.repoName,
      files
    };

    const postMarkFiles = async () => {
      try {
        const res = await projectApi.postMarkFiles(response);
        handleToastOpen({
          status: res?.success === '1',
          message: res?.message
        });
        await getFolders();
      } catch (err) {
        console.error(err);
        handleToastOpen({
          status: false,
          message: err?.data?.message
        });
        if (err?.response?.status === 401) { await logout(); }
      }
    };

    postMarkFiles();
  };

  const handleMarkFile = () => {
    if (browseFiles?.length) {
      markFiles();
    }
    handleCloseDeleteCatalogDialog();
  };

  const handleMetadata = () => {
    handleOpenApplyMetadataTemplate();
  };

  // const handleFiltersApply = async (data, conditionType) => {
  //   const filteredData = {
  //     repoGuid: project?.repoGuid,
  //     conditionType: data?.searchedData?.conditionType,
  //     query: {
  //       ...data?.searchedData?.query,
  //       projectionFields: ['file', 'size', 'lastModified', 'checksum', 'target', 'sourcePath'],
  //       startFrom: 0,
  //       rowsPerPage: 20
  //     },
  //   };
  //   try {
  //     const result = await projectApi.applySearch(filteredData);
  //   } catch (err) {
  //     handleToastOpen({
  //       status: false,
  //       message: err?.data?.message
  //     });
  //   }
  // };

  const handleSearchResult = (value) => {
    // @ts-ignore
    handleLastFiveSearchResult(value);
    // @ts-ignore
    setSearchedDataByUser(value);
    // @ts-ignore
    handleSearchedFolders(value);
  };

  const handlePaginationModelChange = (e) => {
    setPaginationModel({ page: e.page, pageSize: e.pageSize });
    if (searchedDataByUSer?.length > 0) {
      getSearchedFolders(searchedDataByUSer, project?.repoGuid, e?.pageSize, e?.page);
    } else {
      getFolders(e?.pageSize, e?.page);
    }
  };

  const handleSortModelChange = (e) => {
    setSortModel(e);
    if (searchedDataByUSer?.length > 0) {
      getSearchedFolders(searchedDataByUSer, project?.repoGuid, paginationModel?.pageSize, paginationModel?.page);
    } else {
      getFolders(paginationModel?.pageSize, paginationModel?.page, e?.length > 0 ? e[0]?.field : '', e?.length > 0 ? e[0]?.sort : '');
    }
  };

  const handleColumnResize = (newColumns) => {
    const headerName = newColumns?.colDef?.headerName;
    const existingData = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};

    // Merge existing data with new data
    const mergedData = {
      ...existingData,
      browseSearch: {
        ...existingData?.browseSearch,
        [headerName]: newColumns?.width
      }
    };

    // Update localStorage with the merged data
    localStorage.setItem('projectColumnWidth', JSON.stringify(mergedData));
  };

  function CustomFooter(): JSX.Element {
    return (
      <GridFooterContainer>
        <Box display="flex" alignItems="center">
          <Typography marginLeft="10px" fontSize="13px">{filteredSelectedRows.length > 0 ? `${filteredSelectedRows.length} record(s) selected.` : 'No record(s) selected.'}</Typography>
        </Box>
        <Box sx={{ minWidth: 'fit-content' }}>
          <GridPagination
            sx={{
              backgroundColor: darkNeutral[200],
              minHeight: '40px'
            }}
            ActionsComponent={TablePaginationActions}
          />
        </Box>

      </GridFooterContainer>
    );
  }

  return (
    <>
      <Toast />
      <SdPageContainer>
        <Box sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}
        >

          <SdInput
            fullWidth
            placeholder="Search..."
            variant="outlined"
            value={searchedDataByUSer}
            onChange={(e) => {
              handleSearchResult(e?.target?.value);
              handleSearchedData(e?.target?.value);
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
              endAdornment: (
                <>
                  <IconButton sx={{ p: 0 }} onClick={handleCloseSearchBtn}>
                    <Close fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
                  </IconButton>
                </>
              )
            }}
            width="100%"
          />
          <Tooltip title="Show Search JSON">
            <span>
              <Button size="medium" sx={{ width: '50px', minWidth: '50px' }} onClick={() => setShowJsonPayload('search')} variant="outlined"><GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} /></Button>
            </span>
          </Tooltip>
        </Box>

        <Box
          sx={{
            display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center'
          }}
        >
          <Box
            sx={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '70%'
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
                    onClick={() => { setSearchedDataByUser(activeSearch); setActiveSearch(''); getSearchedFolders(activeSearch, project?.repoGuid, paginationModel?.pageSize, paginationModel?.page); }}
                  >
                    <UndoIcon />
                  </IconButton>
                </span>
              </Tooltip>
            )}
            <IconButton
              sx={{ color: 'text.secondary' }}
              onClick={() => { if (activeSearch?.length && pathParts?.length === 1) { setSearchedDataByUser(activeSearch); setActiveSearch(''); getSearchedFolders(activeSearch, project?.repoGuid, paginationModel?.pageSize, paginationModel?.page); } else { handleUpFolder(); } }}
            // disabled={activeSearch?.length && pathParts?.length === 1}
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
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              <TextField
                fullWidth
                focused={!searchedDataByUSer?.length}
                value={displayedPath}
                disabled={searchedDataByUSer?.length > 0}
                onChange={(event) => setDisplayedPath(event.target.value)}
                InputProps={{
                  sx: {
                    height: '42px',
                    my: '20px',
                    '& input::placeholder': {
                      fontSize: '16px',
                      fontWeight: '400'
                    }
                  },
                  endAdornment:
                    (
                      <IconButton
                        sx={{ p: 0 }}
                        onClick={(e) => {
                          e.preventDefault();
                          handleGoPath();
                        }}
                        disabled={searchedDataByUSer?.length > 0}
                      >
                        <ArrowCircleRightSharpIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                      </IconButton>
                    )
                }}
              />
              <Tooltip title="Show Browse JSON">
                <span>
                  <Button size="medium" sx={{ width: '50px', minWidth: '50px' }} onClick={() => setShowJsonPayload('browse')} variant="outlined"><GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} /></Button>
                </span>
              </Tooltip>
            </Box>
          </Box>
          <Box display="flex" justifyContent="space-between" gap="10px">
            {
              !['Remote Target to FS', 'Remote Source to Remote Target']?.includes(project?.projectFlowDescription) && (
                <Button
                  startIcon={<Retrieve viewBox="0 0 19 19" sx={{ height: '24px', width: '24px', ...(checkedValue?.length === 0 && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } }) }} />}
                  size="large"
                  onClick={() => {
                    if (checkedValue?.some((e) => e?.isDir === 'true') && checkedValue?.some((e) => e?.isDir === 'false')) {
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
            {/*
            <Tooltip title="Metadata">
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
                  padding: '0px',
                  '& .MuiButton-startIcon': {
                    marginRight: '0px'
                  }
                }}
                disabled={checkedValue?.length === 0}
                onClick={handleMetadata}
              />
            </Tooltip> */}

            <Tooltip title="Reveal">
              <Button
                variant="outlined"
                startIcon={(
                  <Reveal
                    viewBox="0 0 24 24"
                    sx={{
                      height: '24px',
                      width: '24px',
                      ...(((!searchedDataByUSer?.length && browseFiles?.length >= 0) || (searchedFiles?.length >= 0 && !checkedValue?.length)) && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } })
                    }}
                  />
                )}
                size="large"
                sx={{
                  padding: '0px',
                  '& .MuiButton-startIcon': {
                    marginRight: '0px'
                  }
                }}
                disabled={(!searchedDataByUSer?.length && browseFiles?.length >= 0) || (searchedFiles?.length >= 0 && !checkedValue?.length)}
                onClick={handleReveal}
              />
            </Tooltip>

            <Tooltip title="Delete Catalog">
              <Button
                variant="outlined"
                startIcon={<MarkFile sx={{ ...(((searchedDataByUSer?.length && searchedFiles?.length >= 0) || (browseFiles?.length <= 0) || (browseFiles?.length && !checkedValue?.length)) && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } }) }} />}
                size="large"
                disabled={(searchedDataByUSer?.length && searchedFiles?.length >= 0) || (browseFiles?.length <= 0) || (browseFiles?.length && !checkedValue?.length)}
                sx={{
                  '& .MuiButton-startIcon': {
                    marginRight: '0px'
                  }
                }}
                ref={metadataRef}
                onClick={() => {
                  if (filteredSelectedRows?.length > 10) {
                    handleOpenCatalogLimitDialog();
                  } else {
                    handleOpenDeleteCatalogDialog();
                  }
                }}
              />
            </Tooltip>
          </Box>
        </Box>

        <Box sx={{ height: '100%', width: '100%' }}>
          <SdTable
            apiRef={apiRef}
            loading={loading}
            columns={filterColumn}
            getRowClassName={(params: GridRowClassNameParams<any>) => {
              if (highlightedRow === params?.row?.file) {
                return 'blink';
              }
              return 'selectedRow';
            }}
            // rows={searchedDataByUSer?.length ? [...(searchedFiles || [])] : [...(browseFiles || [])]}
            rows={searchedFiles?.length > 0 ? searchedFiles : browseFiles}
            checkboxSelection
            headerColor={darkPrimary.dark}
            rowUniqFieldName="uniqueId"
            density="compact"
            paginationMode="server"
            getRowId={(params) => params?.uniqueId}
            disableRowSelectionOnClick
            autoHeight={false}
            // apiRef={}
            onRowSelectionModelChange={(ids) => {
              setRowSelectionModal(ids);
              const selectedIDs = new Set(ids);
              const displayRecord = searchedDataByUSer?.length ? [...(searchedFiles || [])] : [...(browseFiles || [])];
              const selectedRows = displayRecord.filter((row) => selectedIDs.has(row.uniqueId));
              setCheckedValue(selectedRows);
            }}
            rowCount={searchedFiles?.length > 0 ? searchedFileCount : browseFileCount}
            rowSelectionModel={rowSelectionModal}
            paginationModel={paginationModel}
            onPaginationModelChange={(e) => handlePaginationModelChange(e)}
            sortingMode="server"
            sortModel={sortModel}
            onSortModelChange={(newSortModel) => handleSortModelChange(newSortModel)}
            onColumnResize={(newColumns) => handleColumnResize(newColumns)}
            onRowDoubleClick={(rowData) => handleFolderDirectory(rowData)}
            slots={{
              noRowsOverlay: customLicenseOverlay,
              footer: CustomFooter
            }}
          />
        </Box>
        {
          isRetrieveFileDialogOpen ? (
            <RetrieveFileDialog
              onClose={() => setisRetrieveFileDialogOpen(false)}
              open={isRetrieveFileDialogOpen}
              data={checkedValue}
              path={displayedPath}
              searchedData={searchedFiles}
              checkedValue={checkedValue}
              parent="browseSearch"
            />
          ) : ''
        }
        <ViewJobDialog
          onClose={() => setIsInfoModalOpen(false)}
          open={IsInfoModalOpen}
          jobData={jobData}
          showSearch={false}
          IsInfoModalOpen={IsInfoModalOpen}
        />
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
        <ConfirmationDialog
          message=""
          maxWidth="lg"
          onCancel={handleCloseApplyMetadataTemplate}
          onConfirm={handleCloseApplyMetadataTemplate}
          open={applyMetadataTemplateOpen}
          cancelText="Cancel"
          confirmText="Apply"
          cancelBtnColor=""
          cancelVariant=""
          confirmBtncolor="primary"
          confirmVariant="contained"
          title=""
          isCancelIcon={false}
          extensionField={(
            <>
              <Box display="flex" sx={{ height: '56px', backgroundColor: '#363089', mb: 2, borderRadius: '6px', alignItems: 'center', px: 2 }} justifyContent="space-between">
                <Box display="flex" gap="10px" alignItems="center">
                  <LocalOfferIcon sx={{ color: '#FFFFFF' }} />
                  <Typography sx={{ my: '10px' }}>Apply Metadata Template</Typography>
                </Box>
                <Box display="flex" alignItems="center" gap="8px">
                  <Typography variant="body2">Select Template </Typography>
                  <Box width="inherit">
                    <AutocompleteField
                      name="currency"
                      placeholder="Select currency from the list"
                      options={templateList}
                      style={{
                        width: '400px',
                        height: '36px',
                        minHeight: '36px'
                      }}
                      getOptionLabel={(option: any) => option?.templateName}
                      isOptionEqualToValue={(option: any, value) => option?._id === value}
                      value={templateList.find((e) => {
                        if (e?._id === selectedTemplate) return e?.templateName;
                      })}
                      onChange={(e, newValue: any) => {
                        // const temp = currencyList?.find((ele) => ele?.currency === newValue?.currency)?.currency;
                        // setFieldValue('currency', newValue?.currency);
                        setSelectedTemplate(newValue?._id);
                      }}
                    />
                  </Box>
                </Box>
                <IconButton sx={{ p: '0px', cursor: 'pointer' }} onClick={handleCloseApplyMetadataTemplate}>
                  <Close />
                </IconButton>
              </Box>
              <MetadataFieldPreview metadataFields={metadataFields} />
            </>
          )}
        />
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
        <AppliedMetadataView target={metadataRef?.current} open={appliedMetadataView} handleClose={handleClose} />
      </SdPageContainer>

      {!!showJsonPyload?.length && (
        <SdShowJsonDialog
          open={showJsonPyload?.length > 0}
          handleClose={() => setShowJsonPayload('')}
          data={[{
            jsonData: showJsonPyload === 'browse' ? {
              repoGuid: project?.repoGuid,
              searchTags: '',
              includeDeletes: false,
              path: encodeURIComponent(`/${pathParts.join('/')}`[1] === '/' ? `/${pathParts.join('/')}`.slice(1) : `/${pathParts.join('/')}`),
              sortField: sortModel[0]?.field?.length > 0 ? getSortFieldName(sortModel[0]?.field) : '',
              sortDirection: sortModel[0]?.field?.length > 0 ? (sortModel[0]?.sort === 'desc' ? 'descending' : 'ascending') : '',
              hitsPerPage: paginationModel?.pageSize,
              currentPage: paginationModel?.page + 1
            } : {
              repoGuid: project?.repoGuid,
              searchTerms: searchedDataByUSer,
              hitsPerPage: paginationModel?.pageSize,
              currentPage: paginationModel?.page + 1
            },
            url: showJsonPyload === 'browse' ? '/wildfly/browse/fileOrFolderList' : '/wildfly/browse/searchFiles',
            jsonHeader: showJsonPyload === 'search' ? 'Requested API Query Params' : 'Requested API Payload',
            swaggerLink: showJsonPyload === 'search'
              ? '/wildfly/getWildflyBrowseSearchfiles'
              : '/wildfly/postWildflyBrowseFileorfolderlist'
          }]}
          handleToastOpen={handleToastOpen}
        />
      )}
    </>
  );
};
