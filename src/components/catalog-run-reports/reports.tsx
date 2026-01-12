/* eslint-disable no-nested-ternary */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import useToast from 'src/hooks/use-toast';
import { Box, Button, CircularProgress, IconButton, Menu, MenuItem, Tooltip, Typography } from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { useEffect, useMemo, useState } from 'react';
import { Search, Sync } from '@material-ui/icons';
import { GridColDef, GridFooterContainer, GridPagination, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { SdTable } from 'src/shared/components/sd-table';
import { DeleteOutlined, VerticalAlignBottomRounded, Warning } from '@mui/icons-material';
import { darkError, darkPrimary, lightSuccess } from 'src/colors';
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
import { ReportDialog } from './reports-dialog';
import { ConfirmationDialog } from '../confirmation-dialog';

export const Reports = () => {
  const settings: any = JSON.parse(localStorage.getItem('settings'));

  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [anchorRef, open, handleOpen, handleClose] = usePopover();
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
  const [isReloadList, setIsReloadList] = useState(true);
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [openReportType, setOpenReportType] = useState('');
  const [deleteId, setDeleteId] = useState('');
  const [cancelToken, setCancelToken] = useState(null);
  const [sortModel, setSortModel] = useState<any>([]);
  const [downloadProgress, setDownloadProgress] = useState({});
  const [showJsonPyload, setShowJsonPayload] = useState(false);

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

  const downloadReport = async (url1, id) => {
    // const link1 = 'https://192.168.3.105/sdna_fs/REPORTS/GenerateReports/Run_Report-1733688001120.zip';

    // Dynamically determine the base URL from the current location
    const baseUrl = `${window.location.protocol}//${window.location.host}`;

    // Construct the full URL
    const absoluteUrl = `${baseUrl}/${url1}`;

    try {
      const response = await axios.get(absoluteUrl, {
        responseType: 'blob',
        onDownloadProgress: (progressEvent) => {
          const { total } = progressEvent;
          const current = progressEvent.loaded;
          const percentCompleted = Math.round((current / total) * 100);
          // const urlId = reports?.data?.filter((e) => e?.downloadURL?.toString() === url1?.toString());
          setDownloadProgress((prevProgress) => ({ ...prevProgress, [id]: percentCompleted }));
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

  const getReports = async (searchTerms = searchText, paginationDetails = paginationModel, sortDetails : any = sortModel[0]) => {
    const payload = {
      startFrom: paginationDetails?.page * paginationDetails?.pageSize,
      rowsPerPage: paginationDetails?.pageSize,
      ...(searchTerms?.length > 0 && { searchTerms }),
      ...(sortDetails?.field?.length > 0 && { sortField: sortDetails?.field }),
      ...(sortDetails?.field?.length > 0 && { sortOrder: sortDetails?.sort === 'desc' ? -1 : 1, })
    };
    if (cancelToken) cancelToken.cancel();
    const newCancelToken = axios.CancelToken.source();
    setCancelToken(newCancelToken);
    setReports((prev) => ({
      ...prev,
      loading: true,
    }));
    try {
      const response = await projectApi.getReportsList(payload, { cancelToken: newCancelToken.token });
      setReports({
        loading: false,
        data: response?.data,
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
        field: 'createdAt',
        headerName: 'Date & Time',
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
        field: 'reportType',
        headerName: 'Type',
        width: 140,
        renderCell: (params: GridValueGetterParams) => `${params.row?.reportType?.replace('_', ' ')}`
      },
      {
        field: 'reportName',
        headerName: 'Report Name',
        width: 160,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          return (
            <span>
              {row?.reportName}
            </span>
          );
        }
      },
      {
        field: 'scheduleType',
        headerName: 'Scheduling',
        width: 150,
        renderCell: (params: GridValueGetterParams) => (params?.row?.scheduleTime ? `Every ${params?.row?.scheduleTime} hours` : 'Run Now')
      },
      {
        field: 'updatedAt',
        headerName: 'Last Run',
        width: 180,
        renderCell: (params: GridValueGetterParams) => {
          const { row: { updatedAt } } = params;
          const time = updatedAt?.replace('T', ' ').substring(0, updatedAt?.length - 5) || '';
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
        width: 120,
        renderCell: (params: GridValueGetterParams) => {
          const { row: { status } } = params;
          return (
            <span>
              {formatStatus(status)}
            </span>
          );
        }
      },
      {
        field: 'action',
        headerName: 'Actions',
        sortable: false,
        width: 80,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          return (
            <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <Box width="20px" justifyContent="center" alignItems="center">
                {(row?.status !== 'Failed') ? (
                  downloadProgress[row?._id] > 0
                    ? (
                      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                        <CircularProgress size="30px" value={downloadProgress[row?._id]} variant="determinate" />
                        <Box
                          top={0}
                          left={0}
                          bottom={0}
                          right={0}
                          position="absolute"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                        >
                          <IconButton
                            disabled={['Processing', 'Pending'].includes(row?.status)} sx={{ p: '6px', color: lightSuccess.main, position: 'absolute' }}
                            onClick={() => {
                              if (downloadProgress[row?._id] > 0 && downloadProgress[row?._id] < 100) return;
                              downloadReport(row?.downloadURL, row?._id);
                            }}
                          >
                            <VerticalAlignBottomRounded fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>
                    ) : (
                      <Tooltip title={['Processing', 'Pending'].includes(row?.status) ? 'Cannot download while in processing' : (!row?.downloadURL && row?.status === 'Completed') ? 'Cannot download report as no data is found' : ''}>
                        <Box>
                          <IconButton disabled={['Processing', 'Pending'].includes(row?.status)} sx={{ p: '6px', color: lightSuccess.main }} onClick={() => (row?.downloadURL && row?.status === 'Completed') && downloadReport(row?.downloadURL, row?._id)}>
                            {(!row?.downloadURL && row?.status === 'Completed') ? <Warning fontSize="small" color="warning" /> : <VerticalAlignBottomRounded fontSize="small" />}
                          </IconButton>
                        </Box>
                      </Tooltip>
                    )
                ) : <Box /> }
              </Box>
              <Tooltip title="Delete">
                <IconButton onClick={() => setDeleteId(row?._id)}>
                  <DeleteOutlined fontSize="small" sx={{ p: 0, color: darkError.main }} />
                </IconButton>
              </Tooltip>
            </Box>
          );
        }
      }
    ];
    return columns;
  }, [downloadProgress]);

  const handlePaginationModelChange = (e) => {
    setPaginationModel({ page: e?.page, pageSize: e?.pageSize });
    getReports(searchText, e, sortModel[0]);
  };

  const handleSortModelChange = (e) => {
    setSortModel(e?.length > 0 ? e : []);
    getReports(searchText, paginationModel, e?.length > 0 ? e[0] : null);
  };

  const handleSearchChange = (value) => {
    // setSearchText(value);
    // if (value?.length > 0) {
    //   debounce(() => getReports(value, paginationModel, sortModel[0]), 1000);
    // } else {
    //   getReports('', paginationModel, sortModel[0]);
    // }
    getReports(value, paginationModel, sortModel[0]);
  };

  useEffect(() => {
    if (isReloadList) {
      getReports();
    }
  }, [isReloadList, searchText, paginationModel, sortModel]);

  useEffect(() => {
    const apiCall = setInterval(() => {
      getReports(searchText, paginationModel, sortModel[0]);
    }, 20000);

    return (() => {
      clearInterval(apiCall);
    });
  }, [paginationModel, searchText, sortModel]);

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
      <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center', paddingTop: '26px' }}>
        <SdPageHeader
          header="Reports"
          subHeader="The following document details various reports across DNAfabric."
          headerAction={(
            <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center', paddingTop: '12px', mb: '-14px' }}>
              <Button
                color="primary"
                onClick={handleOpen}
                ref={anchorRef}
                size="large"
                endIcon={<KeyboardArrowDownIcon />}
                variant="contained"
                sx={{
                  padding: '6px 16px',
                  '&:hover': {
                    backgroundColor: '#7B61FF',
                    border: 'none',
                  },
                }}
              >
                Generate Report
              </Button>
              <Menu
                anchorEl={anchorRef.current}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'right'
                }}
                open={open}
                onClose={handleClose}
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right'
                }}
                sx={{ '& .MuiPaper-root': { width: '180px' } }}
              >
                <MenuItem key="Catalog Reports" value="Catalog Reports" onClick={() => { setOpenReportType('catalog'); handleClose(); }} sx={{ padding: '8px 16px', gap: '10px' }}>
                  File Reports
                </MenuItem>
                <MenuItem key="Run Reports" value="Run Reports" onClick={() => { setOpenReportType('run'); handleClose(); }} sx={{ padding: '8px 16px', gap: '10px' }}>
                  Run Reports
                </MenuItem>
                {/* <MenuItem key="Directory Reports" value="Directory Reports" onClick={() => { setOpenReportType('directory'); handleClose(); }} sx={{ padding: '8px 16px', gap: '10px' }}>
            Directory Reports
          </MenuItem> */}
              </Menu>
            </Box>
          )}
          padding="0px"
        />
      </Box>
      <Box>
        <SdPageContainer sx={{ marginTop: '25px', height: 'calc(100vh - 190px)', maxHeight: 'calc(100vh - 190px)' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
            <SdInput
              placeholder="Search..."
              variant="outlined"
              value={searchText}
              onChange={(e) => { if (e?.target?.value?.length > 0) { setSearchText(e?.target?.value); } else { setSearchText(''); handleSearchChange(''); } }}
              onKeyDown={(e: any) => { if (e.key === 'Enter' && e?.target?.value?.length) handleSearchChange(e?.target?.value); }}
              width="100%"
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
            {
            reports?.data?.length > 0
            && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                <Button data-testid="objectRefreshAll" variant="outlined" startIcon={<Sync />} onClick={() => getReports(searchText, paginationModel, sortModel[0])}>
                  Refresh
                </Button>
              </Box>
            )
          }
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
              checkboxSelection
              disableRowSelectionOnClick
              rowSelectionModel={rowSelectionModel}
              onRowSelectionModelChange={(selectionModel) => setRowSelectionModel(selectionModel)}
              paginationModel={paginationModel}
              onPaginationModelChange={(e) => handlePaginationModelChange(e)}
              paginationMode="server"
              sortModel={sortModel}
              onSortModelChange={(e) => handleSortModelChange(e)}
              sortingMode="server"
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

      {openReportType?.length > 0 && (
        <ReportDialog
          open={openReportType?.length > 0}
          handleClose={() => setOpenReportType('')}
          type={openReportType}
          handleToastOpen={handleToastOpen}
          handleReloadList={setIsReloadList}
          existingNames={reports?.data?.map((e) => e?.reportName?.toLowerCase())}
        />
      )}

      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{
          jsonData: {
            startFrom: paginationModel?.page * paginationModel?.pageSize,
            rowsPerPage: paginationModel?.pageSize,
            ...(searchText?.length > 0 && { searchTerms: searchText }),
            ...(sortModel[0]?.field?.length > 0 && { sortField: sortModel[0]?.field }),
            ...(sortModel[0]?.field?.length > 0 && { sortOrder: sortModel[0]?.sort === 'desc' ? -1 : 1, })
          },
          url: '/catalogReports/show',
        }]}
        handleToastOpen={handleToastOpen}
      />
      )}

    </>
  );
};
