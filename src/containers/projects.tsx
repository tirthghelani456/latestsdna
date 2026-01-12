import { useCallback, useEffect, useState } from 'react';
import type { FC, MouseEvent } from 'react';
import useWebSocket from 'react-use-websocket';
import { Helmet } from 'react-helmet-async';
import { Box, Button, Container, Divider, Typography } from '@material-ui/core';
import { useAuth } from 'src/hooks/use-auth';
import { webSocketUrl } from 'src/api/auth';
import type { Project } from '../types/project';
import type { Filter } from '../types/filter';
import { projectApi } from '../api/project';
// import { ProjectDialog } from '../components/project/project-dialog';
import { ProjectsFilter } from '../components/dashboard/projects-filter';
import { ProjectsFilterStatusTabs } from '../components/dashboard/projects-filter-status-tabs';
import { ProjectsFilterListingTabs } from '../components/dashboard/project-filter-listing-tabs';
import { ProjectsTable } from '../components/dashboard/projects-table';
import { useMounted } from '../hooks/use-mounted';
import { useSelection } from '../hooks/use-selection';
import { Plus as PlusIcon } from '../icons/plus';
import gtm from '../lib/gtm';

type StatusView = 'allJobs' | 'activeJobs' | 'successJobs' | 'issuesJobs' | 'failure';

interface ProjectsState {
  data?: {
    projects: Project[];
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
}

export const Projects: FC = () => {
  const mounted = useMounted();
  const { logout } = useAuth();
  const [controller, setController] = useState<Controller>({
    filters: [],
    page: 0,
    pageSize: 20,
    query: '',
    sort: 'desc',
    sortBy: 'createdAt',
    statusView: 'allJobs',
    listingView: 'list'
  });
  const [projectsState, setProjectsState] = useState<ProjectsState>({
    isLoading: true,
    data: {
      projects: [],
      projectsCount: 0
    }
  });
  const [
    selectedProjects,
    handleSelect,
    handleSelectAll
  ] = useSelection(projectsState.data?.projects);
  // const [openCreateDialog, setOpenCreateDialog] = useState(false);
  // socket state stuff
  const socketUrl = webSocketUrl();
  const { lastMessage } = useWebSocket(socketUrl);
  //

  // api
  const getProjects = useCallback(async () => {
    setProjectsState(() => ({
      isLoading: true,
      data: {
        projects: [],
        projectsCount: 0
      }
    }));

    try {
      const result = await projectApi.getProjects({
        filters: controller.filters,
        page: controller.page,
        query: controller.query,
        sort: controller.sort,
        sortBy: controller.sortBy,
        statusView: controller.statusView,
        pageSize: controller.pageSize
      });

      if (mounted.current) {
        setProjectsState(() => ({
          isLoading: false,
          data: result
        }));
      }
    } catch (err) {
      console.error(err);

      if (err?.response?.status === 401) { await logout(); }

      if (mounted.current) {
        setProjectsState(() => ({
          isLoading: false,
          data: {
            projects: [],
            projectsCount: 0
          },
          error: err.message
        }));
      }
    }
  }, [controller]);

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

    // we alter the job listing depending on view and status transition.
    // if there is a new project entering the view, just fetch all projects again.
    // otherwise, filter current project list.

    const newProjects = [];
    let isUpdatedProjectNew = true;
    projectsState.data.projects.forEach((project) => {
      if (project.jobId === updateData.jobId) {
        isUpdatedProjectNew = false;
        if (projectApi.doesStatusBelongInStatusView(updateData.status, controller.statusView)) {
          newProjects.push({ ...project, ...updateData });
        }
      } else {
        newProjects.push(project);
      }
    });

    if (isUpdatedProjectNew) {
      getProjects().catch(console.error);
    } else {
      setProjectsState({
        isLoading: false,
        data: {
          projects: newProjects,
          projectsCount: newProjects.length
        }
      });
    }
  };

  useEffect(() => {
    getProjects().catch(console.error);
  }, [controller]);

  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  // socket stuff
  useEffect(() => {
    updateProject();
  }, [lastMessage]);
  //

  const handleStatusViewChange = (newStatusView: StatusView): void => {
    setController({
      ...controller,
      page: 0,
      statusView: newStatusView
    });
  };

  const handleListingViewChange = (newListingView: 'list' | 'stats'): void => {
    setController({
      ...controller,
      page: 0,
      listingView: newListingView
    });
  };

  const handleQueryChange = (newQuery: string): void => {
    setController({
      ...controller,
      page: 0,
      query: newQuery
    });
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

  const handlePageChange = (newPage: number): void => {
    setController({
      ...controller,
      page: newPage - 1
    });
  };

  const handleSortChange = (event: MouseEvent<HTMLElement>, property: string): void => {
    const isAsc = controller.sortBy === property && controller.sort === 'asc';

    setController({
      ...controller,
      page: 0,
      sort: isAsc ? 'desc' : 'asc',
      sortBy: property
    });
  };

  return (
    <>
      <Helmet>
        <title>Projects: List | Carpatin Dashboard</title>
      </Helmet>
      <Box
        sx={{
          backgroundColor: 'background.default',
          flexGrow: 1,
          width: '100%'
        }}
      >
        <Container
          maxWidth={false}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            width: '100%'
          }}
        >
          <Box sx={{ py: 4 }}>
            <Box
              sx={{
                alignItems: 'center',
                display: 'flex'
              }}
            >
              <Typography
                color="textPrimary"
                variant="h4"
              >
                Projects
              </Typography>
              <Box sx={{ flexGrow: 1 }} />
              <Button
                color="primary"
                href="/dashboard/projects/create"
                size="large"
                startIcon={<PlusIcon fontSize="small" />}
                variant="contained"
              >
                Add
              </Button>
            </Box>
          </Box>
          <Box
            // variant="outlined"
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
              <ProjectsFilterStatusTabs
                disabled={projectsState.isLoading}
                onStatusViewChange={handleStatusViewChange}
                statusView={controller.statusView}
              />
              <ProjectsFilterListingTabs
                disabled={projectsState.isLoading}
                onListingViewChange={handleListingViewChange}
                listingView={controller.listingView}
              />
            </Box>
            <Divider />
            <br />
            {controller.listingView === 'list' ? (
              <>
                <ProjectsFilter
                  disabled={projectsState.isLoading}
                  filters={controller.filters}
                  onFiltersApply={handleFiltersApply}
                  onFiltersClear={handleFiltersClear}
                  onQueryChange={handleQueryChange}
                  query={controller.query}
                  selectedProjects={selectedProjects}
                  statusView={controller.statusView}
                />
                <div>
                  <ProjectsTable
                    projects={projectsState.data?.projects}
                    projectsCount={projectsState.data?.projectsCount}
                    error={projectsState.error}
                    isLoading={projectsState.isLoading}
                    onPageChange={handlePageChange}
                    onSelect={handleSelect}
                    onSelectAll={handleSelectAll}
                    onSortChange={handleSortChange}
                    page={controller.page + 1}
                    pageSize={controller.pageSize}
                    selectedProjects={selectedProjects}
                    sort={controller.sort}
                    sortBy={controller.sortBy}
                    statusView={controller.statusView}
                  />
                </div>
              </>
            ) : <></> }
          </Box>
        </Container>
      </Box>
      {/* <ProjectDialog
        onClose={() => setOpenCreateDialog(false)}
        open={openCreateDialog}
      /> */}
    </>
  );
};
