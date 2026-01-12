/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FC } from 'react';
import useWebSocket from 'react-use-websocket';
import { useAuth } from 'src/hooks/use-auth';
import { ProjectStatusActiveCounts } from 'src/components/dashboard/project-status-active-counts';
import PropTypes from 'prop-types';
import { Project } from 'src/types/project';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridFooterContainer, GridPaginationModel, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { Box, CircularProgress, IconButton, Stack, styled, Tooltip, Typography } from '@material-ui/core';
import { useNavigate } from 'react-router-dom';

import { isNeverStarted } from 'src/utils/is-never-started';
import { useSettings } from 'src/contexts/settings-context';
import { SdUtils } from 'src/shared/utils/sd-utils';
import { webSocketUrl } from 'src/api/auth';
import moment from 'moment';
import { formatStatus } from 'src/shared/utils/commonFunctions';
import { LockedCollection } from 'src/icons/locked-collection';
import { UnlockedCollection } from 'src/icons/unlocked-collection';
import { basicFilter } from 'src/shared/utils/basicFilters';
import debounce from 'src/shared/utils/debounce';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { darkPrimary } from 'src/colors';
import type { Filter } from '../../types/filter';
import { projectApi } from '../../api/project';
import { ProjectsFilter } from './projects-filter';
import { useMounted } from '../../hooks/use-mounted';
import gtm from '../../lib/gtm';
import { ProjectMenu } from '../project/project-menu';

type StatusView = 'allJobs' | 'activeJobs' | 'successJobs' | 'issuesJobs' | 'failure';

interface DashboardActiveListviewProps {
  setLoading: (boolean) => void;
  handleToastOpen?: (result?: any) => void;
  handleToastClose?: () => void
}

