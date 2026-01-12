/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { FC } from 'react';
import useWebSocket from 'react-use-websocket';
import { useMounted } from 'src/hooks/use-mounted';
import { useAuth } from 'src/hooks/use-auth';
import { ProjectsFilter } from 'src/components/dashboard/projects-filter';
import PropTypes from 'prop-types';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridFooterContainer, GridPaginationModel, GridRowClassNameParams, GridValueGetterParams, } from '@mui/x-data-grid-pro';
import { darkNeutral, darkPrimary } from 'src/colors';
import { Box, IconButton, styled, Switch, Tooltip } from '@material-ui/core';
import { useLocation, useNavigate } from 'react-router-dom';
import { isNeverStarted } from 'src/utils/is-never-started';
import { useSettings } from 'src/contexts/settings-context';
import { SdUtils } from 'src/shared/utils/sd-utils';
import { webSocketUrl } from 'src/api/auth';
import { getJobTypeIcon } from 'src/utils/get-job-type-icon';
import moment from 'moment';
import { LockedCollection } from 'src/icons/locked-collection';
import { UnlockedCollection } from 'src/icons/unlocked-collection';
import { formatLastRun, formatStatus } from 'src/shared/utils/commonFunctions';
import { applyPagination } from 'src/utils/apply-pagination';
import { basicFilter } from 'src/shared/utils/basicFilters';
import debounce from 'src/shared/utils/debounce';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { GetJsonIcon } from 'src/icons/get-json';
import { InfoOutlined } from '@mui/icons-material';
import { RecordInfoDialog } from 'src/shared/components/sd-record-info-dialog';
import { Park } from 'src/icons/park';
import { AIActions } from 'src/icons/aiActions';
import { getConnectionIcon } from 'src/shared/utils/cost-calculator-icons';
import { projectApi } from '../../api/project';
import type { Filter } from '../../types/filter';
import type { Project } from '../../types/project';
import gtm from '../../lib/gtm';
import { ProjectStatusCountAllListview } from './project-status-count-all-listview';
import { ProjectMenu } from '../project/project-menu';

const SDTableContainer = styled('div')(
  () => ({
    height: 'calc(100vh - 440px)'
  })
);

type StatusView =
  | 'allJobs'
  | 'activeJobs'
  | 'successJobs'
  | 'issuesJobs'
  | 'failure';

interface DashboardAllListviewProps {
  setLoading: (boolean) => void;
  handleToastOpen?: (result?: any) => void;
  handleToastClose?: () => void
}

interface ProjectsState {
  data?: {
    projects: Project[],
    totalRecords: Project[],
    projectsCount: number,
  };
  error?: string;
  isLoading: boolean;
}

interface Controller {
  filters: Array<{ property: string; value: string; operator: string }>;
  page: number;
  pageSize: number;
  query: string;
  sort: 'asc' | 'desc';
  sortBy: string;
  statusView: StatusView;
  listingView: 'list' | 'stats';
  jobType: any;
  collection: string;
  jobTags: any
}

