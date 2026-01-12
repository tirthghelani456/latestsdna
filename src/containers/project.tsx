/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/jsx-no-duplicate-props */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-expressions */
import { useEffect, useState, useContext, useCallback } from 'react';
import type { FC } from 'react';
import {
  Link,
  Link as RouterLink,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControlLabel,
  IconButton,
  MenuItem,
  Skeleton,
  Snackbar,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@material-ui/core';
import { JobType } from 'src/icons/job-type';
import { ReIndexJob } from 'src/icons/reindex-job';
import { DataManager } from 'src/icons/data-manager';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { SdWidgetLabel } from 'src/shared/components/sd-widget-label';
import useToast from 'src/hooks/use-toast';
// import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import StopIcon from '@mui/icons-material/Stop';
import { Info, TrendingUpRounded } from '@material-ui/icons';
import { ProjectsFilterListingTabs } from 'src/components/dashboard/project-filter-listing-tabs';
import { Tooltip } from '@mui/material';
import { ProjectContext } from 'src/contexts/project-context';
import { darkPrimary } from 'src/colors';
import { useDialog } from 'src/hooks/use-dialog';
import ClearIcon from '@mui/icons-material/Clear';
import SyncIcon from '@mui/icons-material/Sync';
// import { VerificationIcon } from 'src/icons/verification';
import SecurityIcon from '@mui/icons-material/Security';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { SdSelect } from 'src/shared/components/sd-select';
import { StorageService } from 'src/api/storage-service';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { Park } from 'src/icons/park';
import type { ProjectDetailed } from '../types/project-detailed';
import { useMounted } from '../hooks/use-mounted';
import { ArrowLeft as ArrowLeftIcon } from '../icons/arrow-left';
import { ExclamationOutlined as ExclamationOutlinedIcon } from '../icons/exclamation-outlined';
import { useAuth } from '../hooks/use-auth';
import { projectApi } from '../api/project';
import { ViewJobDialog } from './project-view-job-dialog';
import { Retrieve as RetrieveIcon } from '../icons/retrieve';
import { Store as StoreIcon } from '../icons/store';
import { Duplicate as DuplicateIcon } from '../icons/duplicate-menuIcon';
// import { Prob as ProbIcon } from '../icons/prob';
import { Index as IndexIcon } from '../icons/index-icon';
import { ProjectProgress } from './project-progress';
import { ProjectHistory } from './project-history';
import { ProjectSchedule } from './project-schedule';
import { ProjectTickets } from './project-tickets';
import { ProjectDuplicationAnalysis } from './project-duplication-analysis';
import { ProjectStorageAnalysis } from './project-storage-analysis';
import { ProjectSummary } from './project-summary';
import { ProjectOption } from './project-options';
import { ProjectBrowseAndSearchMetadata } from './project-browse-and-search-metadata';
import { ProjectBrowseAndSearch } from './project-browse-and-search';
import { ProjectProbeAnalysis } from './project-probe-analysis';
import { ProjectTapes } from './project-tapes';
import { ProjectAutomationTicketing } from './project-automation-ticketing';
import { ProjectSearchClips } from './project-search-clips';
import { ProjectStorageAnalysisAdvance } from './project-storage-analysis-advance';

interface ProjectState {
  data?: ProjectDetailed;
  error?: string;
  isLoading: boolean;
}

let apiCall;
const getLocalKey = (path) => {
  let keyName = '';
  if (path) {
    if (path.includes('probe')) keyName = 'probeViewType';
    if (path.includes('duplication')) keyName = 'duplicationViewType';
    if (path.includes('Storage')) keyName = 'storageViewType';
    if (path.includes('history')) keyName = 'jobHistoryViewType';
    const localViewType = localStorage.getItem(keyName);
    return localViewType;
  }
  return null;
};
export const Project: FC = () => {
  const mounted = useMounted();
  const location: any = useLocation();
  const { pathname } = location;
  const localViewType = getLocalKey(pathname);
  const { type } = location?.state?.state || '';
  const { jobGuid } = useParams();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const path = window.location.pathname.split('/')[window.location.pathname.split('/')?.length - 1];

  // state
  const [projectState, setProjectState] = useState<ProjectState>({ isLoading: true });
  const [projectTabs, setProjectTabs] = useState<any[]>([]);
  const [projectInfoState, setProjectInfoState] = useState<ProjectState>({ isLoading: true });
  const [routeBlockerOpen, handleOpenRouteBlocker, handleCloseRouteBlocker] = useDialog();
  const [enableJob, setEnableJob] = useState(true);
  const [enableLog, setEnableLog] = useState(false);
  const [viewInfo, setViewInfo] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [jumpTabs, setJumpTabs] = useState([]);
  const [reindexStatus, setReindexStatus] = useState({ status: 'Not running', success: false });
  const [editing, setEditing] = useState(false);
  const [editClientMachine, setEditClientMachine] = useState(false);
  const [clientMachineList, setClientMachineList] = useState([]);
  const [selectedClientMachine, setSelectedClientMachine] = useState<any>('');
  const [projectName, setProjectName] = useState('');

  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [currIndexTabs, setCurrIndexTabs] = useState(0);
  const [reindexOpen, handleReindexOpen, handleCloseReindex] = useDialog();
  const [changeDataManagerOpen, handlechangeDataManagerOpen, handlechangeDataManagerClose] = useDialog();
  const [infoReindexingOpen, handleOpenReindexing, handleCloseInfoReindexing] = useDialog();
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const { isTabChanged, setReindexingStatus, setRouteBlocker } = useContext(ProjectContext);
  const { project, setProject, searchedPath, setViewType, viewType = pathname.includes('history') ? 'list' : localViewType || 'stats', setIsProgress, setIsStopProgress, searchFileName, searchMetadataFileName, searchedMetadataPath } = useContext(ProjectContext);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  const handleChange = (event, newValue) => {
    if (isTabChanged) {
      setCurrIndexTabs(currIndexTabs);
    } else {
      setCurrIndexTabs(newValue);
    }
  };

  const jobTypeOption = [
    {
      icon: <RetrieveIcon viewBox="0 0 20 20" sx={{ width: '30px', height: '30px' }} />,
      label: 'Retrieve',
      title: 'Retrieve'
    },
    {
      icon: <StoreIcon viewBox="0 0 20 20" sx={{ width: '30px', height: '30px' }} />,
      label: 'Store',
      title: 'Store',
    },
    {
      icon: <DuplicateIcon viewBox="0 0 20 20" sx={{ width: '30px', height: '30px' }} />,
      label: 'Duplicate',
      title: 'Duplicate'
    },
    {
      icon: <SecurityIcon fontSize="medium" sx={{ width: '30px', height: '30px', fill: 'white', fillOpacity: 0.7 }} />,
      label: 'Probe',
      title: 'Probe'
    },
    {
      icon: <IndexIcon viewBox="0 0 20 20" sx={{ width: '30px', height: '30px' }} />,
      label: 'Index',
      title: 'Index'
    },
    {
      icon: <TaskAltIcon fontSize="medium" sx={{ width: '30px', height: '30px', fill: 'white', fillOpacity: 0.7 }} />,
      label: 'Verify',
      title: 'Verification'
    },
    {
      icon: <DeleteSweepIcon fontSize="medium" sx={{ width: '30px', height: '30px', fill: 'white', fillOpacity: 0.7 }} />,
      label: 'Delete',
      title: 'Deletion'
    },
  ];

  // eslint-disable-next-line @typescript-eslint/no-shadow
  const tabs = (projectState, jobGuid) => [
    {
      href: `/dashboard/projects/${jobGuid}/browse&search?path=${searchedPath}&filename=${searchFileName}`,
      label: 'Browse & Search',
      state: {},
    },
    {
      href: `/dashboard/projects/${jobGuid}/browse&searchMetadata?path=${searchedMetadataPath}&filename=${searchMetadataFileName}`,
      label: 'Browse & Search (Adv)',
      state: {},
    },
    {
      href: `/dashboard/projects/${jobGuid}/searchClips`,
      label: 'Search Clips',
      state: {},
    },
    {
      href: `/dashboard/projects/${jobGuid}/StorageAnalysis`,
      label: 'Storage Analysis',
      state: {},
    },
    {
      href: `/dashboard/projects/${jobGuid}/StorageAnalysis-beta`,
      label: 'Storage Analysis (Beta)',
      state: {},
    },
    {
      href: `/dashboard/projects/${jobGuid}/probeAnalysis`,
      label: 'Probe Analysis',
      state: {},
    },
    {
      href: `/dashboard/projects/${jobGuid}/duplicationAnalysis`,
      label: 'Duplication Analysis',
      state: {},
    },
    {
      href: `/dashboard/projects/${jobGuid}/tickets`,
      label: 'Tickets',
      state: {},
    },
    {
      href: `/dashboard/projects/${jobGuid}/automation`,
      label: 'Automation',
      state: {},
    },
    {
      href: `/dashboard/projects/${jobGuid}/Folders`,
      label: 'Folders',
      state: {},
    },
    {
      href: `/dashboard/projects/${jobGuid}/tapes`,
      label: 'Tapes',
      state: {},
    },
    {
      href: `/dashboard/projects/${jobGuid}/schedule`,
      label: 'Schedule',
      state: {},
    },
    {
      href: `/dashboard/projects/${jobGuid}/history`,
      label: 'Job History',
      state: {},
    },
    {
      href: `/dashboard/projects/${jobGuid}/progress`,
      label: 'Progress Stats',
      state: {},
    },
    {
      href: `/dashboard/projects/${jobGuid}/options`,
      label: 'Options',
      state: {},
    },
  ];

  const tabSelected = (currentTabs) => {
    // const defaultTab = currentTabs?.find((item) => location?.pathname?.includes(item?.href));

    // This will not work if sequence of browse & search and browse & search Advance sequence changes (may soluntion of infinite render)
    const defaultTab = currentTabs?.find((item) => item?.href?.includes(location?.pathname));

    if (defaultTab) {
      navigate(defaultTab?.href, { state: { state: { ...(defaultTab.state || {}), ...(location.state || {}) } }, replace: true });
      setCurrIndexTabs(currentTabs.findIndex((item) => item.href === defaultTab.href));
    } else if (type !== 'store') {
      navigate(currentTabs?.[0].href, {
        state: { state: { ...(currentTabs[0]?.state as any), selectedTab: currentTabs[0]?.label } },
        replace: true,
      });
      setCurrIndexTabs(0);
    }
  };
  // api
  const getProjectTabs = async (result) => {
    try {
      const resp = await projectApi.getProjectTabs(jobGuid);
      let temp = [];
      temp = [...resp?.projectTabs];
      const Alltabs = tabs({ data: result }, jobGuid);
      const currentTabs = Alltabs.filter((item) => temp.find((i) => i === item?.label));
      setProjectTabs(currentTabs);
      tabSelected(currentTabs);
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message,
      });
    }
  };

  useEffect(() => {
    setEnableJob(!!projectState?.data?.jobEnabled);
  }, [projectState?.data?.jobEnabled]);

  useEffect(() => {
    setEnableLog(!!projectState?.data?.loggingEnabled);
  }, [projectState?.data?.loggingEnabled]);

  const getIndexerStatus = async (repoName) => {
    try {
      const res = await projectApi.getIndexerStatus(repoName);
      setReindexStatus({ status: res?.status, success: res?.success });
      setReindexingStatus(res?.status);
    } catch (err) {
      if (err?.response?.status === 401) {
        await logout();
      }
    }
  };

  // api
  const getProject = async () => {
    setProjectState(() => ({ isLoading: true }));
    try {
      const result = await projectApi.getProject(jobGuid); // TODO: include job guid or something
      setProjectName(result?.jobName);
      setProject({
        id: result?.id,
        jobGuid: result?.jobGuid,
        projectPrefix: result?.projectPrefix,
        restoreJobGuid: result?.restoreJobGuid,
        isApiProject: result?.isApiProject,
        storeJobGuid: result?.storeJobGuid,
        sourceProjectName: result?.sourceProjectName,
        jobType: result?.jobType,
        jobName: result?.jobName,
        repoName: result?.repoName,
        jobOwner: result?.jobOwner,
        projectTypeId: result?.projectTypeId,
        repoGuid: result?.repoGuid,
        projectTypeName: result?.projectTypeName,
        jobEnabled: result?.jobEnabled,
        loggingEnabled: result?.loggingEnabled,
        clientmachineId: result?.clientmachineId,
        clientMachine: result?.clientMachine,
        projectFlowDescription: result?.projectFlowDescription,
        clearDetailsEnabled: result?.clearDetailsEnabled,
        sourceObjectProvider: result?.sourceObjectProvider,
        sourceProjectDisplayName: result?.sourceProjectDisplayName,
        sourceProjectStoreGuid: result?.sourceProjectStoreGuid,
        targetObjectProvider: result?.targetObjectProvider,
        indexInfo: result?.indexInfo,
        multiJobProjectType: result?.multiJobProjectType,
        targetFolder: result?.targetFolder,
        isTapePool: result?.isTapePool,
        tapePoolVale: result?.tapePoolVale,
        tapes: result?.tapes,
        dryRun: result?.dryRun,
        machineClientId: result?.machineClientId,
        preferredDrive: result?.preferredDrive,
        isProjectPark: result?.isProjectPark
      });
      if (mounted.current) {
        setProjectState(() => ({
          isLoading: false,
          data: result,
        }));
        await getProjectTabs(result);
        if (result?.jobName) {
          await getIndexerStatus(result?.repoName);
          setIsClicked(true);
        }
      }
      return result;
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) {
        await logout();
      }

      if (mounted.current) {
        setProjectState(() => ({
          isLoading: false,
          error: err.message,
        }));
      }
      return null;
    }
  };

  const postProjectState = async (projectStateData) => {
    setProjectInfoState(() => ({ isLoading: true }));

    const response = {
      repoGuid: projectStateData?.data && projectStateData?.data?.repoGuid,
    };

    try {
      const result = await projectApi.postProjectStats(response); // TODO: include job guid or something

      if (mounted.current) {
        setProjectInfoState(() => ({
          isLoading: false,
          data: result,
        }));
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) {
        await logout();
      }

      if (mounted.current) {
        setProjectInfoState(() => ({
          isLoading: false,
          error: err.message,
        }));
      }
    }
  };

  useEffect(() => {
    if (isClicked) {
      apiCall = setInterval(() => {
        getIndexerStatus(projectState?.data?.repoName);
      }, 60000);
    }

    return (() => {
      clearInterval(apiCall);
    });
  }, [isClicked]);

  const handleReindexJob = () => {
    handleReindexOpen();
    // api
    const response = {
      repoGuid: projectState?.data && projectState?.data?.repoGuid,
    };

    const postReindexJob = async () => {
      try {
        await projectApi.postReindexJob(response);
        await getIndexerStatus(projectState?.data?.repoName);
        setIsClicked(true);
      } catch (err) {
        if (err?.response?.status === 401) {
          await logout();
        }
      }
    };

    postReindexJob();
  };

  const getJumpTabs = async () => {
    let resp;
    if ((projectState?.data?.multiJobProjectType === '') && ((projectState?.data?.projectPrefix === 'Store' && !['Remote Target to FS', 'Remote Source to Remote Target'].includes(projectState?.data?.projectFlowDescription)) || projectState?.data?.projectPrefix === 'Index')) {
      resp = await projectApi.getProjectTabs(projectState?.data?.restoreJobGuid);
    } else if (projectState?.data?.projectPrefix === 'Retrieve' && [10, 11, 14]?.includes(projectState?.data?.projectTypeId)) {
      resp = await projectApi.getProjectTabs(projectState?.data?.storeJobGuid);
    } else if (projectState?.data?.projectPrefix === 'Retrieve') {
      resp = await projectApi.getProjectTabs(projectState?.data?.storeJobGuid);
    }
    setJumpTabs(resp?.projectTabs);
  };

  useEffect(() => {
    getJumpTabs();
  }, [projectState?.data?.projectPrefix]);

  // lifecycle hooks
  useEffect(() => {
    getProject()
      .then((result) => {
        postProjectState({ data: result });
      })
      .catch(console.error);
  }, [jobGuid]);

  const handleRefresh = () => {
    getProject()
      .then((result) => {
        postProjectState({ data: result });
      })
      .catch(console.error);
  };

  useEffect(() => {
    if (projectTabs?.length) {
      tabSelected(projectTabs);
    }
    setViewType(pathname.includes('history') ? 'list' : localViewType || 'stats');
  }, [location?.pathname]);

  const handleToggleEnableColumn = (event, value, id) => {
    // api
    const payload = {
      jobGuids: [id],
      actionName: value ? 'enablejob' : 'disablejob',
    };

    const postStartProjects = async () => {
      try {
        const result = await projectApi.postEnableDisableProjects(payload);
        if (result && result[0]?.jobid) {
          setEnableJob(result && !enableJob);
        }
      } catch (err) {
        console.error(err);
        if (err?.response?.status === 401) {
          await logout();
        }
      }
    };
    postStartProjects().catch(console.error);
  };

  const handleToggleLoggingColumn = (event, value, id) => {
    // api
    const payload = {
      jobGuids: [id],
    };

    const postStartProjects = async () => {
      try {
        const result = await projectApi.postFailureLogs(payload);
        if (result[0].jobid) {
          setEnableLog(result && !enableLog);
        }
      } catch (err) {
        console.error(err);
        if (err?.response?.status === 401) {
          await logout();
        }
      }
    };
    postStartProjects().catch(console.error);
  };

  const getClientMachine = useCallback(async () => {
    const result = await StorageService.getClientMachine();
    const updatedResult = result.filter((item) => ([47, 48].includes(projectState?.data?.projectTypeId) ? item?.clienttype === 'EVO' : item?.clienttype !== 'EVO'));
    if (updatedResult?.length > 0) {
      setClientMachineList(() => updatedResult);
    }
  }, [projectState?.data?.projectTypeId]);

  const handleJobnameUpdate = async () => {
    const payload = {
      jobGuid: projectState?.data?.jobGuid,
      newJobDisplayName: projectName?.trim()
    };
    try {
      if (projectName?.length && projectState?.data?.jobName !== projectName) {
        const result = await projectApi.updateProjectName(payload);
        if (result?.success === '1') {
          const res = await projectApi.getProject(jobGuid);
          handleToastOpen({
            status: result?.success === '1',
            message: result?.message
          });
          setProjectState(() => ({
            isLoading: false,
            data: res,
          }));
          setProject((prev) => ({
            ...prev,
            jobName: res?.jobName,
          }));
        } else {
          setProjectName(projectState?.data?.jobName);
          handleToastOpen({
            status: false,
            message: result?.message
          });
        }
      } else {
        setProjectName(projectState?.data?.jobName);
      }
    } catch (err) {
      console.error(err);
    }
    setEditing(false);
  };

  const handleDataManagerUpdate = async () => {
    const payload = {
      jobGuid: projectState?.data?.jobGuid,
      currentClientGuid: projectState?.data?.clientmachineId,
      newClientId: clientMachineList?.find((i) => i?.clientdesc === selectedClientMachine)?.clientid
    };

    try {
      if (projectState?.data?.clientMachine !== selectedClientMachine) {
        const result = await projectApi.updateDataManager(payload);
        if (result?.success === '1') {
          const res = await projectApi.getProject(jobGuid);
          handleToastOpen({
            status: result?.success === '1',
            message: result?.message
          });
          setProjectState(() => ({
            isLoading: false,
            data: res,
          }));
          setProject((prev) => ({
            ...prev,
            clientmachineId: res?.clientmachineId,
            clientMachine: res?.clientMachine,
          }));
        } else {
          setSelectedClientMachine(projectState?.data?.clientMachine);
          handleToastOpen({
            status: false,
            message: result?.message
          });
        }
      } else {
        setSelectedClientMachine(projectState?.data?.clientMachine);
        setEditClientMachine(false);
      }
    } catch (e) {
      console.error(e);
      setSelectedClientMachine(projectState?.data?.clientMachine);
    } finally {
      setEditClientMachine(false);
    }
  };

  useEffect(() => {
    if (projectState?.data?.clientMachine?.length) {
      setSelectedClientMachine(projectState?.data?.clientMachine);
    }
  }, [projectState?.data?.clientMachine]);

  useEffect(() => {
    if (editClientMachine) {
      getClientMachine();
    }
  }, [editClientMachine]);

  useEffect(() => {
    const keyDownHandler = (event) => {
      if (event.key === 'Enter') {
        if (editing) {
          handleJobnameUpdate();
        }
      }
      if (event.key === 'Escape') {
        if (editing) {
          setProjectName(projectState?.data?.jobName);
          setEditing(false);
        } else if (editClientMachine) {
          setSelectedClientMachine(projectState?.data?.clientMachine);
          setEditClientMachine(false);
        }
      }
    };

    document.addEventListener('keydown', keyDownHandler);

    return () => {
      document.removeEventListener('keydown', keyDownHandler);
    };
  }, [editing, projectName, editClientMachine, selectedClientMachine]);

  const handleFolderInfo = () => {
    setViewInfo(true);
  };

  const renderContent = () => {
    if (projectState.isLoading) {
      return (
        <Box sx={{ py: 4 }}>
          <Skeleton height={42} />
          <Skeleton />
          <Skeleton />
        </Box>
      );
    }

    if (projectState.error) {
      return (
        <Box sx={{ py: 4 }}>
          <Box
            sx={{
              alignItems: 'center',
              backgroundColor: 'background.default',
              display: 'flex',
              flexDirection: 'column',
              p: 3,
            }}
          >
            <ExclamationOutlinedIcon />
            <Typography color="textSecondary" sx={{ mt: 2 }} variant="body2">
              {projectState.error}
            </Typography>
          </Box>
        </Box>
      );
    }

    // const stats = [
    //   <SdWidgetLabel control={<JobType />} label={projectState?.data?.projectTypeName} color="text.secondary" />,
    //   <SdWidgetLabel control={<TrendingUpRounded />} label={`${projectInfoState?.data?.fileCount} | ${projectInfoState?.data?.totalSize}`} color="text.secondary" />,
    //   <SdWidgetLabel control={<DataManager />} label={projectInfoState?.data?.clientMachine} color="text.secondary" />,
    //   <SdWidgetLabel control={<Info />} label="Details" color="text.secondary" />,
    //   <SdWidgetLabel
    //     control={<Switch checked={enableLog} onChange={(event, value) => handleToggleLoggingColumn(event, value, projectState?.data?.jobGuid)} />}
    //     label={enableLog ? 'Enable Log' : 'Disable Log'} color="text.secondary"
    //   />,
    // ];

    const handleStartJob = (): void => {
      // api
      const payload = {
        jobGuids: [jobGuid],
      };

      const postStartJob = async () => {
        try {
          const result = await projectApi.postStartProjects(payload);
          if (result[0].jobid) {
            setIsProgress(true);
            setIsStopProgress(false);
            navigate(`/dashboard/projects/${jobGuid}/progress`);
          }
        } catch (err) {
          console.error(err);
          if (err?.response?.status === 401) {
            await logout();
          }
        }
      };
      if (jobGuid.length) {
        if (isTabChanged) {
          handleOpenRouteBlocker();
        } else {
          postStartJob().catch(console.error);
        }
      }
      setIsProgress(false);
    };

    const handleStopJob = (): void => {
      // api
      const payload = {
        jobGuids: [jobGuid],
      };

      const postStopJob = async () => {
        try {
          const result = await projectApi.postStopProjects(payload);
          if (result[0].jobid) {
            setIsStopProgress(true);
            setIsProgress(false);
            handleToastOpen({
              status: result[0]?.success !== '0',
              message: result[0]?.success === '0' ? 'Unable to stop the job : not running.' : 'job has been stopped.',
            });
          }
        } catch (err) {
          console.error(err);
          if (err?.response?.status === 401) {
            await logout();
          }
        }
      };

      if (jobGuid.length) {
        postStopJob().catch(console.error);
      }
      setIsProgress(false);
    };

    const selectedTabNames = {
      'browse&search': 'Browse & Search',
      // 'browse&searchMetadata': 'Browse & Search (Adv)',
      searchClips: 'Search Clips',
      StorageAnalysis: 'Storage Analysis',
      probeAnalysis: 'Probe Analysis',
      duplicationAnalysis: 'Duplication Analysis',
      tickets: 'Tickets',
      automation: 'Automation',
      Folders: 'Folders',
      tapes: 'Tapes',
      schedule: 'Schedule',
      history: 'Job History',
      progress: 'Progress Stats',
      options: 'Options',
    };

    const handleJump = (jobType) => {
      let targetTab = '';
      if (jumpTabs?.includes(selectedTabNames?.[path])) {
        targetTab = path;
      } else {
        targetTab = Object?.keys(selectedTabNames)?.find((key) => selectedTabNames[key] === jumpTabs[0]);
        setCurrIndexTabs(0);
      }

      jobType === 'Store'
        ? navigate(
          `/dashboard/projects/${projectState?.data?.storeJobGuid}/${targetTab === 'browse&search' ? `browse&search?path=${searchedPath}` : targetTab}`,
          { state: { state: { type: 'store' } }, replace: true }
        )
        : navigate(
          `/dashboard/projects/${projectState?.data?.restoreJobGuid}/${targetTab === 'browse&search' ? `browse&search?path=${searchedPath}` : targetTab}`,
          { state: { state: { type: 'store' } }, replace: true }
        );
    };

    const components = {
      'Browse & Search': <ProjectBrowseAndSearch />,
      'Browse & Search (Adv)': <ProjectBrowseAndSearchMetadata />,
      'Search Clips': <ProjectSearchClips />,
      'Storage Analysis': <ProjectStorageAnalysis />,
      'Storage Analysis (Beta)': <ProjectStorageAnalysisAdvance />,
      'Probe Analysis': <ProjectProbeAnalysis />,
      'Duplication Analysis': <ProjectDuplicationAnalysis />,
      Tickets: <ProjectTickets />,
      Automation: <ProjectAutomationTicketing />,
      Folders: <ProjectSummary />,
      Tapes: <ProjectTapes />,
      Schedule: <ProjectSchedule />,
      'Job History': <ProjectHistory />,
      'Progress Stats': <ProjectProgress />,
      Options: <ProjectOption />,
    };

    const copyContentToClipboard = async () => {
      const content = projectState?.data?.repoName;
      try {
        await navigator.clipboard.writeText(content);
        handleToastOpen({
          status: true,
          message: 'Copied GUID'
        });
      } catch (err) {
        console.error('Failed to copy: ', err);
        handleToastOpen({
          status: false,
          message: 'Failed to copy'
        });
      }
    };

    return (
      <>
        <Toast />
        <Box sx={{ pt: 4, px: 3 }}>
          <Box sx={{ mb: 2 }}>
            <Button
              onClick={() => localStorage.removeItem('storageData')}
              component={RouterLink}
              startIcon={<ArrowLeftIcon />}
              to={`/dashboard/home/${localStorage.getItem('dashboardPage') || ''}`}
              variant="text"
              sx={{ width: 'max-content' }}
            >
              Back to Dashboard
            </Button>
          </Box>
          <Box
            sx={{
              alignItems: 'center',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Box display="inline-flex" alignContent="center">
                {jobTypeOption.map(({ icon, label, title }) => {
                  if (projectState?.data?.projectPrefix === label) {
                    return (
                      <IconButton key={icon + label}>
                        <Tooltip title={title}>{icon}</Tooltip>
                      </IconButton>
                    );
                  }
                  return null;
                })}
              </Box>
              <Box>
                <Box display="flex" gap={1}>
                  { editing
                    ? (
                      <TextField
                        autoFocus
                        id="edit-jobname"
                        value={projectName}
                        variant="outlined"
                        onChange={(e) => setProjectName(e?.target?.value)}
                        onBlur={(e) => {
                          const target = e?.relatedTarget as HTMLElement;
                          if (target?.id !== 'clear-jobname') {
                            handleJobnameUpdate();
                          } else {
                            setEditing(false);
                            setProjectName(projectState?.data?.jobName);
                          }
                        }}
                        inputProps={{
                          style: {
                            padding: '0px 0px 0px 14px',
                            fontSize: '1.5rem',
                            color: darkPrimary?.main,
                            fontWeight: 600,
                            minWidth: 400
                          },
                        }}
                        InputProps={{
                          endAdornment: (
                            <IconButton
                              id="clear-jobname"
                              sx={{ p: 0 }}
                              onClick={() => {
                                setEditing(false);
                                setProjectName(projectState?.data?.jobName);
                              }}
                            >
                              <ClearIcon fontSize="small" color="primary" />
                            </IconButton>
                          )
                        }}
                      />
                    )
                    : (
                      <Typography
                        id="jobname"
                        color="primary"
                        variant="h4"
                        onDoubleClick={() => setEditing(true)}
                        sx={{ backgroundColor: 'transparent', border: 0, cursor: editing ? 'auto' : 'pointer', padding: 0 }}
                      >
                        {projectName?.trim()}
                      </Typography>
                    )}

                  <Typography color="textPrimary" variant="h4">|</Typography>
                  <Box>
                    <Tooltip title="Flow type">
                      <Typography color={projectState?.data?.projectPrefix === 'Retrieve' ? '#D752ED' : 'textPrimary'} variant="h4">
                        {
                      projectState?.data?.projectPrefix === 'Retrieve' ? 'Retrieve' : projectState?.data?.projectFlowDescription
                      }
                      </Typography>
                    </Tooltip>
                  </Box>
                </Box>
              </Box>
              <Box>
                <Tooltip title={(
                  <Box sx={{ display: 'flex' }}>
                    {`Project guid: ${projectState?.data?.repoName}`}
                    <IconButton sx={{ p: 0 }} onClick={() => copyContentToClipboard()}>
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Box>
)}
                >
                  <IconButton
                    color="primary"
                    // onClick={() => {
                    //   if (reindexStatus?.status !== 'Not running') {
                    //     handleOpenReindexing();
                    //   } else {
                    //     handleFolderInfo();
                    //   }
                    // }}
                    sx={{ padding: '0px' }}
                  >
                    <Info />
                  </IconButton>
                </Tooltip>
              </Box>
              <Box>
                <Tooltip title="Click here to reload the job">
                  <IconButton color="primary" onClick={handleRefresh} sx={{ padding: '0px' }}>
                    <SyncIcon />
                  </IconButton>
                </Tooltip>
              </Box>
              {project?.isProjectPark && (
                <Box>
                  <Tooltip title="This job is Parked">
                    <IconButton color="primary" sx={{ padding: '0px' }}>
                      <Park />
                    </IconButton>
                  </Tooltip>
                </Box>
              )}

            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-around', gap: '12px' }}>
              <Box>
                {/*
                <Button
                  startIcon={<PlayArrowIcon sx={{ color: enableJob ? '#FFFFFF' : '#9AA1B7' }} />}
                  size="small"
                  sx={{
                    backgroundColor: projectState?.data?.dryRun ? '#E07030' : 'rgba(76, 175, 80, 0.5)',
                    // width: '103px',
                    height: '30px',
                    boxShadow: '0px 1px 3px rgba(9, 30, 66, 0.12)',
                    color: '#FFFFFF',
                    '&:hover': {
                      backgroundColor: projectState?.data?.dryRun ? '#E07030' : 'rgba(76, 175, 80, 0.5)',
                      color: '#ffffff',
                    },
                    m: 0,
                    whiteSpace: 'nowrap'
                  }}
                  disabled={!enableJob}
                  onClick={handleStartJob}
                >
                  {projectState?.data?.dryRun ? 'Start Dry Run' : 'Start Job'}
                </Button>
                 */}
                <SdButtonGroup
                  startIcon={<PlayArrowIcon sx={{ color: enableJob ? '#FFFFFF' : '#9AA1B7' }} />}
                  size="small"
                  sx={{
                    // backgroundColor: projectState?.data?.dryRun ? '#E07030' : 'rgba(76, 175, 80, 0.5)',
                    // width: '103px',
                    height: '30px',
                    boxShadow: '0px 1px 3px rgba(9, 30, 66, 0.12)',
                    color: '#FFFFFF',
                    '&:hover': {
                      backgroundColor: (theme) => `${theme.palette.error.main}`,
                      color: '#ffffff',
                    },
                    m: 0,
                    whiteSpace: 'nowrap'
                  }}
                  disabled={!enableJob}
                  onClick={() => (project?.isProjectPark ? setIsInfoOpen(true) : handleStartJob())}
                  label={projectState?.data?.dryRun ? 'Start Dry Run' : 'Start Job'}
                  handleJsonClick={() => setShowJsonPayload('start')}
                  color={projectState?.data?.dryRun ? '#E07030' : 'rgba(76, 175, 80, 0.5)'}
                  parent="projects"
                />
              </Box>
              <Box>
                {/*
                <Button
                  startIcon={<StopIcon sx={{ color: enableJob ? '#FFFFFF' : '#9AA1B7' }} />}
                  size="small"
                  sx={{
                    backgroundColor: (theme) => `${theme.palette.error.main}`,
                    width: '103px',
                    height: '30px',
                    boxShadow: '0px 1px 3px rgba(9, 30, 66, 0.12)',
                    color: '#FFFFFF',
                    '&:hover': {
                      backgroundColor: (theme) => `${theme.palette.error.main}`,
                      color: '#ffffff',
                    },
                    m: 0,
                    whiteSpace: 'nowrap'
                  }}
                  disabled={!enableJob}
                  onClick={handleStopJob}
                >
                  Stop Job
                </Button>
                 */}
                <SdButtonGroup
                  startIcon={<StopIcon sx={{ color: enableJob ? '#FFFFFF' : '#9AA1B7' }} />}
                  size="small"
                  sx={{
                    backgroundColor: (theme) => `${theme.palette.error.main}`,
                    width: '103px',
                    height: '30px',
                    boxShadow: '0px 1px 3px rgba(9, 30, 66, 0.12)',
                    color: '#FFFFFF',
                    '&:hover': {
                      backgroundColor: (theme) => `${theme.palette.error.main}`,
                      color: '#ffffff',
                    },
                    m: 0,
                    whiteSpace: 'nowrap'
                  }}
                  disabled={!enableJob}
                  onClick={handleStopJob}
                  label="Stop Job"
                  handleJsonClick={() => setShowJsonPayload('stop')}
                  color="error"
                  parent="projects"
                />
              </Box>
            </Box>
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mt: '18px',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <SdWidgetLabel
                control={<JobType viewBox="0 0 20 20" fontSize="small" />}
                label={projectState?.data?.projectTypeName}
                color="text.secondary"
              />
              {
           !(['Duplicate', 'Probe'].includes(projectState?.data?.projectPrefix)) ? (
             <>
               <TrendingUpRounded fontSize="small" sx={{ color: 'text.secondary', marginRight: '3px' }} />
               {
               reindexStatus?.status !== 'Not running' ? <Typography color="text.secondary" sx={{ fontSize: '14px', whiteSpace: 'nowrap', marginRight: 2 }}>Calculating...</Typography> : (
                 <>
                   <Tooltip title="File Count">
                     <Typography color="text.secondary" sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                       {`${projectInfoState?.data?.fileCount?.toString()?.length ? projectInfoState?.data?.fileCount : '-'} |`}
                   &nbsp;
                     </Typography>
                   </Tooltip>
                   <Tooltip title="Total Size">
                     <Typography color="text.secondary" sx={{ fontSize: '14px', whiteSpace: 'nowrap', marginRight: 2 }}>
                       {projectInfoState?.data?.totalSize?.length ? projectInfoState?.data?.totalSize : '-'}
                     </Typography>
                   </Tooltip>
                 </>
               )
             }
             </>
           ) : ''
              }
              {(editClientMachine && clientMachineList?.length)
                ? (
                  <SdSelect
                    autoFocus
                    id="clientMachine"
                    name="clientMachine"
                    onBlur={() => { if (!changeDataManagerOpen) { setEditClientMachine(false); } }}
                    onChange={(e) => { setSelectedClientMachine(e?.target?.value); handlechangeDataManagerOpen(); }}
                    value={projectState?.data?.clientMachine}
                    sx={{
                      width: '140px',
                      height: '34px',
                      marginRight: '16px',
                    }}
                    isLoading={(selectedClientMachine !== projectState?.data?.clientMachine) && !changeDataManagerOpen}
                  >
                    {
                      clientMachineList?.map((machine, index) => (
                        <MenuItem data-testid={`machineItem${index}`} key={machine?.clientguid} value={machine?.clientdesc}>
                          {machine?.clientdesc}
                        </MenuItem>
                      ))
                    }
                  </SdSelect>
                )
                : (
                  <SdWidgetLabel
                    control={<DataManager viewBox="0 0 20 20" fontSize="small" />}
                    label={projectState?.data?.clientMachine}
                    color="text.secondary"
                    onClick={() => setEditClientMachine(true)}
                  />
                )}
              <SdWidgetLabel
                control={(
                  <Switch
                    checked={enableLog}
                    color="success"
                    size="small"
                    onChange={(event, value) => handleToggleLoggingColumn(event, value, projectState?.data?.jobGuid)}
                  />
                )}
                label={enableLog ? 'Logging Enabled' : 'Logging Disabled'}
                color="text.secondary"
              />
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <FormControlLabel
                label={enableJob ? 'Job Enabled' : 'Job Disabled'}
                sx={{
                  color: 'text.secondary'
                }}
                control={(
                  <Switch
                    size="small"
                    sx={{ mr: 1 }}
                    checked={enableJob}
                    onChange={(event, value) => handleToggleEnableColumn(event, value, projectState?.data?.jobGuid)}
                  />
                )}
              />

              {
                ((projectState?.data?.multiJobProjectType === '') && ((projectState?.data?.projectPrefix === 'Store' && !['Remote Target to FS', 'Remote Source to Remote Target'].includes(projectState?.data?.projectFlowDescription)) || projectState?.data?.projectPrefix === 'Index')) ? (
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{ mr: 1 }}
                    startIcon={(
                      <RetrieveIcon
                        viewBox="0 0 20 20"
                        sx={{
                          width: '20px',
                          height: '20px',
                          'svg path': {
                            fill: darkPrimary.main,
                            fillOpacity: 'initial'
                          }
                        }}
                      />
                    )}
                    onClick={() => handleJump('Retrieve')}
                  >
                    Jump to Retrieve
                  </Button>
                ) : ''
              }

              {projectState?.data?.projectPrefix === 'Retrieve' && [10, 11, 14]?.includes(projectState?.data?.projectTypeId) ? (
                <Button
                  variant="outlined"
                  size="small"
                  sx={{ mr: 1 }}
                  startIcon={(
                    <IndexIcon
                      viewBox="0 0 20 20"
                      sx={{
                        width: '20px',
                        height: '20px',
                        'svg path': {
                          fill: darkPrimary.main,
                          fillOpacity: 'initial'
                        }
                      }}
                    />
                    )}
                  onClick={() => handleJump('Store')}
                >
                  Jump to Index
                </Button>
              ) : projectState?.data?.projectPrefix === 'Retrieve' && (
                <Button
                  variant="outlined"
                  size="small"
                  sx={{ mr: 1 }}
                  startIcon={(
                    <StoreIcon
                      viewBox="0 0 20 20"
                      sx={{
                        width: '20px',
                        height: '20px',
                        'svg path': {
                          fill: darkPrimary.main,
                          fillOpacity: 'initial'
                        }
                      }}
                    />
                    )}
                  onClick={() => handleJump('Store')}
                >
                  Jump to Store
                </Button>
              )}

              {(projectState?.data?.projectPrefix === 'Duplicate')
              || (projectState?.data?.projectPrefix === 'Probe') ? '' : (
                <Tooltip title={projectState?.data?.indexInfo?.length ? projectState?.data?.indexInfo : 'This will start a reindex of this job which will take several mins to complete'}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={isClicked && reindexStatus?.status !== 'Not running'
                      ? (
                        <CircularProgress size="1rem" />
                      )
                      : <ReIndexJob />}
                    onClick={handleReindexJob}
                  >
                    {isClicked && reindexStatus?.status?.length ? reindexStatus?.status === 'Not running' ? 'Reindex Job' : reindexStatus?.status : 'Reindex Job'}
                  </Button>
                </Tooltip>
                )}
            </Box>
          </Box>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              width: '100%',
              justifyContent: 'space-between',
            }}
          >
            <Tabs
              allowScrollButtonsMobile
              sx={{ mt: 4 }}
              // value={tabs.findIndex((tab) => tab.href === location.pathname)}
              value={currIndexTabs}
              onChange={handleChange}
              variant="scrollable"
            >
              {projectTabs?.map((item, index) => (
                <Tab
                  component={Link}
                  key={`tab-${item.label}-${item.href}-${index.toString()}`}
                  label={item?.label === 'Automation' ? 'Ticket Automation' : item.label}
                  to={item.href}
                  style={{ marginRight: '16px' }}
                  state={{ state: item.state }}
                />
              ))}
            </Tabs>
            {['Storage Analysis', 'Probe Analysis', 'Duplication Analysis', 'Job History'].includes(
              projectTabs?.[currIndexTabs]?.label
            ) && (
            <Box sx={{ mt: 4 }}>
              <ProjectsFilterListingTabs
                disabled={false}
                listingView={viewType}
                onListingViewChange={setViewType}
              />
            </Box>
            )}
          </Box>
          <Divider />
        </Box>
        {/* <Outlet /> */}
        {components[projectTabs[currIndexTabs]?.label]}
      </>
    );
  };

  const handleConfirm = async () => {
    setRouteBlocker(true);
    // api
    const payload = {
      jobGuids: [jobGuid],
    };

    try {
      const result = await projectApi.postStartProjects(payload);
      if (result[0].jobid) {
        setIsProgress(true);
        setIsStopProgress(false);
        navigate(`/dashboard/projects/${jobGuid}/progress`);
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) {
        await logout();
      }
    }
    setRouteBlocker(false);
    handleCloseRouteBlocker();
  };

  return (
    <Box
      sx={{
        backgroundColor: 'background.default',
        flexGrow: 1,
        width: '100%',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
      >
        {renderContent()}
      </Box>

      <ViewJobDialog
        onClose={() => setViewInfo(false)}
        open={viewInfo}
        jobData={projectInfoState?.data}
        showSearch
        viewInfo={viewInfo}
      />

      <Snackbar
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        open={reindexOpen}
        autoHideDuration={15000}
        onClose={handleCloseReindex}
        message="The reindex process can take several mins to complete"
        ContentProps={{
          sx: {
            background: '#27AB6E',
            color: '#ffffff',
            zIndex: 99999
          }
        }}
        action={(
          <>
            <IconButton
              aria-label="close"
              color="inherit"
              sx={{ p: 0.5 }}
              onClick={handleCloseReindex}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </>
        )}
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
        message="There are some unsaved changes. Are you sure want to leave this page?"
        onCancel={handleCloseRouteBlocker}
        onConfirm={handleConfirm}
        open={routeBlockerOpen}
        cancelText="No"
        confirmText="Yes"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      <ConfirmationDialog
        message="Are you sure want to change data manager?"
        onCancel={() => { handlechangeDataManagerClose(); setEditClientMachine(false); setSelectedClientMachine(projectState?.data?.clientMachine); }}
        onConfirm={() => { handleDataManagerUpdate(); handlechangeDataManagerClose(); }}
        open={changeDataManagerOpen}
        cancelText="No"
        confirmText="Yes"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      <ConfirmationDialog
        message="You can't run a job that is parked. Please unpark it first."
        onCancel={() => setIsInfoOpen(false)}
        onConfirm={() => setIsInfoOpen(false)}
        open={isInfoOpen}
        confirmText="Ok"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Info"
        variant="info"
      />

      {showJsonPyload?.length > 0 && (
      <SdShowJsonDialog
        open={showJsonPyload?.length > 0}
        handleClose={() => setShowJsonPayload('')}
        data={[{ jsonData: {
          jobGuids: [jobGuid]
        },
        url: showJsonPyload === 'start' ? '/wildfly/startProjects' : '/wildfly/stopProjects',
        swaggerLink: showJsonPyload === 'start'
          ? '/wildfly/postWildflyStartprojects'
          : '/wildfly/postWildflyStopprojects'
        }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </Box>
  );
};
