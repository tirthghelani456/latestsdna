/* eslint-disable react/prop-types */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Button, CircularProgress, IconButton, MenuItem, Tooltip, Typography } from '@material-ui/core';
import React, { useEffect, useRef, useState } from 'react';
import { darkError, darkPrimary, lightSuccess } from 'src/colors';
import { SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridFooterContainer, GridPagination, GridRowClassNameParams, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { projectApi } from 'src/api/project';
import { SdSelect } from 'src/shared/components/sd-select';
import { formatStatus } from 'src/shared/utils/commonFunctions';
import axios from 'axios';
import { DeleteOutlined, VerticalAlignBottomRounded, Warning } from '@mui/icons-material';
import useToast from 'src/hooks/use-toast';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdPopper } from 'src/shared/components/sd-popper';
import Draggable from 'react-draggable';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { Refresh } from '@material-ui/icons';
import { CsvDownloadIcon } from 'src/icons/csvDownloadIcon';
import { ConfirmationDialog } from '../confirmation-dialog';

export const MetadataTriggerActionsQueue = ({ highlightRecord, setHighlightRecord, setTab }) => {
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [loading, setLoading] = useState(false);
  const [actionsQueueList, setActionsQueueList] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [downloadCSVProgress, setDownloadCSVProgress] = useState({});
  const [downloadJSONProgress, setDownloadJSONProgress] = useState({});
  const [totalCount, setTotalCount] = useState(0);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });
  const [deleteId, setDeleteId] = useState('');
  const [isRefresh, setRefresh] = useState(false);

  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const clickCountRef = useRef(0);

  const getRunsList = async () => {
    setLoading(true);
    try {
      // const res = await projectApi.getActionsQueue(selectedStatus, paginationModel?.page * paginationModel?.pageSize, paginationModel?.pageSize);
      const res = await projectApi.getActionsQueue(selectedStatus, paginationModel?.page * paginationModel?.pageSize, paginationModel?.pageSize);
      setTotalCount(res?.totalCount);
      const updateData = res?.finalResults?.map((item) => ({ ...item, ...item?.triggerDetails }));
      setActionsQueueList(updateData);
    } catch (error) {
      console.error(error);
    } finally {
      setRefresh(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    getRunsList();
  }, [selectedStatus, paginationModel]);

  useEffect(() => {
    if (isRefresh) {
      getRunsList();
    }
  }, [isRefresh]);

  useEffect(() => {
    const apiCall = setInterval(() => {
      getRunsList();
    }, 20000);

    return (() => {
      clearInterval(apiCall);
    });
  }, [selectedStatus, paginationModel]);

  const deleteReport = async (id) => {
    try {
      const res = await projectApi.deleteActionQueue(id);
      handleToastOpen({
        message: res?.message,
        status: true
      });
      setDeleteId('');
      getRunsList();
    } catch (error) {
      console.error(error);
    }
  };

  const downloadReport = async (url1, id, download) => {
    // const link1 = 'https://192.168.3.105/sdna_fs/REPORTS/GenerateReports/Run_Report-1733688001120.zip';

    // Dynamically determine the base URL from the current location
    const baseUrl = `${window.location.protocol}//${window.location.host}`;

    // Construct the full URL
    const absoluteUrl = `${baseUrl}/${url1}`;

    try {
      const response = await axios.get(url1, {
        responseType: 'blob',
        onDownloadProgress: (progressEvent) => {
          const { total } = progressEvent;
          const current = progressEvent.loaded;
          const percentCompleted = Math.round((current / total) * 100);
          // const urlId = reports?.data?.filter((e) => e?.downloadURL?.toString() === url1?.toString());
          if (download === 'json') {
            setDownloadJSONProgress((prevProgress) => ({ ...prevProgress, [id]: percentCompleted }));
          } else {
            setDownloadCSVProgress((prevProgress) => ({ ...prevProgress, [id]: percentCompleted }));
          }
        },
      });

      // Create a Blob and download the file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;

      // Extract file name from the response URL
      const fileName = decodeURIComponent(
        response.request.responseURL.substring(response.request.responseURL.lastIndexOf('/') + 1)
      );
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Revoke Blob URL to free memory
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  };

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Automation',
      // width: 120,
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { name } } = params;
        return <Typography fontSize="14px" fontWeight={300}>{name}</Typography>;
      },
    },
    {
      field: 'createdAt',
      headerName: 'Run Time',
      width: 180,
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
      field: 'actionName',
      headerName: 'Action Name',
      // width: 120,
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { actionName } } = params;
        return <Typography fontSize="14px" fontWeight={300}>{actionName}</Typography>;
      },
    },
    {
      field: 'sourceRepoName',
      headerName: 'Source',
      // width: 120,
      flex: 3,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { sourceRepoName } } = params;
        return <Typography fontSize="14px" fontWeight={300}>{sourceRepoName}</Typography>;
      },
    },
    {
      field: 'targetRepoName',
      headerName: 'Target',
      // width: 120,
      flex: 3,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { targetRepoName } } = params;
        return <Typography fontSize="14px" fontWeight={300}>{targetRepoName}</Typography>;
      },
    },
    // {
    //   field: 'description',
    //   headerName: 'Description',
    //   // width: 120,
    //   flex: 2,
    //   sortable: false,
    //   disableColumnMenu: true,
    //   renderCell: (params: GridValueGetterParams) => {
    //     const { row: { description } } = params;
    //     return <Typography fontSize="14px" fontWeight={300}>{description}</Typography>;
    //   },
    // },
    {
      field: 'status',
      headerName: 'Status',
      // width: 120,
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { status } } = params;
        return (
          <span>
            {formatStatus(status)}
          </span>
        );
      },
    },
    {
      field: 'type',
      headerName: 'Type',
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { type, name, scheduleType, scheduleTime } } = params;
        return (
          type === 'automation' ? (
            <Tooltip title={(
              <>
                <div>
                  scheduleTime:
                  {scheduleTime}
                </div>
                <div>
                  scheduleType:
                  {scheduleType}
                </div>
              </>
          )}
            >
              <Typography fontSize="14px" fontWeight={300}>{`${type}(${name})`}</Typography>
            </Tooltip>
          ) : (<Typography fontSize="14px" fontWeight={300}>{type}</Typography>)
        );
      }
    },
    {
      field: 'action',
      headerName: 'Controls',
      sortable: false,
      flex: 2,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <Box sx={{ width: 28, display: 'flex', justifyContent: 'center' }}>
              {downloadJSONProgress[row?._id] > 0
                ? (
                  <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                    <CircularProgress size="28px" value={downloadJSONProgress[row?._id]} variant="determinate" />
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <IconButton
                        disabled={['Processing', 'Pending'].includes(row?.status)}
                        sx={{ p: '4px', color: lightSuccess.main }}
                        onClick={() => {
                          if (downloadJSONProgress[row?._id] < 100) return;
                          downloadReport(row?.jsonURL, row?._id, 'json');
                        }}
                      >
                        <VerticalAlignBottomRounded fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                ) : (
                  (row?.jsonURL && row?.jsonURL !== null) && (
                  <Tooltip title={row?.jsonURL}>
                    <IconButton
                      disabled={['Processing', 'Pending'].includes(row?.status)}
                      sx={{ p: '4px', color: lightSuccess.main }}
                      onClick={() => row?.jsonURL && row?.status === 'Completed'
                      && downloadReport(row?.jsonURL, row?._id, 'json')}
                    >
                      {(!row?.jsonURL && row?.status === 'Completed') ? (
                        <Warning fontSize="small" color="warning" />
                      ) : (
                        <VerticalAlignBottomRounded fontSize="small" />
                      )}
                    </IconButton>
                  </Tooltip>
                  )
                )}
            </Box>

            <Box sx={{ width: 28, display: 'flex', justifyContent: 'center' }}>
              {downloadCSVProgress[row?._id] > 0 ? (
                <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                  <CircularProgress size="28px" value={downloadCSVProgress[row?._id]} variant="determinate" />
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <IconButton
                      disabled={['Processing', 'Pending'].includes(row?.status)}
                      sx={{ p: '12px 0px 6px 8px', color: lightSuccess.main }}
                      onClick={() => {
                        if (downloadCSVProgress[row?._id] < 100) return;
                        downloadReport(row?.csvURL, row?._id, 'csv');
                      }}
                    >
                      <CsvDownloadIcon />
                    </IconButton>
                  </Box>
                </Box>
              ) : (
                row?.csvURL !== null && (
                <Tooltip title={row?.csvURL}>
                  <IconButton disabled={['Processing', 'Pending'].includes(row?.status)} sx={{ p: '12px 0px 6px 8px', color: lightSuccess.main }} onClick={() => (row?.csvURL && row?.status === 'Completed') && downloadReport(row?.csvURL, row?._id, 'csv')}>
                    {(!row?.csvURL && row?.status === 'Completed') ? (
                      <Warning fontSize="small" color="warning" />
                    ) : (
                      <CsvDownloadIcon />
                    )}
                  </IconButton>
                </Tooltip>
                )
              )}
            </Box>

            {/* ---------------- DELETE ---------------- */}
            <Tooltip title="Delete">
              <IconButton sx={{ p: '4px' }} onClick={() => setDeleteId(row?._id)}>
                <DeleteOutlined fontSize="small" sx={{ color: darkError.main }} />
              </IconButton>
            </Tooltip>

          </Box>
        );
      }
    }
  ];

  const getRowClassName = (params: any) => {
    if (highlightRecord?.runs.length > 0 && params?.row?.triggerId === highlightRecord?.runs) {
      return 'blink';
    }
    return 'selectedRow';
  };

  const handleRowClick = (params) => {
    clickCountRef.current += 1;

    setTimeout(() => {
      if (clickCountRef?.current === 1) {
        if (highlightRecord?.runs.length > 0) { setHighlightRecord({ runs: '', automation: '' }); }
      }
      clickCountRef.current = 0;
    }, 300);
  };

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

  return (
    <>
      <Toast />
      <Box sx={{ height: '100%' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'center', mb: '20px' }}>
          <Typography variant="subtitle2" sx={{ padding: '30px 24px 0px', }}>
            <span style={{ color: '#F4A800' }}>Note</span>
            <span>: Runs that have been listed for more than 30 days will be automatically deleted.</span>
          </Typography>
          <Box sx={{ display: 'flex', }}>
            <Box sx={{
              display: 'flex',
              padding: '24px 0px 0px 0px',
              gap: '8px',
              alignItems: 'center',
            }}
            >
              <Typography variant="subtitle2"> Select status :</Typography>
              <SdSelect
                value={selectedStatus}
                onChange={(e: any) => setSelectedStatus(e?.target?.value)}
                width="200px"
                sx={{ '& .MuiOutlinedInput-root': {
                  '& .MuiOutlinedInput-input': {
                    height: '37px',
                  },
                  '& .MuiSelect-select': {
                    height: '37px',
                  },
                }, }}
              >
                <MenuItem value="" key="all">All</MenuItem>
                <MenuItem value="Completed" key="Completed">Completed</MenuItem>
                <MenuItem value="Processing" key="Processing">Processing</MenuItem>
                <MenuItem value="Failed" key="Failed">Failed</MenuItem>
              </SdSelect>
            </Box>
            <Box sx={{ padding: '24px 24px 0px', }}>
              <Tooltip title="Refresh">
                <span>
                  <Button size="large" variant="outlined" onClick={() => setRefresh(true)} startIcon={<Refresh color="primary" />}>Refresh</Button>
                </span>
              </Tooltip>
            </Box>
          </Box>
        </Box>

        <Box sx={{ height: 'calc(100% - 86px)', padding: '24px', paddingTop: 'inherit' }}>
          <SdTable
            loading={loading}
            rows={actionsQueueList}
            columns={columns}
            autoHeight={false}
            headerColor={darkPrimary.dark}
            rowUniqFieldName="_id"
            checkboxSelection={false}
            getRowId={(row) => row?._id}
            rowCount={totalCount}
            onRowClick={(params) => handleRowClick(params)}
            onRowDoubleClick={(params, event) => { if (params?.row?.type === 'automation') { setHighlightRecord({ ...highlightRecord, automation: params?.row?.triggerId }); setTab('automation'); } }}
            getRowClassName={(e: GridRowClassNameParams<any>) => getRowClassName(e)}
            paginationModel={paginationModel}
            paginationMode="server"
            onPaginationModelChange={(e) => setPaginationModel(e)}
            slots={{
              footer: CustomFooter
            }}
          />
        </Box>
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
      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{ url: '/masterActionExecutions/show',
          queryParams: { status: selectedStatus }, }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
