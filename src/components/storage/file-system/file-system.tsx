/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Button, CircularProgress, Dialog, DialogContent, IconButton, Switch, Tooltip, Typography } from '@material-ui/core';
import { DeleteOutlined, Download, Edit, Search, Settings, Sync, WarningSharp } from '@material-ui/icons';
import { GridColDef, GridFooterContainer, GridRowParams, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { StorageService } from 'src/api/storage-service';
import { darkPrimary } from 'src/colors';
import { FolderSelectSingle } from 'src/components/misc/folder-select-single';
import { Clients } from 'src/icons/clients';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { useAuth } from 'src/hooks/use-auth';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import { ClientMachineList } from 'src/components/clients/client-machine-list';
import { ClientMachineInfoContext } from 'src/contexts/clients-machine-info-context';
import useToast from 'src/hooks/use-toast';
import { Browse } from 'src/icons/browse';
import { SdPopper } from 'src/shared/components/sd-popper';
import Draggable from 'react-draggable';
import { formatStatus } from 'src/shared/utils/commonFunctions';
import { Smb2 } from 'src/icons/smb-2';
import { Smb3 } from 'src/icons/smb-3';
import { MacSmb } from 'src/icons/mac-smb';
import { Avid } from 'src/icons/avid';
import { LucidLink } from 'src/icons/lucid-link';
import { Nfs } from 'src/icons/nfs';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { Eject, Refresh } from '@mui/icons-material';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { MountedShares } from './mounted-shares';
import { DownloadLogs } from './download-files-log-dialog';
import { AddEditFileSystemDialog } from './add-edit-file-system-dialog';

const sortByClientId = (a, b) => {
  // converting to uppercase to have case-insensitive comparison
  const clientid1 = a.clientid;
  const clientid2 = b.clientid;

  let comparison = 0;

  if (clientid1 > clientid2) {
    comparison = 1;
  } else if (clientid1 < clientid2) {
    comparison = -1;
  }
  return comparison;
};

const connectionIcons = {
  'SMB 2.0': <Smb2 />,
  'SMB 3.0': <Smb3 />,
  'Mac SMB': <MacSmb />,
  'Avid Nexis': <Avid />,
  'Lucid Link': <LucidLink />,
  NFS: <Nfs />,
};

export const FileSystem = () => {
  const [fileSystems, setFileSystems] = useState([]);
  const { Toast, handleOpen: handleToastOpen, handleToastClose } = useToast();
  const { setSelectedClientInfo, setClientMachineInfo, isMachineUpdated } = useContext(ClientMachineInfoContext);
  const [clientMachinesList, setClientMachinesList] = useState([]);
  const [selectedClientMachine, setSelectedClientMachine] = useState();
  const [editData, setEditData] = useState({} as any);
  const [mountedSharesFileSystem, setMountedSharesFileSystem] = useState({} as any);
  const [isOpenAddEditDialog, setIsOpenAddEditDialog] = useState(false);
  const [isDownloadLogDialogOpen, setIsDownloadLogDialogOpen] = useState(false);
  const [openBrowserDialog, setOpenBrowserDialog] = useState('');
  const { logout } = useAuth();
  const [deleteDialogOpen, handleOpenDeleteDialog, handleCloseDeleteDialog] = useDialog();
  const [remountWarningDialogOpen, setRemountWarningDialogOpen] = useState('');
  const [selectDeleteData, setSelectDeleteData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadMountShare, setReloadMountShare] = useState(true);
  // const [sortedClientMachines, setSortedClientMachines] = useState([]);
  const [selectedClientMachineDesc, setSelectedClientMachineDesc] = useState('');
  const [recordLoading, setRecordLoading] = useState([]);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [hideGuideOnParent, setHideGuideOnParent] = useState(false);
  const [isConfigAdded, setIsConfigAdded] = useState(false);
  const [recentConfig, setRecentConfig] = useState({} as any);
  const [rowSelected, setRowSelected] = useState([]);
  const [showJsonPyload, setShowJsonPayload] = useState('');

  // API :  Client Machine List
  const getClientMachine = useCallback(async () => {
    setIsLoading(true);
    const result = await StorageService.getClientMachine();

    if (result.length > 0) {
      const sortedResult = result.sort(sortByClientId);
      setClientMachinesList(() => sortedResult);
      setSelectedClientMachine(() => sortedResult?.[0]?.clientguid);
      setClientMachineInfo(sortedResult);
      setSelectedClientInfo((prev) => ({ ...prev, clientdesc: sortedResult?.[0]?.clientdesc }));
      localStorage.setItem('selectedClientMachine', sortedResult?.[0]?.clientguid);
      localStorage.setItem('clientMachine', sortedResult[0]?.clientdesc);
    }

    // if (!localStorage.getItem('selectedClientMachine')) {
    //   setSelectedClientMachine(() => result?.[0]?.clientguid);
    //   localStorage.setItem('selectedClientMachine', result?.[0]?.clientguid);
    // }

    // if (!localStorage.getItem('clientMachine')) {
    //   localStorage.setItem('clientMachine', sortedDataRes[0]?.clientdesc);
    // }
    // setClientMachineInfo(sortedDataRes);
    // setSelectedClientInfo((prev) => ({ ...prev, clientdesc: localStorage.getItem('clientMachine') ? localStorage.getItem('clientMachine') : sortedDataRes[0]?.clientdesc }));
    setIsLoading(false);
  }, []);

  // API : File System List
  const getFileSystems = async (isRefreshAll: boolean = false) => {
    if (selectedClientMachine) {
      try {
        setIsLoading(true);
        const response = await StorageService.getFileSystems(selectedClientMachine);
        if (response?.length > 0) {
          setFileSystems(response);
          setIsLoading(false);
          if (isRefreshAll) {
            setMountedSharesFileSystem(response[0]);
          }
        }
      } catch (err) {
        console.error(err);
        if (err?.response?.status === 401) { await logout(); }
      } finally {
        setIsLoading(false);
      }
    }
  };

  const refreshStatus = async (pid: string, runguid: string, isRefreshAll: boolean = false) => {
    let clearTimeoutId;
    const result = await StorageService.refreshStatus(pid, runguid, selectedClientMachine);
    clearTimeout(clearTimeoutId);
    if (result.status === '-1') {
      clearTimeoutId = setTimeout(async () => {
        await refreshStatus(pid, runguid, isRefreshAll);
        await getFileSystems();
      }, 30000);
    } else if (isRefreshAll) {
      getFileSystems(isRefreshAll);
    } else {
      setReloadMountShare((prev) => !prev);
    }
  };

  const editFileSystemConfig = useCallback(async (configName: string) => {
    const result = await StorageService.editFileSystemConfig(selectedClientMachine, configName);
    setEditData(() => ({ configName, ...result }));
    setIsOpenAddEditDialog(() => true);
  }, [selectedClientMachine]);

  const toggleFileSystemStatus = useCallback(async (configName: string, status: string) => {
    try {
      const result = await StorageService.toggleFileSystemStatus(selectedClientMachine, configName, status);
      if ((+result?.pid > 0) || (+result?.pid === 0 && result?.runguid && String(result?.runguid)?.trim()?.replace(/[-0]/g, '') !== '')) {
        await refreshStatus(result.pid, result.runguid);
        await getFileSystems();
      } else if (+result?.pid === 0 && result?.runguid && String(result?.runguid)?.trim()?.replace(/[-0]/g, '') === '') {
        await getFileSystems();
      }
    } catch (err) {
      await getFileSystems();
      handleToastOpen({
        status: false,
        message: err?.data?.error
      });
    }
  }, [selectedClientMachine]);

  const refreshOneFileSystem = useCallback(async (configName: string) => {
    try {
      const result = await StorageService.refreshOneFileSystem(selectedClientMachine, configName);
      if ((+result?.pid > 0) || (+result?.pid === 0 && result?.runguid && String(result?.runguid)?.trim()?.replace(/[-0]/g, '') !== '')) {
        await refreshStatus(result?.pid?.toString(), result.runguid);
        await getFileSystems();
      } else if (+result?.pid === 0 && result?.runguid && String(result?.runguid)?.trim()?.replace(/[-0]/g, '') === '') {
        await getFileSystems();
      }
    } catch (error) {
      console.error(error);
    }
  }, [selectedClientMachine]);

  const refreshAllFileSystem = useCallback(async () => {
    try {
      const result = await StorageService.refreshAllFileSystem(selectedClientMachine);
      if ((+result?.pid > 0) || (+result?.pid === 0 && result?.runguid && String(result?.runguid)?.trim()?.replace(/[-0]/g, '') !== '')) {
        await refreshStatus(result?.pid?.toString(), result.runguid, true);
        await getFileSystems();
      } else if (+result?.pid === 0 && result?.runguid && String(result?.runguid)?.trim()?.replace(/[-0]/g, '') === '') {
        await getFileSystems();
      }
    } catch (error) {
      console.error(error);
    }
  }, [selectedClientMachine]);

  const removeOneFileSystem = useCallback(async (configName: string) => {
    try {
      const result = await StorageService.removeOneFileSystem(selectedClientMachine, configName);
      if ((+result?.pid > 0) || (+result?.pid === 0 && result?.runguid && String(result?.runguid)?.trim()?.replace(/[-0]/g, '') !== '')) {
        await refreshStatus(result.pid, result.runguid, true);
        await getFileSystems();
      } else if (+result?.pid === 0 && result?.runguid && String(result?.runguid)?.trim()?.replace(/[-0]/g, '') === '') {
        await getFileSystems();
      }
    } catch (error) {
      console.error(error);
    }
  }, [selectedClientMachine]);

  const addEditFileSystemDialogClose = async (res?: any) => {
    setIsOpenAddEditDialog(() => false);
    setEditData({} as any);
    if (res?.configName) {
      if (isGuideOpen) {
        setRecentConfig(res);
      }

      await refreshOneFileSystem(res?.configName);
      await getFileSystems();
    }
  };

  const downloadLogsDialogClose = (res?: any) => {
    setIsDownloadLogDialogOpen(() => false);
    setEditData({} as any);
    if (res) {
      getFileSystems();
    }
  };

  useEffect(() => {
    getClientMachine().catch(console.error);
  }, [isMachineUpdated]);

  // useEffect(() => {
  //   const cm = localStorage.getItem('clientMachine') || null;
  //   if (cm !== 'undefined' || cm !== undefined) setSelectedClientMachineDesc(cm);
  // }, [clientMachines]);

  useEffect(() => {
    if (clientMachinesList?.length > 0 && selectedClientMachineDesc) {
      const selectedDataManager = clientMachinesList?.find((machine) => machine.clientdesc === selectedClientMachineDesc).clientguid;
      setSelectedClientMachine(selectedDataManager);
    }
  }, [selectedClientMachineDesc, clientMachinesList]);
  useEffect(() => {
    getClientMachine();

    return () => {
      setFileSystems(() => []);
      setClientMachinesList(() => []);
      setEditData(null);
      setMountedSharesFileSystem(() => { });
    };
  }, []);

  useEffect(() => {
    getFileSystems();
    if (localStorage.getItem('recentConfig')) {
      setRecentConfig(JSON.parse(localStorage.getItem('recentConfig')));
    }
    return () => {
      setFileSystems(() => []);
    };
  }, [selectedClientMachine]);

  useEffect(() => {
    if (recentConfig?.configName?.length) {
      setIsGuideOpen(true);
    } else {
      setIsGuideOpen(false);
    }
  }, [recentConfig]);

  useEffect(() => {
    if (fileSystems?.length) {
      const selectData = fileSystems?.filter((i) => i?.name === recentConfig?.configName)[0]?.id;
      if (selectData?.length && isGuideOpen && !hideGuideOnParent) { setIsGuideOpen(true); setRowSelected([selectData]); }
    }
    localStorage?.removeItem('recentConfig');
  }, [fileSystems, recentConfig, isGuideOpen, hideGuideOnParent]);

  useEffect(() => {
    let apiCall;
    if (selectedClientMachine) {
      apiCall = setInterval(() => {
        getFileSystems();
      }, 30000);
    }

    return (() => {
      clearInterval(apiCall);
    });
  }, [selectedClientMachine]);

  const handleDelete = () => {
    removeOneFileSystem(selectDeleteData);
    handleCloseDeleteDialog();
    setSelectDeleteData(null);
    setRecentConfig({});
  };

  // SD Table functionality
  const columns: GridColDef[] = [
    {
      field: 'icon',
      headerName: '',
      width: 24,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { enabled, mountStatus, connectionName } = row;
        if (mountStatus?.toLowerCase()?.includes('processing')) {
          if (!recordLoading.includes(row.name)) {
            setRecordLoading([...recordLoading, row.name]);
          }
        } else if (recordLoading.includes(row.name)) {
          setRecordLoading((prev) => prev.filter((item) => item !== row.name));
        }
        return (
          <IconButton size="small" disabled={enabled.toLowerCase() === 'disabled'}>
            {/* eslint-disable-next-line no-nested-ternary */}
            {mountStatus?.toLowerCase()?.includes('processing') ? (<CircularProgress size="small" color="secondary" sx={{ width: '20px' }} />) : mountStatus?.toLowerCase()?.includes('issues found') ? (
              <WarningSharp fontSize="small" color="warning" />
            ) : (
              connectionIcons[connectionName] ? (
                <Tooltip title={connectionName?.length > 0 ? connectionName : ''}>
                  {connectionIcons[connectionName]}
                </Tooltip>
              ) : ''
              // <Clients fontSize="small" viewBox="0 0 20 20" />
            )}
          </IconButton>
        );
      },
      // return <Box dangerouslySetInnerHTML={{ __html: icon }} />;
      // <Clients fontSize="small" viewBox="0 0 20 20" />
    },
    {
      field: 'name',
      headerName: 'Name',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { name, enabled } = row;

        return (
          <Tooltip title={name || ''} arrow>
            <Typography variant="subtitle2" fontWeight={300} color={enabled.toLowerCase() === 'disabled' && 'text.disabled'} noWrap>
              {name}
            </Typography>
          </Tooltip>
        );
      },
    },
    { field: 'status', headerName: 'Status', width: 100, disableColumnMenu: true, renderCell: (params: GridValueGetterParams) => formatStatus(params.row.enabled), },
    {
      field: 'lastRefresh',
      headerName: 'Last Updated',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { lastRefresh, enabled } = row;

        return (
          <Tooltip title={lastRefresh || ''} arrow>
            <Typography variant="subtitle2" fontWeight={300} color={enabled.toLowerCase() === 'disabled' && 'text.disabled'} noWrap>
              {lastRefresh}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'mountStatus',
      headerName: 'Mounts',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { mountStatus, enabled } = row;

        return (
          <Tooltip title={mountStatus || ''} arrow>
            <Typography
              variant="subtitle2"
              fontWeight={300}
              color={mountStatus?.toLowerCase()?.includes('issues found') ? 'warning.main' : (enabled.toLowerCase() === 'disabled' && 'text.disabled')}
              noWrap
            >
              {mountStatus?.toLowerCase()?.replace('(issues found)', '')?.trim()}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'base',
      headerName: 'Mount Folder',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { base, enabled } = row;

        return (
          <Tooltip title={base || ''} arrow>
            <Typography variant="subtitle2" fontWeight={300} color={enabled.toLowerCase() === 'disabled' && 'text.disabled'} noWrap>
              {base}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'readOnly',
      headerName: 'Access',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { readOnly, enabled } = row;

        return (
          <Tooltip title={readOnly || ''} arrow>
            <Typography variant="subtitle2" fontWeight={300} color={enabled.toLowerCase() === 'disabled' && 'text.disabled'} noWrap>
              {readOnly}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'enabled',
      headerName: 'Enable',
      width: 80,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row, id } = params;
        const { name, enabled } = row;

        return (
          <Switch
            data-testid={`switch-${id}`} disabled={recordLoading.includes(row.name)} sx={{ margin: 0 }} size="small"
            defaultChecked={enabled.toLowerCase() === 'enabled'}
            checked={enabled.toLowerCase() === 'enabled'}
            onChange={() => toggleFileSystemStatus(name, enabled.toLowerCase() === 'enabled' ? 'disable' : 'enable')}
          />
        );
      },
    },
    {
      field: 'action',
      headerName: 'Action',
      width: 140,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row, id } = params;
        const { name, base, enabled } = row;

        return (
          <Box sx={{ display: 'flex', gap: '4px' }}>
            <Tooltip title="Edit">
              <IconButton data-testid={`edit-${id}`} size="small" color="success" disabled={enabled.toLowerCase() === 'disabled' || recordLoading.includes(row.name)} onClick={() => editFileSystemConfig(name)}>
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Remount">
              <IconButton data-testid={`refresh-${id}`} size="small" color="warning" disabled={enabled.toLowerCase() === 'disabled' || recordLoading.includes(row.name)} onClick={() => !recordLoading.includes(row.name) && setRemountWarningDialogOpen(name)}>
                <Eject />
              </IconButton>
            </Tooltip>

            <Tooltip title="Browse">
              <IconButton
                data-testid={`browse-${id}`}
                size="small"
                color="info"
                disabled={enabled.toLowerCase() === 'disabled'}
                onClick={() => {
                  if (!recordLoading.includes(row.name)) {
                    setOpenBrowserDialog(() => base);
                    setIsGuideOpen(false); setRowSelected([]); setRecentConfig({});
                  }
                }}
                sx={{
                  outline: (row?.name === recentConfig?.configName && isGuideOpen && !hideGuideOnParent) ? '' : '3px solid transparent',
                  animation: (row?.name === recentConfig?.configName && isGuideOpen && !hideGuideOnParent) ? 'flicker 0.8s infinite alternate' : '',
                  padding: (row?.name === recentConfig?.configName && isGuideOpen && !hideGuideOnParent) ? '2px 2px 2px 6px' : '4px'
                }}
              >
                <Browse sx={{ marginTop: '3px', ...(enabled.toLowerCase() === 'disabled' && { 'svg path': { fill: 'gray' } }) }} fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Delete">
              <IconButton data-testid={`delete-${id}`} size="small" color="error" onClick={() => { !recordLoading.includes(row.name) && handleOpenDeleteDialog(); !recordLoading.includes(row.name) && setSelectDeleteData(name); }}>
                <DeleteOutlined fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        );
      },
    },
  ];

  const steps = useMemo(() => [
    {
      step: 1,
      content: (
        <Box>
          <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
            Select the “config name” to get the list of the workspace names.
          </Typography>
        </Box>
      ),
    },
    {
      step: 2,
      content: (
        <Box>
          <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
            Click on the “Test and Browse Connection” button.
          </Typography>
        </Box>
      ),
    },
    {
      step: 3,
      content: (
        <Box>
          <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
            The folders are accessible and the connection is successful.
          </Typography>
        </Box>
      ),
    },
  ], [fileSystems]);

  // const temp = JSON.parse(localStorage.getItem('recentConfig'));

  // useEffect(() => {
  //   if (temp && !hideGuideOnParent) {
  //     setIsConfigAdded(true);
  //     setIsGuideOpen(true);
  //   } else {
  //     setIsConfigAdded(false);
  //   }
  // }, [fileSystems, temp, isGuideOpen, hideGuideOnParent]);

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
          // openStep={isTestDialogOpen ? 2 : 1}
              placement="top-end"
              handleClose={() => { setIsGuideOpen(false); setRecentConfig({}); setRowSelected([]); }}
              skipBtn
              confirmBtn
              showSteps
              onConfirm={() => { }}
              onSkip={() => { setHideGuideOnParent(true); }}
              popperSx={{
                zIndex: 1301
              }}
            />
            )}
          </Box>
        </Draggable>
        <GridFooterContainer sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <Tooltip title="Show JSON">
            <span>
              <IconButton size="medium" onClick={() => setShowJsonPayload('allData')} sx={{ ml: '12px' }}>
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
        header="File System Connectivity & Management"
        headerAction={(
          <>
            {
              fileSystems.length > 0
              && (

                <Button data-testid="fsDownloadLog" variant="outlined" size="small" startIcon={<Download />} sx={{ mx: 2 }} onClick={() => setIsDownloadLogDialogOpen(() => true)}>
                  Download Logs
                </Button>
              )
            }
          </>
        )}
        subHeader="This section will allow you to manage the current file-system mounts that are connected to the Data Manager."
      />

      <SdPageContainer sx={{ display: 'flex', flexDirection: 'row', padding: '0px', maxHeight: 'calc(100vh - 160px)', height: 'calc(100vh - 160px)', overflow: 'hidden' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', width: 'calc(100% - 275px)', p: '24px' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', pb: '12px' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button data-testid="addFS" startIcon={<Settings />} onClick={() => { setIsOpenAddEditDialog(() => true); setIsGuideOpen(false); setIsConfigAdded(false); localStorage.removeItem('recentConfig'); setRowSelected([]); }}>
                Add File System
              </Button>
              {
              fileSystems.length > 0
              && (
                <>
                  {/*
                  <Button data-testid="fsRemount" variant="outlined" style={{ border: '1px solid #D9822B' }} startIcon={<Eject style={{ fontSize: '24px', color: '#D9822B' }} />} onClick={() => setRemountWarningDialogOpen('all')}>
                    Remount All
                  </Button>
                   */}
                  <SdButtonGroup
                    data-testid="fsRemount"
                    variant="outlined"
                    label="Remount All"
                    style={{ border: '1px solid #D9822B' }}
                    color="#D9822B"
                    startIcon={<Eject style={{ fontSize: '24px', color: '#D9822B' }} />} onClick={() => setRemountWarningDialogOpen('all')}
                    handleJsonClick={() => setShowJsonPayload('RemountAll')}
                  />
                </>
              )
              }
            </Box>
            {/*
            {
              fileSystems.length > 0
              && (
                <>
                  <Button data-testid="fsRemount" variant="outlined" size="small" startIcon={<Sync />} onClick={() => refreshAllFileSystem()}>
                    Remount All
                  </Button>
                </>
              )
            }
            */}
            {/* <IconButton size="small" color="primary" onClick={() => { if (selectedClientMachine) { getFileSystems(); } }}>
              <Refresh />
            </IconButton> */}
            <Button size="small" color="primary" variant="outlined" startIcon={<Sync />} onClick={() => { if (selectedClientMachine) { getFileSystems(); } }}>
              Refresh
            </Button>
          </Box>

          <Box sx={{ height: '100%', width: '100%' }}>
            <SdTable
              dataTestId="fsTable"
              loading={isLoading}
              columns={columns}
              rows={fileSystems}
              headerColor={darkPrimary.dark}
              rowUniqFieldName="name"
              checkboxSelection={false}
              autoHeight={false}
              isRowSelectable={(params) => !recordLoading.includes(params.row.name)}
              onRowDoubleClick={(params: any) => {
                editFileSystemConfig(params?.row?.name);
              }}
              onRowClick={(params: GridRowParams<any>) => setMountedSharesFileSystem(() => params.row)}
              slots={{
                footer: CustomFooter
              }}
              onRowSelectionModelChange={(selection) => {
                setRowSelected(selection);
              }}
              rowSelectionModel={rowSelected}
            />
          </Box>
        </Box>

        <Box display="flex" flexDirection="column">
          <Box height="40%">
            <ClientMachineList parentComponent="fileSystem" clientMachine={clientMachinesList} setSelectedClientMachineDesc={setSelectedClientMachineDesc} />
          </Box>

          <Box height="60%">
            <MountedShares clientMachine={selectedClientMachine} fileSystem={mountedSharesFileSystem} reloadMountShare={reloadMountShare} />
          </Box>
        </Box>
      </SdPageContainer>

      {
        isOpenAddEditDialog && (
          <AddEditFileSystemDialog
            isOpen={isOpenAddEditDialog}
            clientMachine={selectedClientMachine}
            handleClose={addEditFileSystemDialogClose}
            editData={editData}
            fileNames={(editData && !Object?.keys(editData)?.length) ? fileSystems?.map((itm) => itm?.name?.toLowerCase()) : []}
            handleToastOpen={handleToastOpen}
            isGuideOpen={isGuideOpen}
            setIsGuideOpen={setIsGuideOpen}
            handleToastClose={handleToastClose}

          />
        )
      }
      {/* {
        !isOpenAddEditDialog && (
        <ConfirmationDialog
          message="No users assigned for selected file system. Go to Access Control?"
          onCancel={() => { handleCloseDialog(); }}
          onConfirm={() => {
            navigate('/dashboard/settings/access-control', { state: { from: 'File System' } });
            handleCloseDialog();
          }}
          open={openDialog}
          cancelText="Cancel"
          confirmText="Ok"
          cancelBtnColor="error"
          cancelVariant="contained"
          confirmBtncolor="success"
          confirmVariant="contained"
          title="Warning"
          variant="warning"
        />
        )
      } */}

      {
        isDownloadLogDialogOpen && (
          <DownloadLogs isOpen={isDownloadLogDialogOpen} handleClose={downloadLogsDialogClose} selectedMachine={selectedClientMachine} />
        )
      }

      {!!openBrowserDialog && (
      <FolderSelectSingle
        targetValue=""
        pathParts={openBrowserDialog.split('/')?.filter((e) => e)}
        clientMachine={selectedClientMachine}
        isShowTargetLocation={false}
        onSubmit={() => {
          setOpenBrowserDialog(() => '');
        }}
        isFileSystemConfig
        parent="fileSystem"
        open={Boolean(openBrowserDialog)}
        onClose={() => setOpenBrowserDialog(() => '')}
      />
      )}

      <ConfirmationDialog
        message="Are you sure you want to delete file system configuration ?"
        onCancel={handleCloseDeleteDialog}
        onConfirm={handleDelete}
        open={deleteDialogOpen}
        cancelText="No"
        confirmText="Yes"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Delete file system configuration"
        variant="error"
      />

      <ConfirmationDialog
        message={`This will remount all the shares under ${remountWarningDialogOpen === 'all' ? 'all File Systems' : remountWarningDialogOpen}. Are you sure you want to continue ?
        \\nNote: It will take about a minute to remount the shares.`}
        onCancel={() => setRemountWarningDialogOpen('')}
        onConfirm={() => {
          if (remountWarningDialogOpen === 'all') {
            refreshAllFileSystem();
          } else {
            refreshOneFileSystem(remountWarningDialogOpen);
          }
          setRemountWarningDialogOpen('');
        }}
        open={remountWarningDialogOpen?.length > 0}
        cancelText="No"
        confirmText="Yes"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title={`Remount ${remountWarningDialogOpen === 'all' ? 'all' : remountWarningDialogOpen} shares`}
        variant="warning"
      />

      {showJsonPyload?.length > 0 && (
      <SdShowJsonDialog
        open={showJsonPyload?.length > 0}
        handleClose={() => setShowJsonPayload('')}
        data={[
          ...(showJsonPyload === 'RemountAll'
            ? [{
              queryParams: {
                clientMachine: selectedClientMachine
              },
              swaggerLink: '/wildfly/postWildflyAutomountRefreshall',
              jsonHeader: 'Requested API Query Params',
              url: '/wildfly/autoMount/refreshAll'
            }]
            : [{
              queryParams: {
                clientMachine: selectedClientMachine
              },
              swaggerLink: '/wildfly/getWildflyClientAutomount',
              jsonHeader: 'Requested API Query Params',
              url: '/wildfly/client/autoMount'
            }]),
        ]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
