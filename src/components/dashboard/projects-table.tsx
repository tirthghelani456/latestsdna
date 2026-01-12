import { useEffect, useState } from 'react';
import type { FC, ChangeEvent, MouseEvent } from 'react';
import Proptypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';
import {
  Checkbox,
  Link,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableSortLabel,
  Tooltip,
} from '@material-ui/core';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import StorageIcon from '@mui/icons-material/Storage';
import { Search } from 'src/icons/search';
import { Cloud } from 'src/icons/cloud';
import Switch from '@mui/material/Switch';
import { projectApi } from 'src/api/project';
import { useAuth } from 'src/hooks/use-auth';
import { formateDuration, formatLastRun } from 'src/shared/utils/commonFunctions';
import type { Project } from '../../types/project';
import { Pagination } from '../pagination';
import { ResourceError } from '../resource-error';
import { Scrollbar } from '../scrollbar';
import { ProjectMenu } from '../project/project-menu';
import { Status } from '../status';
import { ResourceUnavailable } from '../resource-unavailable';

type StatusView = 'allJobs' | 'activeJobs' | 'successJobs' | 'issuesJobs' | 'failure';

const EMPTY_CELL = '';

interface ProjectsTableProps {
  projects: Project[];
  projectsCount: number;
  error: string;
  isLoading: boolean;
  onPageChange: (newPage: number) => void;
  onSelect: (event: ChangeEvent<HTMLInputElement>, rowId: string) => void;
  onSelectAll: (event: ChangeEvent<HTMLInputElement>) => void;
  onSortChange: (event: MouseEvent<HTMLElement>, property: string) => void;
  page: number;
  pageSize: number;
  selectedProjects: string[];
  sort: 'asc' | 'desc';
  sortBy: string;
  statusView: StatusView;
}

const baseColumns = {
  allJobs: [
    { id: 'jobName', label: 'Job Name' },
    { id: 'archiveType', label: 'Job Type' },
    { id: 'repoGroup', label: 'Collection' },
    { id: 'archiveName', label: 'Project' },
    { id: 'date', label: 'Last Run' },
    { id: 'scanned', label: 'Files(Sc/Se/Tx)' },
    { id: 'numBytes', label: 'Bytes Transferred' },
    { id: 'bandwidth', label: 'Bandwidth' },
    { id: 'status', label: 'Status' },
    { id: 'enable', label: 'Enable', noSort: true },
  ],
  activeJobs: [
    { id: 'jobName', label: 'Job Name' },
    { id: 'jobType', label: 'Status' },
    { id: 'archiveName', label: 'Project' },
    { id: 'duration', label: 'Duration' },
    { id: 'scanned', label: 'Files(Sc/Se/Tx)' },
    { id: 'numBytes', label: 'Bytes Transferred' },
    { id: 'bandwidth', label: 'Bandwidth' },
    { id: 'completion', label: 'Completed%' },
    { id: 'priority', label: 'Priority' },
  ],
  failure: [
    { id: 'jobName', label: 'Job Name' },
    { id: 'archiveType', label: 'Status' },
    { id: 'archiveName', label: 'Project' },
    { id: 'date', label: 'Last Run' },
    { id: 'errorDescription', label: 'Description' },
    { id: 'jobLogging', label: 'Logs', noSort: true },
  ],
};

const statusFormat = (status: string) => {
  const lower = status.toLowerCase();
  let color: string;
  if (lower.startsWith('never started')) {
    color = '#90CAF9';
  } else if (lower.startsWith('failed')) {
    color = 'error.main';
  } else if (lower.startsWith('warning')) {
    color = 'warning.main';
  } else if (lower.startsWith('success')) {
    color = 'success.main';
  } else if (lower.startsWith('disabled')) {
    color = '#7E7F86';
  } else {
    color = 'primary.main';
  }

  return (<Status color={color} label={status} />);
};

const priorityFormat = (status: string) => {
  const lower = status.toLowerCase();
  let color: string;
  if (lower.includes('low')) {
    color = '#FFB547';
  } else if (lower.includes('medium')) {
    color = '#FF7E46';
  } else if (lower.includes('high')) {
    color = '#32CC94';
  } else {
    color = 'primary.main';
  }

  return color;
};

// const bandwidthFormat = (bits: number): string => {
//   if (!bits && bits !== 0) {
//     return 'n/a';
//   }
//   let res = bits;
//   const units = ['bits', 'Kbits', 'Mbits', 'Gbits', 'Tbits'];
//   let unitIndex = 0;
//   while (unitIndex <= units.length - 1 && res >= 1024) {
//     res /= 1024;
//     ++unitIndex;
//   }

//   const numFixed = res.toFixed(2);
//   const numDisplay = numFixed === '0.00' ? '0' : numFixed;
//   return `${numDisplay} ${units[unitIndex]}/s`;
// };

