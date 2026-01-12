/* eslint-disable */
import { useState, useEffect, useContext } from 'react';
import type { FC } from 'react';
import { useParams } from 'react-router-dom';
import { styled, Snackbar, SnackbarContent, Tooltip, Typography, Box, Button, Select, MenuItem, IconButton } from '@material-ui/core';
import ClearOutlinedIcon from '@mui/icons-material/ClearOutlined';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import ListAltIcon from '@mui/icons-material/ListAlt';
import { ResourceUnavailable } from 'src/components/resource-unavailable';
import { useAuth } from 'src/hooks/use-auth';
import { Refresh } from 'src/icons/refresh';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { darkPrimary, lightError, lightSuccess } from 'src/colors';
import { GridColDef, GridFooterContainer, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { useDialog } from 'src/hooks/use-dialog';
import { useMounted } from '../hooks/use-mounted';
import gtm from '../lib/gtm';
import { DownloadList } from './download-list';
import { projectApi } from '../api/project';
import { ViewJobDialog } from './project-view-job-dialog';
import useToast from 'src/hooks/use-toast';
import { ProjectContext } from 'src/contexts/project-context';
import { AnalysisGraph } from 'src/shared/components/analysis-graphs';
import moment from "moment";
import { formateDateTime,formatStatus } from 'src/shared/utils/commonFunctions';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { GetJsonIcon } from 'src/icons/get-json';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import { SubmitCostAnalysis } from 'src/components/settings/submit-cost-analysis';

interface ProjectHistoryState {
  data?: any;
  error?: string;
  isLoading: boolean;
}

interface HistoryRecord {
  jobGuid: string;
  trackingGuid: Array<string>
}

interface ViewHistory {
  jobGuid: string;
  trackingGuid: string;
  repoGuid: string;
}

const durationOptions = [
  {
    name: 'All',
    value: 'all'
  },
  {
    name: 'Last 24 hrs',
    value: 'last24hrs'
  },
  {
    name: 'Last Week',
    value: 'lastWeek'
  },
  {
    name: 'Last Month',
    value: 'lastMonth'
  },

];

const durationDays = {
  last24hrs: 1,
  lastWeek: 7,
  lastMonth: 30,
  lastYear: 365,
  all: 0
};

const DetailsOptionsMenuList = styled('div')(
  () => ({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '20px'
  })
);

export const ProjectHistory: FC = () => {
  const mounted = useMounted();
  const { jobGuid } = useParams();
  const { logout } = useAuth();
  const settings = JSON.parse(localStorage.getItem("settings"));
  const [counter, setCounter] = useState(0);
  const [projectHistoryState, setProjectHistoryState] = useState<ProjectHistoryState>({ isLoading: true });
  const [historyData, setHistoryData] = useState({ isLoading: true, data: [] });
  const [viewJobHistory, setViewJobHistory] = useState<ProjectHistoryState>({ isLoading: true });
  const [selectedCurrentRowData, setSelectedCurrentRowData] = useState(null);
  const [historyMessage, setHistoryMessage] = useState('');
  const [jobRunLogsData, setJobRunLogsData] = useState<ProjectHistoryState>({ isLoading: true, data: {} });
  const [historyRecord, setHistoryRecord] = useState<HistoryRecord>({ jobGuid: '', trackingGuid: [] });
  const [recordForViewHistory, setRecordForViewHistory] = useState<ViewHistory>({ jobGuid: '', trackingGuid: '', repoGuid: '' });
  const [selectedRowsData, setSelectedRowsData] = useState([]);
  const [viewJobHistoryDialog, setViewJobHistoryDialog] = useState(false);
  const [ClearDialogOpen, handleOpenClearDialog, handleCloseClearDialog] = useDialog();
  const [RemoveDialogOpen, handleOpenRemoveDialog, handleCloseRemoveDialog] = useDialog();
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [duration, setDuration] = useState('lastYear');
  const { project, viewType, setViewType } = useContext(ProjectContext);
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [value, setValue] = useState(0);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const [jsonData, setJsonData] = useState(null);
  const [additionalJsonData, setAdditionalJsonData] = useState(null);
  const [isCostAnalysis, setIsCostAnalysis] = useState(false);

  const columnWidth = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};

  const getProjectHistory = async () => {
    setProjectHistoryState(() => ({ isLoading: true }));
    try {
      const newResult = await projectApi.getProjectHistory(jobGuid);
      if (newResult?.success === "0") {
        setProjectHistoryState(() => ({
          isLoading: false,
          data: []
        }));
        setHistoryMessage(newResult?.message)
      }

      const result = newResult.length > 0 && newResult.map((itm) => {
        return { ...itm, date: moment.utc(itm.date).local().format('YYYY-MM-DD HH:mm:ss')}
      });


      if (mounted.current) {
        setHistoryData(() => ({
          isLoading: false,
          data: result
        }));
        viewType === "list" && setHistoryMessage(result?.message)
      }
    } catch (err) {
      if (err?.response?.status === 401) { await logout(); }

      if (mounted.current) {
        setProjectHistoryState(() => ({
          isLoading: false,
          error: err.message
        }));
        setHistoryMessage(err?.message)
      }
    }
  };

  useEffect(() => {
    if (historyData?.data?.length > 0) {
      if (duration === 'all') {
        setProjectHistoryState(() => ({
          isLoading: false,
          data: historyData?.data
        }));
      } else {
        const minDate = new Date();
        const maxDate = new Date(new Date().setDate(new Date().getDate() - +durationDays[duration]));
        const arr = [];
        const allDates = [];
        historyData?.data?.forEach((item) => {
          const jobRunTime = item?.date;
          const dateParts = jobRunTime?.split(' ');
          const runDate = new Date(dateParts[0]);
          allDates.push(runDate);
          if ((runDate < minDate) && (runDate > maxDate)) {
            arr.push(item);
          }
        });
        setProjectHistoryState(() => ({
          isLoading: false,
          data: arr
        }));
      }
    }

  }, [duration, historyData])


  const showSelectedDate = (date) => {
    const selectedDate = date
    let pageNum = -1;
    const { pageSize } = settings;
    projectHistoryState?.data?.length > 0 && projectHistoryState?.data.forEach((itm, index) => {
      if (index % pageSize === 0) {
        pageNum += 1
      }
      if (selectedDate === itm.date) {
        setPaginationModel({ page: pageNum, pageSize: settings.pageSize })
      }
    })
  }

  useEffect(() => {
    getProjectHistory();
  }, []);

  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  const handleRefreshDetails = () => {
    setSelectedRowsData([]);
    setHistoryRecord({ jobGuid: '', trackingGuid: [] });
    getProjectHistory();
  };

  const handleRemoveJobDetails = async (payload) => {
    // api
    const response = {
      jobGuid: payload?.jobGuid,
      trackingGuids: payload?.trackingGuid
    };

    const postRemoveDetails = async () => {
      try {
        const res = await projectApi.postRemoveJobHistory(response);
        res.error ? handleToastOpen({
          status: false,
          message: res?.message
        }) :
          handleToastOpen({
            status: true,
            message: res?.message
          });
        setHistoryRecord({ jobGuid: '', trackingGuid: [] });
        setRecordForViewHistory({ jobGuid: '', trackingGuid: '', repoGuid: '' });
      } catch (err) {
        if (err?.response?.status === 401) { await logout(); }
      }
    };

    await postRemoveDetails();
    await getProjectHistory();
    handleCloseRemoveDialog();
  };

  const handleCurrentRowData = (ids) => {
    if (ids && ids.length > 0) {
      const selectedIDs = new Set(Array.isArray(ids) ? ids : [ids]);
      const selectedRows = projectHistoryState?.data?.filter((row) => selectedIDs.has(row.date));

      setSelectedRowsData(selectedRows);
      const selectedlastRows = projectHistoryState?.data?.find((row) => selectedIDs.has(row.date));
      setSelectedCurrentRowData(selectedlastRows);
      const trackingGuids = selectedRows?.map((rows) => rows?.trackingGuid);
      setHistoryRecord({ jobGuid: selectedRows?.[0]?.jobGuid, trackingGuid: trackingGuids })
      setRecordForViewHistory({ jobGuid: selectedRows[0]?.jobGuid, trackingGuid: selectedRows[0]?.trackingGuid, repoGuid: project?.repoGuid });
    } else {
      setSelectedRowsData([]);
      setSelectedCurrentRowData(null);
      setHistoryRecord({ jobGuid: '', trackingGuid: [] })
      setRecordForViewHistory({ jobGuid: '', trackingGuid: '', repoGuid: '' });
    }
  };

  const getJobRunLogs = async (jobGuid, repoName, trackingGuid) => {
    setJobRunLogsData(() => ({ isLoading: true, data: {} }));

    try {
      const result = await projectApi.getJobRunLogs(jobGuid, repoName, trackingGuid);
      result.error &&
        handleToastOpen({
          status: false,
          message: result?.message
        });
      if (mounted.current) {
        setJobRunLogsData(() => ({
          isLoading: false,
          data: result
        }));
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }

      if (mounted.current) {
        setJobRunLogsData(() => ({
          isLoading: false,
          error: err.message,
          data: {}
        }));
      }
    }
  };

  useEffect(() => {
    if (selectedRowsData?.length) {
      getJobRunLogs(selectedCurrentRowData?.jobGuid, project?.repoName, selectedCurrentRowData?.trackingGuid);
    } else {
      setJobRunLogsData(() => ({ isLoading: false, data: {} }));
    }
  }, [selectedRowsData]);

  const handleClearJobDetails = (): void => {
    // api
    const postClearDetails = async () => {
      try {
        const result = await projectApi.postClearJobHistory(jobGuid);
        result?.error ?
          handleToastOpen({
            status: false,
            message: result?.message
          }) :
          handleToastOpen({
            status: true,
            message: result?.message
          });
        getProjectHistory();
      } catch (err) {
        console.error(err);
        if (err?.response?.status === 401) { await logout(); }
      }
    };

    postClearDetails();
    handleCloseClearDialog();
  };

  const handleViewDetails = async (payload) => {
    setViewJobHistoryDialog(true);
    const getViewJobHistory = async () => {
      setViewJobHistory(() => ({ isLoading: true }));

      try {
        const result = await projectApi.getViewJobHistory(payload?.jobGuid, payload?.trackingGuid, payload?.repoGuid);

        if (mounted.current) {
          setViewJobHistory(() => ({
            isLoading: false,
            data: result
          }));
        }
      } catch (err) {
        console.error(err);
        if (err?.response?.status === 401) { await logout(); }

        if (mounted.current) {
          setViewJobHistory(() => ({
            isLoading: false,
            error: err.message
          }));
        }
      }
    };

    getViewJobHistory().catch(console.error);
  };

  const handleViewDialog = async (id) => {
    try {
      await getJobRunLogs(id?.row?.jobGuid, project?.repoName, id?.row?.trackingGuid)
      handleViewDetails(id?.row)
    } catch (error) {
      console.error(error);
    }
  };

  const columns: GridColDef[] = [
    {
      field: 'date',
      headerName: 'Start Date',
      width: columnWidth?.jobHistory?.['Start Date'] || 165,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { date } = row;

        return (
          <Tooltip title={date || ''} arrow>
            <Typography
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {date}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'numFiles',
      headerName: 'Files',
      width: columnWidth?.jobHistory?.['Files'] || 170,
      // flex: 1,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { numFiles } = row;
        const filesStatus = row.numFiles.split("/");

        return (
          <>
            <p>
              {
                <Tooltip
                  title={
                    <pre
                      style={{ fontSize: "11px", margin: "0px", fontFamily: "Inter,sans-serif" }}
                    >
                      {`Scanned: ${filesStatus[0]} \nSelected: ${filesStatus[1]} \nProcessed: ${filesStatus[2]} \nDeleted: ${filesStatus[3]}`}
                    </pre>
                  }
                >
                  <Typography variant="subtitle2" fontWeight={400} noWrap>
                    {numFiles}
                  </Typography>
                </Tooltip>
              }
            </p>
          </>
        );
      },
    },
    {
      field: 'numBytes',
      headerName: 'BytesTransferred',
      width: columnWidth?.jobHistory?.['BytesTransferred'] || 170,
      // flex: 1,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { numBytes } = row;

        return (
          <Tooltip title={numBytes || ''} arrow>
            <Typography
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {numBytes}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'bandwidth',
      headerName: 'Bandwidth',
      width: columnWidth?.jobHistory?.['Bandwidth'] || 170,
      // flex: 1,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { bandwidth } = row;

        return (
          <Tooltip title={bandwidth || ''} arrow>
            <Typography
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {bandwidth}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'status',
      headerName: 'Status',
      width: columnWidth?.jobHistory?.['Status'] || 170,
      // flex: 1,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { status } = row;

        return (
          <Tooltip title={status || ''} arrow>
            <Typography
              component="span"
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {formatStatus(status)}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'errorSummary',
      headerName: 'Error Description',
      width: columnWidth?.jobHistory?.['Error Description'] || 170,
      // flex: 1,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { errorSummary } = row;

        return (
          <Tooltip title={errorSummary || ''} arrow>
            <Typography
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {errorSummary}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'json',
      headerName: 'JSON',
      width: 70,
      resizable: false,
      sortable: false,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const {trackingGuid, repoGuid} = row;
  
        return (
          <Tooltip title='Show JSON'>
            <IconButton onClick={() => {
              setShowJsonPayload('multiple');
              setJsonData({
                jobGuid,
                trackingGuid,
                repoGuid
              })
              setAdditionalJsonData({
                jobGuid,
                trackingGuid,
                repoName: project?.repoName
              })
            }}><GetJsonIcon fontSize="small" sx={{ 'svg path': { fill: darkPrimary.main } }} /></IconButton>
          </Tooltip>
        );
      },
    }
  ];

  const customLicenseOverlay = () => (
    <Box display="flex" justifyContent="center" alignItems="center" height="100%">
      {
        (historyMessage?.length) ? (
          <Box>
            <Typography variant="body1" textAlign="center">{historyMessage}</Typography>
          </Box>
        ) : (
          <Box>
            <Typography variant="body1" textAlign="center">No rows</Typography>
          </Box>
        )
      }
    </Box>
  );

  const handleColumnResize = (newColumns) => {
    const headerName = newColumns?.colDef?.headerName;
    const existingData = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};

    // Merge existing data with new data
    const mergedData = {
      ...existingData,
      jobHistory: {
        ...existingData?.jobHistory,
        [headerName]: newColumns?.width
      }
    };

    // Update localStorage with the merged data
    localStorage.setItem('projectColumnWidth', JSON.stringify(mergedData));
  };

  const CustomFooter = () => (
    <GridFooterContainer sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Tooltip title="Show JSON">
        <span>
          <IconButton size="medium" onClick={() => setShowJsonPayload('get')} sx={{ ml: '12px' }}>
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
      <Toast />
      <SdPageContainer>
        {
          // projectHistoryState?.data && projectHistoryState?.data?.length > 0 ?
          (
            <>
              {
                viewType === "list" &&
              <Box sx={{ display: 'flex', justifyContent: 'space-between', marginBottom:"16px" }}>
                <Box display="flex" alignItems="center" justifyContent="flex-start">
                  <Typography fontSize="small" marginRight="10px">
                    Select Date Duration :
                  </Typography>
                  <Select size="small" value={duration} onChange={(event) => setDuration(() => event?.target?.value)} sx={{ width: '250px' }}>
                    {
                      durationOptions.map((item) => <MenuItem key={item.value} value={item.value}>{item.name}</MenuItem>)
                    }
                    <MenuItem value="lastYear">Last Year</MenuItem>
                  </Select>
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button disabled={selectedRowsData?.length !== 1} sx={{ minWidth: '220px', p: '6px 8px' }} startIcon={<MonetizationOnIcon fontSize="medium" />} onClick={() => setIsCostAnalysis(true)}>
                    Submit for Cost Analysis
                  </Button>
                  <DownloadList
                    onArchive={() => { }}
                    onDelete={() => { }}
                    jobRunLogsDetail={jobRunLogsData?.data}
                  />
                </Box>
              </Box>
              }

              {
                viewType === "list" &&
                (
                  <Box sx={{ height: '100%', width: '100%' }}>
                    <SdTable
                      loading={projectHistoryState?.isLoading === true}
                      columns={columns}
                      rows={projectHistoryState?.data}
                      checkboxSelection
                      headerColor={darkPrimary.dark}
                      autoHeight={false}
                      density="compact"
                      getRowId={(params) => params?.date}
                      rowSelectionModel={rowSelectionModel}
                      onRowSelectionModelChange={(ids) => { setRowSelectionModel(ids); handleCurrentRowData(ids); }}
                      paginationModel={paginationModel}
                      onPaginationModelChange={setPaginationModel}
                      onRowDoubleClick={(ids) => handleViewDialog(ids)}
                      onColumnResize={(newColumns) => handleColumnResize(newColumns)}
                      slots={{
                        noRowsOverlay: customLicenseOverlay,
                        footer: CustomFooter
                      }}
                    />
                  </Box>
                )
              }
              {
                viewType === "stats" &&
                <AnalysisGraph analysisType='jobHistory'
                  setSelectedJobRunTime={(date) => {
                    setRowSelectionModel([date]);
                    handleCurrentRowData(date);
                    showSelectedDate(date);
                  }}
                  graphData={projectHistoryState?.data} setViewType={setViewType} />
              }
              {/* Options */}
              {
                viewType === "list" && projectHistoryState?.data && projectHistoryState?.data?.length > 0 &&
                <Box
                  sx={{
                    marginTop: '27px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <DetailsOptionsMenuList>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<ListAltIcon />}
                      disabled={(selectedRowsData?.length !== 1) || (historyMessage?.length > 0)}
                      onClick={() => handleViewDetails(recordForViewHistory)}
                    >
                      View Details
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<RemoveCircleOutlineIcon />}
                      onClick={handleOpenRemoveDialog}
                      disabled={(historyRecord?.trackingGuid?.length === 0)}
                    >
                      Remove Details
                    </Button>
                    <Button
                      size="small"
                      startIcon={<ClearOutlinedIcon />}
                      variant="outlined"
                      onClick={handleOpenClearDialog}
                      disabled={projectHistoryState?.data <= 0}
                    >
                      Clear Details
                    </Button>
                    <Button
                      size="small"
                      startIcon={<Refresh />}
                      variant="outlined"
                      onClick={handleRefreshDetails}
                    >
                      Refresh Details
                    </Button>
                  </DetailsOptionsMenuList>
                </Box>
              }
            </>
          )
          // :
          // <ResourceUnavailable sx={{ height: "100%" }} />
        }

        <ConfirmationDialog
          message="Please confirm if you want to clear all details from the job history list."
          onCancel={handleCloseClearDialog}
          onConfirm={handleClearJobDetails}
          open={ClearDialogOpen}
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
          message="Please confirm if you want to remove the selected entry from the job history list."
          onCancel={handleCloseRemoveDialog}
          onConfirm={() => handleRemoveJobDetails(historyRecord)}
          open={RemoveDialogOpen}
          cancelText="No"
          confirmText="Yes"
          cancelBtnColor="error"
          cancelVariant="contained"
          confirmBtncolor="success"
          confirmVariant="contained"
          title="Warning"
          variant="warning"
        />
        <ViewJobDialog
          onClose={() => setViewJobHistoryDialog(false)}
          open={viewJobHistoryDialog}
          jobData={viewJobHistory?.data}
          showSearch={true}
        />
      </SdPageContainer>

      {showJsonPyload?.length > 0 && (
      <SdShowJsonDialog
        open={showJsonPyload?.length > 0}
        handleClose={() => setShowJsonPayload('')}
        handleToastOpen={handleToastOpen}
        data={[
          ...(showJsonPyload !== 'get' ? [{
            url:`/wildfly/viewJobHistory`,
            urlHeader:"Submission URL for Job Run History",
            jsonData: jsonData,
            jsonHeader:"Requested API Query Params for Job Run History",
            swaggerLink: '/wildfly/getWildflyViewjobhistory'
          },
          {
            url: `/wildfly/getJobRunLogs`,
            urlHeader:"Submission URL for Job Run Logs",
            jsonData: additionalJsonData,
            jsonHeader:"Requested API Query Params for Job Run Logs",
            swaggerLink: '/wildfly/getWildflyGetjobrunlogs'
          }] : [{
            url: `/wildfly/jobs/history/${jobGuid}`,
            swaggerLink: '/wildfly/getWildflyJobsHistoryJobguid'
          }])
        ]}
      />
      )}

      {isCostAnalysis
        && (
          <SubmitCostAnalysis
            isCostAnalysis={isCostAnalysis}
            handleCostClose={() => { setIsCostAnalysis(false); }}
            projectName={selectedRowsData[0]?.jobName}
            url=""
            path="/"
            fileCount={Number(selectedRowsData[0]?.numFiles?.split('/')[2]) || 0}
            fileSize={Number(selectedRowsData[0]?.numBytes?.split(' ')[0]) || 0}
            isCost={false}
          />
       )}
    </>
  );
};
