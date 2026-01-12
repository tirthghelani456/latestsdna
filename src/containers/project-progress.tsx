/* eslint-disable */
import { FC, useState, useEffect, useContext } from 'react';
import { Box, Button, CircularProgress, IconButton, LinearProgress, linearProgressClasses, styled, TableContainer, Tooltip, Typography } from '@material-ui/core';
import { Progressstatus as ProgressstatusIcon } from 'src/icons/progress-status';
import { ProgressSearch as ProgressSearchIcon } from 'src/icons/progress-search';
import { ProgressFileTransferred as ProgressFileTransferredIcon } from 'src/icons/progress-file-transferred';
import { TransferProgress as TransferProgressIcon } from 'src/icons/transfer-progress';
import { ProgressBandwidth as ProgressBandwidthIcon } from 'src/icons/progress-bandwidth';
import { ProgressJobDuration as ProgressJobDurationIcon } from 'src/icons/progress-job-duration';
import { ProgressEstTime as ProgressEstTimeIcon } from 'src/icons/progress-est-time';
import { projectApi } from 'src/api/project';
import { useMounted } from 'src/hooks/use-mounted';
import { ProjectDetailed } from 'src/types/project-detailed';
import { useAuth } from 'src/hooks/use-auth';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { darkPrimary } from 'src/colors';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import CachedIcon from '@mui/icons-material/Cached';
import { ProjectContext } from 'src/contexts/project-context';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import { Index as IndexIcon } from '../icons/index-icon';
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
import { Retrieve as RetrieveIcon } from '../icons/retrieve';
import { Duplicate as DuplicateIcon } from '../icons/duplicate-menuIcon';
import StorageIcon from '@mui/icons-material/Storage';
import TaskIcon from '@mui/icons-material/Task';
import HourglassBottomIcon from '@mui/icons-material/HourglassBottom';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import SyncAltIcon from '@mui/icons-material/SyncAlt';
import SyncIcon from '@mui/icons-material/Sync';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import ThumbUpAltIcon from '@mui/icons-material/ThumbUpAlt';
import useToast from 'src/hooks/use-toast';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { GetJsonIcon } from 'src/icons/get-json';

interface ProjectProgressState {
  data?: ProjectDetailed;
  error?: string;
  isLoading: boolean;
}

const ProgressDetails = styled('div')(
  () => ({
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    width: '25%',
    gap: '16px'
  })
);

const ProgressSubDetails = styled('div')(
  () => ({
    display: 'flex',
    justifyContent: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    width: 54,
    height: 54,
    background: '#7E7F86BF',
    borderRadius: '64px',
    position: 'relative'
  })
);

const BorderLinearProgress = styled(LinearProgress)(() => ({
  height: '6px',
  width: 416,
  [`&.${linearProgressClasses.colorPrimary}`]: {
    borderRadius: 12,
    backgroundColor: '#1B2F24'
  },
  [`& .${linearProgressClasses.bar}`]: {
    borderRadius: 12,
    backgroundColor: '#27AB6E'
  }
}));

