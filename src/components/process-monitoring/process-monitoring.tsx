/* eslint-disable react/no-array-index-key */
/* eslint-disable no-nested-ternary */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import useToast from 'src/hooks/use-toast';
import { Box, Button, ButtonGroup, Checkbox, Chip, CircularProgress, FormControl, FormHelperText, IconButton, Menu, MenuItem, styled, Tooltip, Typography } from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { useEffect, useMemo, useState } from 'react';
import { Edit, Search, Sync } from '@material-ui/icons';
import { GridColDef, GridFooterContainer, GridPagination, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { SdTable } from 'src/shared/components/sd-table';
import { DeleteOutlined, VerticalAlignBottomRounded, Warning } from '@mui/icons-material';
import { darkError, darkPrimary, darkSecondary, lightNeutral, lightSuccess } from 'src/colors';
import { projectApi } from 'src/api/project';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { usePopover } from 'src/hooks/use-popover';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { formateDurationMs, formateSize, formatStatus } from 'src/shared/utils/commonFunctions';
import Close from '@mui/icons-material/Close';
import axios from 'axios';
import debounce from 'src/shared/utils/debounce';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdSelect } from 'src/shared/components/sd-select';
import { useMounted } from 'src/hooks/use-mounted';
import { UnlockedCollection } from 'src/icons/unlocked-collection';
import { EditCollectionIcon } from 'src/icons/edit-collection';
import { Filter, Filter as FilterIcon } from 'src/icons/filter';
import { ArrowDropDownIcon } from '@mui/x-date-pickers';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { DeleteFilterIcon } from 'src/icons/delete-filter';
import { EditFilterIcon } from 'src/icons/edit-filter';
import { Browse } from 'src/icons/browse';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import { ReportDialog } from '../catalog-run-reports/reports-dialog';
import { ConfirmationDialog } from '../confirmation-dialog';
import { ProcessMonitoringGroupingDialog } from './process-monitoring-grouping-dialog';
import { ModuleListDialog } from './moduleList-dialog';
import { AutocompleteField } from '../autocomplete-field';
import { ProcessCentralFilterDialog } from './process-monitoring-filter-dialog';
import { ProcessHistoryViewDialog } from './process-history-view-dialog';
import ProcessConfigDialog from './process-config-dialog';

type FilterKey =
  | 'from'
  | 'to'
  | 'processName'
  | 'processType'
  | 'hostname'
  | 'operator'
  | 'status'
  | 'filteredBy';

const processStatus = ['Started', 'Waiting', 'Completed', 'Failed'];

const StyledBadge = styled(Box)(
  () => ({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '10px',
    color: darkSecondary.contrast,
    height: '24px',
    width: '24px',
    borderRadius: '50%',
    backgroundColor: darkSecondary.main,
  })
);

const QueryRoot = styled('div')({
  overflowX: 'auto',
  overflowY: 'hidden',
  display: 'flex',
  width: '100%',
  // maxWidth: '400px',
  height: '100%',
  '&::-webkit-scrollbar': { display: 'none', width: '0px' },
});

