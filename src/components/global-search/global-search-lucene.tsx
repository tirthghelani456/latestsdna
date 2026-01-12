/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import useToast from 'src/hooks/use-toast';
import { Box, Button, FormControl, FormControlLabel, IconButton, ListSubheader, Menu, MenuItem, Stack, Typography } from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { Search, Close, Save } from '@material-ui/icons';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePopover } from 'src/hooks/use-popover';
import { ChevronDown } from 'src/icons/chevron-down';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { GridColDef, GridFooterContainer, GridPagination, GridRowClassNameParams, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { projectApi } from 'src/api/project';
import { SdTable } from 'src/shared/components/sd-table';
import { darkNeutral, darkPrimary } from 'src/colors';
import { Radio, RadioGroup, Tooltip } from '@mui/material';
import { EditFilterIcon } from 'src/icons/edit-filter';
import { DeleteFilterIcon } from 'src/icons/delete-filter';
import { BrowsePathMetadataIcon } from 'src/icons/browsePathMetadataIcon';
import Mark from 'mark.js';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import TablePaginationActions from '@mui/material/TablePagination/TablePaginationActions';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { ConfirmationDialog } from '../confirmation-dialog';
import { SearchPreview } from './search-preview';

export const GlobalSearchLucene = () => {
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [searchText, setSearchText] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [anchorRef, openMenu, handleOpenMenu, handleCloseMenu] = usePopover();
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
  const clickCountRef = useRef(0);
  const [newUuid, setNewUuid] = useState('');
  const [fileLocationData, setFileLocationData] = useState<any>({ data: [], count: 0, searchTime: 0 });
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const [searchType, setSearchType] = useState('files');

  let apiCall;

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

  const getSearchData = useCallback(async (value, searchAction, currSearchUuid, globalSearchType) => {
    setIsProcessing(true);
    setDataSearched(true);
    if (cancelToken) cancelToken.cancel();
    const newCancelToken = axios.CancelToken.source();
    setCancelToken(newCancelToken);
    if (value.trim()) {
      instance.unmark(searchText, {
        element: 'span',
        className: 'highlight'
      });
      // if (!previousGlobalSearches?.includes(value?.trim())) {
      //   const temp = [value?.trim(), ...previousGlobalSearches];
      //   localStorage.setItem('previousGlobalSearches', JSON.stringify(temp));
      // }
      handleLastFiveBrowseResult(value?.trim());

      try {
        const payload = {
          searchAction,
          searchQuery: value.trim(),
          currSearchUuid,
          searchType: globalSearchType
        };

        const t1 = new Date(Date.now());

        const result = await projectApi.postGlobalSearch(payload, { cancelToken: newCancelToken.token });

        if (result?.searchStatus !== 'completed') {
          if (result?.projects?.length) setIsSearching(false);
          apiCall = setTimeout(async () => {
            await getSearchData(value, 'check', result?.searchUuid, globalSearchType);
          }, 2000);
        } else {
          setIsSearching(false);
          setIsProcessing(false);
          clearTimeout(apiCall);
        }

        const t2 = new Date(Date.now());
        const dif = t1.getTime() - t2.getTime();

        const secondsfromT1toT2 = dif / 1000;
        const secondsBetweenDates = Math.abs(secondsfromT1toT2);
        setFileLocationData({ data: result?.projects, count: result?.projects?.length, searchTime: secondsBetweenDates });
        markSearchText();
      } catch (err) {
        setIsSearching(false);
        setIsProcessing(false);
        if (err?.data?.message) {
          handleToastOpen({
            status: false,
            message: err?.data?.message
          });
        }
      }
    }
  }, [searchText]);

  const getAllSearchData = (value, searchAction, currSearchUuid, globalSearchType = searchType) => {
    setIsSearching(true);
    getSearchData(value, searchAction, currSearchUuid, globalSearchType);
  };

  useEffect(() => {
    const uuid = uuidv4();
    setNewUuid(uuid);
  }, []);

  const navigateFromTabs = (storeJobGuid = '') => {
    if (searchType === 'files') {
      localStorage.setItem('searchedCatalogLuceneText', searchText);
      window.open(`/dashboard/projects/${storeJobGuid}/browse&search`, '_blank');
    } else {
      localStorage.setItem('clipSearchText', searchText);
      window.open(`/dashboard/projects/${storeJobGuid}/searchClips`, '_blank');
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
        field: 'projectName',
        headerName: 'Project Name',
        width: 400,
      },
      {
        field: 'fileOption/navigate',
        headerName: 'Show file location(s)',
        width: 150,
        align: 'center',
        renderCell: (params: GridValueGetterParams) => {
          const { row: { storeJobGuid = '' } } = params;
          return (
            <BrowsePathMetadataIcon onClick={() => navigateFromTabs(storeJobGuid)} />
          );
        }
      },
    ];
    return columns;
  }, [fileLocationData]);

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
        getAllSearchData(result?.searchedData, 'start', newUuid);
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

  // const handlePaginationModelChange = (e) => {
  //   setPaginationModel(e);
  //   if (tab === 'File Locations') getAllSearchData(searchText);
  // };

  // const handleRowDoubleClick = (params) => {
  //   setCatalogs(params?.row?.name);
  //   clickCountRef.current = 0;
  // };

  // const handleRowClick = (params) => {
  //   clickCountRef.current += 1;

  //   setTimeout(() => {
  //     if (clickCountRef?.current === 1) {
  //       if (catalogs.length > 0) {
  //         setCatalogs(params?.row?.name);
  //       }
  //     }
  //     clickCountRef.current = 0;
  //   }, 200);
  // };

  const getRowClassName = (params: any) => {
    if (catalogs.length > 0 && params?.row?.name === catalogs) {
      return 'rowHighlighted';
    }
    return 'selectedRow';
  };

  useEffect(() => {
    if (!searchText?.length) {
      setFileLocationData({ data: {} }); setIsSearching(false); setIsProcessing(false); setDataSearched(false);
      if (cancelToken) cancelToken.cancel();
      if (catalogs?.length) { setCatalogs(''); }
    }
  }, [searchText, catalogs]);

  useEffect(() => (() => {
    clearTimeout(apiCall);
  }), [searchText]);

  function CustomFooter(): JSX.Element {
    return (
      <GridFooterContainer>
        <Box sx={{ display: 'flex', alignItems: 'center', ml: '10px' }}>
          <Tooltip title="Show JSON">
            <span>
              <IconButton size="medium" onClick={() => setShowJsonPayload(true)}>
                <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
              </IconButton>
            </span>
          </Tooltip>
          {isProcessing && (
          <>
            <Typography variant="subtitle1" color="primary" sx={{ ml: '16px' }}>Processing</Typography>
            <Typography
              color="#7B61FF"
              variant="h6"
              className="dot-pulse"
              sx={{ ml: '25px', mt: '10px' }}
            />
          </>
          )}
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
                    placeholder="Search for file locations"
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
                          <IconButton sx={{ p: 0 }} onClick={() => { if (searchText?.length >= 2) { setDataSearched(true); getAllSearchData(searchText, 'start', newUuid); if (catalogs?.length) { setCatalogs(''); } } }}>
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
                      if (e.key === 'Enter' && e?.target?.value?.length >= 2) { setDataSearched(true); setSearchText(e.target.value); getAllSearchData(e.target.value, 'start', newUuid); if (catalogs?.length) { setCatalogs(''); } }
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
                            getAllSearchData(e, 'start', newUuid);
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
            <Typography fontSize="12px" sx={{ color: '#7E7F86D9' }}>{fileLocationData.count > 0 ? `About ${fileLocationData.count} results (${fileLocationData.searchTime} seconds)` : ' '}</Typography>
          </Box>
        </Box>

        <Box>
          <RadioGroup
            name="searchType"
            sx={{ display: 'flex', flexDirection: 'row', mt: '10px' }}
            value={searchType}
            onChange={(e) => {
              setSearchType(e?.target?.value);
              // getAllSearchData(searchText, 'start', newUuid, e?.target?.value);
            }}
          >
            <FormControlLabel
              value="files"
              control={<Radio />}
              label="File Search"
              // disabled={!searchText?.length}
            />
            <FormControlLabel
              value="clips"
              control={<Radio />}
              label="Clip Search"
              // disabled={!searchText?.length}
            />
          </RadioGroup>
        </Box>

        <SdPageContainer sx={{ maxHeight: 'calc(100vh - 300px)', height: 'calc(100vh - 300px)', mt: '10px' }}>
          <Box
            onMouseOver={() => markSearchText()}
            sx={{ height: '100%', width: '100%' }}
          >
            <SdTable
              className="markDiv"
              headerColor={darkPrimary.dark}
              loading={isSearching}
              columns={getColumns}
              rows={fileLocationData?.data?.length ? fileLocationData?.data : []}
              rowCount={(fileLocationData.count > 0 && fileLocationData?.data?.length > 0) ? fileLocationData?.count : 0}
              getRowId={(e) => e?.storeJobGuid}
              checkboxSelection={false}
              getRowClassName={(e: GridRowClassNameParams<any>) => getRowClassName(e)}
              disableRowSelectionOnClick
              autoHeight={false}
              // paginationMode="client"
              // paginationModel={paginationModel}
              // onPaginationModelChange={(e) => handlePaginationModelChange(e)}
              slots={{
                // footer: CustomPagination,
                noRowsOverlay: () => (
                  <Stack height="100%" alignItems="center" justifyContent="center">
                    {isDataSearched ? 'No rows' : 'Type atleast 2 characters in the search bar to see results'}
                  </Stack>
                ),
                footer: CustomFooter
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
            url: '/wildfly/globalSearch',
            jsonData: {
              searchAction: 'start',
              searchQuery: searchText.trim(),
              currSearchUuid: newUuid,
              searchType
            },
          }
        ]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