export const ProjectProgress: FC = () => {
  const mounted = useMounted();
  const { logout } = useAuth();
  const { project: { id: projectId, projectPrefix  }, isProgress, isStopProgress } = useContext(ProjectContext);
  const [projectProgressState, setProjectProgressState] = useState<ProjectProgressState>({ isLoading: true });
  const [isEmpty, setIsEmpty] = useState(false);
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [showJsonPyload, setShowJsonPayload] = useState(false);

  // api
  const getProjectProgress = async () => {
    try {
      const result = await projectApi.getJobMonitoring(projectId);
      if(Object.keys(result)?.length <= 0){
        setIsEmpty(true);
      } else {
        setIsEmpty(false);
      }
      if (mounted.current) {
        setProjectProgressState(() => ({
          isLoading: false,
          data: result
        }));
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }

      if (mounted.current) {
        setProjectProgressState(() => ({
          isLoading: false,
          error: err.message
        }));
      }
    }
  };

  useEffect(()=>{
    const apiCall = setInterval(() => {
      if(isProgress && isEmpty){
        getProjectProgress();
      }
      }, 5000);

    return () => {
      clearInterval(apiCall);
    };
  },[isEmpty])

  // lifecycle hooks
  useEffect(() => {
      getProjectProgress();

    const apiCall = setInterval(() => {
      getProjectProgress();
    }, 15000);

    return () => {
      clearInterval(apiCall);
    };
  }, [isProgress,  isStopProgress]);

  const handleStatusIcons = (status) =>{
    let icon = <ProgressstatusIcon />;
    if(status === undefined){
      icon =<ProgressstatusIcon/>
    } else if(status.includes('WARNING')){
      icon = <ReportProblemIcon sx={{ color: '#9AA1B7' }}/>
     } else if(status.includes('FAILED')){
     icon = <ReportProblemIcon sx={{ color: '#9AA1B7' }}/>
    } else if (status.includes('SUCCESS')) {
    icon = <ThumbUpAltIcon sx={{ color: '#9AA1B7' }}/>
    } else if(status.includes('SCANNING')){
    icon = <DocumentScannerIcon sx={{ color: '#9AA1B7' }}/>
    } else if(status.includes('INDEXING FOLDERS')){
      icon = <IndexIcon sx={{ color: '#9AA1B7' }}/>
    } else if(status.includes('RETRIEVING')){
      icon = <RetrieveIcon />
    } else if(status.includes('RETRIEVING FOLDERS')){
      icon = <RetrieveIcon />
    } else if(status.includes('ANALYZING DUPLICATES')){
      icon = <DuplicateIcon sx={{ color: '#9AA1B7' }}/>
    } else if(status.includes('CHANGE STORAGE CLASS')){
      icon = <StorageIcon sx={{ color: '#9AA1B7' }}/>
    } else if(status.includes('CHECKING FILES')){
      icon = <TaskIcon sx={{ color: '#9AA1B7' }}/>
    }  else if(status.includes('CHECKING DEVICES')){
      icon = <TaskIcon sx={{ color: '#9AA1B7' }}/>
    } else if(status.includes('WAITING FOR JOBS TO COMPLETE')){
      icon = <HourglassBottomIcon sx={{ color: '#9AA1B7' }}/>
    } else if(status.includes('WAITING FOR AUTOLOADER')){
      icon = <HourglassBottomIcon sx={{ color: '#9AA1B7' }}/>
    } else if(status.includes('VERIFYING AND DELETING FILES')){
      icon = <TaskAltIcon sx={{ color: '#9AA1B7' }}/>
    } else if(status.includes('VERIFYING TAPE')){
      icon = <TaskAltIcon sx={{ color: '#9AA1B7' }}/>
    } else if(status.includes('VERIFYING')){
      icon = <TaskAltIcon sx={{ color: '#9AA1B7' }}/>
    } else if(status.includes('TRANSFERRING ')){
      icon = <SyncAltIcon sx={{ color: '#9AA1B7' }}/>
    } else if(status.includes('SYNCHRONIZING CATALOGS')){
      icon = <SyncIcon sx={{ color: '#9AA1B7' }}/>
    } else if (status.includes('REMOVING OLD FILES')){
      icon = <DeleteSweepIcon sx={{ color: '#9AA1B7' }}/>
    }
    return icon;
  }

  const titleForProgressStatus = [
    {
      label: 'STATUS',
      value: `${projectProgressState?.data && Object.keys(projectProgressState?.data)?.length ? (projectProgressState?.data?.runStatus?.length ? projectProgressState?.data?.runStatus : '-') : ((!isProgress || isStopProgress) ? 'NOT RUNNING...' : "STARTING")}`,
      icon: handleStatusIcons(projectProgressState?.data?.runStatus)
    },
    {
      label: 'FILES SCANNED',
      value: `${projectProgressState?.data && Object.keys(projectProgressState?.data)?.length
        ? typeof projectProgressState?.data?.scannedFiles === 'number' ? projectProgressState?.data?.scannedFiles
          : '-' : '-'}`,
      icon: <ProgressSearchIcon />
    },
    {
      label: 'FILES PROCESSED',
      value: `${projectProgressState?.data && Object.keys(projectProgressState?.data)?.length
        ? typeof projectProgressState?.data?.processedFiles === 'number' ? projectProgressState?.data?.processedFiles : '-' : '-'} / ${projectProgressState?.data && Object.keys(projectProgressState?.data)?.length ? typeof projectProgressState?.data?.selectedFiles === 'number' ? projectProgressState?.data?.selectedFiles : '-' : '-'}`,
      icon: <ProgressFileTransferredIcon />
    },
    { label: 'ACTIVITY PROGRESS', value: `${projectProgressState?.data && Object.keys(projectProgressState?.data)?.length ? projectProgressState?.data?.transferProgress?.length ? projectProgressState?.data?.transferProgress : '-' : '-'}`, icon: <TransferProgressIcon /> },
    {
      label: 'AVERAGE BANDWIDTH',
      value: `${projectProgressState?.data && Object.keys(projectProgressState?.data)?.length
        ? projectProgressState?.data?.avgBandwidth?.length ? projectProgressState?.data?.avgBandwidth : '-' : '-'}`,
      icon: <ProgressBandwidthIcon />
    },
    {
      label: 'CURRENT BANDWIDTH',
      value: `${projectProgressState?.data && Object.keys(projectProgressState?.data)?.length ?
        projectProgressState?.data?.curBandwidth?.length ? projectProgressState?.data?.curBandwidth : '-' : '-'
        }`,
      icon: <ProgressBandwidthIcon />
    },
    {
      label: 'JOB DURATION', value: `${projectProgressState?.data && Object.keys(projectProgressState?.data)?.length ?
        projectProgressState?.data?.jobDuration?.length ? projectProgressState?.data?.jobDuration : '-' : '-'}`, icon: <ProgressJobDurationIcon />
    },
    { label: 'TIME REMAINING', value: `${projectProgressState?.data && Object.keys(projectProgressState?.data)?.length ? projectProgressState?.data?.estimatedTimeRemaining?.length ? projectProgressState?.data?.estimatedTimeRemaining : '-' : '-'}`, icon: <ProgressEstTimeIcon /> },
  ];

  const columns: GridColDef[] = [
    {
      field: 'fileName',
      headerName: 'File Name',
      width: 350,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { fileName } = row;

        return (
          <Typography variant="subtitle2" fontWeight={400} noWrap>
            {fileName}
          </Typography>
        );
      },
    },
    {
      field: 'transferred',
      headerName: 'Transferred',
      width: 150,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { fileTransferredBytes } = row;

        return (
          <Typography variant="subtitle2" fontWeight={400} noWrap>
            {fileTransferredBytes}
          </Typography>
        );
      },
    },
    {
      field: 'totalSize',
      headerName: 'Total Size',
      width: 150,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { fileSize } = row;

        return (
          <Typography variant="subtitle2" fontWeight={400} noWrap>
            {fileSize}
          </Typography>
        );
      },
    },
    {
      field: 'completion %',
      headerName: 'Completion %',
      width: 150,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { completion } = row;
        const completionData = completion.split('%');

        return (
          <Box sx={{ position: 'relative', display: 'inline-flex', ml: 3, my: 3, m: 3 }}>
            <CircularProgress variant="determinate" value={parseInt(completionData[0])}
              sx={{ color: (theme) => `${theme.palette.primary.main}`, margin: '5px', padding: '5px' }}
            />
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
                {parseInt(completionData[0]) === 0 ? "-" : parseInt(completionData[0])}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      field: 'path',
      headerName: 'Path',
      flex: 1,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { filePath } = row;

        return (
          <Typography variant="subtitle2" fontWeight={400} noWrap>
            {filePath}
          </Typography>
        );
      },
    },

  ];

  const dataArray = titleForProgressStatus?.filter((e) => {
    if (projectPrefix === 'Duplicate' && ['ACTIVITY PROGRESS', 'TIME REMAINING'].includes(e.label)) {
      return false;
    }
    return true; // This will keep all items when projectPrefix is not 'Duplicate'
  }).map((box) => (
    <ProgressDetails>
      <ProgressSubDetails>
        <Box 
          display="flex"
          alignItems="center"
          className={box.label === 'STATUS' && (['WARNING', 'FAILED', 'SUCCESS', 'NOT RUNNING...']?.includes(box?.value) ? 'rotate': (box?.value !== 'STARTING') && 'rotateInfinite')}
          >
          {box.icon}
          </Box>
          </ProgressSubDetails>
      <div style={{ flex: '1', overflow: 'hidden' }}>
        <Typography
          color="#1070CA"
          variant="overline"
          fontSize={16}
        >
          {box.label}
        </Typography>
        <Box display="flex" gap={3}>
        <Typography
          color="textPrimary"
          variant="h5"
          sx={{ textOverflow: 'ellipsis', overflow: 'hidden' }}
        >
          {
            box.value
          }
        </Typography>
        {
          box?.label === 'STATUS' && projectProgressState?.data && Object.keys(projectProgressState?.data)?.length === 0 && (isProgress) ? (
        <Box marginTop="11px">
        <Typography
          color="textPrimary"
          variant='h6'
          className='dot-pulse'
        />
        </Box>
          ) : ''
        } 
        </Box>
      </div>
    </ProgressDetails>
  ));

  const progressBarData = projectProgressState?.data?.processProgress?.split('%');

  return (

    <SdPageContainer>
      <Toast />
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          height: '220px',
          marginBottom: '10px',
          marginTop: '-25px'
        }}
      >
        {dataArray}
      </div>
      {
        projectProgressState?.data?.isActive
          ? (
            <div style={{ height: '64px', backgroundColor: '#1E213480', padding: '18px 18px' }}>
              <div style={{ display: 'flex', gap: '28px', flexWrap: 'wrap',  justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                <div style={{ maxWidth: '100%' }}>
                  <Typography>
                    File {' '}
                    {projectProgressState?.data?.runStatus}
                    {' '}
                    in progress
                  </Typography>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                  <div>
                    <BorderLinearProgress variant="determinate" value={Number(progressBarData[0])} />
                  </div>
                  <div>
                    <Typography>{`${Number(progressBarData[0])}%`}</Typography>
                  </div>
                </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <Button
              size="small"
              startIcon={<CachedIcon />}
              variant="outlined"
              onClick={() => getProjectProgress()}
            >
              Refresh Job
            </Button>
            <Tooltip
              title="Show JSON"
            >
              <Button sx={{ minWidth: '50px' }} size="small" variant="outlined" onClick={() => setShowJsonPayload(true)}>
                <GetJsonIcon sx={{ fontSize: '20px', 'svg path': { fill: darkPrimary.main } }} />
              </Button>
            </Tooltip>
            </div>
              </div>
            </div>
          )
          : (
            <div style={{ height: '64px', backgroundColor: '#1E213480', display: 'flex', alignItems: 'center', padding: '18px 18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', width: '100%' }}>
                <div style={{ marginLeft: '20px', width: '80%' }}>
                  <Typography sx={{ overflowWrap: 'break-word' }}>{projectProgressState?.data?.statusDetails}</Typography>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <Button
              size="small"
              startIcon={<CachedIcon />}
              variant="outlined"
              onClick={() => getProjectProgress()}
            >
              Refresh Job
            </Button>
            <Tooltip
              title="Show JSON"
            >
              <Button sx={{ minWidth: '50px' }} size="small" variant="outlined" onClick={() => setShowJsonPayload(true)}>
                <GetJsonIcon sx={{ fontSize: '20px', 'svg path': { fill: darkPrimary.main } }} />
              </Button>
            </Tooltip>
            </div>
              </div>
            </div>
          )
      }

      <div style={{ margin: '48px 0px 0px 0px' }}>
        <TableContainer
          sx={{
            height: 'calc(100vh - 680px)',
            boxShadow: '0px 0px 0px 1px rgba(255, 255, 255, 0.12)',
            borderRadius: '4px',
            backgroundColor: '#1E212A',
            '&::-webkit-scrollbar': {
              width: 0,
            }
          }}
        >
          <SdTable
            columns={columns}
            rows={projectProgressState?.data?.transfers}
            checkboxSelection={false}
            headerColor={darkPrimary.dark}
            autoHeight={false}
            rowUniqFieldName="fileName-filePath"
            density="standard"
            getRowId={(params) => `${params?.fileName}-${params?.filePath}`}
            slots={{
              footer: CustomPagination
            }}
          />
        </TableContainer>
      </div>

      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{
          url: `/wildfly/jobMonitoring/${projectId}`,
          swaggerLink: '/wildfly/getWildflyJobmonitoringJobid'
        }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </SdPageContainer>

  );
};
