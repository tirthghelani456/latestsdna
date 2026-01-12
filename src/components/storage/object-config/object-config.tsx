/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Button, IconButton, Tooltip, CircularProgress, Select, MenuItem, Dialog, DialogContent, DialogTitle, Typography, Collapse, Grow, FormControl, FormControlLabel, List, ListItem } from '@material-ui/core';
import { CloudUpload, DeleteOutlined, Edit, Settings, Sync } from '@material-ui/icons';
import RouteIcon from '@mui/icons-material/Route';
import CloseIcon from '@mui/icons-material/Close';
import { GridColDef, GridFooterContainer, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { StorageService } from 'src/api/storage-service';
import { darkPrimary } from 'src/colors';
import useToast from 'src/hooks/use-toast';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { useAuth } from 'src/hooks/use-auth';
import { useDialog } from 'src/hooks/use-dialog';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { projectApi } from 'src/api/project';
import { DialogActions } from '@mui/material';
import { SdPopper } from 'src/shared/components/sd-popper';
import { Browse } from 'src/icons/browse';
import { FolderSelectSingle } from 'src/components/misc/folder-select-single';
import { CloudService } from 'src/api/cloud-service';
import { AutocompleteField } from 'src/components/autocomplete-field';
import { AvidFolderSelect } from 'src/components/misc/avid-folder-select';
import Draggable from 'react-draggable';
import { Aws } from 'src/icons/aws';
import { S3 } from 'src/icons/s3';
import { GoogleCloud } from 'src/icons/google-cloud';
import { BlackBlaze } from 'src/icons/black-blaze';
import { Azure } from 'src/icons/azure';
import { FrameIO } from 'src/icons/frameIo';
import { Wan } from 'src/icons/wan';
import { BoxIcon } from 'src/icons/box-icon';
import { DropBox } from 'src/icons/drop-box';
import { GoogleDrive } from 'src/icons/google-drive';
import { OneDrive } from 'src/icons/one-drive';
import { FileCatalyst } from 'src/icons/filecatalyst';
import { LtoTape } from 'src/icons/lto-tape';
import { BlackPearl } from 'src/icons/black-pearl';
import { Avid } from 'src/icons/avid';
import { Atempo } from 'src/icons/atempo';
import { Archiware } from 'src/icons/archiware';
import { Diva } from 'src/icons/diva';
import { Xendata } from 'src/icons/xendata';
import { Mediator } from 'src/icons/mediator';
import { SFTP } from 'src/icons/sftp';
import { Brandfolder } from 'src/icons/brandfolder';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { GetJsonIcon } from 'src/icons/get-json';
import { IconikIcon } from 'src/icons/iconik-icon';
import { TessactIcon } from 'src/icons/tessact';
import { AxelAI } from 'src/icons/axel-ai';
import { MomentsLab } from 'src/icons/moments-lab-icon';
import { RubicX } from 'src/icons/rubicx';
import { getLabel } from 'src/shared/utils/commonFunctions';
import { GoogleVision } from 'src/icons/googleVisionIcon';
import { AddEditObjectConfigDialog } from './add-edit-object-config-dialog';
import { OverCasthqIcon } from '../../../icons/overCasthqIcon';
import { AltoIcon } from '../../../icons/alto-icon';
import { Mediasilo } from '../../../icons/mediasilo';
import { FrameIOV4 } from '../../../icons/frameIoV4';
import { ProjectiveIO } from '../../../icons/projectiveIo';
import { Trint } from '../../../icons/trint';
import { TwelveLabs } from '../../../icons/twelvelabs';

const ConnectionNames = {
  AWS: 'AWS',
  s3: 'S3',
  'google cloud storage': 'Google Cloud',
  b2: 'BlackBlaze',
  azureblob: 'Azure',
  'frame.io': 'Frame.IO',
  wan: 'WAN',
  avideod: 'Avid',
  box: 'Box',
  dropbox: 'DropBox',
  drive: 'Google Drive',
  onedrive: 'OneDrive',
  filecatalyst: 'Filecatalyst',
  lto: 'LTO Tape',
  blackpearl: 'Black Pearl',
  atempo: 'Atempo',
  archiware: 'Archiware',
  diva: 'Diva',
  xendata: 'Xendata',
  mediator: 'Mediator',
  sftp: 'SFTP',
  brandfolder: 'Brandfolder',
  iconik: 'Iconik',
  tessact: 'Tessact',
  overcasthq: 'Overcasthq',
  alto: 'Alto',
  googledrive: 'Google Drive',
  frameio_v2: 'Frame.IO',
  frameio_v4: 'Frame.IO-V4',
  mediasilo: 'Mediasilo',
  strawberry: 'StrawBerry',
  trint: 'Trint',
  twelvelabs: 'TwelveLabs',
  axel_ai: 'Axel AI',
  momentslab: 'Moments Lab',
  rubicx: 'RubicX'
};

const connectionIcons = {
  AWS: <Aws />,
  s3: <S3 />,
  'google cloud storage': <GoogleCloud />,
  b2: <BlackBlaze />,
  azureblob: <Azure />,
  'frame.io': <FrameIO />,
  wan: <Wan />,
  avideod: <Avid />,
  box: <BoxIcon />,
  box_v4: <BoxIcon />,
  dropbox: <DropBox />,
  drive: <GoogleDrive />,
  onedrive: <OneDrive />,
  filecatalyst: <FileCatalyst />,
  lto: <LtoTape />,
  blackpearl: <BlackPearl />,
  atempo: <Atempo />,
  archiware: <Archiware />,
  diva: <Diva />,
  xendata: <Xendata />,
  mediator: <Mediator />,
  sftp: <SFTP />,
  brandfolder: <Brandfolder />,
  iconik: <IconikIcon />,
  tessact: <TessactIcon />,
  overcasthq: <OverCasthqIcon />,
  alto: <AltoIcon />,
  googledrive: <GoogleDrive />,
  frameio_v2: <FrameIO />,
  frameio_v4: <FrameIOV4 />,
  mediasilo: <Mediasilo />,
  strawberry: <ProjectiveIO />,
  trint: <Trint />,
  twelvelabs: <TwelveLabs />,
  axel_ai: <AxelAI />,
  momentslab: <MomentsLab />,
  rubicx: <RubicX />,
  google_vision: <GoogleVision />,
  azure_vision: <Azure />
};

export const ObjectConfig = () => {
  const [objectConfigs, setObjectConfigs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { logout } = useAuth();
  const [editData, setEditData] = useState({} as any);
  const [isOpenAddEditDialog, setIsOpenAddEditDialog] = useState(false);
  const { Toast, handleOpen: handleToastOpen, handleToastClose } = useToast();
  const [deleteDialogOpen, handleOpenDeleteDialog, handleCloseDeleteDialog] = useDialog();
  const [selectDeleteData, setSelectDeleteData] = useState<any[]>([]);
  const [testLoader, setTestloader] = useState(false);
  const [isTestDialogOpen, setIsTestDialogOpen] = useState(false);
  const [dataManagers, setDataManagers] = useState([]);
  const [selectedDataManager, setSelectedDataManager] = useState('Select Data Manager');
  const [message, setMessage] = useState({
    text: '',
    status: false,
  });
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [recentConfig, setRecentConfig] = useState({} as any);
  const [rowSelected, setRowSelected] = useState([]);
  const [hideGuideOnParent, setHideGuideOnParent] = useState(false);
  const [openBrowserDialog, setOpenBrowserDialog] = useState('');
  const [openSelectBucket, setOpenSelectBucket] = useState('');
  const [selectedConfig, setSelectedConfig] = useState('');
  const [bucketList, setBucketList] = useState([]);
  const [selectedBucket, setSelectedBucket] = useState('');
  const [selectedBucketId, setSelectedBucketId] = useState('');
  const [folderPath, setFolderPath] = useState('');
  const [projectIdForFrameio, setProjectIdForFrameio] = useState('');
  const [selectedRowData, setSelectedRowData] = useState({});
  const [showJsonPyload, setShowJsonPayload] = useState(false);

  const getObjectConfig = async () => {
    try {
      setIsLoading(true);
      const result = await StorageService.getObjectConfigsList();
      setObjectConfigs(() => result);
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getClientMachine = async () => {
    try {
      setIsLoading(true);
      const result = await StorageService.getClientMachine();

      if (result && result.length > 0) {
        setDataManagers(() => result);
        setSelectedDataManager(() => result?.[0].clientguid);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const getBrowseFolders = useCallback(async (configData) => {
    setSelectedConfig(configData?.name);
    if (['frameio'].includes(configData?.provider)) {
      setProjectIdForFrameio(configData?.frameio_project_id);
      // setOpenBrowserDialog('frameio');
    } else if (!['avideod', 'filecatalyst', 'frameio', 'atempo']?.includes(configData?.provider)) {
      try {
        if (configData?.provider === 'wan') {
          const result = await StorageService.loadSelectedConfig(configData?.name, configData?.id, 'default_path');
          const userName = await StorageService.loadSelectedConfig(configData?.name, configData?.id, 'username');
          const foldersIp = await StorageService.loadSelectedConfig(configData?.name, configData?.id, 'ip_address');
          const foldersport = await StorageService.loadSelectedConfig(configData?.name, configData?.id, 'port');
          setFolderPath(`${userName?.remotConfig?.username}@${foldersIp?.remotConfig?.ipAddress}:${foldersport?.remotConfig?.port}:${result?.remotConfig?.defaultPath}`);
          // setOpenBrowserDialog('wan');
        } else {
          setTestloader(true);
          const result = await CloudService.getBuckets(selectedDataManager, configData?.name);
          if (result?.length > 0) {
            setMessage({ text: 'Remote configuration is available.', status: true });
          }
          setBucketList(result);
        }
      } catch (err) {
        handleToastOpen({
          status: false,
          message: err.data.message
        });
        if (err?.data?.success === '0') {
          setMessage({ text: err?.data?.message, status: false });
        }
        console.error(err);
        setBucketList([]);
      } finally {
        setTestloader(false);
      }
    }
  }, [selectedDataManager]);

  useEffect(() => {
    getClientMachine();
    getObjectConfig();
    if (localStorage.getItem('recentConfig')) {
      setRecentConfig(JSON.parse(localStorage.getItem('recentConfig')));
    }
    return () => {
      setEditData({} as any);
    };
  }, []);

  useEffect(() => {
    if (isTestDialogOpen && selectedDataManager?.length) {
      getBrowseFolders(selectedRowData);
    }
  }, [selectedDataManager, isTestDialogOpen]);

  const editObjectConfigHandler = async (data: any) => {
    setEditData(data);
    setIsOpenAddEditDialog(() => true);
  };

  const deleteSelectedObjectConfig = async (name: string, id: number) => {
    try {
      const result = await StorageService.deleteSelectedConfig(name, id);
      handleToastOpen({
        status: result?.success === '1',
        message: result?.message
      });
      getObjectConfig();
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }
    setRecentConfig({});
  };

  const addEditObjectDialogClose = (res?: any) => {
    setIsOpenAddEditDialog(() => false);
    setEditData({} as any);
    if (res) {
      getObjectConfig();
      if (isGuideOpen) {
        setRecentConfig(res);
      }
    }
  };

  useEffect(() => {
    if (recentConfig?.name?.length) {
      setIsGuideOpen(true);
    } else {
      setIsGuideOpen(false);
    }
  }, [recentConfig]);

  useEffect(() => {
    if (objectConfigs?.length) {
      const selectData = objectConfigs?.filter((i) => i?.name === recentConfig?.name)[0]?.id;
      if (selectData?.length && isGuideOpen && !hideGuideOnParent) { setIsGuideOpen(true); setRowSelected([selectData]); }
    }
    localStorage?.removeItem('recentConfig');
  }, [objectConfigs, recentConfig, isGuideOpen, hideGuideOnParent]);

  const handleDelete = () => {
    deleteSelectedObjectConfig(selectDeleteData[0], selectDeleteData[1]);
    handleCloseDeleteDialog();
    setSelectDeleteData([]);
  };

  const steps = useMemo(() => [
    {
      step: 1,
      content: (
        <Box>
          <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
            Click on the “Test and Browse Connection button”.
          </Typography>
        </Box>
      ),
      // imgPath: '/static/user-guide-images/click-test-connection.png',
    },
    {
      step: 2,
      content: (
        <Box>
          <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
            Select the bucket from the dropdown menu if required  and click on the “Browse” button.
          </Typography>
        </Box>
      ),
      // imgPath: '/static/user-guide-images/test-connection.png',
    },
    {
      step: 3,
      content: (
        <Box>
          <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
            The folders in the selected bucket will be accessible and the connection is successful.
          </Typography>
        </Box>
      ),
      // imgPath: '/static/user-guide-images/test-connection.png',
    }
  ], [objectConfigs]);

  const columns: GridColDef[] = [
    {
      field: 'icon',
      headerName: '',
      width: 24,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <Tooltip title={(row?.type === 's3' && row?.provider === 'AWS') ? ConnectionNames[row?.provider] : (row?.provider === 'frameio_v4') ? ConnectionNames[row?.provider] : ConnectionNames[row?.type]}>
            <IconButton size="small">
              {(row?.type === 's3' && row?.provider === 'AWS') ? connectionIcons?.AWS : (row?.provider === 'frameio_v4') ? connectionIcons?.frameio_v4 : connectionIcons[row?.type]}
              {/* <CloudUpload fontSize="small" /> */}
            </IconButton>
          </Tooltip>
        );
      },
    },
    { field: 'name', headerName: 'Name', width: 250, },
    { field: 'provider', headerName: 'Provider', flex: 1 },
    // { field: 'type', headerName: 'Type', flex: 1 },
    {
      field: 'endpoint', headerName: 'Endpoint/Region', flex: 2,
    },
    {
      field: 'action',
      headerName: 'Action',
      width: 140,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;

        return (
          <Box sx={{ display: 'flex', gap: '4px' }}>
            <Tooltip title="Edit">
              <IconButton data-testid={`objectEdit${row?.id}`} size="small" color="success" onClick={() => editObjectConfigHandler(row)}>
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Delete">
              <IconButton data-testid={`objectDelete${row?.id}`} size="small" color="error" onClick={() => { handleOpenDeleteDialog(); setSelectDeleteData([row.name, +row.id]); }}>
                <DeleteOutlined fontSize="small" />
              </IconButton>
            </Tooltip>

            {!['lto'].includes(row?.type) && (
            <Tooltip title="Test and Browse Connection">
              <IconButton
                size="small" color="info" onClick={() => {
                  setIsTestDialogOpen(true);
                  setSelectedDataManager(() => dataManagers?.[0]?.clientguid);
                  setOpenSelectBucket(row?.provider);
                  setSelectedRowData(row);
                  setSelectedBucket('');
                  setSelectedBucketId('');
                }}
                sx={{
                  outline: (row?.name === recentConfig?.name && isGuideOpen && !hideGuideOnParent) ? '' : '3px solid transparent',
                  animation: (row?.name === recentConfig?.name && isGuideOpen && !hideGuideOnParent) ? 'flicker 0.8s infinite alternate' : '',
                  padding: (row?.name === recentConfig?.name && isGuideOpen && !hideGuideOnParent) ? '2px 2px 2px 6px' : '4px'
                }}
              >
                <Browse
                  sx={{ marginTop: '3px' }} fontSize="small" onClick={() => {
                    setIsGuideOpen(false); setRowSelected([]); setRecentConfig({});
                  }}
                />
              </IconButton>
            </Tooltip>
            )}

          </Box>
        );
      },
    },
  ];

  const CustomFooter = () => {
    const targetElement = document.querySelector('.popper-target');
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
        <Draggable axis="x" handle="#draggableGuide" cancel={'[class*="MuiDialogContent-root"]'}>
          <Box sx={{ position: 'absolute', bottom: '50px', right: '160px' }}>
            {isGuideOpen && !isOpenAddEditDialog && !hideGuideOnParent && (
            <SdPopper
              open={isGuideOpen && !isOpenAddEditDialog && !hideGuideOnParent}
              steps={steps}
              target={targetElement}
              openStep={isTestDialogOpen ? 2 : 1}
              placement="top-end"
              handleClose={() => { setIsGuideOpen(false); setRowSelected([]); setRecentConfig({}); }}
              skipBtn
              confirmBtn
              showSteps
              onConfirm={() => { }}
              onSkip={() => { setHideGuideOnParent(true); }}
              popperSx={{
                zIndex: 1301
              }}
              defaultHeight={200}
            />
            )}
          </Box>
        </Draggable>
        <GridFooterContainer sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <Tooltip title="Show JSON">
            <span>
              <IconButton size="medium" onClick={() => setShowJsonPayload(true)} sx={{ ml: '12px' }}>
                <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
              </IconButton>
            </span>
          </Tooltip>
          <Box className="popper-target" sx={{ display: 'flex', flexDirection: 'column-reverse', height: '52px', width: '100%' }}>
            {CustomPagination()}
          </Box>
        </GridFooterContainer>
      </Box>
    );
  };

  return (
    <>
      <Toast />
      <SdPageHeader
        header="Remote Connectivity & Management"
        subHeader="This section will allow you to manage your remote configurations"
        headerAction={(
          <>
            {/*
            {
              objectConfigs.length > 0
              && (
                <Button data-testid="objectRefreshAll" variant="outlined" size="small" startIcon={<Sync />} onClick={() => getObjectConfig()}>
                  Refresh All
                </Button>
              )
            }
            */}

          </>
        )}
      />

      <SdPageContainer sx={{ maxHeight: 'calc(100vh - 160px)', height: 'calc(100vh - 160px)' }}>
        <Box sx={{ display: 'flex', width: '100%', pb: '12px', justifyContent: 'space-between' }}>
          <Button data-testid="addObjectConfig" startIcon={<Settings />} onClick={() => { setIsOpenAddEditDialog(() => true); setIsGuideOpen(false); setRowSelected([]); }}>
            Add Remote Config
          </Button>
          {
              objectConfigs.length > 0
              && (
                <Button data-testid="objectRefreshAll" variant="outlined" startIcon={<Sync />} onClick={() => getObjectConfig()}>
                  Refresh
                </Button>
              )
            }
        </Box>

        <Box sx={{ height: '100%', width: '100%' }}>
          <SdTable
            loading={isLoading}
            columns={columns}
            rows={objectConfigs}
            headerColor={darkPrimary.dark}
            rowUniqFieldName="id"
            checkboxSelection={false}
            autoHeight={false}
            onRowDoubleClick={({ row }) => editObjectConfigHandler(row)}
            initialState={{
              sorting: {
                sortModel: [{ field: 'name', sort: 'asc' }],
              },
            }}
            slots={{
              footer: CustomFooter
            }}
            rowSelectionModel={rowSelected}
            onRowSelectionModelChange={(selection) => {
              setRowSelected(selection);
            }}
            isSelectedRowHighlight
          />
        </Box>
      </SdPageContainer>

      {
        isOpenAddEditDialog && (
          <AddEditObjectConfigDialog
            isOpen={isOpenAddEditDialog}
            handleClose={addEditObjectDialogClose}
            editData={editData}
            fileNames={Object.keys(editData).length > 0 ? [] : objectConfigs.map((itm) => itm?.name?.toLowerCase() || '')}
            handleToastOpen={handleToastOpen}
            isGuideOpen={isGuideOpen}
            setIsGuideOpen={setIsGuideOpen}
            handleToastClose={handleToastClose}
          />
        )
      }

      <ConfirmationDialog
        message="Are you sure you want to delete remote configuration?"
        onCancel={handleCloseDeleteDialog}
        onConfirm={handleDelete}
        open={deleteDialogOpen}
        cancelText="Cancel"
        confirmText="Confirm"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Delete remote configuration"
        variant="error"
      />

      {(openBrowserDialog?.length > 0 && !['avideod'].includes(openBrowserDialog)) && (
      <FolderSelectSingle
        targetValue=""
        pathParts={[]}
        clientMachine={selectedDataManager}
        isShowTargetLocation={false}
        onSubmit={() => {
          setOpenBrowserDialog('');
          setFolderPath('');
        }}
        isFileSystemConfig
        sourceConfig={selectedConfig}
        sourceBucket={selectedBucketId ? `${selectedBucketId}:${selectedBucket}` : selectedBucket}
        configType={openBrowserDialog}
        foldersPath={folderPath}
        parent="object"
        frameIoProjectId={projectIdForFrameio}
        open={openBrowserDialog?.length && !['avideod'].includes(openBrowserDialog)}
        onClose={() => setOpenBrowserDialog('')}
      />
      )}

      {(openBrowserDialog === 'avideod') && (
      <AvidFolderSelect
        configType={openBrowserDialog}
        pathParts={[]}
        clientGuid={selectedDataManager}
        clientMachine={selectedDataManager}
        onSubmit={() => {
          setOpenBrowserDialog('');
        }}
        vendorConfig={selectedConfig}
        parent="object"
        open={Boolean(openBrowserDialog === 'avideod')}
        onClose={() => setOpenBrowserDialog('')}
      />
      )}

      <ConfirmationDialog
        message=""
        onCancel={() => {
          setOpenSelectBucket('');
          setIsTestDialogOpen(false);
          setMessage({ text: '', status: false });
          setTestloader(false);
          setBucketList([]);
          setFolderPath('');
        }}
        onConfirm={() => {
          if (selectedDataManager?.length && (!['avideod', 'filecatalyst', 'frameio', 'wan', 'atempo'].includes(openSelectBucket) ? selectedBucket?.length : true)) {
            setOpenBrowserDialog(openSelectBucket);
            setIsTestDialogOpen(false);
            setTestloader(false);
            setMessage({ text: '', status: false });
            setBucketList([]);
          }
        }}
        open={isTestDialogOpen}
        disabled={!selectedDataManager?.length || (!['avideod', 'filecatalyst', 'frameio', 'wan', 'atempo'].includes(openSelectBucket) ? !selectedBucket?.length : false) || (['wan'].includes(openSelectBucket) && !folderPath?.length)}
        cancelText="Cancel"
        confirmText={!['blackpearl', 'diva', 'archiware', 'mediator', 'alto'].includes(openSelectBucket) ? 'Browse' : ''}
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Test Remote Connection"
        extensionField={(
          <Box>
            <Box display="flex" flexDirection="column" alignItems="center" gap="20px">
              <FormControlLabel
                label="Data Manager "
                labelPlacement="start"
                sx={{
                  ml: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexDirection: 'row-reverse',
                }}
                control={(
                  <FormControl sx={{ flexGrow: 1, ml: '50px' }} variant="outlined">
                    <Select
                      size="small" disabled={testLoader}
                      value={selectedDataManager}
                      onChange={(event) => { setSelectedDataManager(() => event?.target?.value); setSelectedBucket(''); setSelectedBucketId(''); }}
                      sx={{ width: '100%', mr: 2 }}
                    >
                      <MenuItem disabled value="Select Data Manager">Select Data Manager</MenuItem>
                      {dataManagers?.length > 0 && dataManagers.map((row) => <MenuItem key={row.clientguid} value={row.clientguid}>{row.clientdesc}</MenuItem>)}
                    </Select>
                  </FormControl>
                )}
              />
              {['blackpearl', 'diva', 'archiware', 'mediator', 'alto'].includes(openSelectBucket) ? (
                <Box width="100%" sx={{ display: 'flex', marginLeft: '12px', maxHeight: '250px' }}>
                  {/* <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>Remote Bucket:</Typography> */}
                  <FormControl sx={{ flexGrow: 1 }} variant="outlined">
                    <List sx={{ border: '1px solid rgba(124, 133, 162, 0.5)', backgroundColor: '#1E212A', borderRadius: '6px', display: 'flex', flexDirection: 'column', gap: '4px', pt: 0, pb: '8px', minHeight: '100px', width: '100%', overflowY: 'auto' }}>
                      {testLoader ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', height: '100%', justifyContent: 'center' }}>
                          <CircularProgress style={{ width: '20px', height: '20px' }} />
                        </Box>
                      ) : bucketList?.length > 0 ? (
                        <Box>
                          <ListItem sx={{ fontSize: '14px', fontWeight: 300, p: '6px 16px', backgroundColor: darkPrimary.dark, mb: '8px', top: 0, position: 'sticky', zIndex: 1 }}>Remote Buckets</ListItem>
                          {bucketList?.map((e) => <ListItem sx={{ fontSize: '14px', fontWeight: 300, p: '2px 16px' }}>{e?.name}</ListItem>)}
                        </Box>
                      ) : (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', height: '100%', justifyContent: 'center', fontSize: '14px', fontWeight: 300 }}>
                          No buckets
                        </Box>
                      )}
                    </List>
                  </FormControl>
                </Box>
              ) : (
                !['avideod', 'filecatalyst', 'frameio', 'wan', 'atempo'].includes(openSelectBucket) && (
                <FormControlLabel
                  label="Remote Bucket "
                  labelPlacement="start"
                  sx={{
                    ml: 0,
                    whiteSpace: 'nowrap',
                    width: '100%',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexDirection: 'row-reverse',
                  }}
                  control={(
                    <FormControl sx={{ flexGrow: 1, ml: '44px' }} variant="outlined">
                      <AutocompleteField
                        placeholder="Select the remote bucket"
                        options={bucketList || []}
                        getOptionLabel={(option: any) => (option?.name ? option?.name?.includes('#SDNA#') ? getLabel(option?.name) : option?.name : option)}
                        isOptionEqualToValue={(e: any, val) => (e?.name === val)}
                        value={(selectedBucket?.includes('#SDNA#') ? getLabel(selectedBucket) : selectedBucket) || null}
                        onChange={(event, newValue: any) => {
                          const newName = newValue?.name || '';
                          setSelectedBucket(newName);
                          setSelectedBucketId(newValue?.id);
                        }}
                      />
                    </FormControl>
                  )}
                />
                )
              )}
            </Box>
            <Typography sx={{ marginTop: '20px', color: testLoader ? 'silver' : message.status ? 'lightgreen' : '#F56B64' }}>
              {testLoader ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CircularProgress style={{ color: 'silver', width: '20px', height: '20px' }} />
                  Testing the connection
                </Box>
              )
                : message.text}
            </Typography>
          </Box>
        )}
      />

      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{
          swaggerLink: '/wildfly/getWildflyRemoteconfigList',
          url: '/wildfly/remoteConfig/list' }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