export const ProcessMonitoring = () => {
  const settings: any = JSON.parse(localStorage.getItem('settings'));
  const mounted = useMounted();

  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [anchorRef, open, handleOpen, handleClose] = usePopover();
  const [filterRef, isFilterMenuopen, handleFilteMenurOpen, handleFilterMenuClose] = usePopover();

  const [isOpenGroupDialog, setIsOpenGroupingDialog] = useState(false);
  const [anchorFilterTypeRef, isFilterTypeopen, handleIsFilterTypeOpen, handleIsFilterTypeClose] = usePopover();

  const [reports, setReports] = useState({
    loading: false,
    data: [],
    totalRecords: 0
  });
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: settings.pageSize || 25,
  });
  const [searchText, setSearchText] = useState('');
  const [isReloadList, setIsReloadList] = useState(false);
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [deleteId, setDeleteId] = useState('');
  const [sortModel, setSortModel] = useState<any>([{ field: 'createdAt', sort: 'asc' }]);
  const [downloadProgress, setDownloadProgress] = useState({});
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const [isOpenModuleDataDialog, setIsOpenModuleDataDialog] = useState(false);
  const [moduleID, setModuleID] = useState<any>('');
  const [moduleName, setModuleName] = useState<any>('');
  const [groupList, setGroupList] = useState([]);
  const [selectGroup, setSelectGroup] = useState('');
  const [selectGroupId, setSelectGroupId] = useState('');
  const [checkStatus, setCheckStatus] = useState([]);
  const [isEditClick, setIsEditClick] = useState(false);
  const [isOpenHistoryViewDialog, setIsOpenHostoryViewDialog] = useState(false);
  const [historyViewData, setHistoryViewData] = useState({});
  const [flagRef, flagOpen, handleFlagOpen, handleFlagClose] = usePopover();
  const [filterDropDownList, setFilterDropDownList] = useState([]);
  const [savedFilterVal, setSavedFilterVal] = useState('');
  const [SaveFilterId, setSaveFilterId] = useState('');
  const [deleteSelectedFilter, setDeleteSelectedFilter] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editDataID, setEditDataId] = useState('');
  console.log('🚀 ~ editDataID:', editDataID);
  const [editDataName, setEditDataName] = useState('');
  console.log('🚀 ~ editDataName:', editDataName);
  const [allFilterData, setAllFilterData] = useState([{ filteredBy: '', status: [], from: '', to: '', processName: '', processType: '', hostname: '', operator: '' }]);
  const [DefaultSelCondition, setDefaultSelCondition] = useState('and');
  const [isProcessHistoryShow, setIsProcesHistoryShow] = useState(false);
  const [ProcessStatusHistoryData, setProcessStatusHistoryData] = useState({});
  const [infoDialog, setInfoDialog] = useState(false);
  const [isConfigDialogOpen, setIsConfigDialogOpen] = useState(false);
  const [deleteIds, setDeleteIds] = useState('');
  const [isRunsListCall, setIsRunsListCall] = useState(false);
  const [processDetails, setProcessDetails] = useState({ processType: '', processName: '', processGuid: '' });
  const [processSchema, setProcessSchema] = useState<any>({});
  const [isSchemaLoaded, setIsSchemaLoaded] = useState(false);
  const [noConfigDialog, setNoConfigDialog] = useState(false);

  const [isOpenFilterDialog, setIsOpenFilterDialog] = useState(false);

  const deleteReport = async (id) => {
    try {
      const res = await projectApi.deleteReport(id);
      handleToastOpen({
        message: res?.message,
        status: true
      });
      setDeleteId('');
      setIsReloadList(true);
    } catch (error) {
      console.error(error);
    }
  };

  const getProjectCollection = async () => {
    try {
      const payload = {
        sortField: 'createdAt',
        sortOrder: -1
      };
      const resp = await projectApi.groupList(payload);
      if (mounted.current) {
        const respWithoutNogroup = resp?.data?.filter((item) => item?.name !== 1);
        respWithoutNogroup?.sort((a, b) => a?.name - b?.name);
        const finalResp = [...respWithoutNogroup];
        setGroupList(finalResp);
      }
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message,
      });
    }
  };

  const getProcessRunsConfig = async (processType, processName, processGuid) => {
    const Payload = {
      processType,
      processName,
      processGuid
    };
    try {
      const res = await projectApi.processRunConfig(Payload);
      if (Object.keys(res?.data?.config || {})?.length > 0) {
        setProcessSchema(res?.data);
        setProcessDetails({ processType, processName, processGuid });
        setIsConfigDialogOpen(true);
      } else {
        setNoConfigDialog(true);
      }
    } catch (error) {
      setNoConfigDialog(true);
      console.error(error);
    } finally {
      setIsSchemaLoaded(false);
    }
  };

  const getSavedFilters = async () => {
    try {
      const resp = await projectApi.getSavedFilters('processRun', 'process');
      if (mounted.current) {
        setFilterDropDownList([...resp]);
      }
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message,
      });
    }
  };

  const deleteFilter = async (id) => {
    try {
      const result = await projectApi.deleteFilter(id);
      if (mounted.current) {
        handleToastOpen({
          status: true,
          message: result.message
        });
      }
      getSavedFilters();
      // setFilterList((prev) => prev.filter((flt) => flt._id !== id));
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    }
  };

  function buildQuery(filterList) {
    const query: any = {};

    const statusFilter = filterList?.find((f) => f?.filteredBy === 'status');
    if (statusFilter?.status?.length) {
      query.status = statusFilter?.status;
    }

    const dateFilter = filterList?.find((f) => f?.filteredBy === 'date');
    if (dateFilter?.from || dateFilter?.to) {
      query.statusDate = {
        ...(dateFilter?.from ? { from: dateFilter?.from } : {}),
        ...(dateFilter?.to ? { to: dateFilter?.to } : {}),
      };
    }

    const dynamicFields = ['processName', 'processType', 'hostname'];

    filterList.forEach((f) => {
      if (dynamicFields?.includes(f?.filteredBy)) {
        const field = f?.filteredBy;
        const value = f[field];
        const { operator } = f;

        if (operator && value?.toString()?.trim()?.length > 0) {
          if (!query[field]) {
            query[field] = {};
          }
          query[field][operator] = value;
        }
      }
    });

    return query;
  }
  function hasValue(value: unknown): boolean {
    if (Array.isArray(value)) return value?.length > 0;
    if (typeof value === 'string') return value?.trim() !== '';
    return value !== null && value !== undefined;
  }
  const getprogressRuns = async (searchTerms = searchText, paginationDetails = paginationModel, groupSelected = selectGroupId, getstatus = allFilterData, condition = DefaultSelCondition) => {
    const arrayHasValue = getstatus?.some((obj) => Object.values(obj || {})?.some((v) => hasValue(v)));

    const statusFilter = getstatus.find((item) => item.filteredBy === 'status');
    const dateFilter = getstatus.find((item) => item.filteredBy === 'date');

    const payload = {
      page: paginationDetails?.page * paginationDetails?.pageSize,
      limit: paginationDetails?.pageSize,
      // sort: sortDetails?.field,
      // order: sortDetails?.sort,
      ...(searchTerms?.length > 0 ? { search: searchTerms } : {}),
      ...(dateFilter?.from ? { from: dateFilter.from } : {}),
      ...(dateFilter?.to ? { to: dateFilter.to } : {}),
      ...(statusFilter?.status?.length ? { status: statusFilter.status } : {})
      // moduleType: ['TRANSCODE'],
      // moduleGuid: ['mod-test-001'],
      // hostname: '10.0.0.11',
      // from: '2025-08-10T00:00:00Z',
      // to: '2025-08-12T00:00:00Z',
      // ...(searchTerms?.length > 0 && { searchTerms }),
      // ...(sortDetails?.field?.length > 0 && { sortField: sortDetails?.field }),
      // ...(sortDetails?.field?.length > 0 && { sortOrder: sortDetails?.sort === 'desc' ? -1 : 1, })
    };

    const advancePayload = {
      conditionType: condition,
      query: {
        ...buildQuery(getstatus),
        startFrom: paginationDetails?.page * paginationDetails?.pageSize,
        rowsPerPage: paginationDetails?.pageSize
      }
    };
    setReports((prev) => ({
      ...prev,
      loading: true,
    }));
    try {
      const response = arrayHasValue === true ? await projectApi.GetProcessCentralAdvanceSearch(advancePayload) : groupSelected?.length > 0 ? await projectApi.getProcessGroup(groupSelected) : await projectApi.processRunsList(payload);

      setReports({
        loading: false,
        data: groupSelected?.length > 0 ? response?.data?.processRuns?.filter((item) => item !== null) : arrayHasValue === true ? response?.result : response?.data,
        totalRecords: response?.totalRecords
      });
    } catch (error) {
      console.error(error);
      if (error) {
        setReports({
          loading: false,
          data: [],
          totalRecords: 0
        });
      }
    } finally {
      setIsReloadList(false);
    }
  };

  const getColumns = useMemo(() => {
    const columns: GridColDef[] = [
      {
        field: 'processName',
        headerName: 'Process Name',
        // width: 160,
        flex: 2,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          return (
            <span>
              {row?.processName}
            </span>
          );
        }
      },
      {
        field: 'processType',
        headerName: 'Process Type',
        // width: 140,
        flex: 2,
        renderCell: (params: GridValueGetterParams) => `${params.row?.processType?.replace('_', ' ')}`
      },
      {
        field: 'hostname',
        headerName: 'Host Name',
        // width: 150,
        flex: 1,
        renderCell: (params: GridValueGetterParams) => (params?.row?.hostname)
      },
      {
        field: 'createdAt',
        headerName: 'Date & Time',
        // width: 180,
        flex: 2,
        renderCell: (params: GridValueGetterParams) => {
          const { row: { createdAt } } = params;
          const time = createdAt?.replace('T', ' ').substring(0, createdAt?.length - 5) || '';
          return (
            <span>
              {time}
            </span>
          );
        }
      },
      {
        field: 'status',
        headerName: 'Status',
        // width: 120,
        flex: 1,
        renderCell: (params: GridValueGetterParams) => {
          const { row: { status, processGuid, processName } } = params;
          return (
          // <Box sx={{ cursor: 'pointer' }} onClick={() => { setIsOpenHostoryViewDialog(true); setHistoryViewData(params?.row); }}>
            <Box onClick={() => {
              setModuleID(processGuid);
              setModuleName(processName);
              setIsOpenModuleDataDialog(true);
              setProcessStatusHistoryData(params?.row);
              setIsProcesHistoryShow(true);
            }}
            >
              <Tooltip title="Status History">
                {formatStatus(status)}
              </Tooltip>
            </Box>
          );
        }
      },
      {
        field: 'delete',
        headerName: 'Actions',
        // width: 40,
        flex: 1,
        sortable: false,
        resizable: false,
        disableColumnMenu: true,
        renderCell: (params: GridValueGetterParams) => {
          const { row: { processType, processName, processGuid } } = params;
          return (
            <Box sx={{ display: 'flex', gap: '4px' }}>
              <Tooltip title="Run History">
                <IconButton
                  size="small" onClick={() => {
                    setModuleID(processGuid);
                    setModuleName(processName);
                    setIsOpenModuleDataDialog(true);
                    setIsProcesHistoryShow(false);
                  // if (reindexingStatus !== 'Not running') {
                  //   handleOpenReindexing();
                  // } else {
                  //   getDirStats(file, sourcePath);
                  // }
                  }}
                >
                  <VisibilityIcon sx={{ color: '#7B61FF' }} fontSize="small" />
                </IconButton>
              </Tooltip>

              <Tooltip title="Config">
                <IconButton size="small">
                  <SettingsRoundedIcon
                    sx={{ color: '#7B61FF' }}
                    fontSize="small"
                    onClick={() => {
                      setIsSchemaLoaded(true);
                      getProcessRunsConfig(processType, processName, processGuid);
                    }}
                  />
                </IconButton>
              </Tooltip>
              <Tooltip title="Delete">
                <IconButton size="small" onClick={() => setDeleteIds(params?.row?._id)}>
                  <DeleteOutlined sx={{ color: '#BD3D44' }} fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          );
        },
      },
    ];
    return columns;
  }, [downloadProgress]);

  const handlePaginationModelChange = (e) => {
    setPaginationModel({ page: e?.page, pageSize: e?.pageSize });
    getprogressRuns(searchText, e, selectGroupId);
  };

  const handleSortModelChange = (e) => {
    setSortModel(e);
    getprogressRuns(searchText, paginationModel, selectGroupId);
  };

  useEffect(() => {
    const apiCall = setInterval(() => {
      getprogressRuns(searchText, paginationModel, selectGroupId, allFilterData, DefaultSelCondition);
    }, 20000);

    return (() => {
      clearInterval(apiCall);
    });
  }, [paginationModel, searchText, selectGroupId, allFilterData, DefaultSelCondition]);

  const handleSearchChange = (value) => {
    // setSearchText(value);
    // if (value?.length > 0) {
    //   debounce(() => getReports(value, paginationModel, sortModel[0]), 1000);
    // } else {
    //   getReports('', paginationModel, sortModel[0]);
    // }
    // getprogressRuns(value, paginationModel, sortModel[0], selectGroupId);
  };

  const deleteProcessData = async (ids) => {
    try {
      const res = await projectApi.deleteProcessData(ids);
      if (mounted.current) {
        if (!isOpenModuleDataDialog) {
          getprogressRuns();
        } else {
          setIsRunsListCall(true);
        }
        handleToastOpen({
          status: true,
          message: res?.message
        });
      }
    } catch (err) {
      handleToastOpen({
        status: true,
        message: err?.message
      });
    }
  };

  useEffect(() => {
    getProjectCollection();
    getSavedFilters();
  }, []);

  useEffect(() => {
    if (!checkStatus?.length) {
      setSavedFilterVal('');
      setSaveFilterId('');
    }
  }, [checkStatus]);

  useEffect(() => {
    if (isReloadList) {
      getprogressRuns();
    }
  }, [isReloadList]);

  useEffect(() => {
    const hasAnyFilter = allFilterData?.some((filter) => {
      if (filter?.filteredBy === 'status') return filter?.status?.length > 0;
      if (filter?.filteredBy === 'date') return filter?.from || filter?.to;
      if (filter?.filteredBy === 'processName') return filter?.processName?.trim()?.length > 0;
      if (filter?.filteredBy === 'processType') return filter?.processType?.trim()?.length > 0;
      if (filter?.filteredBy === 'hostname') return filter?.hostname?.trim()?.length > 0;
      return false;
    });

    if (!hasAnyFilter) {
      setSavedFilterVal('');
      setSaveFilterId('');
    }
  }, [allFilterData]);

  useEffect(() => {
    debounce(() => getprogressRuns(searchText, paginationModel, selectGroupId, allFilterData, DefaultSelCondition), 1000);
    // getprogressRuns(searchText, paginationModel, sortModel[0]);
  }, [paginationModel, searchText, selectGroupId, allFilterData, DefaultSelCondition]);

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
        <GridPagination />
      </Box>
    </GridFooterContainer>
  );

  const handleDeleteChip = (filterIndex: number, statusIndex?: number, key?: FilterKey) => {
    setAllFilterData((prev) => prev?.flatMap((item, i) => {
      if (i !== filterIndex) return item;
      if (key) return [];
      return {
        ...item,
        ...(item.status?.length === 1 && { filteredBy: '' }),
        status: item?.status?.filter((_, idx) => idx !== statusIndex)
      };
    }));
  };

  const getFilterDetail = async (id, filterName, isEdit = false) => {
    try {
      const result = await projectApi.getFilterDetail(id);
      // const filterPayload = Object.values(result?.filterPayload[0]);
      if (mounted.current) {
        const filterPayload = result?.filterPayload[0]?.status;
        setSavedFilterVal(filterName);
        setSaveFilterId(id);
        if (isEdit) {
          const statusObj = { filteredBy: 'status', status: [], from: '', to: '' };
          const dateObj = { filteredBy: 'date', status: [], from: '', to: '' };

          result?.filterPayload.forEach((item) => {
            if (item.status) statusObj.status = item?.status;
            if (item.from) dateObj.from = item?.from;
            if (item.to) dateObj.to = item?.to;
          });

          const structuredPayload = [];

          if (statusObj?.status?.length > 0) structuredPayload.push(statusObj);
          if (dateObj?.from || dateObj?.to) structuredPayload.push(dateObj);
          setAllFilterData([...result?.filterPayload[0]?.payload[0]]);
          setDefaultSelCondition(result?.filterPayload[0]?.condition);

          // setEditMode(true);
          // setEditFilter({ filterName, id, filter: filterPayload });
          // setCheckStatus([...filterPayload]);
          setIsOpenFilterDialog(true);
        } else {
          const statusObj = { filteredBy: 'status', status: [], from: '', to: '' };
          const dateObj = { filteredBy: 'date', status: [], from: '', to: '' };

          result?.filterPayload.forEach((item) => {
            if (item.status) statusObj.status = item?.status;
            if (item.from) dateObj.from = item?.from;
            if (item.to) dateObj.to = item?.to;
          });

          const structuredPayload = [];

          if (statusObj?.status?.length > 0) structuredPayload.push(statusObj);
          if (dateObj?.from || dateObj?.to) structuredPayload.push(dateObj);
          setAllFilterData([...result?.filterPayload[0]?.payload[0]]);
          setDefaultSelCondition(result?.filterPayload[0]?.condition);
          // setCheckStatus([...filterPayload]);
          // setCurrentMode('active');
          // setEditMode(false);
          // setActiveFilter({ filterName, id, filter: filterPayload });
        }
      }
    } catch (err) {
      console.log(err);
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }
  };

  const getDialogContent = () => (
    <>
      <ul style={{ paddingLeft: 16, fontSize: '14px' }}>
        <li style={{ marginBottom: '12px' }}>
          <strong>Unique Run Tracking:</strong>
          {' '}
          Every process run is uniquely identified, ensuring clear distinction between multiple executions.
        </li>
        <li style={{ marginBottom: '12px' }}>
          <strong>Real-Time Monitoring:</strong>
          {' '}
          View live status updates, timestamps, and progress percentages for ongoing runs.
        </li>
        <li style={{ marginBottom: '12px' }}>
          <strong>Complete Audit Trails:</strong>
          {' '}
          Maintain detailed history of all status changes for auditing, compliance, and troubleshooting.
        </li>
        <li style={{ marginBottom: '12px' }}>
          <strong>Status Timeline:</strong>
          {' '}
          Track every change with historical context to debug issues or verify execution.
        </li>
        <li style={{ marginBottom: '12px' }}>
          <strong>Common Statuses:</strong>
          {' '}
          Easily see if a process is Waiting, Started, Completed, or Failed.
        </li>
      </ul>
      <Typography sx={{ fontSize: '14px' }}> Use Process Central to stay informed, maintain operational integrity, and ensure process accountability across all environments.</Typography>
    </>
  );

  return (
    <>
      <Toast />
      <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center', paddingTop: '26px' }}>
        <SdPageHeader
          isInfoIcon
          header="Process Central"
          handleClick={() => setInfoDialog(true)}
          subHeader={(
            <Typography variant="body2">
              Manage, monitor, and track all your process executions in one centralized interface.
              Each process run is uniquely identified,
              <br />
              logged, and monitored in real time, providing full visibility into status changes, progress, and historical activity.
            </Typography>
)}
          headerAction={(
            <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center', paddingTop: '12px', mb: '-14px' }}>
              <Button
                color="primary"
                onClick={() => { setIsOpenGroupingDialog(true); }}
                ref={anchorRef}
                size="large"
                // endIcon={<KeyboardArrowDownIcon />}
                variant="contained"
                sx={{
                  padding: '6px 16px',
                  '&:hover': {
                    backgroundColor: '#7B61FF',
                    border: 'none',
                  },
                }}
              >
                Create New Group
              </Button>
            </Box>
          )}
          padding="0px"
        />
      </Box>
      <Box>
        <SdPageContainer sx={{ marginTop: '25px', height: 'calc(100vh - 190px)', maxHeight: 'calc(100vh - 190px)' }}>
          <Box sx={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: '16px' }}>
            <SdInput
              placeholder="Search..."
              variant="outlined"
              value={searchText}
              disabled={selectGroupId?.length > 0 || allFilterData?.some((obj) => Object.values(obj || {})?.some((v) => hasValue(v)))}
              onChange={(e) => { if (e?.target?.value?.length > 0) { setSearchText(e?.target?.value); } else { setSearchText(''); handleSearchChange(''); } }}
              onKeyDown={(e: any) => { if (e.key === 'Enter' && e?.target?.value?.length) handleSearchChange(e?.target?.value); }}
              width="70%"
              sx={{
                '& .MuiOutlinedInput-root': {
                  paddingBottom: '4px',
                }
              }}
              InputProps={{
                endAdornment: (
                  <>
                    {searchText?.length > 0 && (
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <IconButton sx={{ p: 0 }} onClick={() => handleSearchChange(searchText)}>
                        <Search sx={{ color: 'gray' }} />
                      </IconButton>
                      <IconButton size="medium" onClick={() => { setSearchText(''); handleSearchChange(''); }} sx={{ p: '0px 8px' }}>
                        <Close sx={{ color: 'gray' }} />
                      </IconButton>
                    </Box>
                    )}
                  </>
                ),
              }}
            />
            <Box width="40%">
              <ButtonGroup aria-label="outlined primary button group" size="large">
                <Tooltip
                  title=""
                  PopperProps={{
                    style: {
                      zIndex: 0
                    }
                  }}
                >
                  <AutocompleteField
                    placeholder="Select Group"
                    options={groupList || []}
                    disabled={allFilterData?.some((obj) => Object.values(obj || {})?.some((v) => hasValue(v)))}
                    getOptionLabel={(option: any) => (option?.name ? option?.name : option)}
                    value={selectGroup}
                    onChange={(e, newValue: any) => {
                      const temp = groupList?.find((ele) => ele?.name === newValue?.name)?.name;
                      const tempId = groupList?.find((ele) => ele?.name === newValue?.name)?._id;

                      setSelectGroup(temp?.length ? temp : '');
                      setSelectGroupId(tempId?.length ? tempId : '');
                      // getprogressRuns(searchText, paginationModel, sortModel[0], tempId?.length ? tempId : '');

                    // localStorage.setItem('selectProjectCollection', temp?.length ? temp : selectProjectCollection);
                    }}
                    MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                    sx={{
                      '& .MuiInputBase-root .MuiOutlinedInput-input': {
                        height: '28px !important',
                        minHeight: '28px !important'
                      },
                      '& .MuiAutocomplete-inputRoot': {
                      // color: '#7B61FF',
                      // borderColor: '#658ffe80',
                        borderTopRightRadius: '0px',
                        borderBottomRightRadius: '0px',
                        paddingRight: '8px !important',
                        borderRight: 'hidden'
                      },
                      '& .MuiOutlinedInput-input': {
                        fontWeight: '400 !important',
                        fontSize: '14px !important'
                      },
                      // '@media (max-width: 1600px)': {
                      //   width: '160px'
                      // },
                      width: '200px',
                    }}
                    renderOption={(props, option: any) => (
                      <MenuItem key={option?._id} value={option?._id} {...props}>
                        <Box display="flex" alignItems="flex-start">
                          <UnlockedCollection />
                                    &nbsp;&nbsp;
                          {option?.name}
                        </Box>
                      </MenuItem>
                    )}
                  />
                </Tooltip>
                <Tooltip title="Manage Groups">
                  <Button
                    variant="contained"
                    disabled={allFilterData?.some((obj) => Object.values(obj || {})?.some((v) => hasValue(v)))}
                    size="large"
                    onClick={() => setIsOpenGroupingDialog(true)}
                    sx={{
                      borderLeft: 'hidden',
                      // borderTopLeftRadius: '0px',
                      // borderBottomLeftRadius: '0px',
                      border: '1px solid rgba(101, 143, 254, 0.5)'
                    }}
                  >
                    <EditCollectionIcon sx={{ p: 0 }} />
                  </Button>
                </Tooltip>
              </ButtonGroup>
            </Box>

            <Button
              variant="outlined"
              ref={filterRef}
              disabled={selectGroupId?.length > 0}
              size="large"
              sx={{ minWidth: '350px', maxWidth: '100%', width: '100%', height: '38px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: lightNeutral[900] }}
            >
              <Box display="flex" minWidth="290px">
                <FilterIcon
                  viewBox="0 0 20 20" sx={{ color: '#7B61FF' }}
                  onClick={() => {
                    setIsOpenFilterDialog(true);
                    setIsEditClick(false);
                    // setCurrentMode('active');
                    // setOpenFilterDialog(true);
                  }}
                />
                <QueryRoot
                  onClick={() => {
                    setIsOpenFilterDialog(true);
                    setIsEditClick(true);
                  }}
                >
                  {
                    // !editMode
                     savedFilterVal?.length > 0
                    && allFilterData?.some((filter) => {
                      if (filter?.filteredBy === 'status') return filter?.status?.length > 0;
                      if (filter?.filteredBy === 'date') return filter?.from || filter?.to;
                      if (filter?.filteredBy === 'processName') return filter?.processName?.trim()?.length > 0;
                      if (filter?.filteredBy === 'processType') return filter?.processType?.trim()?.length > 0;
                      if (filter?.filteredBy === 'hostname') return filter?.hostname?.trim()?.length > 0;
                      return false;
                    }) && (
                      <Tooltip title="Current Filter">
                        <Typography color="#9599ff" display="flex" alignItems="center" fontSize="14px" sx={{ whiteSpace: 'nowrap' }}>
                          {`${savedFilterVal}: `}
                        </Typography>
                      </Tooltip>
                     )
                  }
                  {/* {(!editMode && savedFilterVal?.length > 0)
                      && (
                        <Tooltip title="Current Filter">
                          <Typography color="#9599ff" display="flex" alignItems="center" fontSize="14px" sx={{ textWrap: 'nowrap' }}>{`${savedFilterVal}: `}</Typography>
                        </Tooltip>
                      )} */}
                  {allFilterData?.map((filterItem, filterIndex) => (
                    <>
                      {filterItem.filteredBy === 'status' && filterItem.status?.map((value, statusIndex) => (
                        <Tooltip key={`${filterIndex}-status-${statusIndex}`} title={value || ''}>
                          <Chip label={value} onDelete={() => handleDeleteChip(filterIndex, statusIndex)} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px', cursor: 'pointer' }} />
                        </Tooltip>
                      ))}
                      {filterItem.filteredBy === 'date' && (
                        <>
                          {filterItem.from && <Tooltip title="From Date"><Chip label={`From: ${new Date(filterItem.from).toLocaleDateString()}`} onDelete={() => handleDeleteChip(filterIndex, undefined, 'from')} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} /></Tooltip>}
                          {filterItem.to && <Tooltip title="To Date"><Chip label={`To: ${new Date(filterItem.to).toLocaleDateString()}`} onDelete={() => handleDeleteChip(filterIndex, undefined, 'to')} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} /></Tooltip>}
                        </>
                      )}
                      {(filterItem.filteredBy?.length > 0 && !['date', 'status'].includes(filterItem?.filteredBy)) && (
                        // <Tooltip key={`${filterIndex}-status-${statusIndex}`} title={value || ''}>
                        <Chip label={filterItem[filterItem.filteredBy] || ''} onDelete={() => handleDeleteChip(filterIndex, undefined, 'processName')} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px', cursor: 'pointer' }} />
                        // </Tooltip>
                      )}
                    </>
                  ))}
                </QueryRoot>

              </Box>

              <Box display="flex" alignItems="center">
                <Box display="flex" alignItems="center">
                  <Edit
                    color="primary" onClick={() => {
                      setIsOpenFilterDialog(true);
                      setIsEditClick(true);
                      setEditMode(true);
                      setEditDataId(SaveFilterId);
                      // setEditDataName(filterName);
                    }}
                  />
                </Box>
                <ArrowDropDownIcon onClick={handleFilteMenurOpen} />
              </Box>
            </Button>
            <Menu
              anchorEl={filterRef.current}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right'
              }}
              open={isFilterMenuopen}
              onClose={handleFilterMenuClose}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right'
              }}
              sx={{ '& .MuiPaper-root': { width: filterRef?.current?.clientWidth, maxHeight: '300px' } }}
            >
              {
                filterDropDownList?.length > 0 && filterDropDownList?.map(({ filterName, _id }) => (
                  <MenuItem
                  // selected
                    onClick={handleFilterMenuClose}
                  // key={123}
                  // value={123}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      height: '36px',
                      '&.Mui-selected': {
                        backgroundColor: '#323669'
                      }
                    }}
                  >
                    <Box
                      width="100%" onClick={() => {
                        getFilterDetail(_id, filterName);
                      }}
                    >
                      <Typography sx={{ fontSize: '14px' }}>
                        {filterName}
                      </Typography>
                    </Box>
                    <Box>
                      <IconButton
                        sx={{ marginRight: '12px' }} onClick={() => {
                          getFilterDetail(_id, filterName, true);
                          setIsEditClick(true);
                          setEditMode(true);
                          setEditDataId(_id);
                          setEditDataName(filterName);
                        }}
                      >
                        <EditFilterIcon />
                      </IconButton>
                      <IconButton onClick={() => {
                      // deleteFilter(_id);
                        setDeleteSelectedFilter(_id);
                      // handleClose();
                      }}
                      >
                        <DeleteFilterIcon />
                      </IconButton>
                    </Box>
                  </MenuItem>
                ))
              }
            </Menu>
            {
            reports?.data?.length > 0
            && (
              <Box ref={flagRef} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                <Button size="large" variant="outlined" data-testid="objectRefreshAll" startIcon={<Sync />} onClick={() => getprogressRuns(searchText, paginationModel)}>
                  Refresh
                </Button>
              </Box>
            )
            }
            {/* <Box width="235px">
              <SdSelect
                id="metadataType"
                data-testid="metadataType"
                name="metadataType"
                variant="outlined"
                onChange={(e:any) => onPropertyChange(index, e?.target?.value, type)}
                value={filter?.property?.name}
                placeholder="Search Metadata Type"
                sx={{
                  '& .MuiSelect-select': {
                    padding: '6.5px 14px'
                  }
                }}
              >
                {
                            metadataType.map((connection, index) => {
                              const { name, label } = connection;
                              return <MenuItem data-testid={`fsConnectionType${index}`} key={`connection-${name}-${index.toString()}-key`} value={name}>{label}</MenuItem>;
                            })
                          }
              </SdSelect>
            </Box> */}
          </Box>
          <Box sx={{ height: '100%', width: '100%', mt: 2 }}>
            <SdTable
              headerColor={darkPrimary.dark}
              loading={reports?.loading}
              rows={reports?.data}
              rowCount={reports?.totalRecords}
              columns={getColumns}
              rowUniqFieldName="_id"
              getRowId={(row) => row?._id}
              checkboxSelection={false}
              disableRowSelectionOnClick
              rowSelectionModel={rowSelectionModel}
              onRowSelectionModelChange={(selectionModel) => setRowSelectionModel(selectionModel)}
              onRowDoubleClick={(params) => {
                setModuleID(params?.row?.processGuid);
                setModuleName(params?.row?.processName);
                setIsOpenModuleDataDialog(true);
              }}
              paginationModel={paginationModel}
              onPaginationModelChange={(e) => handlePaginationModelChange(e)}
              paginationMode="server"
              // sortModel={sortModel}
              // onSortModelChange={(e) => handleSortModelChange(e)}
              // sortingMode="server"
              autoHeight={false}
              slots={{
                footer: () => <CustomFooter />
              }}
            />
          </Box>
        </SdPageContainer>
      </Box>

      <ConfirmationDialog
        message="Are you sure you want to delete selected report?"
        onCancel={() => setDeleteId('')}
        onConfirm={() => {
          deleteReport(deleteId);
        }}
        open={Boolean(deleteId?.length)}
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
        message="Are you sure you want to delete selected filter?"
        onCancel={() => setDeleteSelectedFilter('')}
        onConfirm={() => { deleteFilter(deleteSelectedFilter); setDeleteSelectedFilter(''); }}
        open={Boolean(deleteSelectedFilter?.length)}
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
        title="Key Capabilities:"
        variant="info"
        message=""
        open={infoDialog}
        onCancel={() => { setInfoDialog(false); }}
        extensionField={getDialogContent()}
      />

      <ConfirmationDialog
        message={`Are you sure you want to delete this ${isOpenModuleDataDialog ? 'Run' : 'process'}?`}
        onCancel={() => setDeleteIds('')}
        onConfirm={() => {
          deleteProcessData(deleteIds);
          setDeleteIds('');
          // if (isOpenModuleDataDialog) {
          //   setIsOpenModuleDataDialog(false);
          //   setIsProcesHistoryShow(false);
          //   setProcessStatusHistoryData([]);
          // }
        }}
        open={Boolean(deleteIds?.length > 0)}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      {isOpenFilterDialog && (
        <ProcessCentralFilterDialog
          open={isOpenFilterDialog}
          onClose={() => { setIsOpenFilterDialog(false); setIsEditClick(false); setEditMode(false); setEditDataName(''); setEditDataId(''); }}
          checkStatus={checkStatus}
          setCheckStatus={setCheckStatus}
          isEditClick={isEditClick}
          setSavedFilterVal={setSavedFilterVal}
          editMode={editMode}
          editDataID={editDataID}
          editDataName={editDataName}
          setAllFilterData={setAllFilterData}
          allFilterData={allFilterData}
          setDefaultSelCondition={setDefaultSelCondition}
          DefaultSelCondition={DefaultSelCondition}
          getSavedFilters={getSavedFilters}
          paginationModel={paginationModel}
          buildQuery={buildQuery}
        />
      )}

      {
        isOpenHistoryViewDialog && (
          <ProcessHistoryViewDialog
            open={isOpenHistoryViewDialog}
            onClose={() => { setIsOpenHostoryViewDialog(false); setHistoryViewData({}); }}
            historyViewData={historyViewData}
          />
        )
      }

      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{
          jsonData: {
            page: paginationModel?.page * paginationModel?.pageSize,
            limit: paginationModel?.pageSize,
            ...(searchText?.length > 0 && { searchTerms: searchText }),
            // ...(sortModel[0]?.field?.length > 0 && { sortField: sortModel[0]?.field }),
            // ...(sortModel[0]?.field?.length > 0 && { sortOrder: sortModel[0]?.sort === 'desc' ? -1 : 1, })
          },
          url: '/processCentral/run/listAll',
        }]}
        handleToastOpen={handleToastOpen}
      />
      )}
      {isOpenGroupDialog && (
      <ProcessMonitoringGroupingDialog
        open={isOpenGroupDialog}
        handleClose={() => setIsOpenGroupingDialog(false)}
        handleToastOpen={handleToastOpen}
      />
      )}
      {isOpenModuleDataDialog && (
        <ModuleListDialog
          open={isOpenModuleDataDialog}
          handleClose={() => { setIsOpenModuleDataDialog(false); setIsProcesHistoryShow(false); setProcessStatusHistoryData([]); }}
          moduleID={moduleID}
          target={flagRef?.current}
          moduleName={moduleName}
          isProcessHistoryShow={isProcessHistoryShow}
          ProcessStatusHistoryData={ProcessStatusHistoryData}
          setDeleteIds={setDeleteIds}
          setIsRunsListCall={setIsRunsListCall}
          isRunsListCall={isRunsListCall}
        />
      )}
      {isConfigDialogOpen && (
      <ProcessConfigDialog
        open={isConfigDialogOpen}
        handleClose={() => { setIsConfigDialogOpen(false); setProcessDetails({ processType: '', processName: '', processGuid: '' }); setProcessSchema({}); }}
        processDetails={processDetails}
        processSchema={processSchema?.config || {}}
        handleToastOpen={handleToastOpen}
        isSchemaLoaded={isSchemaLoaded}
      />
      )}
      {noConfigDialog && (
        <ConfirmationDialog
          message="No configuration available for this process."
          onCancel={() => setNoConfigDialog(false)}
          onConfirm={() => { setNoConfigDialog(false); }}
          open={noConfigDialog}
          confirmText="Ok"
          confirmBtncolor="success"
          confirmVariant="contained"
          title="Info"
          variant="info"
        />
      )}
    </>
  );
};
