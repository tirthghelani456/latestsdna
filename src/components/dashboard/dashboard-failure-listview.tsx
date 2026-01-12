/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { FC } from 'react';
import { useMounted } from 'src/hooks/use-mounted';
import { useAuth } from 'src/hooks/use-auth';
import { ProjectsFilter } from 'src/components/dashboard/projects-filter';
import PropTypes from 'prop-types';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridFooterContainer, GridPaginationModel, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { Box, IconButton, styled, Switch, Tooltip } from '@material-ui/core';
import { useNavigate } from 'react-router-dom';
import { isNeverStarted } from 'src/utils/is-never-started';
// import { durationFormat } from 'src/utils/duration-format';
import { useSettings } from 'src/contexts/settings-context';
import moment from 'moment';
import { formatLastRun, formatStatus } from 'src/shared/utils/commonFunctions';
import { LockedCollection } from 'src/icons/locked-collection';
import { UnlockedCollection } from 'src/icons/unlocked-collection';
import { basicFilter } from 'src/shared/utils/basicFilters';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { GetJsonIcon } from 'src/icons/get-json';
import { darkPrimary } from 'src/colors';
import { ProjectStatusFailureCounts } from './project-status-failure-counts';
import gtm from '../../lib/gtm';
import type { Project } from '../../types/project';
import type { Filter } from '../../types/filter';
import { projectApi } from '../../api/project';
import { ProjectMenu } from '../project/project-menu';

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

