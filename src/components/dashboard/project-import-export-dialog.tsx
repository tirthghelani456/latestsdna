/* eslint-disable consistent-return */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import { Box, Snackbar, SnackbarContent, Tooltip } from '@material-ui/core';
import { Close } from '@mui/icons-material';
import { Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, LinearProgress, linearProgressClasses, styled, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { darkBackground, darkDisabled, darkError, darkPrimary, darkWarning, lightNeutral } from 'src/colors';
import { SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { projectApi } from 'src/api/project';
import { DeleteOutlined } from '@material-ui/icons';
import { useNavigate } from 'react-router-dom';

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

const BorderLinearProgress = styled(LinearProgress)(() => ({
  height: '6px',
  width: '88%',
  [`&.${linearProgressClasses.colorPrimary}`]: {
    borderRadius: 12,
    backgroundColor: '#1B2F24'
  },
  [`& .${linearProgressClasses.bar}`]: {
    borderRadius: 12,
    backgroundColor: '#27AB6E'
  }
}));

const getFormatedText = (str) => str.charAt(0).toUpperCase() + str.slice(1);

export const ProjectImportExportDialog = (props) => {
  const {
    open,
    handleClose,
    type,
    browseData,
    handleRefreshFolder,
    handleOpen,
    setDialogType,
    setIsUploadDownloadOngoing,
    handleToastOpen,
  } = props;
  const navigate = useNavigate();
  const [fileStatusList, setFileStatusList] = useState(browseData || []);
  const [localFiles, setLocalFiles] = useState([]);
  const [progressCount, setProgressCount] = useState(0);
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [isprocessOnGoing, setIsProcessOnGoing] = useState(false);
  const [isProccessFail, setProccessFail] = useState(false);

  const handleImportFile = async (file, id) => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      setFileStatusList((prev) => prev.map((e) => (e.id === id ? { ...e, status: 'processing', percent: 0, error: false } : e)));
      const result = await projectApi.importProject(formData, {
        headers: { 'Content-Type': file.type },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded / progressEvent.total) * 100);
          const status = percentCompleted === 100 ? 'completed' : 'processing';
          setFileStatusList((prev) => prev.map((e) => (e.id === id ? { ...e, percent: percentCompleted, status } : e)));
        },
      });
      setLocalFiles((prev) => prev.filter((e) => {
        if (e?.id === id) {
          return e?.id !== id;
        }
        return true;
      }));
      handleToastOpen({ status: true, message: 'Upload successful' });
      return result;
    } catch (error) {
      setProccessFail(true);
      setFileStatusList((prev) => prev.map((e) => (e.id === id ? { ...e, status: 'error', percent: 0, error: true } : e)));
      setLocalFiles((prev) => prev.map((e) => (e.id === id ? { ...e, percent: 0, error: true } : e)));
      handleToastOpen({ status: false, message: error?.data?.message || 'Upload failed' });
      throw error;
    }
  };

  const handleExportFile = async (data) => {
    const payload = {
      repoGuid: data?.archiveGuid,
      repoName: data?.archiveName
    };
    try {
      const result = await projectApi.exportProject(payload, {
        onUploadProgress: (progressEvent) => {
          const { total } = progressEvent;
          const current = progressEvent.loaded;
          const percentCompleted = Math.round((current / total) * 100);
          setFileStatusList((prev) => prev.map((e) => {
            if (e?.archiveGuid === data?.archiveGuid) {
              return { ...e, percent: percentCompleted };
            }
            return e;
          }));
        },
      });
      setLocalFiles((prev) => prev.filter((e) => {
        if (e?.archiveGuid === data?.archiveGuid) {
          return e?.archiveGuid !== data?.archiveGuid;
        }
        return true;
      }));

      handleToastOpen({
        status: true,
        message: result?.message
      });
      return result;
    } catch (error) {
      setFileStatusList((prev) => prev.map((e) => (e.archiveGuid === data?.archiveGuid
        ? { ...e, percent: 0, error: true }
        : e)));
      handleToastOpen({
        status: false,
        message: error?.data?.message
      });
      setLocalFiles([]);
      console.error(error);
      throw error;
    }
  };

  const handleImportMultiple = async (data) => {
    if (data?.length > 0) {
      setShowSnackbar(true);
      const results = await Promise.allSettled(data?.map((e) => handleImportFile(e?.data, e?.id)));
      setIsProcessOnGoing(false);
      await handleRefreshFolder();
    }
  };

  const handleExportMultiple = async (data) => {
    await Promise.allSettled(data?.map((e) => handleExportFile(e)));
    setIsProcessOnGoing(false);
  };

  const columns: GridColDef[] = [
    {
      field: 'jobName',
      headerName: 'Project Name',
      flex: 2,
      minWidth: 80,
      width: 300,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', overflow: 'hidden' }}>
            <Tooltip title={['import'].includes(type) ? row?.file : row?.jobName}>
              <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{['import'].includes(type) ? row?.file : row?.jobName }</p>
            </Tooltip>
          </div>
        );
      }
    },
    ...(['import', 'export'].includes(type) ? [{
      field: 'status',
      headerName: 'Status %',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row, id } = params;
        const { status, percent } = row;
        const getRowValue = fileStatusList?.find((item) => item?.id === id);
        return (
          <Box sx={{ position: 'relative', display: 'inline-flex' }}>
            { getRowValue?.status === 'error' ? (
              <Typography key={getRowValue?.id} variant="caption" component="div" color="#BD3D44">
                Failed
              </Typography>

            ) : (
              <>
                <CircularProgress
                  key={getRowValue?.id}
                  disableShrink
                  size={40}
                  thickness={4} value={percent} variant="determinate"
                  sx={{
                    animationDuration: '550ms',
                    left: 0,
                  }}
                />
                <Box
                  key={getRowValue?.id}
                  sx={{
                    top: 0,
                    left: 0,
                    bottom: 0,
                    right: 0,
                    position: 'absolute',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Typography variant="caption" component="div" color="rgba(255, 255, 255, 0.7);">
                    {percent || '0'}
                  </Typography>
                </Box>
              </>
            )}
          </Box>
        );
      }
    }] : []),
    ...(['import', 'export'].includes(type) ? [{
      field: 'action',
      headerName: 'Action',
      width: 160,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row, id, } = params;
        return (
          <Box sx={{ display: 'flex', gap: '4px', alignItems: 'center', justifyContent: 'space-between' }}>
            <Tooltip title="Delete">
              <IconButton
                disabled={isprocessOnGoing}
                size="small" onClick={() => {
                  const updateLocalFiles = localFiles?.filter((item) => (type === 'import' ? item?.id !== id : item?.archiveGuid !== row?.archiveGuid));
                  const updateProjectStatusList = fileStatusList?.filter((item) => (type === 'import' ? item?.id !== id : item?.archiveGuid !== row?.archiveGuid));
                  setLocalFiles([...updateLocalFiles]);
                  setFileStatusList([...updateProjectStatusList]);
                  if (!updateProjectStatusList?.length) {
                    setProccessFail(false);
                  }
                }}
              >
                <DeleteOutlined sx={{ color: isprocessOnGoing ? '#7E7F86D9' : darkError.main }} fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        );
      },
    }] : [])
  ];

  useEffect(() => {
    if (fileStatusList?.length > 0 && type === 'import') {
      const availablePercent = fileStatusList?.filter((e) => e?.percent);
      const total = availablePercent?.reduce((sum, f) => sum + (f?.percent || 0), 0) || 0;
      const average = Math.round(total / availablePercent?.length);
      setProgressCount(average || 0);
    } else {
      setProgressCount(0);
    }
  }, [fileStatusList, type]);

  useEffect(() => {
    if (!localFiles?.length && fileStatusList?.length > 0 && fileStatusList?.every((e) => e?.status?.length > 0 && e?.status !== 'error') && !isprocessOnGoing && !isProccessFail && open && type === 'import') {
      navigate('/dashboard/queued-tasks');
    }
  }, [localFiles, fileStatusList, open, isprocessOnGoing, isProccessFail, type]);

  useEffect(() => {
    setIsUploadDownloadOngoing(showSnackbar);
  }, [showSnackbar]);

  useEffect(() => {
    if (browseData?.length > 0 && ['export'].includes(type)) {
      setFileStatusList(browseData);
    }
  }, [browseData, type]);

  const getErrormsg = () => {
    if (fileStatusList?.length > 0 && fileStatusList?.every((item) => !!item?.error)) {
      return `File ${getFormatedText(type)} Failed for all the files`;
    } if (fileStatusList?.length > 0 && fileStatusList?.some((item) => !!item?.error)) {
      return `File ${getFormatedText(type)} Failed for some of the files`;
    }
    return '';
  };

  const handleCloseDialog = () => {
    handleClose();
    if (!isprocessOnGoing || type === 'export') {
      setFileStatusList([]);
      setLocalFiles([]);
      setProccessFail(false);
      setDialogType('');
      setShowSnackbar(false);
    }
  };

  return (
    <>
      {!open && (
      <Snackbar
        open={showSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        message={(
          <>
            <Box>
              {
                isprocessOnGoing
                  ? `File ${getFormatedText(type)} in progress: ${progressCount}%` : `${getFormatedText(type)} Completed...`
              }
            </Box>
          </>
        )}
      >
        <SnackbarContent
          sx={{ cursor: 'pointer', '& .MuiSnackbarContent-message': { width: '100%' } }}
          message={(
            <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexDirection: 'column' }}>
              <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <div style={{ width: '100%' }}>
                  <div style={{ marginBottom: 4 }}>
                    {isprocessOnGoing ? (
                      <>
                        File
                        {' '}
                        {getFormatedText(type)}
                        {' '}
                        in progress:
                      </>
                    ) : (
                      `${getFormatedText(type)} Completed...`
                    )}
                  </div>
                  {fileStatusList?.length > 0 && fileStatusList?.some((item) => item?.status === 'processing' || item?.status === 'completed') && !fileStatusList?.some((item) => !!item?.error) ? (
                    <Box display="flex" justifyContent="space-between" alignItems="center" gap="10px">
                      <BorderLinearProgress variant="determinate" value={+progressCount} />
                      <Typography sx={{ fontSize: '14px', fontWeight: 400, marginRight: '16px' }}>
                        {progressCount}
                        %
                      </Typography>
                    </Box>
                  ) : fileStatusList?.some((item) => item?.status === 'error') && (
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                    {fileStatusList?.some((item) => !!item?.error) && (
                    <Typography variant="caption" component="span" color="#BD3D44">{getErrormsg()}</Typography>
                    )}
                  </Box>
                  )}
                </div>
                <div>
                  {!isprocessOnGoing && (
                  <IconButton
                    onClick={(e) => {
                      e.stopPropagation();
                      setFileStatusList([]);
                      setLocalFiles([]);
                      setDialogType('');
                      setShowSnackbar(false);
                    }}
                    sx={{
                      position: 'absolute',
                      right: 0,
                      top: 0,
                      color: 'grey',
                      p: '4px'
                    }}
                  >
                    <Close />
                  </IconButton>
                  )}
                  {fileStatusList?.some((item) => item?.status === 'processing') && fileStatusList?.some((item) => item?.status === 'error')
                  && (
                  <Box sx={{ position: 'relative', display: 'inline-flex', mr: '16px', mt: '6px' }}>
                    <CircularProgress
                      variant="determinate"
                      sx={{
                        color: darkDisabled?.dark,
                      }}
                      size={40}
                      thickness={4}
                      value={100}
                    />
                    <CircularProgress
                      disableShrink
                      size={40}
                      thickness={4} value={progressCount} variant="determinate"
                      sx={{
                        animationDuration: '550ms',
                        position: 'absolute',
                        left: 0,
                      }}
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
                        justifyContent: 'center'
                      }}
                    >
                      <Typography variant="caption" component="div">
                        {progressCount || '0'}
                      </Typography>
                    </Box>
                  </Box>
                  )}
                </div>
              </div>
              <Box sx={{ width: '100%', display: 'flex', justifyContent: 'end' }}>
                <Button
                  color="success"
                  size="small" variant="contained" disabled={isprocessOnGoing} onClick={() => {
                    if (!localFiles.length) {
                      navigate('/dashboard/queued-tasks');
                    } else {
                      handleOpen();
                    }
                  }}
                >
                  View
                </Button>
              </Box>
            </div>
      )}
        />
      </Snackbar>
      )}
      <Dialog
        open={open}
        onClose={handleCloseDialog}
        PaperProps={{ sx: { width: '800px', maxWidth: '800px' } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {`${getFormatedText(type)} ${type === 'import' ? 'Projects' : 'Project'}`}
            </Box>
          </Box>
          <IconButton onClick={handleCloseDialog}><Close fontSize="small" sx={{ color: 'text.secondary' }} /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {['import'].includes(type) && (
          <Button
            component="label"
            variant="outlined"
            sx={{
              height: '100px',
              width: '100%',
              maxWidth: '100%',
              borderRadius: '8px',
              border: `1px dashed ${lightNeutral[300]}`,
              backgroundColor: darkBackground.default,
              '&:hover': {
                border: `1px dashed ${lightNeutral[300]}`,
                borderRadius: '8px',
                backgroundColor: darkBackground.default,
              },
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <Typography variant="body2" sx={{ color: darkPrimary.main }}>
                Browse
              </Typography>
              <Typography variant="caption">{`or drop files to ${type}`}</Typography>
            </Box>
            <VisuallyHiddenInput
              type="file"
              disabled={isprocessOnGoing}
              accept=""
              multiple
              onChange={(e) => {
                const file = e?.target?.files;
                if (e?.target?.files?.length !== 0) {
                  const data = [];
                  Array.from(e.target.files).forEach((itm) => {
                    data.push({ data: itm, file: itm?.name, id: Math.random() });
                  });
                  setProgressCount(0);
                  setFileStatusList((prev) => ([...prev, ...data]));
                }
              }}
            />
          </Button>
          )}
          <Box sx={{ width: '100%', height: '400px' }}>
            <SdTable
              headerColor={darkPrimary.dark}
              rows={fileStatusList}
              columns={columns}
              rowUniqFieldName={['export'].includes(type) ? 'jobGuid' : 'id'}
              getRowId={(row) => (['export'].includes(type) ? row?.jobGuid : row?.id)}
              checkboxSelection={false}
              disableRowSelectionOnClick
              hideFooter
              autoHeight={false}
            />
          </Box>
          <Typography sx={{ fontFamily: '400', fontSize: '16px' }} color={darkWarning.main} variant="body2">{type === 'import' ? 'Note: Status of the imported projects will be listed in the “Queued Tasks” tab. Once successful, imported projects will be displayed in the “Imported Collection” on the dashboard.' : 'Note: Exported projects will be listed in the Queued Tasks section'}</Typography>
          {type === 'import' && (
          <Box sx={{ display: 'flex', flexDirection: 'column', backgroundColor: '#1E213480', height: '72px', padding: '8px' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '24px', width: '100%' }}>
              <Typography variant="subtitle1" noWrap>{`Project ${getFormatedText(type)} in progress`}</Typography>
              <Box display="flex" justifyContent="space-between" alignItems="center" width="65%">
                <BorderLinearProgress variant="determinate" value={+progressCount} />
                <Typography sx={{ display: 'flex', gap: '24px', fontSize: '14px', fontWeight: 400 }}>
                  {progressCount}
                  %
                </Typography>
              </Box>
            </Box>
            {fileStatusList?.some((item) => !!item?.error) && <Typography variant="caption" fontSize="16px" fontWeight="500" component="div" color="#BD3D44" sx={{ ml: '16px' }}>{getErrormsg()}</Typography>}
          </Box>
          )}
        </DialogContent>
        <DialogActions style={{ justifyContent: 'space-between' }}>
          <Button
            variant="contained"
            disabled={isprocessOnGoing}
            onClick={() => { navigate('/dashboard/queued-tasks'); }}
          >
            Jump To Queued Tasks
          </Button>

          <Box display="flex" gap="10px">
            <Button variant="text" onClick={() => { handleCloseDialog(); }}>Cancel</Button>
            <Button
              color="success"
              variant="contained" onClick={() => {
                if (!isprocessOnGoing && fileStatusList?.length > 0) {
                  const data = fileStatusList?.filter((e) => !e?.percent);
                  if (data?.length > 0) {
                    setIsProcessOnGoing(true);
                  }
                  if (type === 'import') {
                    setLocalFiles(data);
                    handleImportMultiple(data);
                  } else if (type === 'export') {
                    setLocalFiles(data);
                    handleExportMultiple(data);
                  }
                }
              }}
            >
              {`Initiate ${getFormatedText(type)}`}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </>
  );
};
