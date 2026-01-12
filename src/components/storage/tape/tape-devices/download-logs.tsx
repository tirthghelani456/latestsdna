/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from 'react';
import { Box, Dialog, DialogContent, IconButton, List, ListItemButton, ListItemText, Popover, Tooltip, Typography } from '@material-ui/core';
import ListIcon from '@mui/icons-material/List';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { darkPrimary, lightNeutral } from 'src/colors';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import useToast from 'src/hooks/use-toast';
import JSZip from 'jszip';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import DraggableBrowser from 'src/shared/utils/dragabbleBrowser';
import CloseIcon from '@mui/icons-material/Close';
import { usePopover } from 'src/hooks/use-popover';
import { projectApi } from 'src/api/project';
import { useMounted } from 'src/hooks/use-mounted';
import { useAuth } from 'src/hooks/use-auth';
import moment from 'moment';

interface DownloadLogsProps {
  open: boolean,
  handleClose?: (result?: any) => void;
  parent?: string;
  tapeSerials?: string;
  isSingleTapeLog?: boolean
}
export const DownloadLogs = (props: DownloadLogsProps) => {
  const mounted = useMounted();
  const { logout } = useAuth();
  const { open, handleClose, parent, tapeSerials, isSingleTapeLog = false } = props;
  const [anchorRef, openMenu, handleOpenMenu, handleCloseMenu] = usePopover();
  const [deleteDialogOpen, handleOpenDeleteDialog, handleCloseDeleteDialog] = useDialog();
  const [deleteSelectDialogOpen, handleOpenDeleteSelectDialog, handleCloseDeleteSelectDialog] = useDialog();

  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [fileLogs, setFileLogs] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const [loading, setLoading] = useState(false);
  const [reloadList, setReloadList] = useState(true);

  const getFolder = () => {
    if (parent === 'format') {
      return 'Format Tape Reports';
      // return 'Tape Diagnostic Logs';
    } if (parent === 'import') {
      return 'Tape Import Reports';
    } if (parent === 'duplicate') {
      return 'Tape Duplication Reports';
    } if (parent === 'verify') {
      return 'Validate Tape Reports';
    } if (parent === 'tapeConsistencyLogs') return 'Tape Diagnostic Logs';
    return 'Format Tape Reports';
  };

  // Verification Log list API
  const getVerificationLogs = async () => {
    setLoading(true);
    try {
      const res = await projectApi.getValidateTapeLogsList(tapeSerials);
      const result = res?.filter((e) => e?.success !== '0');
      if (mounted.current) {
        if (result?.length > 0) {
          result?.sort((a, b) => new Date(b?.creationTime)?.getTime() - new Date(a?.creationTime)?.getTime());
          setFileLogs(result);
        }
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    } finally {
      setLoading(false);
      setReloadList(false);
    }
  };

  // Logs List Api
  const getLogs = async () => {
    setLoading(true);
    const currLogFolder = getFolder();
    try {
      const result = await projectApi.getTapeLogsList(currLogFolder);
      if (mounted.current) {
        if (result?.length > 0 && result[0]?.success !== '0') {
          result?.sort((a, b) => new Date(b?.creationTime)?.getTime() - new Date(a?.creationTime)?.getTime());
          setFileLogs(result);
        }
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    } finally {
      setLoading(false);
      setReloadList(false);
    }
  };

  const downloadFile = (fileContent, fileName) => {
    const link = document.createElement('a');
    // Create a blog object with the file content which you want to add to the file
    const file = new Blob([fileContent], { type: 'application/zip' });
    // Add file content in the object URL
    link.href = URL.createObjectURL(file);
    // Add file name
    const datePart = new Date().toISOString();
    const fName = `${datePart.replace('T', ' ').substring(0, datePart.length - 5).replaceAll(':', '-')}${fileName}`;
    console.log('FileName : ', fName);
    link.download = fName;
    // Add click event to <a> tag to save file.
    link.click();
    URL.revokeObjectURL(link.href);
    setLoading(false);
  };

  const downloadSingleFile = async (path, name) => {
    try {
      setLoading(true);
      const result = await projectApi.downloadTapeLog({ logFile: path });
      downloadFile(result, name);
    } catch (err) {
      if (err?.response?.status === 401) { await logout(); }
      console.error(err);
      setLoading(false);
    }
  };

  const downloadSelectedFiles = async () => {
    try {
      setLoading(true);
      const files = fileLogs.filter((e) => selectedFiles.includes(e.filePath));
      const promiseArray = await Promise.all(files.map(({ creationTime = '', filePath, fileName }) => ({ creationTime, fileName, data: projectApi.downloadTapeLog({ logFile: filePath }) })));
      if (promiseArray.length > 0) {
        const zip = new JSZip();
        promiseArray.forEach(({ creationTime, fileName, data }) => {
          // const dateNTime = creationTime.replace('T', ' ').substring(0, creationTime.length - 5).replaceAll(':', ' ');
          const dateNTime = creationTime.replace('T', ' ').substring(0, creationTime.length - 5).replaceAll(':', ' ');
          const fileN = `${dateNTime}-${fileName}`;
          zip.file(fileN, data);
        });
        zip.generateAsync({ type: 'blob' })
          .then((content) => {
            downloadFile(content, '_Format-Tape-Logs');
          });
        setSelectedFiles([]);
        handleCloseMenu();
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }
      setLoading(false);
    }
  };

  const getDialogHeader = () => {
    if (parent === '') {
      return 'Format';
    } if (parent === 'import') {
      return 'Import';
    } if (parent === 'duplicate') {
      return 'Duplication';
    } if (parent === 'verify') {
      return 'Verification';
    }
    return '';
  };

  const columns: GridColDef[] = [
    {
      field: 'lastModified',
      headerName: 'Log Date',
      width: 250,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { lastModified } = row;
        return (
          <Typography variant="subtitle2" fontWeight={400} noWrap>
            {lastModified?.replace('T', ' ')?.substring(0, lastModified?.length - 5)}
          </Typography>
        );
      },
    },
    {
      field: 'size',
      headerName: 'Size',
      width: 150,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { size } = row;
        return (
          <Typography variant="subtitle2" fontWeight={400} noWrap>
            {size}
          </Typography>
        );
      },
    },
    {
      field: 'icon',
      headerName: '',
      width: 24,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row, id } = params;
        return (
          <Tooltip title="Download File">
            <IconButton data-testid={`fsLog-${id}`} size="small" onClick={() => downloadSingleFile(row?.filePath, row?.fileName)}>
              <FileDownloadIcon
                sx={{ color: lightNeutral[600] }} viewBox="0 0 20 20"
                fontSize="small"
              />
            </IconButton>
          </Tooltip>
        );
      }
    },
    {
      field: 'fileName',
      headerName: 'File Name',
      flex: 1,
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
  ];

  useEffect(() => {
    if (reloadList) {
      if (parent === 'verify') {
        getVerificationLogs();
      } else {
        getLogs();
      }
    }
  }, [reloadList]);

  const removeSelectedLogs = async () => {
    try {
      const res = await projectApi.removeTapeLogs({ logFiles: selectedFiles });
      handleCloseDeleteSelectDialog();
      setFileLogs(fileLogs?.filter((e) => !selectedFiles?.includes(e.filePath)));
      handleToastOpen({
        status: true,
        message: res?.message
      });
      handleCloseMenu();
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }
  };

  const removeAllLogs = async () => {
    try {
      const res = await projectApi.removeAllTapeLogs('Tape Diagnostic Logs');
      handleToastOpen({
        status: true,
        message: res?.message
      });
      handleCloseDeleteDialog();
      handleCloseMenu();
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }
  };

  return (
    <>
      <Toast />
      <Dialog PaperProps={{ sx: { width: '1440px' } }} PaperComponent={DraggableBrowser} maxWidth="lg" sx={{ p: '0px' }} open={open} onClose={handleClose}>
        <Box id="draggableDialog" style={{ cursor: 'move', height: '30px' }}>
          <IconButton
            aria-label="close"
            onClick={handleClose}
            sx={{
              position: 'absolute',
              right: 0,
              top: 0,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
        <DialogContent>
          <Box sx={{
            maxHeight: 'calc(100vh - 315px)',
            height: 'calc(100vh - 315px)'
          }}
          >
            <Box
              ref={anchorRef}
              sx={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#434980',
                p: '13px 20px',
                gap: '11px',
                borderRadius: '4px'
              }}
            >
              <ListIcon sx={{ color: 'text.secondary' }} fontSize="large" />
              <Typography variant="h5">{`Download ${getDialogHeader()} Log List ${isSingleTapeLog ? `for ${tapeSerials}` : (parent === 'verify' && tapeSerials?.length > 0 ? `(${tapeSerials?.split(',')?.join(', ')})` : '')}`}</Typography>
              <MoreVertIcon
                onClick={handleOpenMenu}
                sx={{
                  color: 'primary.contrastText',
                  mr: 1,
                  cursor: 'pointer',
                  position: 'absolute',
                  right: '40px'
                }}
              />
            </Box>
            <Popover
              anchorEl={anchorRef.current}
              anchorOrigin={{
                horizontal: 'right',
                vertical: 'bottom'
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right'
              }}
              keepMounted
              onClose={handleCloseMenu}
              open={openMenu}
              PaperProps={{
                sx: {
                  width: 200,
                  display: 'flex',
                  flexDirection: 'column',
                }
              }}
            >
              <List>
                <ListItemButton
                  data-testid="fsClearLogs"
                  onClick={handleOpenDeleteDialog}
                >
                  <ListItemText primary="Clear All" />
                </ListItemButton>
                <ListItemButton
                  data-testid="fsDownloadSelected"
                  disabled={!selectedFiles.length}
                  onClick={() => downloadSelectedFiles()}
                >
                  <ListItemText primary="Download Selected" />
                </ListItemButton>
                <ListItemButton
                  data-testid="fsRemoveSelected"
                  disabled={!selectedFiles?.length}
                  onClick={handleOpenDeleteSelectDialog}
                >
                  <ListItemText primary="Remove Selected" />
                </ListItemButton>
              </List>
            </Popover>
            <Box sx={{ height: 'calc(100% - 60px)', width: '100%' }}>
              <SdTable
                columns={columns}
                columnVisibilityModel={{
                  __check__: false
                }}
                loading={loading}
                rows={fileLogs}
                headerColor={darkPrimary.dark}
                rowUniqFieldName="filePath"
                getRowId={(params) => `${params?.filePath}`}
                density="compact"
                autoHeight={false}
                rowSelectionModel={selectedFiles}
                onRowSelectionModelChange={(selectionModel) => setSelectedFiles(selectionModel)}
                slots={{
                  footer: CustomPagination
                }}
              />
            </Box>
          </Box>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        message="Are you sure you want to delete all logs?"
        onCancel={handleCloseDeleteDialog}
        onConfirm={() => removeAllLogs()}
        open={deleteDialogOpen}
        cancelText="Cancel"
        confirmText="Confirm"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Clear all log"
        variant="error"
      />

      <ConfirmationDialog
        message="Are you sure you want to delete selected logs?"
        onCancel={handleCloseDeleteSelectDialog}
        onConfirm={() => removeSelectedLogs()}
        open={deleteSelectDialogOpen}
        cancelText="Cancel"
        confirmText="Confirm"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Delete selected logs"
        variant="error"
      />
    </>
  );
};