const SDTableContainer = styled('div')(
  () => ({
    height: 'calc(100vh - 440px)'
  })
);
export const DashboardFailureListview: FC<DashboardAllListviewProps> = (props) => {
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
  const [dataForHeader, setDataForHeader] = useState<Project[]>([]);
  const [editMode, setEditMode] = useState(false);
  const [controller, setController] = useState<Controller>({
    filters: [],
    page: 0,
    pageSize: settings.pageSize,
    query: sessionStorage.getItem('queryFailure') || '',
    sort: initialSorting?.failure?.sort || 'desc',
    sortBy: initialSorting?.failure?.field || 'createdAt',
    statusView: 'failure',
    jobType: initiallySelectedJobs?.failure || ['All Jobs'],
    listingView: 'list',
    collection: initiallySelectedCollection?.failure || 'Collections',
    jobTags: initiallySelectedTags?.failure || ['All Tags']
  });
  const [projectsState, setProjectsState] = useState<ProjectsState>({
    isLoading: true,
    data: {
      projects: [],
      totalRecords: [],
      projectsCount: 0
    }
  });
  const [collectionOption, setCollectionOption] = useState([]);
  const [isUpdateCollection, setIsUpdateCollection] = useState(false);
  const [isJobStatusUpdated, setIsJobStatusUpdated] = useState(false);
  const [taggedProjects, setTaggedProjects] = useState([]);
  const [isTagsSelected, setTagsSelected] = useState(false);
  const [projectSelectionForCollection, setProjectSelectionForCollection] = useState<number[]>([]);
  const [isTagsUpdated, setTagsUpdate] = useState(false);
  const [rowSelected, setRowSelected] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const [isRefresh, setRefresh] = useState(false);
  const persistedFilters = JSON.parse(localStorage.getItem('filters'));
  const columnWidth = JSON.parse(localStorage.getItem('dashboardColumnWidth')) || {};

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
    setProjectsState(() => ({
      isLoading: true,
      data: {
        projects: [],
        totalRecords: [],
        projectsCount: 0,
      },
    }));
    setLoading(true);

    try {
      const result = await projectApi.getProjectsByStatusFilter({ statusView: 'failure' });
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
    if (!sessionStorage.getItem('queryFailure')) {
      sessionStorage.setItem('queryFailure', '');
    }
    if (!initiallySelectedJobs?.failure) {
      const currJobType = { ...initiallySelectedJobs, failure: ['All Jobs'] };
      localStorage.setItem('jobType', JSON.stringify(currJobType));
    }
    if (!initiallySelectedTags?.failure) {
      const currJobTag = { ...initiallySelectedTags, failure: ['All Tags'] };
      localStorage.setItem('jobTags', JSON.stringify(currJobTag));
    }
    if (!initiallySelectedCollection?.failure) {
      const currCollectionType = { ...initiallySelectedCollection, failure: 'Collections' };
      localStorage.setItem('collection', JSON.stringify(currCollectionType));
    }
    if (initiallySelectedCollection?.failure) {
      setController({
        ...controller,
        collection: initiallySelectedCollection?.failure,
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
  }, [controller, dataForHeader, taggedProjects, isTagsSelected]);

  const handleQueryChange = (newQuery: string): void => {
    setController({
      ...controller,
      page: 0,
      query: newQuery,
    });
    sessionStorage.setItem('queryFailure', newQuery);
  };

  const handleFiltersApply = (newFilters: Filter[]): void => {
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
  //   if (currFilters?.failure?.length) {
  //     handleFiltersApply(currFilters?.failure);
  //   }
  // }, []);

  const handleFiltersClear = (): void => {
    setController({
      ...controller,
      page: 0,
      filters: [],
    });
  };

  const handleJobTypeChange = (value: string): void => {
    setController({
      ...controller,
      page: 0,
      jobType: value,
    });
    const currJobType = { ...initiallySelectedJobs, failure: value };
    localStorage.setItem('jobType', JSON.stringify(currJobType));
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

  const handleToggleLoggingColumn = (event, value, jobGuid) => {
    // api
    const payload = {
      jobGuids: [jobGuid],
    };

    const postStartProjects = async () => {
      try {
        const result = await projectApi.postFailureLogs(payload);
        if (result[0].jobid) {
          setDataForHeader((prev) => (prev.map((itm: any) => {
            if (itm?.jobGuid === jobGuid) {
              return { ...itm, jobLogging: value };
            }
            return { ...itm };
          })));
        }
      } catch (err) {
        console.error(err);
        if (err?.response?.status === 401) { await logout(); }
      }
    };
    postStartProjects().catch(console.error);
  };

  // Sorting Functionality

  const handleSortModelChange = (model) => {
    const sorting = { ...initialSorting, failure: model[0] };
    localStorage.setItem('sorting', JSON.stringify(sorting));
    setController({ ...controller, sort: model[0]?.sort, sortBy: model[0]?.field });
  };

  const handleColumnVisibility = (model) => {
    const visibility = { ...initiallyVisibleColumn, failure: model };
    localStorage.setItem('visibility', JSON.stringify(visibility));
  };

  const handleCollectionChange = (value: string): void => {
    setController({
      ...controller,
      page: 0,
      collection: value,
    });
    const currCollectionType = { ...initiallySelectedCollection, failure: value };
    localStorage.setItem('collection', JSON.stringify(currCollectionType));
  };

  const handleTagsChange = async (selectedTagIds) => {
    if (selectedTagIds?.length > 0) {
      setController({
        ...controller,
        page: 0,
        jobTags: selectedTagIds,
      });
      const currJobTag = { ...initiallySelectedTags, failure: selectedTagIds };
      localStorage.setItem('jobTags', JSON.stringify(currJobTag));
      setTagsSelected(true);
    } else {
      setController({
        ...controller,
        page: 0,
        jobTags: ['All Tags'],
      });
      const currJobTag = { ...initiallySelectedTags, failure: ['All Tags'] };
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

  const handleColumnResize = (newColumns) => {
    const headerName = newColumns?.colDef?.headerName;
    const existingData = JSON.parse(localStorage.getItem('dashboardColumnWidth')) || {};

    // Merge existing data with new data
    const mergedData = {
      ...existingData,
      failure: {
        ...existingData.failure,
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
      width: columnWidth?.failure?.['Job Name'] || 300,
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
      width: columnWidth?.failure?.Collection || 150,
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
      width: columnWidth?.failure?.Tags || 150,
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
      field: 'status',
      headerName: 'Status',
      minWidth: 60,
      width: columnWidth?.failure?.Status || 100,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <div>
            {formatStatus(row.status[0].toUpperCase() + row.status.substring(1).toLowerCase())}
          </div>
        );
      },
    },
    {
      field: 'jobOwner',
      headerName: 'Job Owner',
      // flex: 1,
      minWidth: 60,
      width: columnWidth?.failure?.['Job Owner'] || 120,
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
      width: columnWidth?.failure?.['Data Manager'] || 120,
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
      minWidth: 60,
      width: columnWidth?.failure?.['Flow Description'] || 250,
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
      width: columnWidth?.failure?.['Last Run'] || 100,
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
      field: 'errorDescription',
      headerName: 'Description',
      // flex: 1,
      minWidth: 60,
      width: columnWidth?.failure?.Description || 120,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <>
            <Tooltip title={row.errorDescription}>
              <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>

                {row.errorDescription}
              </div>
            </Tooltip>
          </>
        );
      },
    },
    {
      field: 'jobLogging',
      headerName: 'Logs',
      minWidth: 50,
      width: columnWidth?.failure?.Logs || 70,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <Switch size="small" checked={row.jobLogging} onChange={(event, value) => handleToggleLoggingColumn(event, value, row.jobGuid)} onClick={(e) => e.stopPropagation()} />
        );
      },
    },
    {
      field: 'edit',
      headerName: 'Edit',
      minWidth: 70,
      width: columnWidth?.failure?.Edit || 70,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <ProjectMenu jobguid={row} />
        );
      },
    },
  ], []);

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
      <ProjectStatusFailureCounts statusView="list" data={projectsState?.data?.totalRecords} />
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
        analysisType="failure"
        setEditMode={setEditMode}
        editMode={editMode}
        handleToastOpen={handleToastOpen}
        handleToastClose={handleToastClose}
        setRowSelected={setRowSelected}
        setIsUpdateCollection={setIsUpdateCollection}
        setIsJobStatusUpdated={setIsJobStatusUpdated}
        collectionOption={collectionOption}
        collection={controller.collection}
        onCollectionChange={handleCollectionChange}
        onTagChange={handleTagsChange}
        setTagsUpdate={setTagsUpdate}
        jobTags={controller.jobTags}
        projectSelectionForCollection={projectSelectionForCollection}
        projectsList={dataForHeader}
        setRefresh={setRefresh}
      />

      <SDTableContainer>
        <SdTable
          initialState={{
            sorting: {
              sortModel: [{ ...initialSorting?.failure }],
            },
            columns: {
              ...columns,
              columnVisibilityModel: initiallyVisibleColumn?.failure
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
          headerColor="rgba(236, 76, 71, 0.5)"
          onRowSelectionModelChange={(selectionModel: string[]) => {
            const selectProjectArr = projectsState.data?.projects.filter((item) => selectionModel.includes(item.jobGuid)).map((item) => item?.archiveId);
            setProjectSelectionForCollection(selectProjectArr);
            setRowSelectionModel(selectionModel);
            setRowSelected(true);
          }}
          checkboxSelectionVisibleOnly
          onRowDoubleClick={(params) => navigate(`/dashboard/projects/${params?.row?.jobGuid}/history`)}
          rowSelectionModel={rowSelected ? rowSelectionModel : []}
          rowUniqFieldName="jobGuid"
          onSortModelChange={(model) => handleSortModelChange(model)}
          onColumnVisibilityModelChange={(model) => handleColumnVisibility(model)}
          slots={{
            footer: CustomFooter
          }}
          onRowClick={handleRowClick}
          onColumnResize={(newColumns) => handleColumnResize(newColumns)}
        />
      </SDTableContainer>

      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{ jsonData: {
          statusfilter: 'failure'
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

DashboardFailureListview.propTypes = {
  setLoading: PropTypes.func,
  handleToastOpen: PropTypes.func,
  handleToastClose: PropTypes.func,
};
