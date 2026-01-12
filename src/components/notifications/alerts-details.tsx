/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-restricted-syntax */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import useToast from 'src/hooks/use-toast';
import { Box, Button, Chip, FormControl, FormControlLabel, IconButton, Menu, MenuItem, Tooltip, Typography, styled } from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { Search, Close, Save, OpenInNew } from '@material-ui/icons';
import { useEffect, useState } from 'react';
import { usePopover } from 'src/hooks/use-popover';
import { ChevronDown } from 'src/icons/chevron-down';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { GridColDef, GridSortModel, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { projectApi } from 'src/api/project';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { darkPrimary, lightNeutral } from 'src/colors';
import { EditFilterIcon } from 'src/icons/edit-filter';
import { DeleteFilterIcon } from 'src/icons/delete-filter';
import { Filter } from 'src/icons/filter';
import moment from 'moment';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { ConfirmationDialog } from '../confirmation-dialog';
import { NotificationsFilterDialog } from './notification-filter-dialog';

export const AlertsDetails = () => {
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [searchText, setSearchText] = useState('');
  const [anchorRef, openMenu, handleOpenMenu, handleCloseMenu] = usePopover();
  const [anchorRefActions, openActionMenu, handleOpenActionMenu, handleCloseActionMenu] = usePopover();
  const [isSaveClicked, setSaveClicked] = useState(false);
  const [savedSearchList, setSavedSearchList] = useState([]);
  const [editViewDetails, setEditViewDetails] = useState<any>({});
  const [deleteViewId, setDeleteViewId] = useState('');
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 });
  const [sortModel, setSortModel] = useState<GridSortModel>([{ field: 'receivedBy', sort: 'asc' }]);
  const [saveFilterDialog, setSaveFilterDialog] = useState({ open: false, isEditView: false });
  const [filterDetails, setFilterDetails] = useState<any>({ name: '', description: '' });
  const [notificationsList, setNotificationList] = useState({
    loading: false,
    data: [],
    totalRecords: 0
  });
  const [openFilterDialog, setOpenFilterDialog] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState({ filters: [], condition: 'and' });
  const [isEditFilterView, setIsEditFilterView] = useState(false);
  const [isApplyLoading, setApplyLoading] = useState(false);
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [deleteNotificationWarning, setDeleteNotificationWarning] = useState('');
  const [infoDialogOpen, setInfoDialogOpen] = useState(false);

  const properties = {
    users: 'User',
    type: 'Type',
    action: 'Action',
    dateTime: 'Date & Time'
  };

  const QueryRoot = styled('div')({
    overflowX: 'auto',
    overflowY: 'hidden',
    display: 'flex',
    width: '100%',
    maxWidth: '400px',
    height: '100%',
    '&::-webkit-scrollbar': { display: 'none', width: '0px' }
  });

  const jumpToModule = async (module, action, urlData) => {
    setNotificationList({ ...notificationsList, loading: true });
    if (module === 'users') {
      localStorage.setItem('Users', urlData?.data?.username);
      window.open('/dashboard/users', '_blank');
    }
    if (module === 'jobs') {
      const res = await projectApi.checkJobsAvailability(urlData?.data?.jobGuid);
      if (res?.isExist === true) {
        if (['start', 'stop'].includes(action)) {
          window.open(`/dashboard/projects/${urlData?.data?.jobGuid}/progress`, '_blank');
        } else {
          window.open(`/dashboard/projects/${urlData?.data?.jobGuid}`, '_blank');
        }
      } else {
        setInfoDialogOpen(true);
      }
    }
    if (module === 'queuedTasks') {
      window.open('/dashboard/queued-tasks', '_blank');
    }
    if (module === 'accessControl') {
      if (urlData?.data?.configType === 'fileSystem') {
        localStorage.setItem('selectedAccessTab', 'File System');
      } else if (urlData?.data?.configType === 'remote') {
        localStorage.setItem('selectedAccessTab', 'Remote');
      }
      window.open('/dashboard/settings/access-control', '_blank');
    }
    setNotificationList({ ...notificationsList, loading: false });
  };

  const columns: GridColDef[] = [
    {
      field: 'createdAt',
      headerName: 'Date & Time',
      // width: 200,
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <Typography sx={{ fontSize: '14px', fontWeight: 300, lineHeight: 1.6 }}>{moment(row?.createdAt).format('YYYY-MM-DD hh:mm:ss')}</Typography>
        );
      }
    },
    {
      field: 'receivedBy',
      headerName: 'User',
      // width: 100,
      flex: 0.5,
    },
    {
      field: 'module',
      headerName: 'Type',
      // width: 200,
      flex: 0.8,
    },
    {
      field: 'action',
      headerName: 'Action',
      // width: 300,
      flex: 1,
    },
    {
      field: 'description',
      headerName: 'Description',
      sortable: false,
      // width: 400,
      flex: 2,
    },
    {
      field: 'location',
      sortable: false,
      disableColumnMenu: false,
      resizable: false,
      headerName: 'Location',
      // width: 90,
      flex: 0.7,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <IconButton disabled={row?.action === 'delete'} onClick={() => jumpToModule(row?.module, row?.action, row?.urlData)}>
            <OpenInNew color={row?.action === 'delete' ? 'disabled' : 'primary'} />
          </IconButton>
        );
      }
    },
  ];

  const getSortFieldName = (f) => {
    if (f === 'receivedBy') {
      return 'user';
    }
    if (f === 'module') {
      return 'type';
    }
    if (f === 'action') {
      return 'action';
    }
    if (f === 'createdAt') {
      return 'date';
    }
    return '';
  };

  const getNotificationDetails = async (startsFrom = paginationModel.page * paginationModel.pageSize, rowsPerPage = paginationModel.pageSize, sortField = sortModel[0]?.field, sortOrder = sortModel[0]?.sort) => {
    const payload = {
      startsFrom,
      rowsPerPage,
      ...(sortField?.length > 0 && { sortField: getSortFieldName(sortField) }),
      ...(sortField?.length > 0 && { sortOrder: sortOrder === 'desc' ? -1 : 1 })
    };
    setNotificationList({ ...notificationsList, loading: true });
    try {
      const result = await projectApi.getNotifications(payload);
      setNotificationList({ data: result?.results, totalRecords: result?.totalRecords, loading: false });
    } catch (e) {
      console.error(e);
      setNotificationList({ ...notificationsList, loading: false });
    }
  };

  const applyFilter = async (filters, condition, startsFrom = paginationModel.page * paginationModel.pageSize, rowsPerPage = paginationModel.pageSize, sortField = sortModel[0]?.field, sortOrder = sortModel[0]?.sort, searchTerms = searchText) => {
    setApplyLoading(true);
    const payload = {
      condition,
      user: filters?.find((e) => e?.property === 'users')?.value?.map((el) => el?.value),
      type: filters?.find((e) => e?.property === 'type')?.value?.map((el) => el?.value),
      action: filters?.find((e) => e?.property === 'action')?.value?.map((el) => el?.value),
      ...((filters?.find((e) => e?.property === 'dateTime')) && { date: {
        [filters?.find((e) => e?.property === 'dateTime')?.operator]: filters?.find((e) => e?.property === 'dateTime')?.value
      } }
      ),
      ...(searchTerms?.length > 0 && { searchTerms }),
      ...(sortField?.length > 0 && { sortField: getSortFieldName(sortField) }),
      ...(sortField?.length > 0 && { sortOrder: sortOrder === 'desc' ? -1 : 1 }),
      startsFrom,
      rowsPerPage
    };
    setNotificationList((prev) => ({ ...prev, loading: true }));
    try {
      const result = await projectApi.getFilteredNotifications(payload);
      setAppliedFilters({ filters, condition });
      setNotificationList({ data: result?.results, totalRecords: result?.totalRecords, loading: false });
      setOpenFilterDialog(false); setIsEditFilterView(false);
    } catch (e) {
      console.error(e);
      setNotificationList((prev) => ({ ...prev, loading: false }));
    } finally {
      setApplyLoading(false);
    }
  };

  // Save new search
  const saveNewSearch = async () => {
    const payload = {
      name: filterDetails?.name,
      searchType: 'notification',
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
        applyFilter(appliedFilters?.filters, appliedFilters?.condition, undefined, undefined, undefined, undefined, result?.searchedData);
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
      searchType: 'notification',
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
      setSaveFilterDialog({ open: false, isEditView: false });
      setSaveClicked(false);
      setFilterDetails({ name: '', description: '', searchedData: '' });
    }
  };

  // Delete Search data
  const deleteNotification = async (deletionType) => {
    setNotificationList({ ...notificationsList, loading: true });
    const payload = {
      deletionType, // all or selected
      ...(deletionType === 'selected' && { notificationIds: rowSelectionModel })
    };
    try {
      const res = await projectApi.deleteNotification(payload);
      handleToastOpen({
        status: true,
        message: 'Notification(s) deleted successfully.'
      });
      setSearchText('');
      setAppliedFilters({ filters: [], condition: 'and' });
      getNotificationDetails();
    } catch (err) {
      handleToastOpen({
        status: true,
        message: err?.message
      });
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
      setDeleteViewId('');
    } catch (err) {
      handleToastOpen({
        status: true,
        message: err?.message
      });
    }
    handleCloseMenu();
  };

  const handleDeleteChip = (index) => {
    const temp = appliedFilters?.filters?.filter((e, i) => i !== index);
    if (!temp?.length && !searchText?.length) {
      getNotificationDetails();
    } else {
      applyFilter(temp, appliedFilters?.condition, undefined, undefined, undefined, undefined);
    }
    setAppliedFilters({ ...appliedFilters, filters: temp });
  };

  const handlePaginationModelChange = (e) => {
    setPaginationModel(e);
    if (appliedFilters?.filters?.length > 0) {
      applyFilter(appliedFilters?.filters, appliedFilters?.condition, e.page * e.pageSize, e.pageSize);
    } else {
      getNotificationDetails(e.page * e.pageSize, e.pageSize);
    }
  };

  const handleSortModelChange = (e) => {
    setSortModel(e);
    if (appliedFilters?.filters?.length > 0) {
      applyFilter(appliedFilters?.filters, appliedFilters?.condition, undefined, undefined, e?.length > 0 ? e[0]?.field : '', e?.length > 0 ? e[0]?.sort : '');
    } else {
      getNotificationDetails(undefined, undefined, e?.length > 0 ? e[0]?.field : '', e?.length > 0 ? e[0]?.sort : '');
    }
  };

  // // Get saved search list api
  useEffect(() => {
    (async () => {
      try {
        const res = await projectApi.getSavedSearchList('notification');
        setSavedSearchList(res);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  useEffect(() => {
    if (!searchText?.length) {
      if (appliedFilters?.filters?.length > 0) {
        applyFilter(appliedFilters?.filters, appliedFilters?.condition, undefined, undefined, undefined, undefined, '');
      } else {
        getNotificationDetails();
      }
    }
  }, [searchText]);

  const actionOptions = [
    {
      label: 'Clear All',
      action: () => { handleCloseActionMenu(); setDeleteNotificationWarning('all'); },
      disabled: false
    },
    {
      label: 'Remove Selected',
      // icon: <DeleteFilterIcon sx={{ 'svg path': { fill: !rowSelectionModel?.length && darkDisabled.contrast } }} />,
      action: () => { handleCloseActionMenu(); setDeleteNotificationWarning('selected'); },
      disabled: !rowSelectionModel?.length
    }
  ];

  return (
    <>
      <Toast />
      <SdPageHeader
        header="Alerts & Notifications"
        padding="30px 0px 20px 0px"
        headerAction={(
          <Box sx={{ width: 'calc(100% - 700px)', minWidth: '600px' }}>
            <Box ref={anchorRef} sx={{ width: '100%' }}>
              <SdInput
                fullWidth
                placeholder="Search for Description"
                variant="outlined"
                value={searchText}
                onChange={(e) => setSearchText(e?.target?.value)}
                sx={{ width: '100%',
                  '& .MuiOutlinedInput-notchedOutline': {
                    border: 'none !important'
                  },
                }}
                onKeyDown={(e: any) => {
                  if (e?.key === 'Enter' && e?.target?.value?.length > 0) { setSearchText(e?.target?.value); applyFilter(appliedFilters?.filters, appliedFilters?.condition, undefined, undefined, undefined, undefined, e?.target?.value); }
                }}
                InputProps={{
                  startAdornment: (
                    <IconButton size="medium" sx={{ pl: 0 }}>
                      <Search sx={{ color: 'gray' }} />
                    </IconButton>
                  ),
                  endAdornment: (
                    <Box sx={{ display: 'flex' }}>
                      {searchText?.length > 0 && (
                      <>
                        <IconButton size="medium" onClick={() => { setSearchText(''); }}>
                          <Close sx={{ color: 'gray' }} />
                        </IconButton>
                        <IconButton size="medium" onClick={() => { if (searchText?.length) { setSaveFilterDialog({ open: true, isEditView: false }); } }}>
                          <Save sx={{ fontSize: '22px', color: '#7b61ff' }} />
                        </IconButton>
                      </>
                      )}
                      <IconButton onClick={() => { if (savedSearchList?.length > 0) handleOpenMenu(); }}>
                        <ChevronDown sx={{ color: 'gray' }} />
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
                      <IconButton onClick={() => setDeleteViewId(e?._id)}>
                        <DeleteFilterIcon />
                      </IconButton>
                    </Box>
                  </MenuItem>
                ))}
              </Box>
            </Menu>
          </Box>
        )}
      />
      <Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px', height: '60px' }}>
            {/* Search Box */}
            <Box sx={{ display: 'flex', width: '100%', gap: '20px', alignItems: 'center' }}>
              {/* <Button
                sx={{ p: 0, width: '160px', minWidth: '140px' }}
                startIcon={<Save sx={{ fontSize: '22px', color: !searchText?.length && 'gray' }} />}
                variant="outlined"
                disabled={!searchText?.length}
                onClick={() => { if (searchText?.length) { setSaveFilterDialog({ open: true, isEditView: false }); } }}
              >
                Save Search
              </Button> */}
              {/* <Button
                sx={{ minWidth: '90px', width: '90px' }}
                startIcon={<Filter />}
                variant="outlined"
                onClick={() => setOpenFilterDialog(true)}
              >
                Filter
              </Button> */}
              <Button
                variant="outlined"
                sx={{ width: '100%', height: '38px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: lightNeutral[900] }}
              >
                <Box sx={{ display: 'flex', minWidth: '360px' }}>
                  <Filter
                    viewBox="0 0 20 20" sx={{ marginRight: '0px', color: '#7b61ff' }}
                    onClick={() => {
                      setIsEditFilterView(false);
                      setOpenFilterDialog(true);
                    }}
                  />
                  <QueryRoot
                    onClick={() => {
                      setIsEditFilterView(true);
                      setOpenFilterDialog(true);
                    }}
                  >
                    {appliedFilters?.filters?.length > 0 && appliedFilters?.filters?.map((filter, index) => (
                      <Tooltip title={(filter?.property === 'dateTime' ? filter.value : filter?.value?.map((e) => e?.label)?.join(', ')) || ''}>
                        <Chip style={{ cursor: 'pointer' }} label={properties[filter?.property]} onDelete={() => handleDeleteChip(index)} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                      </Tooltip>
                    ))}
                  </QueryRoot>
                </Box>
              </Button>
              <Button
                color="primary"
                onClick={handleOpenActionMenu}
                ref={anchorRefActions}
                size="large"
                endIcon={<KeyboardArrowDownIcon />}
                variant="contained"
                sx={{
                  padding: '6px 16px',
                  '&:hover': {
                    backgroundColor: '#7B61FF',
                    border: 'none',
                  },
                }}
              >
                Actions
              </Button>
              <Menu
                anchorEl={anchorRefActions.current}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'right'
                }}
                open={openActionMenu}
                onClose={handleCloseActionMenu}
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right'
                }}
              >
                {
                  actionOptions?.map((e, i) => (
                    <MenuItem key={e?.label} value={e?.label} onClick={e?.action} disabled={e?.disabled} sx={{ padding: '8px 16px', gap: '10px', width: '200px' }}>
                      {/* {e?.icon} */}
                      {e?.label}
                    </MenuItem>
                  ))
                }
              </Menu>
            </Box>
          </Box>
        </Box>
        <SdPageContainer sx={{ maxHeight: 'calc(100vh - 190px)', height: 'calc(100vh - 190px)' }}>
          <Box
            sx={{ height: '100%', width: '100%' }}
          >
            <SdTable
              headerColor={darkPrimary.dark}
              loading={notificationsList?.loading}
              columns={columns}
              rows={notificationsList?.data}
              rowCount={notificationsList?.totalRecords}
              getRowId={(e) => e._id}
              disableRowSelectionOnClick
              autoHeight={false}
              paginationModel={paginationModel}
              onPaginationModelChange={(e) => handlePaginationModelChange(e)}
              paginationMode="server"
              sortModel={sortModel}
              onSortModelChange={(e) => handleSortModelChange(e)}
              sortingMode="server"
              rowSelectionModel={rowSelectionModel}
              onRowSelectionModelChange={(rowSelection) => {
                setRowSelectionModel(rowSelection);
              }}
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
              saveNewSearch();
            } else if (saveFilterDialog?.isEditView && filterDetails?.name?.length && filterDetails?.description?.length && filterDetails?.searchedData?.length && !savedSearchList?.filter((e) => e?.name !== editViewDetails?.name)?.some((e) => e?.name === filterDetails?.name)) {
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
                        error={isSaveClicked && !filterDetails?.searchedData?.length}
                        helperText={isSaveClicked && !filterDetails?.searchedData?.length && 'Text is required'}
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
          onCancel={() => setDeleteViewId('')}
          onConfirm={() => {
            deleteSearchData(deleteViewId);
          }}
          open={Boolean(deleteViewId?.length)}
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
          message={`Are you sure you want to delete ${deleteNotificationWarning === 'selected' ? 'selected' : 'all'} notification?`}
          onCancel={() => setDeleteNotificationWarning('')}
          onConfirm={() => {
            deleteNotification(deleteNotificationWarning);
            setDeleteNotificationWarning('');
          }}
          open={!!deleteNotificationWarning?.length}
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
          message="This job is no longer available."
          onCancel={() => setInfoDialogOpen(false)}
          onConfirm={() => setInfoDialogOpen(false)}
          open={infoDialogOpen}
          cancelText=""
          confirmText="Ok"
          cancelBtnColor="error"
          cancelVariant="contained"
          confirmBtncolor="primary"
          confirmVariant="contained"
          title="Info"
          variant="info"
        />
      </Box>
      {
        openFilterDialog && (
        <NotificationsFilterDialog
          open={openFilterDialog}
          handleClose={() => { setOpenFilterDialog(false); setIsEditFilterView(false); }}
          appliedFilters={appliedFilters}
          isEditFilterView={isEditFilterView}
          applyFilter={applyFilter}
          isApplyLoading={isApplyLoading}
        />
        )
      }
    </>
  );
};
