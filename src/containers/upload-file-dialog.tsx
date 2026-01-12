/* eslint-disable consistent-return */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import { Box, Snackbar, SnackbarContent, Tooltip } from '@material-ui/core';
import { Close } from '@mui/icons-material';
import { Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, LinearProgress, linearProgressClasses, styled, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { darkBackground, darkPrimary, lightNeutral } from 'src/colors';
import { SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { projectApi } from 'src/api/project';
import axios from 'axios';
import { Download, Info } from '@material-ui/icons';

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

export const UploadFileDialog = (props) => {
  const {
    open,
    handleClose,
    repoGuid,
    displayedPath,
    type,
    browseData,
    handleRefreshFolder,
    setCurrentlyUploadedData,
    handleOpen,
    setDialogType,
    setIsUploadDownloadOngoing
  } = props;
  const [fileStatusList, setFileStatusList] = useState(browseData || []);
  const [localFiles, setLocalFiles] = useState([]);
  const [progressCount, setProgressCount] = useState(0);
  const [showSnackbar, setShowSnackbar] = useState(false);

  const uploadUrlApi = async (file, url, id) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.put(url, file, {
        headers: {
          'Content-Type': file.type,
        },
        onUploadProgress: (progressEvent) => {
          const { loaded, total } = progressEvent;
          const percentCompleted = Math.round((loaded / total) * 100);
          setFileStatusList((prev) => prev.map((e) => {
            if (e?.id === id) {
              return { ...e, percent: percentCompleted };
            }
            return e;
          }));
          setLocalFiles((prev) => prev.filter((e) => {
            if (e?.id === id && percentCompleted === 100) {
              return e?.id !== id;
            }
            return true;
          }));
        },
      });
      setCurrentlyUploadedData((prev) => [...prev, file?.name]);
      console.log('File uploaded successfully...');
    } catch (error) {
      console.error('Error uploading file:', error);
    }
  };

  const handleUploadFile = async (file, id) => {
    const temp = `${displayedPath[0] === '/' ? displayedPath?.slice(1) : displayedPath}`;
    const payload = {
      bucket: repoGuid,
      key: `${temp}${temp?.length ? '/' : ''}${file?.name}`
    };
    try {
      const result = await projectApi.getUploadUrl(payload);
      uploadUrlApi(file, result?.signedUrl, id);
    } catch (error) {
      console.error(error);
    }
  };

  const handleUploadMultiple = async (data) => {
    setShowSnackbar(true);
    await Promise.all(data?.map((e) => handleUploadFile(e?.data, e?.id)));
    await handleRefreshFolder();
  };

  const downloadReport = async (key, name, id) => {
    try {
      const response = await axios.get(key, {
        responseType: 'blob',
        onDownloadProgress: (progressEvent) => {
          const { total } = progressEvent;
          const current = progressEvent.loaded;
          const percentCompleted = Math.round((current / total) * 100);
          setFileStatusList((prev) => prev.map((e) => {
            if (e?.id === id) {
              return { ...e, percent: percentCompleted };
            }
            return e;
          }));
          setLocalFiles((prev) => prev.filter((e) => {
            if (e?.id === id && percentCompleted === 100) {
              return e?.id !== id;
            }
            return true;
          }));
        },
      });

      const blob = new Blob([response.data]);
      const blobUrl = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Error downloading file with Axios:', error);
    }
  };

  const handleDownloadFile = async (file, id) => {
    const temp = `${displayedPath[0] === '/' ? displayedPath?.slice(1) : displayedPath}`;
    const payload = {
      bucket: repoGuid,
      key: `${temp}${temp?.length ? '/' : ''}${file}`
    };
    try {
      const result = await projectApi.getDownloadUrl(payload);
      downloadReport(result?.downloadUrl, file, id);
      // getFile(result?.downloadUrl);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDownloadMultiple = async (data) => {
    setShowSnackbar(true);
    await Promise.all(data?.map((e) => handleDownloadFile(e?.file, e?.id)));
  };

  const columns: GridColDef[] = [
    {
      field: 'file',
      headerName: 'File Name',
      flex: 2,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { file } } = params;
        return (
          <span>
            {file}
          </span>
        );
      }
    },
    ...(type === 'upload' ? [{
      field: 'status',
      headerName: 'Upload Status %',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { status, percent } = row;

        return (
          <Box sx={{ position: 'relative', display: 'inline-flex' }}>
            <CircularProgress
              disableShrink
              size={40}
              thickness={4} value={percent} variant="determinate"
              sx={{
                animationDuration: '550ms',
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
              <Typography variant="caption" component="div" color="rgba(255, 255, 255, 0.7);">
                {percent || '0'}
              </Typography>
            </Box>
          </Box>
        );
      }
    }]
      : [{
        field: 'download',
        headerName: 'Download Status %',
        flex: 2,
        renderCell: (params: GridValueGetterParams) => {
          const { row: { file, percent, id } } = params;
          return (
            <Box>
              {percent > 0
                ? (
                  <Box sx={{ position: 'relative', display: 'inline-flex', mt: '4px' }}>
                    <CircularProgress
                      disableShrink
                      size={40}
                      thickness={4} value={percent} variant="determinate"
                      sx={{
                        animationDuration: '550ms',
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
                      <Typography variant="caption" component="div" color="rgba(255, 255, 255, 0.7);">
                        {percent || '0'}
                      </Typography>
                    </Box>
                  </Box>
                ) : (
                  <IconButton onClick={() => { setLocalFiles([params?.row]); handleDownloadMultiple([params?.row]); }}>
                    <Download />
                  </IconButton>
                )}
            </Box>
          );
        }
      }]),
  ];

  useEffect(() => {
    if (fileStatusList?.length > 0 && type === 'upload') {
      const total = fileStatusList?.reduce((sum, f) => sum + (f?.percent || 0), 0);
      const average = Math.round(total / fileStatusList.length);

      setProgressCount(average);
    } else if (fileStatusList?.length > 0 && type === 'download') {
      const availablePercent = fileStatusList?.filter((e) => e?.percent);
      const total = availablePercent?.reduce((sum, f) => sum + (f?.percent || 0), 0) || 0;
      const average = Math.round(total / availablePercent?.length);

      setProgressCount(average || 0);
    } else {
      setProgressCount(0);
    }
  }, [fileStatusList, type]);

  useEffect(() => {
    if (!localFiles?.length) {
      const timeout = setTimeout(() => {
        setShowSnackbar(false);
        if (!open) {
          setFileStatusList([]);
        }
      }, 3000);
      return () => clearTimeout(timeout);
    }
  }, [localFiles, type, open]);

  useEffect(() => {
    setIsUploadDownloadOngoing(showSnackbar);
  }, [showSnackbar]);

  useEffect(() => {
    if (browseData?.length > 0 && type === 'download') {
      setFileStatusList(browseData);
    }
  }, [browseData, type]);

  return (
    <>
      {!open && (
      <Snackbar
        open={showSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        message={localFiles?.length > 0 ? `File ${type === 'upload' ? 'Upload' : 'Download'} in progress: ${progressCount}%` : `${type === 'upload' ? 'Upload' : 'Download'} Completed...`}
        onClick={handleOpen}
      >
        <SnackbarContent
          sx={{ cursor: 'pointer', '& .MuiSnackbarContent-message': { width: '100%' } }}
          message={(
            <div style={{ width: '100%' }}>
              <div style={{ marginBottom: 4 }}>
                {localFiles?.length > 0
                  ? `File ${type === 'upload' ? 'Upload' : 'Download'} in progress: `
                  : `${type === 'upload' ? 'Upload' : 'Download'} Completed...`}
              </div>
              <Box display="flex" justifyContent="space-between" alignItems="center" gap="10px">
                <BorderLinearProgress variant="determinate" value={+progressCount} />
                <Typography sx={{ fontSize: '14px', fontWeight: 400, marginRight: '16px' }}>
                  {progressCount}
                  %
                </Typography>
              </Box>
            </div>
      )}
        />
      </Snackbar>
      )}
      <Dialog
        open={open}
        onClose={() => {
          handleClose();
          if (!localFiles?.length) {
            setFileStatusList([]);
            setDialogType('');
            setShowSnackbar(false);
          }
        }}
        PaperProps={{ sx: { width: '800px', maxWidth: '800px' } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {type === 'upload' ? 'Upload Files via S3' : 'Download Files via S3'}
              <Tooltip title={`Note: Selected files are ${type === 'upload' ? 'uploaded' : 'downloaded'} via DNAfabric’s S3 gateway. This feature is available only for S3 workflows.`}>
                <IconButton color="primary" sx={{ padding: '0px' }}>
                  <Info />
                </IconButton>
              </Tooltip>
            </Box>
            {type === 'upload' && <Typography variant="body2">Browse or drag and drop the files below to upload</Typography>}
          </Box>
          <IconButton onClick={handleClose}><Close fontSize="small" sx={{ color: 'text.secondary' }} /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {type === 'upload' && (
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
              <Typography variant="caption">or drop files to upload</Typography>
            </Box>
            <VisuallyHiddenInput
              type="file"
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
                  // handleUploadMultiple(data);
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
              rowUniqFieldName="id"
              getRowId={(row) => row?.id}
              checkboxSelection={false}
              disableRowSelectionOnClick
              hideFooter
              autoHeight={false}
            />
          </Box>
          <Box sx={{ backgroundColor: '#1E213480', display: 'flex', alignItems: 'center', gap: '24px', height: '64px', justifyContent: 'center' }}>
            <Typography variant="subtitle1" noWrap>{`File ${type === 'upload' ? 'Upload' : 'Download'} in progress`}</Typography>
            <Box display="flex" justifyContent="space-between" alignItems="center" width="65%">
              <BorderLinearProgress variant="determinate" value={+progressCount} />
              <Typography sx={{ fontSize: '14px', fontWeight: 400, marginRight: '16px' }}>
                {progressCount}
                %
              </Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => { handleClose(); }}>Cancel</Button>
          <Button
            variant="contained" onClick={() => {
              if (type === 'upload') {
                setLocalFiles(fileStatusList?.filter((e) => !e?.percent));
                handleUploadMultiple(fileStatusList?.filter((e) => !e?.percent));
              } else {
                setLocalFiles(fileStatusList?.filter((e) => !e?.percent));
                handleDownloadMultiple(fileStatusList?.filter((e) => !e?.percent));
              }
            }}
          >
            {type === 'upload' ? 'Start Upload' : 'Start Download'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