const getProjectTypeIcon = (projectType: string) => {
  const lower = projectType.toLowerCase();
  if (lower.includes('index')) {
    return <Search />;
  }
  if (lower.includes('object')) {
    return <Cloud />;
  }
  return <StorageIcon />;
};

const isNeverStarted = (projectStatus: string) => projectStatus.toLowerCase().includes('never started');

export const ProjectsTable: FC<ProjectsTableProps> = (props) => {
  const {
    projects: projectsProp,
    projectsCount,
    error,
    isLoading,
    onPageChange,
    onSelect,
    onSelectAll,
    onSortChange,
    page,
    pageSize,
    selectedProjects,
    sort,
    sortBy,
    statusView
  } = props;

  const { logout } = useAuth();
  const [projects, setProjects] = useState<Project[]>(projectsProp);

  const columns = baseColumns[statusView]?.map((col) => ({
    ...col,
    sx: {
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }));

  useEffect(() => {
    setProjects(projectsProp);
  }, [projectsProp]);

  const displayLoading = isLoading;
  const displayError = Boolean(!isLoading && error);
  const displayUnavailable = Boolean(!isLoading && !error && !projects?.length);

  const handleToggleEnableColumn = (event, value, jobGuid) => {
    // api
    const payload = {
      jobGuids: [jobGuid],
      actionName: value ? 'enablejob' : 'disablejob'
    };

    const postStartProjects = async () => {
      try {
        const result = await projectApi.postEnableDisableProjects(payload);
        if (result[0].jobid) {
          window.location.reload();
        }
      } catch (err) {
        console.error(err);
        if (err?.response?.status === 401) { await logout(); }
      }
    };
    postStartProjects().catch(console.error);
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
          window.location.reload();
        }
      } catch (err) {
        console.error(err);
        if (err?.response?.status === 401) { await logout(); }
      }
    };
    postStartProjects().catch(console.error);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flex: 1,
        flexDirection: 'column'
      }}
    >
      <Scrollbar>
        <div style={{ boxShadow: '0px 0px 0px 1px rgba(255, 255, 255, 0.12)', borderRadius: '4px', border: '1px solid rgba(255, 255, 255, 0.12)' }}>
          <Table size="small" sx={{ maxWidth: 2000 }}>
            <TableHead>
              <TableRow sx={{ height: '56px', backgroundColor: statusView === 'failure' ? 'rgba(236, 76, 71, 0.5)' : '#2B2F3C' }}>
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={
                      projects?.length > 0
                      && selectedProjects.length === projects?.length
                    }
                    disabled={isLoading}
                    indeterminate={
                      selectedProjects.length > 0
                      && selectedProjects.length < projects?.length
                    }
                    onChange={onSelectAll}
                  />
                </TableCell>
                {columns.map((column) => (
                  <TableCell
                    key={column.id}
                  >
                    {column.noSort ? column.label : (
                      <TableSortLabel
                        active={sortBy === column.id}
                        direction={sortBy === column.id ? sort : 'asc'}
                        disabled={isLoading || column.noSort}
                        onClick={(event) => onSortChange(event, column.id)}
                      >
                        {column.label}
                      </TableSortLabel>
                    )}
                  </TableCell>
                ))}
                <TableCell>Edit</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {projects?.map((project) => (
                <TableRow
                  hover
                  key={project.jobGuid}
                  selected={!!selectedProjects.find(
                    (selectedProject) => selectedProject === project.jobGuid
                  )}
                  sx={{ height: '50px' }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={!!selectedProjects.find(
                        (selectedProject) => selectedProject === project.jobGuid
                      )}
                      onChange={(event) => onSelect(event, project.jobGuid)}
                    />
                  </TableCell>

                  {/* Job Name */}
                  <TableCell style={{ maxWidth: '380px' }}>
                    <Tooltip title={`${project.workflow} | ${project.archiveName}`}>
                      <Link
                        color="inherit"
                        component={RouterLink}
                        to={`/dashboard/projects/${project.jobGuid}`}
                        underline="none"
                        variant="subtitle2"
                      >
                        <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{`${project.workflow} | ${project.archiveName}`}</p>
                      </Link>
                    </Tooltip>
                  </TableCell>

                  {/* Job Type */}
                  <TableCell sx={{ px: statusView === 'allJobs' ? 4 : 'none', color: 'text.secondary', width: '170px' }}>
                    {statusView === 'allJobs'
                      ? (
                        <Tooltip title={project.archiveType}>
                          {getProjectTypeIcon(project.archiveType)}
                        </Tooltip>
                      )
                      : (statusFormat(project.status[0].toUpperCase() + project.status.substring(1).toLowerCase()))}
                  </TableCell>

                  {/* Collection */}
                  {statusView === 'allJobs' && (
                    <TableCell>
                      {project?.repoGroup === 'No Group' ? '-' : project?.repoGroup || '-'}
                    </TableCell>
                  )}

                  {/* Project name */}
                  <TableCell>
                    {project.archiveName}
                  </TableCell>

                  {/* Last Run | Duration */}
                  {isNeverStarted(project.status) ? (
                    <TableCell>
                      <p>-</p>
                    </TableCell>
                  ) : (
                    <TableCell style={{ width: '150px' }}>
                      {statusView === 'activeJobs' || statusView === 'failure' ? formateDuration(project.date) : formatLastRun(project.date)}
                    </TableCell>
                  )}
                  {statusView === 'failure' ? (
                    <>
                      <TableCell>
                        {project.errorDescription}
                      </TableCell>
                      <TableCell align="center">
                        <Switch defaultChecked size="small" checked={project.jobLogging} onChange={(event, value) => handleToggleLoggingColumn(event, value, project.jobGuid)} />
                      </TableCell>
                    </>
                  ) : (
                    <>
                      {/* SC/SE/TX */}
                      <TableCell>
                        {isNeverStarted(project.status) ? <p>-</p> : `${project.scanned}/${project.selected}/${project.transferred}`}
                      </TableCell>

                      {/* Bytes Transferred */}
                      <TableCell>
                        {project.numBytes ? project.numBytes : <p>-</p>}
                      </TableCell>

                      {/* Bandwidth */}
                      <TableCell sx={{ width: 150 }}>
                        {isNeverStarted(project.status) ? <p>-</p> : project.bandwidth}
                      </TableCell>

                      {/* Num Streams | Status */}
                      {statusView === 'allJobs'
                        && (
                          <TableCell>
                            <div style={{ width: '115px' }}>{statusFormat(project.status[0].toUpperCase() + project.status.substring(1).toLowerCase())}</div>
                          </TableCell>
                        )}

                      {/* Random */}
                      {statusView === 'activeJobs' ? (
                        <>
                          <TableCell padding="none" sx={{ width: 150 }}>
                            &nbsp;&nbsp;&nbsp;
                            <Box sx={{ position: 'relative', display: 'inline-flex', ml: 3 }}>
                              <CircularProgress variant="determinate" value={project.completion} sx={{ color: (theme) => `${theme.palette.primary.main}` }} />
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
                                  {project.completion === 0 ? '-' : project.completion}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ color: priorityFormat(`${project.priority}`) }}>
                            {project.priority}
                          </TableCell>
                        </>
                      ) : (
                        <TableCell
                          align="center"
                        >
                          <Switch defaultChecked size="small" checked={project.enabled} onChange={(event, value) => handleToggleEnableColumn(event, value, project.jobGuid)} />
                        </TableCell>
                      )}
                    </>
                  )}

                  {/* Edit Menu */}
                  <TableCell
                    padding="none"
                    align="right"
                    sx={{ pr: 1 }}
                  >
                    <ProjectMenu jobguid={project} />
                  </TableCell>
                </TableRow>
              ))}
              {displayLoading || displayUnavailable || displayError
                ? (
                  <TableRow>
                    <TableCell colSpan={12}>
                      {
                        displayLoading && (
                          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <ResourceUnavailable
                              sx={{
                                flexGrow: 1,
                              }}
                            />
                          </div>
                        )
                      }
                      {
                        displayUnavailable && (
                          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '20px 0' }}>No data found</div>
                        )
                      }
                      {
                        displayError && (
                          <ResourceError
                            error={error}
                            sx={{
                              flexGrow: 1,
                              m: 2
                            }}
                          />
                        )
                      }
                    </TableCell>
                  </TableRow>
                )
                : EMPTY_CELL}
              <TableRow sx={{ backgroundColor: '#2A2F3B' }}>
                <TableCell colSpan={12} sx={{ p: 0 }}>
                  <Pagination
                    disabled={isLoading}
                    onPageChange={onPageChange}
                    page={page}
                    rowsCount={projectsCount}
                    pageSize={pageSize}
                  />
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </Scrollbar>
    </Box>
  );
};

ProjectsTable.defaultProps = {
  projects: [],
  projectsCount: 0,
  page: 1,
  selectedProjects: [],
  sort: 'desc',
  sortBy: 'createdAt',
  statusView: 'allJobs'
};

ProjectsTable.propTypes = {
  projects: Proptypes.array,
  projectsCount: Proptypes.number,
  error: Proptypes.string,
  isLoading: Proptypes.bool,
  onPageChange: Proptypes.func,
  onSelect: Proptypes.func,
  onSelectAll: Proptypes.func,
  onSortChange: Proptypes.func,
  page: Proptypes.number,
  pageSize: Proptypes.number,
  selectedProjects: Proptypes.array,
  sort: Proptypes.oneOf(['asc', 'desc']),
  sortBy: Proptypes.string,
  statusView: Proptypes.oneOf(['allJobs', 'activeJobs', 'successJobs', 'issuesJobs', 'failure']),
};
