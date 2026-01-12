/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-restricted-syntax */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import useToast from 'src/hooks/use-toast';
import { Box, Button, FormControl, FormControlLabel, IconButton, ListSubheader, Menu, MenuItem, Stack, Typography } from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { Search, InsertDriveFileRounded, FolderRounded, Close, Save } from '@material-ui/icons';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePopover } from 'src/hooks/use-popover';
import { ChevronDown } from 'src/icons/chevron-down';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { GridColDef, GridFooterContainer, GridPagination, GridRowClassNameParams, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { projectApi } from 'src/api/project';
import { StorageService } from 'src/api/storage-service';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import PersonIcon from '@mui/icons-material/Person';
import GroupsIcon from '@mui/icons-material/Groups';
import { DataManager } from 'src/icons/data-manager';
import { darkPrimary, lightNeutral } from 'src/colors';
import { Tab, Tabs, Tooltip } from '@mui/material';
import { EditFilterIcon } from 'src/icons/edit-filter';
import { DeleteFilterIcon } from 'src/icons/delete-filter';
import PermDataSettingIcon from '@mui/icons-material/PermDataSetting';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import { BrowsePathMetadataIcon } from 'src/icons/browsePathMetadataIcon';
import Mark from 'mark.js';
import axios from 'axios';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { ConfirmationDialog } from '../confirmation-dialog';
import { SearchPreview } from './search-preview';

// declare global {
//   interface Window { prefetchedData: any; }
// }

// window.prefetchedData = {};
const filterTabs = [
  {
    label: 'File Locations',
    value: 'File Locations'
  },
  {
    label: 'Projects',
    value: 'Projects'
  },
  {
    label: 'File System Configs',
    value: 'File System Configs'
  },
  {
    label: 'Remote Configs',
    value: 'Remote Configs'
  },
  {
    label: 'Data Managers',
    value: 'Data Managers'
  },
  {
    label: 'Users & Groups',
    value: 'Users & Groups'
  },
];

export const typeIcons = {
  Files: <InsertDriveFileRounded fontSize="small" sx={{ color: lightNeutral[600] }} />,
  Folders: <FolderRounded fontSize="small" sx={{ color: lightNeutral[600] }} />,
  'File System Configs': <WarehouseIcon color="primary" />,
  'Remote Configs': <PermDataSettingIcon color="primary" />,
  'Data Managers': <DataManager sx={{ path: { fill: darkPrimary.main } }} />,
  Users: <PersonIcon />,
  Groups: <GroupsIcon />,
};

// dashboard/projects/8315E549-7109-47E4-3CCB-B0824784DF29/browse&searchMetadata?path=%2F
const routes = {
  Projects: '/dashboard/projects',
  'File Locations': '/dashboard/projects',
  'Remote Configs': '/dashboard/storage/object',
  'File System Configs': '/dashboard/storage/file-system',
  'Data Managers': '/dashboard/dataManager/general-info',
  Users: '/dashboard/users',
  Groups: '/dashboard/groups'
};

export const GlobalSearch = () => {
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [searchText, setSearchText] = useState('');
  const [prefetchedData, setPrefetchedData]: any = useState({});
  const [isSearching, setIsSearching] = useState(false);
  const [tab, setTab] = useState(filterTabs[0].label);
  const [anchorRef, openMenu, handleOpenMenu, handleCloseMenu] = usePopover();
  const [searchResult, setSearchResult]: any = useState({});
  const [catalogs, setCatalogs] = useState('');
  const [isSaveClicked, setSaveClicked] = useState(false);
  const [savedSearchList, setSavedSearchList] = useState([]);
  const [editViewDetails, setEditViewDetails] = useState<any>({});
  const [deleteView, setDeleteView] = useState('');
  const [deleteViewId, setDeleteViewId] = useState('');
  const previewRef = useRef(null);
  const markClass = document.querySelector('.markDiv'); // requires an element with class "context" to exist
  const instance = new Mark(markClass);
  const [cancelToken, setCancelToken] = useState(null);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25
  });
  const [saveFilterDialog, setSaveFilterDialog] = useState({
    open: false,
    isEditView: false
  });
  const [filterDetails, setFilterDetails] = useState<any>({
    name: '',
    description: ''
  });
  const [isDataSearched, setDataSearched] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const clickCountRef = useRef(0);

  const previousGlobalSearches = JSON.parse(localStorage.getItem('previousGlobalSearches')) || [];

  // Mark text api
  const markSearchText = () => {
    if (searchText && isDataSearched) {
      setTimeout(() => {
        instance.mark(searchText, {
          element: 'span',
          className: 'highlight'
        });
      }, 500);
    }
  };

  // Get saved search list api
  useEffect(() => {
    (async () => {
      try {
        const res = await projectApi.getSavedSearchList('global');
        setSavedSearchList(res);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  // Prefetching data for Filter tabs other than file syste.
  useEffect(() => {
    const getProjects = () => projectApi.getCollectionProject('false');
    const getFileSystems = () => StorageService.getFileSystems();
    const getObjectconfigs = () => StorageService.getObjectConfigsList();
    const getDataManagers = () => StorageService.getClientMachine();
    const getUserGroups = () => projectApi.getUserGroups();
    (async () => {
      const [projects, fileSystems, objectConfigs, dataManagers, userGroups] = await Promise.all([getProjects(), getFileSystems(), getObjectconfigs(), getDataManagers(), getUserGroups()]);
      setPrefetchedData({ projects, fileSystems, objectConfigs, dataManagers, userGroups });
    })();
  }, []);

  const handleLastFiveBrowseResult = (value) => {
    const searchedValue = (localStorage.getItem('previousGlobalSearches') && JSON?.parse(localStorage.getItem('previousGlobalSearches'))) || [];
    if (!searchedValue?.includes(value)) {
      if (searchedValue?.length > 9) {
        searchedValue.pop();
        searchedValue.unshift(value);
        localStorage.setItem('previousGlobalSearches', searchedValue && JSON?.stringify(searchedValue));
      } else {
        localStorage.setItem('previousGlobalSearches', searchedValue && JSON?.stringify(!value ? searchedValue : [...new Set([value, ...searchedValue])]));
      }
    }
  };

  const getAllSearchData = useCallback(async (value = '', startsFrom = paginationModel.page * paginationModel.pageSize, rowsPerPage = paginationModel?.pageSize) => {
    setIsSearching(true);
    if (cancelToken) cancelToken.cancel();
    const newCancelToken = axios.CancelToken.source();
    setCancelToken(newCancelToken);
    if (value.trim()) {
      instance.unmark(searchText, {
        element: 'span',
        className: 'highlight'
      });
      setDataSearched(true);
      handleLastFiveBrowseResult(value);

      try {
        let index = 0;
        const keysData: any = {};
        let firstString = '';
        let matchedData = [];
        const t1 = new Date(Date.now());

        const result = await projectApi.getGlobalSearch(value.trim(), { cancelToken: newCancelToken.token });
        // const filesCount = result.totalRecords;
        const filesCount = result.totalProjects;
        setIsSearching(false);

        const { projects, fileSystems, objectConfigs, dataManagers, userGroups } = prefetchedData;
        if (result.totalProjects > 0) {
          result.projectList.forEach(({ projectName, repoGuid }) => {
            matchedData.push({
              id: index,
              type: 'File Locations',
              name: projects?.find((e) => e?.repoGuid === repoGuid)?.projectName,
              storeJobGuid: projects?.find((e) => e?.repoGuid === repoGuid)?.storeJobGuid
            });
            if (firstString.length === 0) firstString = 'File Locations';
            index++;
          });
          keysData['File Locations'] = { data: matchedData, count: result.totalProjects };
        }

        matchedData = [];
        projects?.forEach((item) => {
          if (item.projectName?.toLowerCase().includes(value.toLowerCase())) {
            matchedData.push({
              id: index,
              type: 'Projects',
              name: item?.projectName,
              storeJobGuid: item?.storeJobGuid
            });
            if (firstString.length === 0) firstString = 'Projects';
            index++;
          }
        });
        keysData.Projects = { data: matchedData, count: matchedData?.length };
        matchedData = [];
        const tempArray = fileSystems?.reduce((acc, { autoMounts: curr }) => {
          curr.forEach((item) => {
            if (item.name?.toLowerCase().includes(value?.toLowerCase()) || item.connectionName?.toLowerCase().includes(value?.toLowerCase())) {
              acc.push({
                id: index,
                type: 'File System Configs',
                name: item.name,
                connectionName: item.connectionName
              });
              if (firstString.length === 0) firstString = 'File System Configs';
              index++;
            }
          });
          return acc;
        }, []) ?? [];
        keysData['File System Configs'] = { data: tempArray, count: tempArray?.length };

        matchedData = [];
        objectConfigs && objectConfigs.forEach((item) => {
          if (item.name?.toLowerCase().includes(value?.toLowerCase())) {
            matchedData.push({
              id: index,
              type: 'Remote Configs',
              name: item.name,
              provider: item.provider
            });
            if (firstString.length === 0) firstString = 'Remote Configs';
            index++;
          }
        });
        keysData['Remote Configs'] = { data: matchedData, count: matchedData?.length };

        matchedData = [];
        dataManagers.forEach((item) => {
          if (item.clientdesc?.toLowerCase().includes(value?.toLowerCase())) {
            matchedData.push({
              id: index,
              type: 'Data Managers',
              name: item.clientdesc
            });
            if (firstString.length === 0) firstString = 'Data Managers';
            index++;
          }
        });
        keysData['Data Managers'] = { data: matchedData, count: matchedData?.length };

        matchedData = [];
        if (userGroups?.users.length > 0) {
          userGroups.users.forEach((item) => {
            if (item.firstname?.toLowerCase().includes(value?.toLowerCase())) {
              matchedData.push({
                id: index,
                type: 'Users',
                name: item.firstname
              });
              if (firstString.length === 0) firstString = 'Users & Groups';
              index++;
            }
          });
        }

        if (userGroups?.groups.length > 0) {
          userGroups.groups.forEach((item) => {
            if (item.groupname?.toLowerCase().includes(value?.toLowerCase())) {
              matchedData.push({
                id: index,
                type: 'Groups',
                name: item.groupname
              });
              index++;
            }
          });
        }
        keysData['Users & Groups'] = { data: matchedData, count: matchedData?.length };

        const t2 = new Date(Date.now());
        const dif = t1.getTime() - t2.getTime();

        const secondsfromT1toT2 = dif / 1000;
        const secondsBetweenDates = Math.abs(secondsfromT1toT2);
        setSearchResult({ data: keysData, count: (filesCount > 25 ? (filesCount - 25 + index) : (index)), searchTime: secondsBetweenDates });
        markSearchText();
      } catch (err) {
        if (err?.data?.message) {
          handleToastOpen({
            status: false,
            message: err?.data?.message
          });
        }
      }
    }
  }, [searchText, paginationModel, prefetchedData]);

  const navigateFromTabs = (type, storeJobGuid = '') => {
    if (['File System Configs', 'Remote Configs', 'Data Managers', 'Users', 'Groups'].includes(type)) {
      window.open(routes[type], '_blank');
    } else {
      const url = `/${storeJobGuid}/browse&searchMetadata`;
      if (type === 'File Locations') { localStorage.setItem('searchedCatalogText', searchText); }
      window.open(`${routes[type]}${url}`, '_blank');
    }
  };

  const getColumns = useMemo(() => {
    const columns: GridColDef[] = [
      {
        field: 'spacer',
        headerName: '',
        width: 10,
        minWidth: 10,
        resizable: false,
        sortable: false,
        disableColumnMenu: true,
        headerClassName: 'spacer-column-header'
      },
      {
        field: 'type',
        headerName: '',
        width: 40,
        resizable: false,
        sortable: false,
        disableColumnMenu: true,
        renderCell: (params: GridValueGetterParams) => {
          const { row: { type } } = params;
          return (
            <>
              <Tooltip title={type}>
                <IconButton>
                  {typeIcons[type]}
                </IconButton>
              </Tooltip>
            </>
          );
        }
      },
      {
        field: 'name',
        headerName: tab === 'File Locations' ? 'Project Name' : 'Name',
        width: 400,
      },
      {
        field: 'connectionName',
        headerName: 'Connection Name',
        width: 200,
      },
      {
        field: 'provider',
        headerName: 'Provider',
        width: 200,
      },
      {
        field: 'fileOption/navigate',
        headerName: tab === 'File Locations' ? 'Show file location(s)' : 'Navigate',
        width: tab === 'File Locations' ? 150 : 75,
        // flex: 1,
        align: 'center',
        // headerAlign: 'left',
        renderCell: (params: GridValueGetterParams) => {
          const { row: { type, name, storeJobGuid = '' } } = params;
          return (
            <>
              {
                ['File Locations', 'Projects', 'File System Configs', 'Remote Configs', 'Data Managers', 'Users', 'Groups'].includes(type) ? (
                  <BrowsePathMetadataIcon onClick={() => navigateFromTabs(type, storeJobGuid)} />
                ) : (
                  <Tooltip title="See preview">
                    <BrowsePathMetadataIcon onClick={() => setCatalogs(name)} />
                  </Tooltip>
                )
              }
            </>
          );
        }
      },
      {
        field: 'empty',
        headerName: '',
        flex: 1,
        resizable: false,
        sortable: false,
        disableColumnMenu: true,
      }
    ];

    if (['File Locations'].includes(tab)) {
      return columns.filter((e) => !['type', 'connectionName', 'provider'].includes(e.field));
    }
    if (['Users & Groups'].includes(tab)) {
      return columns.filter((e) => !['spacer', 'connectionName', 'provider'].includes(e.field));
    }
    if (tab === 'File System Configs') {
      return columns.filter((e) => !['type', 'provider', 'matches'].includes(e.field));
    }
    if (tab === 'Remote Configs') {
      return columns.filter((e) => !['type', 'connectionName', 'matches'].includes(e.field));
    }
    if (['Projects', 'Data Managers'].includes(tab)) {
      return columns.filter((e) => ['spacer', 'name', 'fileOption/navigate'].includes(e.field));
    }
    return columns;
  }, [searchResult, tab]);

  // Save new search
  const saveNewSearch = async () => {
    const payload = {
      name: filterDetails?.name,
      searchType: 'global',
      searchedData: searchText,
      description: filterDetails?.description
    };

    try {
      const result = await projectApi.saveSearchList(payload);
      setSavedSearchList(() => [...savedSearchList, { name: result?.savedSearch?.name, description: result?.savedSearch?.description, _id: result?.savedSearch?._id }]);
      handleToastOpen({
        status: true,
        message: result?.message
      });
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    } finally {
      setLoading(false);
      setSaveFilterDialog({ open: false, isEditView: false });
      setSaveClicked(false);
      setFilterDetails({ name: '', description: '' });
    }
  };

  // Get selected search details
  const getSaveSearchDetail = async (id, isEdit = false) => {
    try {
      const result = await projectApi.getSavedSearchDetail(id);
      if (isEdit) {
        setSaveFilterDialog({ open: true, isEditView: true });
        setEditViewDetails(result);
        setFilterDetails({ name: result?.name, description: result?.description, searchedData: result?.searchedData });
      } else {
        setSearchText(result?.searchedData);
        getAllSearchData(result?.searchedData);
        setDataSearched(true);
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }
  };

  // Update Search view
  const updateFilter = async () => {
    const payload = {
      name: filterDetails?.name,
      searchType: 'global',
      searchedData: filterDetails?.searchedData,
      description: filterDetails?.description
    };

    try {
      const result = await projectApi.updateSearchDetail(editViewDetails?._id, payload);
      const indexOfUpdatedData = savedSearchList?.findIndex((e) => e?._id === editViewDetails?._id);
      savedSearchList?.splice(indexOfUpdatedData, 1, { _id: result?.savedSearch?._id, name: result?.savedSearch?.name, description: result?.savedSearch?.description });
      setSavedSearchList(savedSearchList);
      handleToastOpen({
        status: true,
        message: result?.message
      });
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.error
      });
    } finally {
      setLoading(false);
      setSaveFilterDialog({ open: false, isEditView: false });
      setSaveClicked(false);
      setFilterDetails({ name: '', description: '', searchedData: '' });
    }
  };

  // Delete Search data
  const deleteSearchData = async (key) => {
    try {
      const res = await projectApi.deleteSearchView(key);
      const searchList = savedSearchList?.filter((e) => e?._id !== key);
      handleToastOpen({
        status: true,
        message: res?.message
      });
      setSavedSearchList(searchList);
    } catch (err) {
      handleToastOpen({
        status: true,
        message: err?.message
      });
    }
    handleCloseMenu();
  };

  const handlePaginationModelChange = (e) => {
    setPaginationModel(e);
    // if (tab === 'File Locations') getAllSearchData(searchText);
  };

  const handleRowDoubleClick = (params) => {
    setCatalogs(params?.row?.name);
    clickCountRef.current = 0;
  };

  const handleRowClick = (params) => {
    clickCountRef.current += 1;

    setTimeout(() => {
      if (clickCountRef?.current === 1) {
        if (catalogs.length > 0) {
          setCatalogs(params?.row?.name);
        }
      }
      clickCountRef.current = 0;
    }, 200);
  };

  const getRowClassName = (params: any) => {
    if (catalogs.length > 0 && params?.row?.name === catalogs) {
      return 'rowHighlighted';
    }
    return 'selectedRow';
  };

  useEffect(() => {
    if (!searchText?.length) {
      setSearchResult({ data: {} }); setIsSearching(false); setDataSearched(false);
      if (cancelToken) cancelToken.cancel();
      if (catalogs?.length) { setCatalogs(''); }
    }
  }, [searchText, catalogs]);

  const CustomFooter = () => (
    <GridFooterContainer sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Tooltip title="Show JSON">
        <span>
          <IconButton size="medium" onClick={() => setShowJsonPayload(true)} sx={{ ml: '12px' }}>
            <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
          </IconButton>
        </span>
      </Tooltip>
      <Box className="popper-target" sx={{ display: 'flex', flexDirection: 'column-reverse', height: '52px', width: '100%' }}>
        {CustomPagination()}
      </Box>
    </GridFooterContainer>
  );

  return (
    <>
      <Toast />
      <SdPageHeader
        header="Global Search"
        padding="20px 24px 16px 0px"
      />
      <Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px', height: '60px' }}>
            {/* Search Box */}
            <Box sx={{ display: 'flex', width: '100%', gap: '20px', alignItems: 'center' }}>
              <Box sx={{ width: '100%' }}>
                <Box ref={anchorRef}>
                  <SdInput
                    fullWidth
                    placeholder="Search for files, folders, projects, storage configs, data managers, users or groups"
                    variant="outlined"
                    value={searchText}
                    onChange={(e) => setSearchText(e?.target?.value)}
                    sx={{ width: '100%' }}
                    InputProps={{
                      endAdornment: (
                        <Box sx={{ display: 'flex' }}>
                          {searchText?.length > 0 && (
                          <IconButton size="medium" onClick={() => { setSearchText(''); }}>
                            <Close sx={{ color: 'gray' }} />
                          </IconButton>
                          )}
                          <IconButton sx={{ p: 0 }} onClick={() => { if (searchText?.length >= 2) { setDataSearched(true); getAllSearchData(searchText); if (catalogs?.length) { setCatalogs(''); } } }}>
                            <Search sx={{ color: 'gray' }} />
                          </IconButton>
                          <IconButton onClick={() => {
                            if (savedSearchList?.length || previousGlobalSearches?.length) {
                              handleOpenMenu();
                            }
                          }}
                          >
                            <Tooltip title={(savedSearchList?.length || previousGlobalSearches?.length) ? null : 'No saved search'}>
                              <ChevronDown sx={{ color: 'gray' }} />
                            </Tooltip>
                          </IconButton>
                        </Box>
                      )
                    }}
                    onKeyDown={(e: any) => {
                      if (e.key === 'Enter' && e?.target?.value?.length >= 2) { setDataSearched(true); setSearchText(e.target.value); getAllSearchData(e.target.value); if (catalogs?.length) { setCatalogs(''); } }
                    }}
                  />
                </Box>
                <Menu
                  anchorEl={anchorRef.current}
                  anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right'
                  }}
                  open={openMenu}
                  onClose={handleCloseMenu}
                  transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right'
                  }}
                  sx={{ '& .MuiPaper-root': { width: anchorRef?.current?.clientWidth, maxHeight: '300px' } }}
                >
                  {previousGlobalSearches?.length > 0 && (
                  <ListSubheader sx={{
                    opacity: 1,
                    color: 'rgba(126, 127, 134, 0.85)',
                    lineHeight: '30px',
                    fontSize: '12px',
                    backgroundColor: '#1E212A',
                  }}
                  >
                    Previous Search History
                  </ListSubheader>
                  )}
                  <Box>
                    {previousGlobalSearches?.map((e) => (
                      <MenuItem onClick={() => { handleCloseMenu(); }} key={e} value={e} style={{ display: 'flex', alignItems: 'center', paddingLeft: '30px' }}>
                        <Box
                          width="80%" onClick={() => {
                            setSearchText(e);
                            getAllSearchData(e);
                            setDataSearched(true);
                          }}
                        >
                          {e}
                        </Box>
                        <Box sx={{ position: 'absolute', right: 0 }}>
                          <IconButton onClick={() => { setDeleteView('prevSearch'); setDeleteViewId(e); }}>
                            <DeleteFilterIcon />
                          </IconButton>
                        </Box>
                      </MenuItem>
                    ))}
                  </Box>
                  {savedSearchList?.length > 0 && (
                  <ListSubheader sx={{
                    opacity: 1,
                    color: 'rgba(126, 127, 134, 0.85)',
                    lineHeight: '30px',
                    fontSize: '12px',
                    backgroundColor: '#1E212A',
                  }}
                  >
                    Saved Searches
                  </ListSubheader>
                  )}
                  <Box>
                    {savedSearchList?.map((e) => (
                      <MenuItem onClick={() => { handleCloseMenu(); }} key={e?.name} value={e?.name} style={{ display: 'flex', alignItems: 'center', paddingLeft: '30px' }}>
                        <Box width="80%" onClick={() => getSaveSearchDetail(e?._id)}>
                          {e?.name}
                        </Box>
                        <Box sx={{ position: 'absolute', right: 0 }}>
                          <IconButton sx={{ marginRight: '12px' }} onClick={() => getSaveSearchDetail(e?._id, true)}>
                            <EditFilterIcon />
                          </IconButton>
                          <IconButton onClick={() => { setDeleteView('savedSearch'); setDeleteViewId(e?._id); }}>
                            <DeleteFilterIcon />
                          </IconButton>
                        </Box>
                      </MenuItem>
                    ))}
                  </Box>
                </Menu>
              </Box>
              <Button
                sx={{ p: 0, width: '150px' }}
                startIcon={<Save sx={{ fontSize: '22px', color: !searchText?.length && 'gray' }} />}
                variant="outlined"
                disabled={!searchText?.length || searchText?.length < 2}
                onClick={() => { if (searchText?.length) { setSaveFilterDialog({ open: true, isEditView: false }); } }}
              >
                Save Search
              </Button>
            </Box>
            <Typography fontSize="12px" sx={{ color: '#7E7F86D9' }}>{searchResult.count > 0 ? `About ${searchResult.count} results (${searchResult.searchTime} seconds)` : ' '}</Typography>
          </Box>

          {/* Filter Tabs */}
          <Box sx={{ display: 'flex', gap: '10px', ml: '24px' }}>
            <Tabs
              value={tab}
              onChange={(e: any, newValue) => { setTab(newValue); markSearchText(); if (catalogs?.length) { setCatalogs(''); } }}
              textColor="primary"
              indicatorColor="primary"
              aria-label="secondary tabs example"
            // sx={{ boxShadow: '0px 10px 7px -2px rgba(0,0,0,0.3)', margin: '20px', padding: '20px' }}
            >
              {
                filterTabs?.map(({ label, value }, index) => (
                  <Tab
                    sx={{ minHeight: 'unset' }}
                    iconPosition="end"
                    icon={searchResult.data?.[label]?.count > 0 && (
                      <Box fontSize="11px" display="flex" alignItems="center" justifyContent="center" color="white" sx={{ borderRadius: '50%', height: '25px', width: '25px', backgroundColor: '#506176' }}>
                        {searchResult.data?.[label]?.count < 99 ? searchResult.data?.[label]?.count : '99+'}
                      </Box>
                    )}
                    key={value} value={value}
                    // label={`${label}${searchResult.data?.[label]?.count > 0 ? ` (${searchResult.data?.[label]?.count}) ` : ''} `}
                    label={label}
                  />
                ))
              }
            </Tabs>

          </Box>
        </Box>
        <SdPageContainer sx={{ maxHeight: 'calc(100vh - 300px)', height: 'calc(100vh - 300px)' }}>
          <Box
            onMouseOver={() => markSearchText()}
            sx={{ height: '100%', width: '100%' }}
          >
            <Box ref={previewRef} />
            <SdTable
              className="markDiv"
              headerColor={darkPrimary.dark}
              loading={isSearching}
              columns={getColumns}
              rows={(searchResult.count > 0 && searchResult?.data[tab]?.data?.length > 0) ? searchResult?.data[tab]?.data : []}
              rowCount={(searchResult.count > 0 && searchResult?.data[tab]?.data?.length > 0) ? searchResult?.data[tab]?.count : 0}
              getRowId={(e) => e.id}
              checkboxSelection={false}
              getRowClassName={(e: GridRowClassNameParams<any>) => getRowClassName(e)}
              disableRowSelectionOnClick
              autoHeight={false}
              paginationMode={tab === 'File Locations' ? 'server' : 'client'}
              paginationModel={paginationModel}
              onPaginationModelChange={(e) => handlePaginationModelChange(e)}
              slots={{
                footer: CustomFooter,
                noRowsOverlay: () => (
                  <Stack height="100%" alignItems="center" justifyContent="center">
                    {isDataSearched ? 'No rows' : 'Type atleast 2 characters in the search bar to see results'}
                  </Stack>
                )
              }}
              // onRowDoubleClick={(params) => handleRowDoubleClick(params)}
              // onRowClick={(params) => handleRowClick(params)}
            />
          </Box>
        </SdPageContainer>

        {/* Save Search Dialog */}
        <ConfirmationDialog
          message={!saveFilterDialog?.isEditView ? 'Save currently set search settings' : ''}
          onCancel={() => {
            setSaveFilterDialog({ open: false, isEditView: false });
            setFilterDetails({ name: '', description: '' });
            setSaveClicked(false);
          }}
          onConfirm={() => {
            setSaveClicked(true);
            if (!saveFilterDialog?.isEditView && filterDetails?.name?.length && filterDetails?.description?.length && !savedSearchList?.some((e) => e?.name === filterDetails?.name)) {
              setLoading(true);
              saveNewSearch();
            } else if (saveFilterDialog?.isEditView && filterDetails?.name?.length && filterDetails?.description?.length && filterDetails?.searchedData?.length && filterDetails?.searchedData?.length >= 2 && !savedSearchList?.filter((e) => e?.name !== editViewDetails?.name)?.some((e) => e?.name === filterDetails?.name)) {
              setLoading(true);
              updateFilter();
            }
          }}
          open={saveFilterDialog?.open}
          cancelText="Cancel"
          confirmText="Confirm"
          cancelBtnColor="primary"
          cancelVariant="text"
          confirmBtncolor="primary"
          confirmVariant="contained"
          disabled={isLoading}
          title={saveFilterDialog?.isEditView ? 'Edit Search View' : 'Save Search View'}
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
                label="Name "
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
                      variant="outlined"
                      placeholder="Enter a unique search view name"
                      value={filterDetails?.name}
                      onChange={(e) => setFilterDetails({ ...filterDetails, name: e.target.value })}
                      size="small"
                      error={isSaveClicked && (!filterDetails?.name?.length || (saveFilterDialog?.isEditView ? savedSearchList?.filter((e) => e?.name !== editViewDetails?.name)?.some((e) => e?.name === filterDetails?.name) : savedSearchList?.some((e) => e?.name === filterDetails?.name)))}
                      helperText={isSaveClicked && ((!filterDetails?.name?.length && 'Name is required') || ((saveFilterDialog?.isEditView ? savedSearchList?.filter((e) => e?.name !== editViewDetails?.name)?.some((e) => e?.name === filterDetails?.name) : savedSearchList?.some((e) => e?.name === filterDetails?.name)) && 'Name is already exist'))}
                    />
                  </FormControl>
                )}
              />
              <FormControlLabel
                label="Description "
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
                      variant="outlined"
                      placeholder="Enter a description"
                      value={filterDetails?.description}
                      onChange={(e) => setFilterDetails({ ...filterDetails, description: e.target.value })}
                      size="small"
                      autoFocus={false}
                      error={isSaveClicked && !filterDetails?.description?.length}
                      helperText={isSaveClicked && !filterDetails?.description?.length && 'Description is required'}
                    />
                  </FormControl>
                )}
              />
              {saveFilterDialog?.isEditView && (
                <FormControlLabel
                  label="Search "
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
                    <FormControl sx={{ flexGrow: 1, ml: '63px' }} variant="outlined">
                      <SdInput
                        variant="outlined"
                        placeholder="Enter a text"
                        value={filterDetails?.searchedData}
                        onChange={(e) => setFilterDetails({ ...filterDetails, searchedData: e.target.value })}
                        size="small"
                        autoFocus={false}
                        error={isSaveClicked && (!filterDetails?.searchedData?.length || filterDetails?.searchedData?.length < 2)}
                        helperText={isSaveClicked && ((!filterDetails?.searchedData?.length && 'Text is required') || (filterDetails?.searchedData?.length < 2 && 'Search must contain at least 2 characters'))}
                      />
                    </FormControl>
                  )}
                />
              )}
            </Box>
          )}
        />

        {/* Delete Dialog */}
        <ConfirmationDialog
          message="Are you sure you want to delete selected search?"
          onCancel={() => { setDeleteView(''); setDeleteViewId(''); }}
          onConfirm={() => {
            if (deleteView === 'prevSearch') {
              const temp = previousGlobalSearches?.filter((e) => e !== deleteViewId);
              localStorage.setItem('previousGlobalSearches', JSON.stringify(temp));
              handleToastOpen({
                status: true,
                message: 'Saved search deleted successfully'
              });
            } else {
              deleteSearchData(deleteViewId);
            }
            setDeleteView('');
            setDeleteViewId('');
          }}
          open={!!(deleteView?.length)}
          cancelText="Cancel"
          confirmText="Ok"
          cancelBtnColor="error"
          cancelVariant="contained"
          confirmBtncolor="success"
          confirmVariant="contained"
          title="Warning"
          variant="warning"
        />
      </Box>
      {
        catalogs.length > 0 && (
          <SearchPreview
            open={catalogs.length > 0}
            target={previewRef?.current}
            onClose={() => setCatalogs('')}
            catalogPath={catalogs}
          />
        )
      }
      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[
          {
            url: '/catalogs/globalSearchNew',
            queryParams: {
              searchTerms: searchText
            }
          }
        ]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