interface ProjectsState {
  data?: {
    projects: Project[],
    totalRecords: Project[],
    projectsCount: number;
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

const SDTableContainer = styled('div')(
  () => ({
    height: 'calc(100vh - 440px)'
  })
);

export const DashboardActiveListview: FC<DashboardActiveListviewProps> = (props) => {
  const initialSorting = JSON.parse(localStorage.getItem('sorting'));
  const initiallyVisibleColumn = JSON.parse(localStorage.getItem('visibility'));
  const initiallySelectedJobs = JSON.parse(localStorage.getItem('jobType'));
  const initiallySelectedTags = JSON.parse(localStorage.getItem('jobTags'));
  const initiallySelectedCollection = JSON.parse(localStorage.getItem('collection'));

  const mounted = useMounted();
  const { logout } = useAuth();
  const nevigate = useNavigate();
  const { setLoading, handleToastOpen, handleToastClose } = props;
  const { settings, saveSettings } = useSettings();

  const [rowSelectionModel, setRowSelectionModel] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState(false);
  const [condition, setCondition] = useState<any>('and');
  const [editMode, setEditMode] = useState(false);
  const [isTagsUpdated, setTagsUpdate] = useState(false);
  const [isRefresh, setRefresh] = useState(false);

  const [controller, setController] = useState<Controller>({
    filters: [],
    page: 0,
    pageSize: settings.pageSize,
    query: sessionStorage.getItem('queryActive') || '',
    sort: initialSorting?.active?.sort || 'desc',
    sortBy: initialSorting?.active?.field || 'createdAt',
    statusView: 'activeJobs',
    listingView: 'list',
    jobType: initiallySelectedJobs?.active || ['All Jobs'],
    collection: initiallySelectedCollection?.active || 'Collections',
    jobTags: initiallySelectedTags?.active || ['All Tags']
  });

  const [projectsState, setProjectsState] = useState<ProjectsState>({
    isLoading: true,
    data: {
      projects: [],
      totalRecords: [],
      projectsCount: 0
    }
  });
  const [dataForHeader, setDataForHeader] = useState<Project[]>([]);
  const [collectionOption, setCollectionOption] = useState([]);
  const [isUpdateCollection, setIsUpdateCollection] = useState(false);
  const [isJobStatusUpdated, setIsJobStatusUpdated] = useState(false);
  const [taggedProjects, setTaggedProjects] = useState([]);
  const [isTagsSelected, setTagsSelected] = useState(false);
  const [projectSelectionForCollection, setProjectSelectionForCollection] = useState<number[]>([]);
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const persistedFilters = JSON.parse(localStorage.getItem('filters'));
  const columnWidth = JSON.parse(localStorage.getItem('dashboardColumnWidth')) || {};

  // socket state stuff
  const socketUrl = webSocketUrl();
  const { lastMessage } = useWebSocket(socketUrl);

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
      setProjectsState({
        ...projectsState,
        isLoading: true,
      });
      setLoading(true);
      const result = await projectApi.getProjectsByStatusFilter({ statusView: 'active' });
      if (mounted.current) {
        if (!result?.projects?.length) {
          setProjectsState(() => ({
            isLoading: false,
            data: {
              projects: [],
              totalRecords: [],
              projectsCount: 0,
            },
          }));
        }
        setDataForHeader(result?.projects);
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
      if (err?.response?.status === 401) { await logout(); }
    }

    const newProjects = [];
    let isUpdatedProjectNew = true;
    dataForHeader?.forEach((project) => {
      if (project?.jobId === jobIdToUpdate) {
        isUpdatedProjectNew = false;
        // return updateData?.isActive;
        if (!['success', 'warning', 'failure']?.includes(updateData?.runStatus?.toLowerCase()) && updateData?.isActive) {
          if (mounted.current) {
            newProjects.push({ ...project,
              ...updateData,
              status: updateData?.runStatus,
              // bandwidth: updateData?.curBandwidth,
              // bandwidth: parseFloat(updateData?.curBandwidth) ? updateData?.curBandwidth : updateData?.avgBandwidth,
              scanned: updateData?.scannedFiles,
              selected: updateData?.selectedFiles,
              transferred: updateData?.processedFiles,
              completion: +updateData?.processProgress?.replace('%', ''),
              duration: updateData?.jobDuration
            });
          }
        } else {
          isUpdatedProjectNew = true;
        }
        // return updateData?.isActive;
      } else {
        newProjects.push(project);
        // return true;
      }
    });

    if (isUpdatedProjectNew) {
      debounce(() => getProjects(), 500);
    } else {
      setDataForHeader(newProjects);
      // getFilterData(newProjects);
    }
  };

  const getCollection = useCallback(async () => {
    try {
      const resp = await projectApi.getProjectCollection();
      const nogroup = resp?.find((item) => item?.groupId === 1);
      const respWithoutNogroup = resp?.filter((item) => item?.groupId !== 1);
      respWithoutNogroup?.sort((a, b) => a?.groupName - b?.groupName);
      const allCollectionOptions = [{ groupName: 'Collections', groupId: 0 }, nogroup, ...respWithoutNogroup];
      setCollectionOption(allCollectionOptions);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    if (!sessionStorage.getItem('queryActive')) {
      sessionStorage.setItem('queryActive', '');
    }
    if (!initiallySelectedJobs?.active) {
      const currJobType = { ...initiallySelectedJobs, active: ['All Jobs'] };
      localStorage.setItem('jobType', JSON.stringify(currJobType));
    }
    if (!initiallySelectedTags?.active) {
      const currJobTag = { ...initiallySelectedTags, active: ['All Tags'] };
      localStorage.setItem('jobTags', JSON.stringify(currJobTag));
    }
    if (!initiallySelectedCollection?.active) {
      const currCollectionType = { ...initiallySelectedCollection, active: 'Collections' };
      localStorage.setItem('collection', JSON.stringify(currCollectionType));
    }
    if (initiallySelectedCollection?.active) {
      setController({
        ...controller,
        collection: initiallySelectedCollection?.active,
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
    if (dataForHeader.length) {
      getFilterData(dataForHeader);
    }
  }, [controller, dataForHeader, taggedProjects, isTagsSelected]);

  // socket stuff
  useEffect(() => {
    updateProject();
  }, [lastMessage]);

  const handleQueryChange = (newQuery: string): void => {
    setController({
      ...controller,
      page: 0,
      query: newQuery
    });
    sessionStorage.setItem('queryActive', newQuery);
  };

  const handleJobTypeChange = (value: string): void => {
    setController({
      ...controller,
      page: 0,
      jobType: value,
    });
    if (!initiallySelectedJobs?.active) {
      const currJobType = { ...initiallySelectedJobs, active: value };
      localStorage.setItem('jobType', JSON.stringify(currJobType));
    }
  };

  const handleFiltersApply = (newFilters: Filter[]): void => {
    const parsedFilters = newFilters.map((filter) => ({
      property: filter.property.name,
      value: filter.value,
      operator: filter.operator.value
    }));

    setController({
      ...controller,
      page: 0,
      filters: parsedFilters
    });
  };

  const handleFiltersClear = (): void => {
    setController({
      ...controller,
      page: 0,
      filters: []
    });
  };

  // useEffect(() => {
  //   const currFilters = JSON.parse(localStorage?.getItem('filters'));
  //   if (currFilters?.active?.length) {
  //     handleFiltersApply(currFilters?.active);
  //   }
  // }, []);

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

  // Sorting Functionality
  const handleSortModelChange = (model) => {
    const sorting = { ...initialSorting, active: model[0] };
    localStorage.setItem('sorting', JSON.stringify(sorting));
    setController({ ...controller, sort: model[0]?.sort, sortBy: model[0]?.field });
  };

  const handleColumnVisibility = (model) => {
    const visibility = { ...initiallyVisibleColumn, active: model };
    localStorage.setItem('visibility', JSON.stringify(visibility));
  };

  const handleCollectionChange = (value: string): void => {
    setController({
      ...controller,
      page: 0,
      collection: value,
    });
    const currCollectionType = { ...initiallySelectedCollection, active: value };
    localStorage.setItem('collection', JSON.stringify(currCollectionType));
  };

  const handleTagsChange = async (selectedTagIds) => {
    if (selectedTagIds?.length > 0) {
      setController({
        ...controller,
        page: 0,
        jobTags: selectedTagIds,
      });
      if (!initiallySelectedTags?.active) {
        const currJobTag = { ...initiallySelectedTags, active: selectedTagIds };
        localStorage.setItem('jobTags', JSON.stringify(currJobTag));
      }
      setTagsSelected(true);
    } else {
      setController({
        ...controller,
        page: 0,
        jobTags: ['All Tags'],
      });
      if (!initiallySelectedTags?.active) {
        const currJobTag = { ...initiallySelectedTags, active: ['All Tags'] };
        localStorage.setItem('jobTags', JSON.stringify(currJobTag));
      }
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

  const handleColumnResize = (newColumns) => {
    const headerName = newColumns?.colDef?.headerName;
    const existingData = JSON.parse(localStorage.getItem('dashboardColumnWidth')) || {};

    // Merge existing data with new data
    const mergedData = {
      ...existingData,
      active: {
        ...existingData.active,
        [headerName]: newColumns?.width
      }
    };

    // Update localStorage with the merged data
    localStorage.setItem('dashboardColumnWidth', JSON.stringify(mergedData));
  };

  const columns: GridColDef[] = useMemo(() => [
    {
      field: 'jobName',
      headerName: 'Job Name',
      // flex: 1,
      minWidth: 80,
      width: columnWidth?.active?.['Job Name'] || 300,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { jobName } = row;
        const element = <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{jobName}</p>;
        return (
          <Tooltip title={jobName}>
            {element}
          </Tooltip>
        );
      },
    },
    {
      field: 'repoGroup',
      headerName: 'Collection',
      minWidth: 60,
      width: columnWidth?.active?.Collection || 150,
      sortable: true,
      disableColumnMenu: false,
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
      width: columnWidth?.active?.Tags || 150,
      sortable: true,
      disableColumnMenu: false,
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
      field: 'status',
      headerName: 'Status',
      minWidth: 60,
      width: columnWidth?.active?.Status || 150,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <div>
            {formatStatus(row?.status[0]?.toUpperCase() + row?.status?.substring(1).toLowerCase())}
          </div>
        );
      },
    },
    {
      field: 'jobOwner',
      headerName: 'Job Owner',
      // flex: 1,
      minWidth: 60,
      width: columnWidth?.active?.['Job Owner'] || 120,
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
      width: columnWidth?.active?.['Data Manager'] || 120,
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
      field: 'flowDescription',
      headerName: 'Flow Description',
      // flex: 1,
      minWidth: 60,
      width: columnWidth?.active?.['Flow Description'] || 230,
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
      headerName: 'Duration',
      minWidth: 60,
      width: columnWidth?.active?.Duration || 150,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const formatDuration = (duration) => {
          // If duration is in seconds, format it
          if (typeof duration === 'number') {
            return moment.utc(duration).format('HH:mm:ss');
          }
          // Otherwise, return the pre-formatted duration (e.g., from monitoring API)
          return duration;
        };
        return (
          <>
            {isNeverStarted(row?.status) ? (
              <p>-</p>
            ) : (
              <p>{formatDuration(row?.duration)}</p>
            )}
          </>
        );
      },
    },
    {
      field: 'scanned',
      headerName: 'Files',
      minWidth: 60,
      width: columnWidth?.active?.Files || 180,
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
      width: columnWidth?.active?.Processed || 130,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <>
            <p>
              {/* {row?.numBytes && SdUtils.formatBytesForTransfered(row.numBytes)} */}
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
      width: columnWidth?.active?.Bandwidth || 100,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <>
            <p>
              {/* {row?.bandwidth && SdUtils.formatBytesForBandwidth(row.bandwidth)} */}
              {row?.bandwidth === 0 ? '-' : row?.bandwidthValue}
            </p>
          </>
        );
      },
    },
    {
      field: 'completion',
      headerName: 'Completed%',
      minWidth: 60,
      width: columnWidth?.active?.['Completed%'] || 120,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <Box sx={{ position: 'relative', display: 'inline-flex', ml: 3 }}>
            <CircularProgress variant="determinate" value={row?.completion} sx={{ color: (theme) => `${theme.palette.primary.main}` }} />
            <Box
              sx={{
                top: 0,
                left: 0,
                bottom: 0,
                right: 0,
                position: 'absolute',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography variant="caption" component="div" color="text.secondary">
                {row?.completion === 0 ? '-' : row?.completion}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      field: 'priority',
      headerName: 'Priority',
      minWidth: 60,
      width: columnWidth?.active?.Priority || 60,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <>
            {row?.priority}
          </>
        );
      },
    },
    {
      field: 'edit',
      headerName: 'Edit',
      minWidth: 70,
      width: columnWidth?.active?.Edit || 70,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <ProjectMenu jobguid={row} />
        );
      },
    },
  ], []);

  const handleCellClick = (e) => {
    if (e.field === 'status') {
      nevigate(`/dashboard/projects/${e?.row?.jobGuid}/history`);
    } else if (e.field === 'bandwidth') {
      nevigate(`/dashboard/projects/${e?.row?.jobGuid}/progress`);
    }
  };

  const handleRowClick = () => {
    localStorage.setItem('filters', JSON.stringify({ ...persistedFilters, storage: basicFilter, probe: basicFilter, duplication: basicFilter }));
  };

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
      <ProjectStatusActiveCounts data={projectsState?.data?.totalRecords} />
      <ProjectsFilter
        disabled={projectsState.isLoading}
        filters={controller.filters}
        onFiltersApply={handleFiltersApply}
        onFiltersClear={handleFiltersClear}
        onQueryChange={handleQueryChange}
        query={controller.query}
        selectedProjects={rowSelected ? rowSelectionModel : []}
        statusView={controller.statusView}
        jobType={controller.jobType}
        onJobTypeChange={handleJobTypeChange}
        setRowSelected={setRowSelected}
        analysisType="active"
        setEditMode={setEditMode}
        editMode={editMode}
        handleToastOpen={handleToastOpen}
        handleToastClose={handleToastClose}
        setIsUpdateCollection={setIsUpdateCollection}
        setIsJobStatusUpdated={setIsJobStatusUpdated}
        collectionOption={collectionOption}
        collection={controller.collection}
        onCollectionChange={handleCollectionChange}
        onTagChange={handleTagsChange}
        setTagsUpdate={setTagsUpdate}
        jobTags={controller.jobTags}
        setRefresh={setRefresh}
        projectSelectionForCollection={projectSelectionForCollection}
        projectsList={dataForHeader}
      />

      <SDTableContainer>

        <SdTable
          initialState={{
            sorting: {
              sortModel: [{ ...initialSorting?.active }],
            },
            columns: {
              ...columns,
              columnVisibilityModel: initiallyVisibleColumn?.active
            }
          }}
          columns={columns}
          rows={projectsState.data?.projects}
          checkboxSelection
          paginationMode="server"
          autoHeight={false}
          loading={projectsState.isLoading}
          paginationModel={{ page: controller.page, pageSize: controller.pageSize }}
          rowCount={projectsState.data?.projectsCount}
          onPaginationModelChange={handlePaginationChange}
          headerColor="#1070ca80"
          onRowSelectionModelChange={(selectionModel: string[]) => {
            const selectProjectArr = projectsState.data?.projects.filter((item) => selectionModel.includes(item.jobGuid)).map((item) => item?.archiveId);
            setProjectSelectionForCollection(selectProjectArr);
            setRowSelectionModel(selectionModel);
            setRowSelected(true);
          }}
          checkboxSelectionVisibleOnly
          onRowDoubleClick={(params) => nevigate(`/dashboard/projects/${params?.row?.jobGuid}/progress`)}
          rowSelectionModel={rowSelected ? rowSelectionModel : []}
          rowUniqFieldName="jobGuid"
          onSortModelChange={(model) => handleSortModelChange(model)}
          onColumnVisibilityModelChange={(model) => handleColumnVisibility(model)}
          slots={{
            footer: CustomFooter,
            noRowsOverlay: () => (
              <Stack height="100%" alignItems="center" justifyContent="center">
                No Active Job(s)
              </Stack>
            )
          }}
          onCellClick={(e) => handleCellClick(e)}
          onRowClick={handleRowClick}
          onColumnResize={(newColumns) => handleColumnResize(newColumns)}
        />
      </SDTableContainer>

      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{ jsonData: {
          statusfilter: 'active'
        },
        swaggerLink: '/wildfly/getWildflyJobs',
        jsonHeader: 'Requested API Query Params',
        url: '/wildfly/jobs' }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};

DashboardActiveListview.propTypes = {
  setLoading: PropTypes.func,
  handleToastOpen: PropTypes.func,
  handleToastClose: PropTypes.func,
};
