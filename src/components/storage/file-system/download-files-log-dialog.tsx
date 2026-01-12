/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from 'react';
import { Box, Dialog, DialogContent, IconButton, List, ListItemButton, ListItemText, Popover, Tooltip, Typography } from '@material-ui/core';
import ListIcon from '@mui/icons-material/List';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { darkPrimary, lightNeutral } from 'src/colors';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridFooterContainer, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { useMounted } from 'src/hooks/use-mounted';
import { useAuth } from 'src/hooks/use-auth';
import { StorageService } from 'src/api/storage-service';
import useToast from 'src/hooks/use-toast';
import JSZip from 'jszip';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import DraggableBrowser from 'src/shared/utils/dragabbleBrowser';
import CloseIcon from '@mui/icons-material/Close';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { usePopover } from '../../../hooks/use-popover';

interface DownloadLogsProps {
  isOpen: boolean,
  selectedMachine: string
  handleClose?: (result?: any) => void;
}
export const DownloadLogs = (props: DownloadLogsProps) => {
  const { isOpen, handleClose: dialogHandleClose, selectedMachine } = props;
  const mounted = useMounted();
  const { logout } = useAuth();
  const [anchorRef, open, handleOpen, handleClose] = usePopover();
  const [deleteDialogOpen, handleOpenDeleteDialog, handleCloseDeleteDialog] = useDialog();
  const [deleteSelectDialogOpen, handleOpenDeleteSelectDialog, handleCloseDeleteSelectDialog] = useDialog();

  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [downloadFilesLog, setDownloadFilesLog] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const [downloadFileJsonPyload, setDownloadFileJsonPayload] = useState('');

  const getLogFileList = async () => {
    try {
      const result = await StorageService.getDownloadLogList(selectedMachine);
      if (mounted.current) {
        if (result.message) {
          handleToastOpen({ state: false, message: result.message });
        } else {
          setDownloadFilesLog(result);
          setIsLoading(false);
        }
      }
    } catch (err) {
      if (err?.response?.status === 401) { await logout(); }

      if (mounted.current) {
        setDownloadFilesLog([]);
        handleToastOpen({
          status: false,
          message: err?.data?.message
        });
      }
    }
  };
  useEffect(() => {
    if (isOpen) getLogFileList().catch(console.error);
  }, [isOpen]);

  // Download Function
  const downloadFile = (fileContent, fileName) => {
    const link = document.createElement('a');
    // Create a blog object with the file content which you want to add to the file
    const file = new Blob([fileContent], { type: 'application/zip' });
    // Add file content in the object URL
    link.href = URL.createObjectURL(file);
    // Add file name
    link.download = `${fileName} ${new Date().toLocaleString()}`;
    // Add click event to <a> tag to save file.
    link.click();
    URL.revokeObjectURL(link.href);
    setIsLoading(false);
  };

  const downloadSingleFile = async (name) => {
    try {
      setIsLoading(true);
      const result = await StorageService.downloadLog(selectedMachine, name);
      downloadFile(result, name);
    } catch (err) {
      if (err?.response?.status === 401) { await logout(); }
      console.error(err);
      setIsLoading(false);
    }
  };

  const downloadSelectedFiles = async () => {
    try {
      setIsLoading(true);
      const promiseArray = await Promise.all(selectedFiles.map((fileName) => ({ fileName, data: StorageService.downloadLog(selectedMachine, fileName) })));
      console.log('promiseArray : ', promiseArray);
      if (promiseArray.length > 0) {
        const zip = new JSZip();
        promiseArray.forEach((file) => {
          zip.file(file.fileName, file.data);
        });
        zip.generateAsync({ type: 'blob' })
          .then((content) => {
            downloadFile(content, 'StorageDNA-FileSystemConfig-Logs');
          });
        setSelectedFiles([]);
        handleClose();
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }
      setIsLoading(false);
    }
  };

  const removeSelectedFiles = async () => {
    try {
      const result = await StorageService.removeSelectedLogs(selectedMachine, selectedFiles);

      handleToastOpen({
        status: result.status,
        message: result.message
      });
      getLogFileList();
    } catch (err) {
      if (err?.response?.status === 401) { await logout(); }
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }
  };

  const clearAllFiles = async () => {
    try {
      const result = await StorageService.clearAllLogs(selectedMachine);
      handleToastOpen({
        status: true,
        message: result.message
      });
      setTimeout(() => {
        dialogHandleClose();
      }, 1000);
    } catch (err) {
      if (err?.response?.status === 401) { await logout(); }
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }
  };

  const columns: GridColDef[] = [
    {
      field: 'lastModified',
      headerName: 'Log Date',
      width: 350,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { lastModified } = row;
        return (
          <Typography variant="subtitle2" fontWeight={400} noWrap>
            {lastModified.replace('T', ' ')}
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
        const { name } = row;
        return (
          <Tooltip title="Download File">
            <IconButton data-testid={`fsLog-${id}`} size="small">
              <FileDownloadIcon
                sx={{ color: lightNeutral[600] }} viewBox="0 0 20 20"
                fontSize="small"
                onClick={() => downloadSingleFile(name)}
              />
            </IconButton>
          </Tooltip>
        );
      }
    },
    {
      field: 'name',
      headerName: 'Source File Name',
      width: 350,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { name } = row;
        return (
          <Typography variant="subtitle2" fontWeight={400} noWrap>
            {name}
          </Typography>
        );
      },
    },
    {
      field: 'json',
      headerName: '',
      width: 30,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row, id } = params;
        const { name } = row;
        return (
          <Tooltip title="Show JSON">
            <IconButton data-testid={`fsLog-${id}`} size="small" onClick={() => setDownloadFileJsonPayload(name)}>
              <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
            </IconButton>
          </Tooltip>
        );
      }
    },
  ];

  const handleDeleteAll = (): void => {
    clearAllFiles();
    handleCloseDeleteDialog();
  };

  const handleDelete = (): void => {
    removeSelectedFiles();
    handleCloseDeleteSelectDialog();
  };

  const CustomFooter = () => (
    <GridFooterContainer sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Tooltip title="Show JSON">
        <span>
          <IconButton size="medium" onClick={() => setShowJsonPayload('logs')} sx={{ ml: '12px' }}>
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
      <Dialog PaperProps={{ sx: { width: '1440px' } }} PaperComponent={DraggableBrowser} maxWidth="lg" sx={{ p: '0px' }} open={isOpen} onClose={dialogHandleClose}>
        <Box id="draggableDialog" style={{ cursor: 'move', height: '30px' }}>
          <IconButton
            aria-label="close"
            onClick={dialogHandleClose}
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
              <Typography variant="h5">Download Log List</Typography>
              <MoreVertIcon
                onClick={handleOpen}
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
              onClose={handleClose}
              open={open}
              PaperProps={{
                sx: {
                  width: 230,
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
                  <Tooltip title="Show JSON">
                    <span>
                      <IconButton size="medium" onClick={(e) => { e?.stopPropagation(); setShowJsonPayload('clear'); }} sx={{ ml: '12px' }}>
                        <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
                      </IconButton>
                    </span>
                  </Tooltip>
                </ListItemButton>
                <ListItemButton
                  data-testid="fsDownloadSelected"
                  disabled={selectedFiles.length === 0}
                  onClick={() => { downloadSelectedFiles(); }}
                >
                  <ListItemText primary="Download Selected" />
                  <Tooltip title="Show JSON">
                    <span>
                      <IconButton size="medium" onClick={(e) => { e?.stopPropagation(); setShowJsonPayload('download'); }} sx={{ ml: '12px' }}>
                        <GetJsonIcon sx={{ 'svg path': { fill: selectedFiles?.length === 0 ? 'grey' : darkPrimary.main } }} />
                      </IconButton>
                    </span>
                  </Tooltip>
                </ListItemButton>
                <ListItemButton
                  data-testid="fsRemoveSelected"
                  disabled={selectedFiles.length === 0}
                  onClick={handleOpenDeleteSelectDialog}
                >
                  <ListItemText primary="Remove Selected" />
                  <Tooltip title="Show JSON">
                    <span>
                      <IconButton size="medium" onClick={(e) => { e?.stopPropagation(); setShowJsonPayload('remove'); }} sx={{ ml: '12px' }}>
                        <GetJsonIcon sx={{ 'svg path': { fill: selectedFiles?.length === 0 ? 'grey' : darkPrimary.main } }} />
                      </IconButton>
                    </span>
                  </Tooltip>
                </ListItemButton>
              </List>
            </Popover>
            <Box sx={{ height: 'calc(100% - 60px)', width: '100%' }}>
              <SdTable
                loading={isLoading}
                columns={columns}
                columnVisibilityModel={{
                  __check__: false
                }}
                rows={downloadFilesLog}
                headerColor={darkPrimary.dark}
                rowUniqFieldName="name"
                density="compact"
                autoHeight={false}
                rowSelectionModel={selectedFiles}
                onRowSelectionModelChange={(rows) => { setSelectedFiles(rows); }}
                slots={{
                  footer: CustomFooter
                }}
              />
            </Box>
          </Box>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        message="Are you sure you want to delete all logs?"
        onCancel={handleCloseDeleteDialog}
        onConfirm={handleDeleteAll}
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
        onConfirm={handleDelete}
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
      {(showJsonPyload?.length > 0 || downloadFileJsonPyload?.length > 0) && (
      <SdShowJsonDialog
        open={showJsonPyload?.length > 0 || downloadFileJsonPyload?.length > 0}
        handleClose={() => { setShowJsonPayload(''); setDownloadFileJsonPayload(''); }}
        data={[
          ...(showJsonPyload === 'clear'
            ? [{
              url: `/wildfly/clearLogs/${selectedMachine}`
            }]
            : []),
          ...(showJsonPyload === 'download'
            ? [{
              queryParams: {
                ...selectedFiles?.map((e) => ({ fileName: e }))
              },
              jsonHeader: 'Requested API Query Params',
              url: `/wildfly/downloadLogs/${selectedMachine}`
            }]
            : []),
          ...(showJsonPyload === 'remove'
            ? [{
              queryParams: {
                fileName: selectedFiles
              },
              jsonHeader: 'Requested API Query Params',
              url: `/wildfly/clearLogs/${selectedMachine}`
            }]
            : []),
          ...(showJsonPyload === 'logs'
            ? [{
              queryParams: {
                requestpath: `/Client Logs/${selectedMachine}/AutoMount`
              },
              jsonHeader: 'Requested API Query Params',
              url: '/wildfly/autoMount/viewLogs'
            }]
            : []),
          ...(downloadFileJsonPyload?.length > 0
            ? [{
              queryParams: {
                fileName: downloadFileJsonPyload
              },
              jsonHeader: 'Requested API Query Params',
              url: `/wildfly/downloadLogs/${selectedMachine}`
            }]
            : []),
        ]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
