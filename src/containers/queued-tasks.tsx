/* eslint-disable no-nested-ternary */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import useToast from 'src/hooks/use-toast';
import { Box, Button, Checkbox, IconButton, Menu, MenuItem, Stack, styled, Tooltip, Typography } from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { useEffect, useMemo, useState } from 'react';
import { Download, Search } from '@material-ui/icons';
import { GridColDef, GridFooterContainer, GridPagination, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { SdTable } from 'src/shared/components/sd-table';
import { DeleteOutlined, RemoveRedEye, VerticalAlignBottomRounded } from '@mui/icons-material';
import { darkDisabled, darkNeutral, darkPrimary, darkSecondary } from 'src/colors';
import { projectApi } from 'src/api/project';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { usePopover } from 'src/hooks/use-popover';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { DeleteFilterIcon } from 'src/icons/delete-filter';
import { formateDuration, formateDurationMs, formateSize, formatStatus } from 'src/shared/utils/commonFunctions';
import { InfoIcon } from 'src/icons/infoIcon';
import Close from '@mui/icons-material/Close';
import axios from 'axios';
import { CircularProgress } from '@mui/material';
import { useMounted } from 'src/hooks/use-mounted';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import debounce from 'src/shared/utils/debounce';
import { ConfirmationDialog } from '../components/confirmation-dialog';

const filterOptions = ['Report', 'Calculated Fields', 'Delete Catalog', 'Import-Export', 'Park-Unpark'];

export const QueuedTasks = () => {
  const mounted = useMounted();
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [searchText, setSearchText] = useState('');
  const [reports, setReports] = useState([]);
  const [totalQueuedRecords, setTotalQueuedRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [anchorRef, open, handleOpen, handleClose] = usePopover();
  const [anchorFilterTypeRef, isFilterTypeopen, handleIsFilterTypeOpen, handleIsFilterTypeClose] = usePopover();
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [deleteIds, setDeleteIds] = useState([]);
  const [multiTypeModel, setMultiTypeModel] = useState(false);
  const [downloadDetail, setDownloadDetail] = useState({ file: '', percent: 0 });
  const [downloadProgress, setDownloadProgress] = useState({});
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 100 });
  const [sortModel, setSortModel] = useState<any>([]);
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const [downloadUrlJson, setDownloadUrlJson] = useState(null);
  const [checkFilters, setCheckFilters] = useState([]);

  const StyledBadge = styled(Box)(
    () => ({
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontSize: '10px',
      color: darkSecondary.contrast,
      height: '24px',
      width: '24px',
      borderRadius: '50%',
      backgroundColor: darkSecondary.main,
    })
  );

  // Reports List Api
  const getReports = async (searchTerms = searchText, paginationDetails = paginationModel, sortDetails : any = sortModel[0], filterValue = checkFilters) => {
    const payload = {
      searchTerms,
      ...(sortDetails?.field?.length > 0 && { sortField: sortDetails?.field }),
      ...(sortDetails?.field?.length > 0 && { sortOrder: sortDetails?.sort === 'desc' ? -1 : 1, }),
      startsFrom: paginationDetails?.page * paginationDetails?.pageSize,
      rowsPerPage: paginationDetails?.pageSize,
      queueTypes: filterValue
    };

    setLoading(true);
    try {
      const result = await projectApi.getReports(payload);
      if (mounted.current) {
        setReports(result?.result);
        setTotalQueuedRecords(result?.totalRecords);
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message || 'Something went wrong!'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getReports();
  }, []);

  // Status update interval
  useEffect(() => {
    const apiCall = setInterval(() => {
      getReports();
    }, 20000);

    return (() => {
      clearInterval(apiCall);
    });
  }, [paginationModel, searchText, sortModel, checkFilters]);

  useEffect(() => {
    if (downloadDetail.file) {
      const urlId = reports.find((e) => e.downloadURL?.substring(e.downloadURL.lastIndexOf('/'), e.downloadURL.length) === downloadDetail.file)?._id;
      setDownloadProgress({ ...downloadProgress, [urlId]: downloadDetail.percent });
    }
  }, [downloadDetail]);

  const downloadReport = async (url1) => {
    // const link1 = 'https://192.168.3.105/JobReports/FS-INDEX-MILLIONS-1706615085173.zip';

    const fileExt = url1.slice(-3);
    // const xhr = new XMLHttpRequest();
    // // xhr.open('GET', `${window.location.origin}${url}`);
    // xhr.open('GET', url);
    // xhr.setRequestHeader('X-Server-Select', 'wildfly');
    // xhr.responseType = 'blob';
    // const formData = new FormData(this);
    // xhr.send(formData);

    // // eslint-disable-next-line func-names
    // xhr.onload = function () {
    //   if (xhr.status === 200) {
    //     const link = document.createElement('a');
    //     const file = new Blob([xhr.response], { type: fileExt === 'zip' ? 'application/zip' : 'text/json' });
    //     link.href = URL.createObjectURL(file);
    //     // link.href = URL.createObjectURL(file);
    //     link.download = `${url?.split('/')[2]?.substring(0, url?.split('/')[2]?.lastIndexOf('.'))} ${new Date().toLocaleString()}.${fileExt}`;
    //     link.click();
    //     URL.revokeObjectURL(link.href);
    //   }
    // };
    // Replace 'YOUR_FILE_URL' with the actual URL of the file you want to download
    // const fileUrl = 'YOUR_FILE_URL';

    // // Create a link element
    // const link = document.createElement('a');
    // link.href = fileUrl;

    // // Extract the filename from the URL or set a default filename
    // const filename = fileUrl.substring(fileUrl.lastIndexOf('/') + 1) || 'downloaded-file';

    // // Set the download attribute with the filename
    // link.setAttribute('download', filename);

    // // Append the link to the document
    // document.body.appendChild(link);

    // // Trigger the click event
    // link.click();

    // // Remove the link after a short delay
    // setTimeout(() => {
    //   document.body.removeChild(link);
    // }, 1000);

    try {
      // Replace 'YOUR_FILE_URL' with the actual URL of the file you want to download
      const response = await axios.get(url1, {
        responseType: 'blob',
        onDownloadProgress: (progressEvent) => {
          // This callback is called during the download progress
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setTimeout(() => {
            const f = progressEvent.target.responseURL.substring(progressEvent.target.responseURL.lastIndexOf('/'), progressEvent.target.responseURL.length);
            const file: any = decodeURIComponent(f);
            setDownloadDetail({ file, percent });
          }, 1000);
        },
      });

      // Create a Blob and download the file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      const fileName = response.request.responseURL.substring(response.request.responseURL.lastIndexOf('/') + 1, response.request.responseURL.length);
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  };

  const downloadSelectedReport = () => {
    const allRecords = reports.filter((e) => rowSelectionModel?.includes(e?._id));
    allRecords?.forEach((data) => {
      if (data.queueType !== 'Delete Catalog' && data.status === 'Completed' && data?.downloadURL) {
        downloadReport(data?.downloadURL);
      }
    });
  };

  const deleteReportData = async (ids) => {
    const payload = {
      reportIds: ids
    };
    try {
      const res = await projectApi.deleteReportData(payload);
      if (mounted.current) {
        // setReports(reports?.filter((e) => !ids?.includes(e?._id)));
        getReports();
        handleToastOpen({
          status: true,
          message: res?.message
        });
      }
    } catch (err) {
      handleToastOpen({
        status: true,
        message: err?.message
      });
    }
  };

  // "\"sortField\" must be one of [projectName, duration, totalRecords, createdAt, queueType, subType]"

  const getColumns = useMemo(() => {
    const columns: GridColDef[] = [
      {
        field: 'createdAt',
        headerName: 'Date & Time',
        width: 160,
        renderCell: (params: GridValueGetterParams) => {
          const { row: { createdAt } } = params;
          const time = createdAt.replace('T', ' ').substring(0, createdAt.length - 5) || '';
          return (
            <span>
              {time}
            </span>
          );
        }
      },
      {
        field: 'queueType',
        headerName: 'Type',
        width: 160,
        renderCell: (params: GridValueGetterParams) => (params.row?.subType ? `${params.row?.queueType} - ${params.row?.subType}` : params.row?.queueType)
      },
      {
        field: 'projectName',
        headerName: 'Project Name',
        width: 250,
        renderCell: (params: GridValueGetterParams) => (params?.row?.projectName || '-')
      },
      {
        field: 'flowType',
        headerName: 'Flow Type',
        width: 100,
        //   renderCell: (params: GridValueGetterParams) => params?.row?.flowType
      },
      {
        field: 'status',
        headerName: 'Status',
        width: 100,
        renderCell: (params: GridValueGetterParams) => {
          const { row: { status, errorMessage } } = params;
          return (
            <Tooltip title={errorMessage?.split(':')[1] || ''}>
              <span>
                {formatStatus(status)}
              </span>
            </Tooltip>
          );
        }
      },
      {
        field: 'totalRecords',
        headerName: 'File Count / File Size',
        width: 180,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { totalRecords, fileSize, errorMessage } = row;

          return (
            <Tooltip title={errorMessage || ''}>
              <span>
                {`${(totalRecords !== null && totalRecords?.toString()?.length && +totalRecords > 0) ? totalRecords : ''} ${totalRecords !== null && totalRecords?.toString()?.length ? +totalRecords > 1 ? 'files' : 'file' : ''} ${fileSize > 0 ? `${(totalRecords !== null && totalRecords?.toString()?.length && +totalRecords > 0) ? '/' : ''} ${formateSize(fileSize)}` : ''}`}
              </span>
            </Tooltip>
          );
        },
      },
      {
        field: 'duration',
        headerName: 'Duration',
        width: 140,
        renderCell: (params: GridValueGetterParams) => {
          const { row: { duration } } = params;
          return (
            <Tooltip title={duration || ''}>
              <span>{formateDurationMs(duration)}</span>
            </Tooltip>
          );
        },
      },
      {
        field: 'action',
        headerName: 'Action',
        // flex: 1,
        width: 160,
        sortable: false,
        disableColumnMenu: true,
        renderCell: (params: GridValueGetterParams) => {
          const { row, id } = params;
          const { status, downloadURL, errorMessage, queueType } = row;

          return (
            <Box sx={{ display: 'flex', gap: '4px', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box width="40px" justifyContent="center" alignItems="center">

                {/* <Tooltip title="Delete"> */}
                {/* <IconButton size="small" disabled={reportStatus !== 'Completed'}>
              <RemoveRedEye sx={{ color: reportStatus === 'Completed' ? '#D9822B' : '#7E7F86D9' }} fontSize="small" />
            </IconButton> */}
                {/* </Tooltip> */}
                {
                status === 'Processing'
                && (
                  <Tooltip title={status === 'Processing' ? 'Cannot download while in processing.' : errorMessage || ''}>
                    <IconButton size="small">
                      <VerticalAlignBottomRounded sx={{ color: '#7E7F86D9' }} fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )
              }
                {
                ((queueType === 'Delete Catalog' && status !== 'Processing') || !downloadURL) && (
                  <Box width="28px" />
                )
              }
                {
                queueType !== 'Delete Catalog' && status === 'Completed' && downloadURL && (
                  <Tooltip title={status === 'Failed' ? errorMessage : 'Download report'}>
                    <IconButton size="small" sx={{ display: queueType === 'Delete Catalog' && 'none' }} disabled={['Failed'].includes(status) || queueType === 'Delete Catalog'} onClick={() => downloadReport(downloadURL)}>
                      {
                        status === 'Failed' && (
                          <InfoIcon fontSize="small" />
                        )
                      }
                      {
                        status !== 'Failed' && !downloadProgress[row._id] && (
                          <VerticalAlignBottomRounded sx={{ marginLeft: '6px', color: (['Failed'].includes(status) || queueType === 'Delete Catalog') ? '#7E7F86D9' : '#27AB6E' }} fontSize="small" />
                        )
                      }
                      {
                        downloadProgress[row._id] > 0 && (
                        <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                          <CircularProgress size="30px" value={downloadProgress[row._id]} variant="determinate" />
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
                              <VerticalAlignBottomRounded sx={{ color: (['Failed'].includes(status) || queueType === 'Delete Catalog') ? '#7E7F86D9' : '#27AB6E' }} fontSize="small" />
                            </Typography>
                          </Box>
                        </Box>
                        )
                      }
                    </IconButton>
                  </Tooltip>
                )
              }
              </Box>

              <Tooltip title="Delete">
                <IconButton size="small" disabled={status === 'Processing'} onClick={() => setDeleteIds([id])}>
                  <DeleteOutlined sx={{ color: status !== 'Processing' ? '#BD3D44' : '#7E7F86D9' }} fontSize="small" />
                </IconButton>
              </Tooltip>

              <Tooltip title="Show JSON">
                <span>
                  <IconButton size="medium" onClick={(event) => { event?.stopPropagation(); setShowJsonPayload('action'); setDownloadUrlJson({ id, url: (status !== 'Failed' && queueType !== 'Delete Catalog' && status === 'Completed' && downloadURL) ? downloadURL : null }); }} sx={{ ml: '12px' }}>
                    <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
                  </IconButton>
                </span>
              </Tooltip>
            </Box>
          );
        },
      },
    ];
    return columns;
  }, [downloadProgress, reports]);

  const getDownloadStatus = () => {
    try {
      const filteredRecords = reports.filter((item) => rowSelectionModel.includes(item._id));
      // const status = filteredRecords.some((item) => ['Completed'].includes(item.status) && item.queueType !== 'Delete Catalog');
      const status = [];
      let shouldDownload = false;
      filteredRecords.forEach((item) => {
        if (['Completed'].includes(item.status) && item.queueType !== 'Delete Catalog' && item?.downloadURL) {
          shouldDownload = true;
        }
      });
      return !shouldDownload;
    } catch (err) {
      console.log('Error : ', err);
    }
  };

  const getDownloadStatus1 = () => {
    const filteredRecords = reports.filter((item) => rowSelectionModel.includes(item._id));
    // const status = filteredRecords.some((item) => ['Completed'].includes(item.status) && item.queueType !== 'Delete Catalog');
    const status = [];
    filteredRecords.forEach((item) => {
      if (item.queueType === 'Delete Catalog' || (item.queueType !== 'Delete Catalog' && ['Completed'].includes(item.status))) {
        if (item.queueType === 'Delete Catalog' || (item.queueType !== 'Delete Catalog' && ['Completed'].includes(item.status) && !item?.downloadURL)) status.push('1');
        if (item.queueType !== 'Delete Catalog' && ['Completed'].includes(item.status) && item?.downloadURL) status.push('0');
      }
    });
    if (status.includes('0') && status.includes('1')) {
      return true;
    }
    return false;
  };

  const handlePaginationModelChange = (e) => {
    setPaginationModel({ page: e?.page, pageSize: e?.pageSize });
    getReports(searchText, e, sortModel[0]);
  };

  const handleSortModelChange = (e) => {
    setSortModel(e);
    getReports(searchText, paginationModel, e[0]);
  };

  // const getDownloadStatus = () => {
  //   const status = rowSelectionModel.some((id) => ['Completed'].includes(reports.data.find((rec) => rec._id === id).status) && reports.data.find((rec) => rec._id === id).queueType !== 'Delete Catalog');
  //   // ['Failed'].includes(reports.data.find((rec) => rec.id === item.id).status) || reports.data.find((rec) => rec.id === item.id).queueType === 'Delete Catalog');
  //   return status;
  // };
  const actionOptions = [
    {
      label: 'Download Selected',
      icon: <Download sx={{ color: (!rowSelectionModel?.length || getDownloadStatus()) ? darkDisabled.contrast : '#FFFFFFB3' }} />,
      action: () => { getDownloadStatus1() ? setMultiTypeModel(true) : downloadSelectedReport(); },
      // disabled: !rowSelectionModel?.length || ['Failed'].includes(status) || queueType === 'Delete Catalog'
      value: 'download',
      disabled: !rowSelectionModel?.length || getDownloadStatus()
    },
    {
      label: 'Remove Selected',
      icon: <DeleteFilterIcon sx={{ 'svg path': { fill: !rowSelectionModel?.length && darkDisabled.contrast } }} />,
      action: () => { setDeleteIds(rowSelectionModel); },
      value: 'remove',
      disabled: !rowSelectionModel?.length
    }
  ];

  // Hide page count selection from footer

  // sx={{
  //   backgroundColor: darkNeutral[200],
  //   minHeight: '40px',
  //   '& .MuiTablePagination-selectLabel': {
  //     display: 'none !important'
  //   },
  //   '& .MuiTablePagination-select': {
  //     display: 'none !important'
  //   },
  //   '& .MuiSelect-icon': {
  //     display: 'none !important'
  //   }
  // }}

  const CustomFooter = () => (
    <GridFooterContainer sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Tooltip title="Show JSON">
        <span>
          <IconButton size="medium" onClick={() => setShowJsonPayload('all')} sx={{ ml: '12px' }}>
            <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
          </IconButton>
        </span>
      </Tooltip>
      <Box sx={{ minWidth: 'fit-content' }}>
        <GridPagination />
      </Box>
    </GridFooterContainer>
  );

  const handleFilterTypeChange = (data) => {
    setCheckFilters(data);
    debounce(() => {
      getReports(searchText, paginationModel, sortModel[0], data);
    }, 1000);
  };

  return (
    <>
      <Toast />
      <Box sx={{ paddingTop: '26px' }}>
        <SdPageHeader
          header="Queued Tasks"
          headerAction={(
            <Box sx={{ display: 'flex', gap: '20px' }}>
              <Box ref={anchorFilterTypeRef} sx={{ width: '200px', padding: '8px 12px', backgroundColor: '#1E212A', border: '1px solid #7B61FF', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '6px' }} onClick={handleIsFilterTypeOpen}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Typography variant="subtitle2" fontWeight={400}>Filter By Type</Typography>
                  {
                    checkFilters?.length > 0 && (
                      <StyledBadge>{checkFilters?.length}</StyledBadge>
                    )
                  }
                </Box>
                <IconButton sx={{ p: 0 }} onClick={handleIsFilterTypeOpen}><KeyboardArrowDownIcon sx={{ color: '#506176' }} /></IconButton>
              </Box>

              <Menu
                anchorEl={anchorFilterTypeRef.current}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'right'
                }}
                open={isFilterTypeopen}
                onClose={handleIsFilterTypeClose}
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right'
                }}
                sx={{ '& .MuiPaper-root': { width: '200px' } }}
              >
                {filterOptions.map((item) => (
                  <MenuItem
                    key={item} value={item} onClick={() => {
                      let updatedFilters;
                      if (checkFilters?.includes(item)) {
                        updatedFilters = checkFilters?.filter((elem) => elem !== item);
                        setCheckFilters([...updatedFilters]);
                      } else {
                        updatedFilters = [...checkFilters, item];
                      }
                      handleFilterTypeChange(updatedFilters);
                    }} sx={{ gap: '10px' }}
                  >
                    <Checkbox sx={{ p: '6px' }} checked={checkFilters?.includes(item)} />
                    {item}
                  </MenuItem>
                ))}
              </Menu>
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
                Actions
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
              >
                {
                  actionOptions?.map((e, i) => (
                    <MenuItem key={e?.label} value={e?.label} onClick={e?.action} disabled={e?.disabled} sx={{ padding: '4px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {e?.icon}
                        {e?.label}
                      </Box>
                      <Tooltip title="Show JSON">
                        <span>
                          <IconButton size="medium" onClick={(event) => { event?.stopPropagation(); setShowJsonPayload(e?.value); }} sx={{ ml: '12px' }}>
                            <GetJsonIcon sx={{ 'svg path': { fill: e?.disabled ? 'grey' : darkPrimary.main } }} />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </MenuItem>
                  ))
                }
              </Menu>
            </Box>
          )}
          padding="20px 0px 16px"
        />
      </Box>
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2">
            All the reports are available for download or view from the time of generation.
            <br />
            Reports that have been listed for more than 30 days will be automatically deleted.
          </Typography>
          <SdInput
            placeholder="Search project names and type..."
            variant="outlined"
            value={searchText}
            onChange={(e) => { if (e?.target?.value?.length > 0) { setSearchText(e?.target?.value); } else { setSearchText(''); getReports(''); } }}
            onKeyDown={(e: any) => { if (e.key === 'Enter' && e?.target?.value?.length) getReports(e?.target?.value); }}
            sx={{ width: '400px' }}
            InputProps={{
              endAdornment: (
                <>
                  {searchText?.length > 0 && (
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <IconButton sx={{ p: 0 }} onClick={() => getReports(searchText)}>
                      <Search sx={{ color: 'gray' }} />
                    </IconButton>
                    <IconButton size="medium" onClick={() => { setSearchText(''); getReports(''); }}>
                      <Close sx={{ color: 'gray' }} />
                    </IconButton>
                  </Box>
                  )}
                </>
              ),
            }}
          />
        </Box>
        <SdPageContainer sx={{ marginTop: '25px', height: 'calc(100vh - 230px)', maxHeight: 'calc(100vh - 230px)' }}>
          <Box sx={{ height: '100%', width: '100%', mt: 2 }}>
            <SdTable
              headerColor={darkPrimary.dark}
              loading={loading}
              rows={reports}
              rowCount={totalQueuedRecords}
              columns={getColumns}
              rowUniqFieldName="_id"
              getRowId={(row) => row?._id}
              checkboxSelection
              disableRowSelectionOnClick
              rowSelectionModel={rowSelectionModel}
              onRowSelectionModelChange={(selectionModel) => setRowSelectionModel(selectionModel)}
              paginationModel={{ pageSize: paginationModel?.pageSize, page: paginationModel?.page }}
              onPaginationModelChange={(e) => handlePaginationModelChange(e)}
              paginationMode="server"
              sortModel={sortModel}
              onSortModelChange={(e) => handleSortModelChange(e)}
              sortingMode="server"
              autoHeight={false}
              slots={{
                footer: () => <CustomFooter />,
                noRowsOverlay: () => (
                  <Stack height="100%" alignItems="center" justifyContent="center">
                    No queued tasks
                  </Stack>
                )
              }}
            />
          </Box>
        </SdPageContainer>
      </Box>

      {/* Multi Queue Type Download Dialog */}
      <ConfirmationDialog
        message="Only tasks that are available from the selected list will be downloaded.
        \nAre you sure you want to continue?"
        onCancel={() => setMultiTypeModel(false)}
        onConfirm={() => {
          downloadSelectedReport();
          setMultiTypeModel(false);
        }}
        open={multiTypeModel}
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
        message="Are you sure you want to delete selected report?"
        onCancel={() => setDeleteIds([])}
        onConfirm={() => {
          deleteReportData(deleteIds);
          setDeleteIds([]);
        }}
        open={Boolean(deleteIds?.length)}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      {showJsonPyload?.length > 0 && (
      <SdShowJsonDialog
        open={showJsonPyload?.length > 0}
        handleClose={() => setShowJsonPayload('')}
        data={[
          ...(showJsonPyload === 'all' ? [{
            jsonData: {
              searchTerms: searchText,
              ...(sortModel[0]?.field?.length > 0 && { sortField: sortModel[0]?.field }),
              ...(sortModel[0]?.field?.length > 0 && { sortOrder: sortModel[0]?.sort === 'desc' ? -1 : 1, }),
              startsFrom: paginationModel?.page * paginationModel?.pageSize,
              rowsPerPage: paginationModel?.pageSize
            },
            url: '/queuedTasks',
          }] : []),
          ...(showJsonPyload === 'remove' ? [{
            jsonData: {
              reportIds: rowSelectionModel
            },
            url: '/reports',
          }] : []),
          ...(showJsonPyload === 'download' ? [{
            queryParams: {
              ...reports?.map((item) => rowSelectionModel?.includes(item?._id) && item?.downloadURL)?.filter((val) => val)
            },
            queryParamHeader: 'Download URLs',
            url: '',
          }] : []),
          ...(showJsonPyload === 'action' ? [
            ...(downloadUrlJson?.url ? [{
              urlHeader: 'Submission URL for Download Action',
              url: `${downloadUrlJson?.url}`,
            }] : []),
            {
              jsonData: {
                reportIds: downloadUrlJson?.id
              },
              jsonHeader: 'Requested API Payload for Delete Action',
              urlHeader: 'Submission URL for Delete Action',
              url: '/reports',
            }] : []),
        ]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