export const DashboardAllListview: FC<DashboardAllListviewProps> = React.memo((props) => {
  const initialSorting = JSON.parse(localStorage.getItem('sorting'));
  const initiallyVisibleColumn = JSON.parse(localStorage.getItem('visibility'));
  const initiallySelectedJobs = JSON.parse(localStorage.getItem('jobType'));
  const initiallySelectedTags = JSON.parse(localStorage.getItem('jobTags'));
  const initiallySelectedCollection = JSON.parse(localStorage.getItem('collection'));

  const mounted = useMounted();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { setLoading, handleToastOpen, handleToastClose } = props;
  const { settings, saveSettings } = useSettings();

  const [rowSelectionModel, setRowSelectionModel] = React.useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState(false);
  const [projectSelectionForCollection, setProjectSelectionForCollection] = React.useState<number[]>([]);
  const [controller, setController] = useState<Controller>({
    filters: [],
    page: 0,
    pageSize: settings.pageSize,
    query: sessionStorage.getItem('queryAll') || '',
    sort: initialSorting?.all?.sort || 'desc',
    sortBy: initialSorting?.all?.field || 'createdAt',
    statusView: 'allJobs',
    jobType: initiallySelectedJobs?.all || ['All Jobs'],
    collection: initiallySelectedCollection?.all || 'Collections',
    listingView: 'list',
    jobTags: initiallySelectedTags?.all || ['All Tags']
  });

  const [dataForHeader, setDataForHeader] = useState<Project[]>([]);
  const [projectsState, setProjectsState] = useState<ProjectsState>({
    isLoading: true,
    data: {
      projects: [],
      totalRecords: [],
      projectsCount: 0
    }
  });
  const [collectionOption, setCollectionOption] = useState([]);
  const [condition, setCondition] = useState<any>('and');
  const [editMode, setEditMode] = useState(false);
  const [isUpdateCollection, setIsUpdateCollection] = useState(false);
  const [isJobStatusUpdated, setIsJobStatusUpdated] = useState(false);
  const [taggedProjects, setTaggedProjects] = useState([]);
  const [isTagsSelected, setTagsSelected] = useState(false);
  const [isTagsUpdated, setTagsUpdate] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const [isRefresh, setRefresh] = useState(false);
  const [openInfoDialog, setOpenInfoDialog] = useState(null);
  const [exportSelection, setExportSelection] = useState([]);
  const [selectedRecords, setSelectedRecords] = useState([]);
  const persistedFilters = JSON.parse(localStorage.getItem('filters'));
  const columnWidth = JSON.parse(localStorage.getItem('dashboardColumnWidth')) || {};

  // socket state stuff
  const socketUrl = webSocketUrl();
  const { lastMessage } = useWebSocket(socketUrl);

  const location : any = useLocation();

  const getFilterData = useCallback((data) => {
    const filterResultData = projectApi.getProjectsByFilters({
      filters: controller.filters,
      page: controller.page,
      query: controller.query,
      sort: controller.sort,
      sortBy: controller.sortBy,
      statusView: controller.statusView,
      pageSize: controller.pageSize,
      jobType: controller.jobType,
      collection: controller.collection,
      tags: taggedProjects,
      isTagsSelected
    }, data);
    if (mounted.current) {
      setProjectsState(() => ({
        isLoading: false,
        data: filterResultData,
      }));
    }
  }, [controller, dataForHeader, taggedProjects, isTagsSelected]);

  // api
  const getProjects = useCallback(async () => {
    try {
      setLoading(true);
      setProjectsState({
        ...projectsState,
        isLoading: true,
      });
      const result = await projectApi.getProjectsByStatusFilter({ statusView: 'all' });
      if (mounted.current) {
        if (!result?.projects?.length) {
          setProjectsState((prevState) => ({
            ...prevState,
            isLoading: false
          }));
        }
        const temp = result?.projects?.map((e) => ({ ...e, flowDescription: e?.isTicket ? `${e?.flowDescription} (Ticket)` : e?.flowDescription }));
        setDataForHeader(temp);
        setLoading(false);
      }
    } catch (err) {
      console.error(err);

      if (err?.response?.status === 401) {
        await logout();
      }

      if (mounted.current) {
        setProjectsState(() => ({
          isLoading: false,
          data: {
            projects: [],
            totalRecords: [],
            projectsCount: 0,
          },
          error: err.message,
        }));
        setLoading(false);
      }
    } finally {
      setTagsUpdate(false);
      setRefresh(false);
    }
  }, []);

  const getCollection = useCallback(async () => {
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
  }, []);

  // for websocket
  const updateProject = async () => {
    if (lastMessage === null) {
      return;
    }

    // populate updateData from websocket msg and jobMonitoring
    let jobIdToUpdate = lastMessage.data;

    try {
      jobIdToUpdate = JSON.parse(lastMessage.data).jobId;
      if (!jobIdToUpdate) {
        console.log(`invalid data from websocket: ${lastMessage.data}`);
        return;
      }
    } catch (err) {
      console.log(`invalid data from websocket: ${lastMessage.data}`);
      return;
    }
    let updateData;
    try {
      updateData = await projectApi.getJobMonitoring(jobIdToUpdate);
    } catch (err) {
      if (err?.response?.status === 401) {
        await logout();
      }
    }

    const newProjects = [];
    let isUpdatedProjectNew = true;
    dataForHeader?.forEach((project) => {
      if (project?.jobId === jobIdToUpdate) {
        isUpdatedProjectNew = false;
        if (
          projectApi.doesStatusBelongInStatusView(
            updateData.status,
            controller.statusView
          )
        ) {
          if (!['success', 'warning', 'failure']?.includes(updateData?.runStatus?.toLowerCase()) && updateData?.isActive) {
            if (mounted.current) {
              const status = updateData.runStatus || project.status;
              newProjects.push({ ...project,
                ...updateData,
                status,
                bandwidth: parseFloat(updateData?.curBandwidth) ? updateData?.curBandwidth : updateData?.avgBandwidth,
                scanned: updateData?.scannedFiles,
                selected: updateData?.selectedFiles,
                transferred: updateData?.processedFiles,
              });
            }
          } else {
            isUpdatedProjectNew = true;
          }
        }
      } else {
        newProjects.push(project);
      }
    });

    if (isUpdatedProjectNew) {
      debounce(() => getProjects(), 500);
    } else {
      setDataForHeader(newProjects);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!sessionStorage.getItem('queryAll')) {
      sessionStorage.setItem('queryAll', '');
    }
    if (!initiallySelectedJobs?.all) {
      const currJobType = { ...initiallySelectedJobs, all: ['All Jobs'] };
      localStorage.setItem('jobType', JSON.stringify(currJobType));
    }
    if (!initiallySelectedTags?.all) {
      const currJobTag = { ...initiallySelectedTags, all: ['All Tags'] };
      localStorage.setItem('jobTags', JSON.stringify(currJobTag));
    }
    if (!initiallySelectedCollection?.all) {
      const currCollectionType = { ...initiallySelectedCollection, all: 'Collections' };
      localStorage.setItem('collection', JSON.stringify(currCollectionType));
      setController({
        ...controller,
        collection: 'Collections',
      });
    }
    if (initiallySelectedCollection?.all) {
      setController({
        ...controller,
        collection: initiallySelectedCollection?.all,
      });
    }
    getProjects().catch(console.error);
    getCollection().catch(console.error);
    gtm.push({ event: 'page_view' });
  }, [isUpdateCollection, isJobStatusUpdated]);

  useEffect(() => {
    if (isTagsUpdated) {
      getProjects().catch(console.error);
    }
  }, [isTagsUpdated]);

  useEffect(() => {
    if (isRefresh) {
      getProjects().catch(console.error);
    }
  }, [isRefresh]);

  useEffect(() => {
    if (dataForHeader?.length) {
      getFilterData(dataForHeader);
    }
  }, [controller, dataForHeader, taggedProjects]);

  // socket stuff
  useEffect(() => {
    updateProject();
  }, [lastMessage]);

  const handleQueryChange = (newQuery: string): void => {
    setController({
      ...controller,
      page: 0,
      query: newQuery,
    });
    sessionStorage.setItem('queryAll', newQuery);
  };

  const handleJobTypeChange = (value: any): void => {
    setController({
      ...controller,
      page: 0,
      jobType: value,
    });
    const currJobType = { ...initiallySelectedJobs, all: value };
    localStorage.setItem('jobType', JSON.stringify(currJobType));
  };

  const handleCollectionChange = (value: string): void => {
    setController({
      ...controller,
      page: 0,
      collection: value,
    });
    const currCollectionType = { ...initiallySelectedCollection, all: value };
    localStorage.setItem('collection', JSON.stringify(currCollectionType));
  };

  const handleFiltersApply = (newFilters: Filter[], isClear = false): void => {
    const parsedFilters = newFilters.map((filter) => ({
      property: filter.property.name,
      value: filter.value,
      operator: filter.operator.value,
    }));

    setController({
      ...controller,
      page: 0,
      filters: parsedFilters,
    });
  };

  // useEffect(() => {
  //   const currFilters = JSON.parse(localStorage?.getItem('filters'));
  //   if (currFilters?.all?.length) {
  //     handleFiltersApply(currFilters?.all);
  //   }
  // }, []);

  const handleFiltersClear = (): void => {
    setController({
      ...controller,
      page: 0,
      filters: [],
    });
  };

  const handlePaginationChange = (model: GridPaginationModel): void => {
    if (controller.page !== model.page) {
      setController({
        ...controller,
        page: model.page,
      });
    }
    if (controller.pageSize !== model.pageSize) {
      setController({
        ...controller,
        pageSize: model.pageSize,
      });
      saveSettings({ ...settings, pageSize: model.pageSize });
    }
  };

  const handleToggleEnableColumn = (event, value, jobGuid) => {
    // api
    const payload = {
      jobGuids: [jobGuid],
      actionName: value ? 'enablejob' : 'disablejob'
    };

    const postStartProjects = async () => {
      try {
        const result = await projectApi.postEnableDisableProjects(payload);
        if (mounted.current) {
          if (result[0].jobid) {
            setDataForHeader((prev) => (prev.map((itm) => {
              if (itm?.jobGuid === jobGuid) {
                return { ...itm, enabled: value };
              }
              return { ...itm };
            })));
          }
        }
      } catch (err) {
        console.error(err);
        if (err?.response?.status === 401) { await logout(); }
      }
      getProjects().catch(console.error);
    };
    postStartProjects().catch(console.error);
  };

  // Sorting Functionality

  const handleSortModelChange = (model) => {
    const sorting = { ...initialSorting, all: model[0] };
    localStorage.setItem('sorting', JSON.stringify(sorting));
    setController({ ...controller, sort: model[0]?.sort, sortBy: model[0]?.field });
  };

  const handleColumnVisibility = (model) => {
    const visibility = { ...initiallyVisibleColumn, all: model };
    localStorage.setItem('visibility', JSON.stringify(visibility));
  };

  // const compareDates: GridComparatorFn<Date> = (v1, v2) => (v1).getTime() - v2.getTime();

  const handleColumnResize = (newColumns) => {
    const headerName = newColumns?.colDef?.headerName;
    const existingData = JSON.parse(localStorage.getItem('dashboardColumnWidth')) || {};

    // Merge existing data with new data
    const mergedData = {
      ...existingData,
      all: {
        ...existingData.all,
        [headerName]: newColumns?.width
      }
    };

    // Update localStorage with the merged data
    localStorage.setItem('dashboardColumnWidth', JSON.stringify(mergedData));
  };

  const columns: GridColDef[] = useMemo(() => [
    {
      field: 'archiveType',
      headerName: '',
      maxWidth: 30,
      resizable: true,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { jobType } } = params;
        return (
          <div>
            <Tooltip title={jobType}>
              {getJobTypeIcon(jobType)}
            </Tooltip>
          </div>
        );
      },
    },
    {
      field: 'jobName',
      headerName: 'Job Name',
      // flex: 1,
      minWidth: 80,
      width: columnWidth?.all?.['Job Name'] || 300,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { jobName } = row;
        const element = <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{jobName}</p>;
        return (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            overflow: 'hidden'
          }}
          >
            <Tooltip title={jobName}>
              {element}
            </Tooltip>
          </div>
        );
      },
    },
    {
      field: 'aiLinkProvider',
      headerName: '',
      maxWidth: 40,
      resizable: true,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { aiLinkProvider } } = params;
        return (
          <div>
            {(aiLinkProvider !== null && aiLinkProvider !== undefined) && (
              <Tooltip title="">
                <IconButton size="small" onClick={() => navigate(`/dashboard/projects/${params?.row?.jobGuid}/browse&searchMetadata?path=&filename=`)}>
                  {getConnectionIcon(aiLinkProvider)}
                </IconButton>
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      field: 'projectPark',
      headerName: '',
      maxWidth: 40,
      resizable: true,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { projectPark } } = params;
        return (
          <div>
            {projectPark && (
              <Tooltip title="This Job is Parked">
                <IconButton size="small">
                  <Park />
                </IconButton>
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      field: 'flowDescription',
      headerName: 'Flow Description',
      minWidth: 60,
      width: columnWidth?.all?.['Flow Description'] || 230,
      // flex: 1,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <Tooltip title={row?.flowDescription}>
            <p style={{ color: `${row?.flowDescription === 'Retrieve' ? '#D752ED' : ''}`, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row?.flowDescription}</p>
          </Tooltip>
        );
      },
    },
    {
      field: 'date',
      headerName: 'Last Run',
      minWidth: 60,
      width: columnWidth?.all?.['Last Run'] || 150,
      valueGetter: (params) => (params?.row?.status?.toLowerCase().includes('never started') ? '-' : params?.row?.date),
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;

        const datePart = `${row.date.split(' ')[0]}`;
        const timePart = `${row.date.split(' ')[1]}`;
        const lastRunDate = moment(new Date(`${datePart}T${timePart}Z`)).format('YYYY-MM-DD HH:mm:ss');
        return (
          <>
            {isNeverStarted(row.status) ? (
              <p>-</p>
            ) : (
              <p>{formatLastRun(lastRunDate)}</p>
            )}
          </>
        );
      },
    },
    {
      field: 'scanned',
      headerName: 'Files',
      minWidth: 60,
      width: columnWidth?.all?.Files || 180,
      valueGetter: (params) => (params?.row?.status?.toLowerCase().includes('never started') ? '-' : params?.row?.scanned),
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <>
            <p>
              {
              isNeverStarted(row?.status)
                ? '-'
                : (
                  <Tooltip
                    title={(
                      <pre style={{ fontSize: '11px', margin: '0px', fontFamily: 'Inter,sans-serif' }}>
                        {
                   `Scanned: ${row?.scanned} \nSelected: ${row?.selected} \nProcessed: ${row?.transferred}`
                          }
                      </pre>
                    )}
                  >
                    <p>
                      {`${row?.scanned} / ${row?.selected} / ${row?.transferred}`}
                    </p>
                  </Tooltip>
                )
                }
            </p>
          </>
        );
      },
    },
    {
      field: 'numBytes',
      headerName: 'Processed',
      description: 'Bytes Transferred',
      minWidth: 60,
      width: columnWidth?.all?.Processed || 130,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <>
            <p>
              {/* { row?.numBytes && SdUtils.formatBytesForTransfered(row.numBytes)} */}
              {row?.numBytes === 0 ? '-' : row?.numBytesValue}
            </p>
          </>
        );
      },
    },
    {
      field: 'bandwidth',
      headerName: 'Bandwidth',
      minWidth: 60,
      width: columnWidth?.all?.Bandwidth || 100,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <>
            <p>
              {/* { row?.numBytes && SdUtils.formatBytesForBandwidth(row.bandwidth)} */}
              {(row?.jobType === 'Duplicate' || row?.bandwidth === 0) ? '-' : row?.bandwidthValue}
            </p>
          </>
        );
      },
    },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 60,
      width: columnWidth?.all?.Status || 120,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const status = row.status[0].toUpperCase() + row.status.substring(1).toLowerCase();
        return (
          <>
            <Tooltip title={status}>
              <span>{formatStatus(status)}</span>
            </Tooltip>
          </>
        );
      },
    },
    {
      field: 'repoGroup',
      headerName: 'Collection',
      minWidth: 60,
      width: columnWidth?.all?.Collection || 150,
      sortable: true,
      disableColumnMenu: false,
      valueGetter: (params) => (params?.row?.repoGroup === 'No Group' ? '-' : params?.row?.repoGroup),
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <Tooltip title={row?.repoGroup === 'No Group' ? '' : row?.repoGroup}>
            <div style={{
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              display: 'flex',
              gap: '5px'
            }}
            >
              {(row?.repoGroup !== 'Collection' && row?.repoGroup !== 'No Group') ? (row?.singleMode ? <LockedCollection /> : <UnlockedCollection />) : ''}
              {(row?.repoGroup === 'Collection' || row?.repoGroup === 'No Group')
                ? (<div style={{ marginLeft: 'auto', marginRight: 'auto' }}>-</div>)
                : row?.repoGroup || (<div style={{ marginLeft: 'auto', marginRight: 'auto' }}>-</div>)}
            </div>
          </Tooltip>
        );
      },
    },
    {
      field: 'jobTags',
      headerName: 'Tags',
      minWidth: 60,
      width: columnWidth?.all?.Tags || 150,
      sortable: true,
      disableColumnMenu: false,
      valueGetter: (params) => params?.row?.jobTags,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { jobTags } = row;
        return (
          <Tooltip title={jobTags !== '-' ? jobTags : ''}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {jobTags}
            </span>
          </Tooltip>
        );
      },
    },
    {
      field: 'jobOwner',
      headerName: 'Job Owner',
      // flex: 1,
      minWidth: 60,
      width: columnWidth?.all?.['Job Owner'] || 120,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { jobOwner } = row;
        const element = <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{jobOwner}</p>;
        return (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            overflow: 'hidden'
          }}
          >
            <Tooltip title={jobOwner}>
              {element}
            </Tooltip>
          </div>
        );
      },
    },
    {
      field: 'clientMachine',
      headerName: 'Data Manager',
      // flex: 1,
      minWidth: 60,
      width: columnWidth?.all?.['Data Manager'] || 120,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { clientMachine } = row;
        const element = <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{clientMachine}</p>;
        return (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            overflow: 'hidden'
          }}
          >
            <Tooltip title={clientMachine}>
              {element}
            </Tooltip>
          </div>
        );
      },
    },
    {
      field: 'enable',
      headerName: 'Enable',
      minWidth: 50,
      width: columnWidth?.all?.Enable || 60,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <Switch size="small" checked={row.enabled} onChange={(event, value) => handleToggleEnableColumn(event, value, row.jobGuid)} onClick={(e) => e.stopPropagation()} />
        );
      },
    },
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 110,
      sortable: false,
      resizable: false,
      width: 110,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <ProjectMenu jobguid={row} />
            <IconButton onClick={() => setOpenInfoDialog(row)}>
              <InfoOutlined fontSize="small" color="disabled" />
            </IconButton>
          </Box>
        );
      },
    },
  ], []);

  const handleCellClick = (e) => {
    if (e.field === 'status') {
      navigate(`/dashboard/projects/${e?.row?.jobGuid}/history`);
    } else if (e.field === 'bandwidth') {
      navigate(`/dashboard/projects/${e?.row?.jobGuid}/progress`);
    }
  };

  const handleRowClick = () => {
    localStorage.removeItem('displayedPath');
    localStorage.removeItem('browse');
    localStorage.setItem('filters', JSON.stringify({ ...persistedFilters, storage: basicFilter, probe: basicFilter, duplication: basicFilter }));
  };

  const getRowClassName = (params: any) => {
    const selectNewData = projectsState.data?.projects?.filter((e) => e?.jobName === location?.state?.name)?.map((data) => data?.jobGuid);
    if (selectNewData?.includes(params?.id) && !rowSelectionModel?.length) {
      return 'rowHighlighted';
    }
    return 'selectedRow';
  };

  const handleTagsChange = async (selectedTagIds) => {
    if (selectedTagIds?.length > 0) {
      setController({
        ...controller,
        page: 0,
        jobTags: selectedTagIds,
      });
      const currJobTag = { ...initiallySelectedTags, all: selectedTagIds };
      localStorage.setItem('jobTags', JSON.stringify(currJobTag));
      setTagsSelected(true);
    } else {
      setController({
        ...controller,
        page: 0,
        jobTags: ['All Tags'],
      });
      const currJobTag = { ...initiallySelectedTags, all: ['All Tags'] };
      localStorage.setItem('jobTags', JSON.stringify(currJobTag));
    }
  };

  const getSelectedTagResults = async (selectedTagIds) => {
    if (selectedTagIds?.length > 0) {
      setProjectsState({
        ...projectsState,
        isLoading: true,
      });
      setTagsSelected(true);
      const payload = {
        tagIds: selectedTagIds
      };
      try {
        const res = await projectApi.getTaggedProjects(payload);
        if (mounted.current) {
          setTaggedProjects(res);
        }
      } catch (err) {
        handleToastOpen({
          status: false,
          message: err.data.message
        });
      }
    } else {
      setTagsSelected(false);
      setTaggedProjects([]);
    }
  };

  useEffect(() => {
    let timer;
    if (location?.state?.name?.length) {
      timer = setTimeout(() => {
        const currentLocation = { ...location };
        // Clear the state property
        currentLocation.state = null;
        navigate(currentLocation, { replace: true });
      }, 5000);
    }
    return (() => clearTimeout(timer));
  }, []);

  useEffect(() => {
    if (location?.state && rowSelectionModel?.length > 0) {
      const currentLocation = { ...location };
      // Clear the state property
      currentLocation.state = null;
      navigate(currentLocation, { replace: true });
    }
  }, [rowSelectionModel]);

  useEffect(() => {
    if (controller?.jobTags?.length && !controller.jobTags?.includes('All Tags')) {
      getSelectedTagResults(controller?.jobTags);
    } else {
      setTagsSelected(false);
      setTaggedProjects([]);
    }
  }, [controller?.jobTags]);

  useEffect(() => {
    if (controller?.sortBy) {
      setController({
        ...controller,
        page: 0,
      });
    }
  }, [controller.sortBy]);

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
      <ProjectStatusCountAllListview statusView="list" data={projectsState.data?.totalRecords} />
      <ProjectsFilter
        disabled={projectsState.isLoading}
        filters={controller.filters}
        onFiltersApply={handleFiltersApply}
        onFiltersClear={handleFiltersClear}
        onQueryChange={handleQueryChange}
        query={controller?.query}
        selectedProjects={rowSelected ? rowSelectionModel : []}
        statusView={controller.statusView}
        jobType={controller.jobType}
        onJobTypeChange={handleJobTypeChange}
        collection={controller.collection}
        onCollectionChange={handleCollectionChange}
        projectSelectionForCollection={projectSelectionForCollection}
        collectionOption={collectionOption}
        setRowSelected={setRowSelected}
        setIsUpdateCollection={setIsUpdateCollection}
        setIsJobStatusUpdated={setIsJobStatusUpdated}
        analysisType="all"
        setEditMode={setEditMode}
        editMode={editMode}
        handleToastOpen={handleToastOpen}
        handleToastClose={handleToastClose}
        projectsList={dataForHeader}
        onTagChange={handleTagsChange}
        setTagsUpdate={setTagsUpdate}
        jobTags={controller.jobTags}
        setRefresh={setRefresh}
        setRowSelectionModel={setRowSelectionModel}
        exportSelection={exportSelection}
        setExportSelection={setExportSelection}
        selectedRecords={selectedRecords}
        setSelectedRecords={setSelectedRecords}
      />

      <SDTableContainer>
        {/* <h1>table</h1> */}
        <SdTable
          initialState={{
            sorting: {
              sortModel: [{ ...initialSorting?.all }],
            },
            columns: {
              ...columns,
              columnVisibilityModel: initiallyVisibleColumn?.all
            }
          }}
          columns={columns}
          rows={projectsState.data?.projects}
          getRowClassName={(e: GridRowClassNameParams<any>) => getRowClassName(e)}
          checkboxSelection
          paginationMode="server"
          autoHeight={false}
          loading={projectsState?.isLoading}
          paginationModel={{ page: controller.page, pageSize: controller.pageSize }}
          rowCount={projectsState.data?.projectsCount}
          onPaginationModelChange={handlePaginationChange}
          headerColor={darkNeutral[200]}
          onRowSelectionModelChange={(selectionModel: string[]) => {
            const selectProjectArr = projectsState.data?.projects.filter((item) => selectionModel.includes(item.jobGuid)).map((item) => item?.archiveId);
            setExportSelection([...projectsState.data?.projects.filter((item) => selectionModel.includes(item.jobGuid))]);
            setSelectedRecords([...projectsState.data?.projects.filter((item) => selectionModel.includes(item.jobGuid))]);
            setProjectSelectionForCollection(selectProjectArr);
            setRowSelectionModel(selectionModel);
            setRowSelected(true);
          }}
          checkboxSelectionVisibleOnly
          onRowDoubleClick={(params, event) => { if (!event.defaultMuiPrevented) { navigate(`/dashboard/projects/${params?.row?.jobGuid}/browse&searchMetadata?path=&filename=`); } }}
          rowSelectionModel={rowSelected ? rowSelectionModel : []}
          rowUniqFieldName="jobGuid"
          onSortModelChange={(model) => handleSortModelChange(model)}
          onColumnVisibilityModelChange={(model) => handleColumnVisibility(model)}
          onColumnResize={(newColumns) => handleColumnResize(newColumns)}
          slots={{
            footer: CustomFooter
          }}
          onCellClick={(e) => handleCellClick(e)}
          onRowClick={handleRowClick}
        />
      </SDTableContainer>

      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{ jsonData: {
          statusfilter: 'all'
        },
        swaggerLink: '/wildfly/getWildflyJobs',
        jsonHeader: 'Requested API Query Params',
        url: '/wildfly/jobs' }]}
        handleToastOpen={handleToastOpen}
      />
      )}

      {Boolean(openInfoDialog) && (
      <RecordInfoDialog
        open={Boolean(openInfoDialog)}
        handleClose={() => setOpenInfoDialog(null)}
        data={openInfoDialog}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
});

DashboardAllListview.propTypes = {
  setLoading: PropTypes.func,
  handleToastOpen: PropTypes.func,
  handleToastClose: PropTypes.func,
};
