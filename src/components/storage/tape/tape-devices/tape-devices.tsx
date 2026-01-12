/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Typography, MenuItem, Button, Box, Tooltip } from '@mui/material';
import React, { useCallback, useEffect, useState, useMemo, useContext } from 'react';
import { StorageService } from 'src/api/storage-service';
import { SdSelect } from 'src/shared/components/sd-select';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridValueGetterParams, GridRowSelectionModel } from '@mui/x-data-grid-pro';
import { StatusBadge } from 'src/components/status-badge';
import MemoryIcon from '@mui/icons-material/Memory';
import { darkDisabled, darkPrimary } from 'src/colors';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import { CircularProgress, IconButton, Menu, Stack } from '@material-ui/core';
import { TableIcon } from 'src/icons/table';
import { GridIcon } from 'src/icons/grid';
import { FileUploadIcon } from 'src/icons/file-upload';
import useToast from 'src/hooks/use-toast';
import { ClientMachineList } from 'src/components/clients/client-machine-list';
import { useLocation } from 'react-router-dom';
import VerticalAlignBottomIcon from '@mui/icons-material/VerticalAlignBottom';
import { FileDuplicateIcon } from 'src/icons/file-duplicate';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import { usePopover } from 'src/hooks/use-popover';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { MountTapeIcon } from 'src/icons/mount-tape-icon';
import EjectIcon from '@mui/icons-material/Eject';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CachedIcon from '@mui/icons-material/Cached';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { DrivesIcon } from 'src/icons/drives-icon';
import { MigrateIcon } from 'src/icons/migrate-icon';
import { SdInput } from 'src/shared/components/sd-input';
import { Close, Search } from '@material-ui/icons';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { GetJsonIcon } from 'src/icons/get-json';
import { TapeSettingsDialog } from './format-tap-settings-dialog';
import { BoxStyle, BoxStyleSecond } from '../tape-styles';
import { DownloadLogs } from './download-logs';

let clearTimeoutId;
export const TapeDevices = () => {
  const navigatedFrom = localStorage.getItem('navigatedFrom');
  const [clientMachines, setClientMachines] = useState([]);
  const [selectedClientMachineDesc, setSelectedClientMachineDesc] = useState(localStorage.getItem('clientMachine') || '');
  const [isLoading, setIsLoading] = useState(true);
  const [tapeData, setTapeData] = useState<any>({
    loading: false,
    data: {}
  });
  const [clientsDetails, setClientsDetails] = useState<any>({
    loading: false,
    data: []
  });
  const [selectedDiviceID, setSelectedDiviceID] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>(clientsDetails);
  const [rowSelectionTapeSerial, setRowSelectionTapeSerial] = useState<GridRowSelectionModel>([tapeData]);
  const [selectedTapeSerial, setSelectedTapeSerial] = useState<any>({});
  const [selectedSlotData, setSelectedSlotData] = useState<any>({});
  const [parent, setParent] = useState('');
  const [isProcessRunning, setIsProcessRunning] = useState('');
  const [anchorRef, open, handleOpen, handleClose] = usePopover();
  const [anchorRefSlotAction, openSlotAction, handleOpenSlotAction, handleCloseSlotAction] = usePopover();
  const [activeSlotTableCaption, setActiveSlotTableCaption] = useState(false);
  const [isDriveOrderConfirmOpen, setDriveOrderConfirmOpen] = useState('');
  const [refreshId, setRefreshId] = useState('');
  const [consistency, setConsistency] = useState(false);
  const [tapeActiveProcess, setTapeActiveProcess] = useState([]);
  const [searchTapeSlot, setSearchTapeSlot] = useState('');
  const [displaySlotData, setDisplaySlotData] = useState([]);
  const [activeTapeDrive, setActiveTapeDrive] = useState([]);
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const [getMultiSelectedSlotData, setMultiSelectedSlotData] = useState([]);
  const [checkedValue, setCheckedValue] = useState([]);

  const getClientId = useCallback(
    () => clientMachines?.find((c) => c.clientdesc === selectedClientMachineDesc)?.clientid,
    [selectedClientMachineDesc, clientMachines],
  );

  const columnWidth = JSON.parse(localStorage.getItem('tapeColumnWidth')) || {};

  let counter = 0;

  const clientId = getClientId();

  useEffect(() => {
    if (navigatedFrom === 'quickStart') {
      setIsOpen(true);
      setParent('format');
    }
    localStorage.removeItem('navigatedFrom');
  }, [navigatedFrom]);

  const getTapeList = async () => {
    const filterTapes = {
      clientNameFilter: selectedClientMachineDesc || '',
      tapeGeneration: '',
      tapeArchiveInput: '',
      tapeFilterType: 'ALL',
      isShowVerifiedTapes: '',
      tapeFilterInput: '',
      isShowOnlineTapes: '',
      isShowImportedTapes: ''
    };
    try {
      const result = await StorageService.getTapeList(filterTapes);
      return result?.result;
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  const getClientMachine = useCallback(async () => {
    try {
      const result = await StorageService.getClientMachine();
      const machinesWithTapes = result?.filter((i) => i?.dnaltinstall === 'true' && i?.clienttype === 'EVO');
      const isSelectedMachineAvailable = machinesWithTapes?.some((i) => i?.clientdesc === localStorage.getItem('clientMachine'));
      setClientMachines(() => machinesWithTapes);
      setIsLoading(false);
      if (!localStorage.getItem('clientMachine') || !isSelectedMachineAvailable) {
        setSelectedClientMachineDesc(() => machinesWithTapes?.[0]?.clientdesc);
        if (machinesWithTapes?.[0]?.clientdesc) { localStorage.setItem('clientMachine', machinesWithTapes?.[0]?.clientdesc); }
      }
    } catch (error) {
      console.error(error);
      handleToastOpen({
        status: false,
        message: error?.data?.message,
        duration: 5000
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getTapeData = useCallback(async (autoLoaderId) => {
    setTapeData((prev) => ({ ...prev, loading: true }));
    try {
      const result = await StorageService.getTape(autoLoaderId, clientId);
      const getTapeDeviceList = await getTapeList();
      const updatedSlots = result?.result?.slots?.map((item1) => {
        const matchingItem = getTapeDeviceList?.find((item2) => item2?.serial === item1?.tapeSerial);
        return {
          ...item1, // Keep all properties from array1
          owner: matchingItem ? matchingItem?.owner : '',
          capacity: matchingItem ? matchingItem?.capacity : null
        };
      });
      setTapeData((prev) => ({ ...prev, data: { ...result?.result, slots: updatedSlots }, loading: false }));
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.data?.result,
        duration: 5000
      });
      setTapeData((prev) => ({ ...prev, data: [], loading: false }));
    } finally {
      setIsLoading(false);
    }
  }, [selectedClientMachineDesc, clientMachines, clientsDetails]);

  const getClientDetailsData = async () => {
    setClientsDetails((prev) => ({ ...prev, loading: true }));

    const result = await StorageService.getClientDetails(clientId);
    if (result?.message) {
      handleToastOpen({
        status: false,
        message: result?.message,
        duration: 5000
      });
      // setTapeData((prev) => ({ ...prev, loading: false, data: [] }));
      setClientsDetails((prev) => ({ ...prev, loading: false, data: [] }));
    } else if (result?.result[0].autoLoaderId) {
      const checkStatus = result?.result?.some((e) => e?.loadedTape === 'Tape changer busy');
      if (checkStatus) {
        setActiveSlotTableCaption(true);
      } else {
        setActiveSlotTableCaption(false);
      }
      setClientsDetails({ loading: false, data: result.result });
      setSelectedDiviceID(result?.result[0]?.deviceId);
    }
  };

  const getSelectedDeviceIdStatus = (name: string) => {
    const findStatus = selectedDiviceID !== '' && tapeData?.data?.drives?.find((i) => i?.deviceId?.includes(selectedDiviceID));
    if (name === 'load' && findStatus?.status === 'full') {
      return true;
    } if (name === 'load' && findStatus?.status === 'empty') {
      return false;
    } if (name === 'unload' && findStatus?.status === 'full') {
      return false;
    } if (name === 'unload' && findStatus?.status === 'empty') {
      return true;
    } if (name === 'unload' && selectedDiviceID === 'auto') {
      return true;
    }
    return false;
  };

  useEffect(() => {
    getClientMachine();
    return () => {
      setClientMachines(() => []);
    };
  }, []);

  const getCheckedValueLength = () => {
    const tapeSerials = tapeData?.data?.slots?.filter((item) => checkedValue.includes(item.slotId) && item?.tapeSerial !== '')?.map((item) => item?.tapeSerial);
    return tapeSerials?.length;
  };
  useEffect(() => {
    if (selectedClientMachineDesc && clientMachines?.length && clientId) {
      const currentAutoloaderDeviceId = clientMachines?.find((e) => e.clientdesc === selectedClientMachineDesc)?.autoloaderdeviceid;
      getClientDetailsData();
      setRefreshId(currentAutoloaderDeviceId);
      if (currentAutoloaderDeviceId !== 'SINGLE_TAPE_DEVICE') getTapeData(clientMachines?.find((e) => e.clientdesc === selectedClientMachineDesc)?.autoloaderdeviceid);
    }
  }, [selectedClientMachineDesc, clientMachines, clientId]);

  const handleChangeClientMachineDesc = (value) => {
    if (value !== selectedClientMachineDesc) {
      setSelectedClientMachineDesc(value);
      setSelectedDiviceID('');
    }
  };

  const tapeActions = async (url: string, target: string, processId = '', tapeSerial = tapeData?.data?.slots?.find((element) => element.slotId === rowSelectionTapeSerial[0])?.tapeSerial) => {
    const payload = {
      clientId,
      processId,
      ...((['checkLTFS', 'mountTape', 'unmountTape'].includes(target)) && {
        deviceId: rowSelectionModel[0],
        noMount: false,
        unloadTape: false,
      }),
      ...((['loadTape', 'unloadTape'].includes(target)) && {
        noMount: target === 'loadTape',
        unloadTape: target === 'unloadTape',
        tapeSerial,
        deviceId: selectedDiviceID
      }),
      ...((['moveToMail', 'moveToSlot'].includes(target)) && {
        tapeSerial: tapeData?.data?.slots?.filter((item) => checkedValue.includes(item.slotId) && item?.tapeSerial !== '')?.map((item) => item?.tapeSerial),
        archiveName: '',
        autoLoaderId: refreshId
      }),
      ...((['runDriveOrder'].includes(target)) && {
        clientGuid: clientMachines?.find((c) => c.clientdesc === selectedClientMachineDesc)?.clientguid
      }),
    };
    setActiveTapeDrive(!activeTapeDrive?.includes(payload?.deviceId) ? [...activeTapeDrive, payload?.deviceId] : activeTapeDrive);
    setTapeActiveProcess([...tapeActiveProcess, target]);
    handleClose();
    setDriveOrderConfirmOpen('');
    try {
      const result = await StorageService.tapeDevicesActions(payload, url);
      if (result?.result?.processId && result?.result?.processId !== '') {
        clearTimeoutId = setTimeout(async () => {
          await tapeActions(url, target, result?.result?.processId);
        }, 15000);
        if (counter === 0) {
          if (['loadTape', 'unloadTape', 'moveToMail', 'moveToSlot'].includes(target)) {
            getClientDetailsData();
            getTapeData(refreshId);
          } else {
            getClientDetailsData();
            if (target === 'runDriveOrder') {
              handleToastOpen({
                status: true,
                message: 'Drive order execution started',
                duration: 5000
              });
            }
          }
          counter++;
        }
      } else if (!result?.result?.processId && result?.success === '0') {
        handleToastOpen({
          status: result?.success !== '0',
          message: result?.message,
          duration: 5000
        });
        setIsProcessRunning('');
        setActiveTapeDrive(activeTapeDrive?.filter((e) => e !== payload?.deviceId));
        setTapeActiveProcess(tapeActiveProcess?.filter((e) => e !== target));
      } else {
        if (['loadTape', 'unloadTape', 'moveToMail', 'moveToSlot'].includes(target)) {
          getClientDetailsData();
          getTapeData(refreshId);
        } else {
          getClientDetailsData();
        }
        clearTimeout(clearTimeoutId);
        counter = 0;
        setTimeout(() => {
          handleToastOpen({
            status: result?.result?.exitCode === '0',
            message: result?.result?.details,
            duration: 5000
          });
          setIsProcessRunning('');
          setActiveTapeDrive(activeTapeDrive?.filter((e) => e !== payload?.deviceId));
          setTapeActiveProcess(tapeActiveProcess?.filter((e) => e !== target));
        }, 2000);
      }
    } catch (error) {
      console.error('error', error);
      handleToastOpen({
        status: false,
        message: error?.data?.message,
        duration: 5000
      });
      setIsProcessRunning('');
      setActiveTapeDrive(activeTapeDrive?.filter((e) => e !== payload?.deviceId));
      setTapeActiveProcess(tapeActiveProcess?.filter((e) => e !== target));
    }
  };

  const bulkLoadAction = async (processId = '', tapeSerial = tapeData?.data?.slots?.filter((element) => element.slotId === rowSelectionTapeSerial[0])?.map((e) => e?.tapeSerial)) => {
    const payload = {
      clientId,
      deviceId: 'auto',
      processId,
      tapeSerial,
      bulkLoadForWrite: true
    };
    handleClose();

    try {
      const result = await StorageService.tapeDevicesBulkLoad(payload);
      if (result.result.processId && result.result.processId !== '') {
        clearTimeoutId = setTimeout(async () => {
          await bulkLoadAction(result.result.processId);
        }, 15000);
        if (counter === 0) {
          getClientDetailsData();
          getTapeData(refreshId);
          counter++;
        }
      } else {
        getClientDetailsData();
        getTapeData(refreshId);
        clearTimeout(clearTimeoutId);
        counter = 0;
        setTimeout(() => {
          handleToastOpen({
            status: result?.result?.exitCode === '0',
            message: result?.result?.details,
            duration: 5000
          });
          setIsProcessRunning('');
          setTapeActiveProcess(tapeActiveProcess?.filter((e) => e !== 'loadAutoTape'));
        }, 2000);
      }
    } catch (error) {
      console.error('error', error);
      handleToastOpen({
        status: false,
        message: error?.data?.message,
        duration: 5000
      });
      setIsProcessRunning('');
      setTapeActiveProcess(tapeActiveProcess?.filter((e) => e !== 'loadAutoTape'));
    }
  };

  const handleDialog = (type: string) => {
    setIsOpen(true);
    setParent(type);
    handleClose();
  };

  const columns: GridColDef[] = [
    {
      field: 'status',
      headerName: '',
      minWidth: 80,
      width: 80,
      resizable: false,
      sortable: false,
      disableColumnMenu: true,
      renderCell: ({ row }: { row: any }) => (
        <Box sx={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <StatusBadge color={row.status === 'available' ? 'success.main' : 'error.light'} sx={{ marginLeft: '7px' }} />
          <DrivesIcon />
        </Box>
      )
    },
    { field: 'deviceId', headerName: 'Drive ID', width: columnWidth?.drives?.['Drive ID'] || 100, minWidth: 70, disableColumnMenu: true, renderCell: (params: GridValueGetterParams) => params.row.deviceId },
    {
      field: 'generation',
      headerName: 'Gen',
      minWidth: 70,
      width: columnWidth?.drives?.Gen || 80,
      renderCell: (params: GridValueGetterParams) => params.row?.generation,
    },
    {
      field: 'mountedTape',
      headerName: 'Mounted Tape',
      minWidth: 70,
      width: columnWidth?.drives?.['Mounted Tape'] || 130,
      renderCell: (params: GridValueGetterParams) => params?.row?.mountedTape
    },
    {
      field: 'loadedTape',
      headerName: 'Loaded Tape',
      minWidth: 70,
      width: columnWidth?.drives?.['Loaded Tape'] || 180,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { loadedTape } = row;
        return (
          <>
            {loadedTape?.length ? loadedTape : 'No tape found'}
          </>
        );
      },
    },
    // {
    //   field: 'spacer',
    //   headerName: '',
    //   width: 40,
    //   minWidth: 40,
    //   resizable: false,
    //   sortable: false,
    //   disableColumnMenu: true,
    //   headerClassName: 'spacer-column-header',
    //   renderCell: (params: GridValueGetterParams) => {
    //     const { row } = params;
    //     return (
    //       <>
    //         {activeTapeDrive?.includes(row.deviceId) && <CircularProgress size="20px" />}
    //       </>
    //     );
    //   }
    // },
    {
      field: 'latestActivity',
      headerName: 'Latest Activity',
      minWidth: 300,
      width: columnWidth?.drives?.['Latest Activity'] || 550,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { latestActivity, deviceId } = row;
        const element = <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{latestActivity}</p>;
        return (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            overflow: 'hidden'
          }}
          >
            {activeTapeDrive?.includes(deviceId) && <CircularProgress size="20px" sx={{ color: 'silver' }} />}
            {latestActivity.length > 10
              ? (
                <Tooltip title={latestActivity}>
                  {element}
                </Tooltip>
              ) : element}
          </div>
        );
      },
    },
    {
      field: 'supportedmedia',
      headerName: 'Supported Media',
      minWidth: 120,
      width: columnWidth?.drives?.['Supported Media'] || 160,
      renderCell: (params: GridValueGetterParams) => params.row.supportedmedia,
    },
    {
      field: 'harderwareModel',
      headerName: 'Hardware Model',
      minWidth: 120,
      width: columnWidth?.drives?.['Hardware Model'] || 160,
      renderCell: (params: GridValueGetterParams) => params.row.harderwareModel,
    }
  ];

  const slotColumns: GridColDef[] = [
    {
      field: 'slotId',
      headerName: 'Slot ID',
      width: columnWidth?.slots?.['Slot ID'] || 70,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => params.row.slotId,
    },
    {
      field: 'type',
      headerName: 'Type',
      width: columnWidth?.slots?.Type || 120,
      renderCell: (params: GridValueGetterParams) => params.row.type,
    },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 70,
      width: columnWidth?.slots?.Status || 100,
      renderCell: (params: GridValueGetterParams) => params.row.status,
    },
    {
      field: 'tapeGeneration',
      headerName: 'Gen',
      minWidth: 50,
      width: columnWidth?.slots?.Gen || 80,
      renderCell: (params: GridValueGetterParams) => params.row?.tapeGeneration,
    },
    {
      field: 'tapeSerial',
      headerName: 'Tape ID',
      // flex: 1,
      width: columnWidth?.slots?.['Tape ID'] || 100,
      renderCell: (params: GridValueGetterParams) => params.row.tapeSerial,
    },
    {
      field: 'capacity',
      headerName: 'Capacity',
      width: 150,
      renderCell: (params: GridValueGetterParams) => (params?.row?.capacity?.usedSpace ? params?.row?.capacity?.usedSpace : '')
    },
    {
      field: 'owner',
      headerName: 'Projects',
      width: 180,
      renderCell: (params: GridValueGetterParams) => params?.row?.owner,
    },
    {
      field: 'partOfSystem',
      headerName: 'Part of System',
      // flex: 1,
      width: columnWidth?.slots?.['Part of System'] || 120,
      renderCell: (params: GridValueGetterParams) => params.row.partOfSystem,
    },
    {
      field: 'activityStatus',
      headerName: 'Slot Activity Status',
      // flex: 1,
      width: columnWidth?.slots?.['Slot Activity Status'] || 200,
      renderCell: (params: GridValueGetterParams) => params.row?.activityStatus,
    },
  ];

  const driveActionOptions = [
    {
      label: 'LTFS Check',
      icon: <LocalHospitalIcon sx={{ color: rowSelectionModel.length ? '#ffffffb3' : 'disabled' }} />,
      action: () => setDriveOrderConfirmOpen('checkLTFS'),
      // action: () => { setIsProcessRunning('checkLTFS'); setTapeActiveProcess([...tapeActiveProcess, 'checkLTFS']); },
      disable: !rowSelectionModel?.length,
      showJsonTarget: 'checkLTFS',
    },
    {
      label: 'Format',
      icon: <AutoFixHighIcon sx={{ height: '22px', width: '24px', color: '#ffffffb3' }} />,
      action: () => handleDialog('format'),
      disable: false,
      showJsonTarget: ''
    },
    {
      label: 'Mount',
      icon: <MountTapeIcon sx={{ color: rowSelectionModel.length ? '#ffffffb3' : 'disabled' }} />,
      action: () => setDriveOrderConfirmOpen('mountTape'),
      // action: () => { setIsProcessRunning('mountTape'); setTapeActiveProcess([...tapeActiveProcess, 'mountTape']); },
      disable: !rowSelectionModel?.length,
      showJsonTarget: 'mountTape'
    },
    {
      label: 'Unmount',
      icon: <EjectIcon sx={{ color: rowSelectionModel.length ? '#ffffffb3' : 'disabled' }} />,
      action: () => setDriveOrderConfirmOpen('unmountTape'),
      // action: () => { setIsProcessRunning('unmountTape'); setTapeActiveProcess([...tapeActiveProcess, 'unmountTape']); },
      disable: !rowSelectionModel?.length,
      showJsonTarget: 'unmountTape'
    },
    {
      label: 'Duplicate',
      icon: <FileDuplicateIcon sx={{ 'svg path': { fill: refreshId === 'SINGLE_TAPE_DEVICE' ? 'grey' : '#ffffffb3' } }} />,
      action: () => handleDialog('duplicate'),
      // disable: refreshId === 'SINGLE_TAPE_DEVICE',
      disable: !clientsDetails?.data?.length || clientsDetails?.data?.length === 1,
      showJsonTarget: ''
    },
    {
      label: 'Import Tape',
      icon: <VerticalAlignBottomIcon sx={{ color: '#ffffffb3' }} />,
      action: () => handleDialog('import'),
      disable: false,
      showJsonTarget: ''
    },
    {
      label: 'Drive Order',
      icon: <FormatListNumberedIcon sx={{ color: refreshId === 'SINGLE_TAPE_DEVICE' ? 'disabled' : '#ffffffb3' }} />,
      action: () => setDriveOrderConfirmOpen('runDriveOrder'),
      disable: refreshId === 'SINGLE_TAPE_DEVICE',
      showJsonTarget: 'runDriveOrder'
    },
    {
      label: 'Verify',
      icon: <CheckCircleRoundedIcon sx={{ color: '#ffffffb3', display: 'flex', height: '21px', width: '26px' }} />,
      action: () => handleDialog('verify'),
      disable: false,
      showJsonTarget: ''
    },
    {
      label: 'Migrate to FS',
      icon: <MigrateIcon sx={{ color: '#ffffffb3', display: 'flex', mt: '5px', ml: '2px' }} />,
      action: () => handleDialog('migration'),
      disable: false,
      showJsonTarget: ''
    },
  ];

  const slotActionOptions = [
    {
      label: 'Load Media',
      icon: <GridIcon sx={{
        'svg path': {
          fill: selectedDiviceID !== '' && !selectedSlotData?.tapeSerial?.length ? darkDisabled?.contrast : '#7B61FF',
        },
      }}
      />,
      action: () => {
        if (selectedDiviceID === 'auto') {
          setIsProcessRunning('loadAutoTape');
          setTapeActiveProcess([...tapeActiveProcess, 'loadAutoTape']);
        } else {
          setIsProcessRunning('loadTape');
          setTapeActiveProcess([...tapeActiveProcess, 'loadTape']);
        }
      },
      disable: (selectedDiviceID !== '' && !selectedSlotData?.tapeSerial?.length),
      showJsonTarget: 'loadTape'
    },
    {
      label: 'Unload Media',
      icon: <FileUploadIcon sx={{
        'svg path': {
          fill: (getSelectedDeviceIdStatus('unload') || checkedValue?.length > 1) ? darkDisabled?.contrast : '#7B61FF',
        },
      }}
      />,
      action: () => { setIsProcessRunning('unloadTape'); setTapeActiveProcess([...tapeActiveProcess, 'unloadTape']); },
      disable: (getSelectedDeviceIdStatus('unload') || checkedValue?.length > 1),
      showJsonTarget: 'unloadTape'
    },
    {
      label: 'Move to Mail',
      icon: <MailOutlineIcon sx={{
        color: (!getCheckedValueLength()) ? darkDisabled?.contrast : '#7B61FF',
      }}
      />,
      action: () => { setIsProcessRunning('moveToMail'); setTapeActiveProcess([...tapeActiveProcess, 'moveToMail']); },
      disable: (!getCheckedValueLength()),
      showJsonTarget: 'moveToMail'
    },
    {
      label: 'Move to Slot',
      icon: <TableIcon
        viewBox="0 0 20 18" sx={{
          'svg path': {
            fill: (!getCheckedValueLength()) ? darkDisabled?.contrast : '#7B61FF',
          },
        }}
      />,
      action: () => { setIsProcessRunning('moveToSlot'); setTapeActiveProcess([...tapeActiveProcess, 'moveToSlot']); },
      disable: (!getCheckedValueLength()),
      showJsonTarget: 'moveToSlot'
    }
  ];

  const handleCloseDialog = () => {
    setIsOpen(false);
  };

  useEffect(() => {
    if (isProcessRunning?.length > 0) {
      if (isProcessRunning === 'loadAutoTape') {
        bulkLoadAction();
      } else {
        tapeActions((isProcessRunning === 'loadTape' ? 'mountTape' : (isProcessRunning === 'unloadTape' ? 'unmountTape' : isProcessRunning)), isProcessRunning);
      }
    }
    return () => {
      clearTimeout(clearTimeoutId);
    };
  }, [isProcessRunning]);

  useEffect(() => {
    (async () => {
      const temp = clientMachines?.find((e) => e.clientdesc === selectedClientMachineDesc)?.autoloaderdeviceid;
      if ((rowSelectionModel?.length || (temp === 'SINGLE_TAPE_DEVICE' ? false : selectedDiviceID)) && clientId) {
        try {
          const response = await StorageService.refreshTapeActions(parseInt(clientId, 10), rowSelectionModel[0] || selectedDiviceID);
          const mountDetails = response?.result?.dnaltman?.filter((e) => e?.verb === 'mounttape');
          const unmountDetails = response?.result?.dnaltman?.filter((e) => e?.verb === 'unmounttape');
          const ltfsDetails = response?.result?.dnaltman?.filter((e) => e?.verb === 'checkltfs');
          if (response?.result?.sdnaLock?.locked === 'true') {
            if (mountDetails?.length > 0 && selectedDiviceID !== 'auto' && mountDetails[0]?.tape?.length && mountDetails[0]?.noMount === 'true' && selectedDiviceID) {
              tapeActions('mountTape', 'loadTape', mountDetails[0]?.processId, mountDetails[0]?.tape);
            }
            if (mountDetails?.length > 0 && selectedDiviceID === 'auto' && mountDetails[0]?.tape?.length && mountDetails[0]?.noMount === 'true') {
              bulkLoadAction(mountDetails[0]?.processId, mountDetails[0]?.tape);
            }
            if (mountDetails?.length > 0 && !mountDetails[0]?.tape?.length && mountDetails[0]?.noMount === 'false' && rowSelectionModel?.length > 0) {
              tapeActions('mountTape', 'mountTape', mountDetails[0]?.processId);
            }
            if (unmountDetails?.length > 0 && unmountDetails[0]?.unload === 'true' && selectedDiviceID) {
              tapeActions('unmountTape', 'unloadTape', unmountDetails[0]?.processId, unmountDetails[0]?.tape);
            }
            if (unmountDetails?.length > 0 && unmountDetails[0]?.unload === 'false' && rowSelectionModel?.length > 0) {
              tapeActions('unmountTape', 'unmountTape', unmountDetails[0]?.processId);
            }
            if (ltfsDetails?.length > 0 && rowSelectionModel?.length > 0) {
              tapeActions('checkLTFS', 'checkLTFS', ltfsDetails[0]?.processId);
            }
          } else {
            setTapeActiveProcess([]);
          }
        } catch (e) {
          console.error(e);
        }
      }
    })();
    return () => {
      clearTimeout(clearTimeoutId);
    };
  }, [rowSelectionModel, selectedDiviceID, clientId, clientMachines, selectedClientMachineDesc]);

  const formateData = useMemo(() => ({
    clientId,
    clientMachine: selectedClientMachineDesc,
    deviceId: rowSelectionModel[0],
    isAutoLoader: selectedTapeSerial?.isAutoLoader,
    autoloaderdeviceid: clientMachines?.find((e) => e?.clientdesc === selectedClientMachineDesc)?.autoloaderdeviceid,
    generation: selectedTapeSerial?.generation,
    clientguid: clientMachines?.find((e) => e?.clientdesc === selectedClientMachineDesc)?.clientguid
  }), [clientsDetails, selectedClientMachineDesc, rowSelectionModel, clientId, selectedTapeSerial]);

  useEffect(() => {
    if (searchTapeSlot?.length > 0) {
      const searchedData = tapeData?.data?.slots?.filter((e) => {
        if (e?.tapeSerial?.toLowerCase()?.includes(searchTapeSlot?.toLowerCase())) {
          return e;
        } if (e?.tapeGeneration?.toLowerCase()?.includes(searchTapeSlot?.toLowerCase())) {
          return e;
        }
        return false;
      });
      setDisplaySlotData(searchedData);
    } else {
      setDisplaySlotData(tapeData?.data?.slots);
    }
  }, [searchTapeSlot, tapeData?.data?.slots]);

  const handleSlotsColumnResize = (newColumns) => {
    const headerName = newColumns?.colDef?.headerName;
    const existingData = JSON.parse(localStorage.getItem('tapeColumnWidth')) || {};

    // Merge existing data with new data
    const mergedData = {
      ...existingData,
      slots: {
        ...existingData?.slots,
        [headerName]: newColumns?.width
      }
    };

    // Update localStorage with the merged data
    localStorage.setItem('tapeColumnWidth', JSON.stringify(mergedData));
  };

  const handleDrivesColumnResize = (newColumns) => {
    const headerName = newColumns?.colDef?.headerName;
    const existingData = JSON.parse(localStorage.getItem('tapeColumnWidth')) || {};

    // Merge existing data with new data
    const mergedData = {
      ...existingData,
      drives: {
        ...existingData?.drives,
        [headerName]: newColumns?.width
      }
    };

    // Update localStorage with the merged data
    localStorage.setItem('tapeColumnWidth', JSON.stringify(mergedData));
  };

  const getWarningMsg = (type) => {
    let msg = '';
    if (type === 'runDriveOrder') {
      msg = 'Are you sure you want to scan the drive order. This may take several minutes?';
    }
    if (type === 'checkLTFS') {
      msg = 'Are you sure you want to perform LTFS check. This may take several minutes?';
    }
    if (type === 'mountTape') {
      msg = 'Are you sure you want to mount tape. This may take several minutes?';
    }
    if (type === 'unmountTape') {
      msg = 'Are you sure you want to unmount tape. This may take several minutes?';
    }
    return msg;
  };

  return (
    <>
      <Toast />
      <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
        <BoxStyle>
          <Box sx={{ width: '100%', height: '40%', display: 'flex', gap: '20px' }}>
            <Box sx={{ width: '100%', display: 'flex', gap: '20px', alignItems: 'center', flexDirection: 'column' }}>
              <Box sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '16px',
                justifyContent: 'space-between',
                width: '100%'
              }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Typography variant="h4" component="span">
                    Drives
                  </Typography>
                  <IconButton sx={{ p: 0 }} onClick={() => setShowJsonPayload('drive')}>
                    <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
                  </IconButton>
                </Box>
                <BoxStyleSecond>
                  <Button
                    color="primary"
                    onClick={handleOpen}
                    ref={anchorRef}
                    size="medium"
                    endIcon={<ArrowDropDownIcon />}
                    variant="outlined"
                    sx={{
                      backgroundColor: '#7B61FF',
                      borderRadius: '6px',
                      border: 'none',
                      width: '150px',
                      padding: '8px 10px',
                      color: '#FFFFFF',
                      display: 'flex',
                      justifyContent: 'center',
                      '&:hover': {
                        backgroundColor: '#7B61FF',
                        border: 'none',
                      },
                    }}
                  >
                    Drive Actions
                  </Button>
                  <Menu
                    anchorEl={anchorRef.current}
                    anchorOrigin={{
                      vertical: 'bottom',
                      horizontal: 'center'
                    }}
                    open={open}
                    onClose={handleClose}
                    transformOrigin={{
                      vertical: 'top',
                      horizontal: 'center'
                    }}
                  >
                    {
                      driveActionOptions?.map((e, i) => (
                        <MenuItem key={e?.label} value={e?.label} onClick={e?.action} disabled={e?.disable} sx={{ paddingTop: '2px', paddingBottom: '3px' }}>
                          <Box sx={{ marginRight: '10px', marginTop: '2px' }}>{e?.icon}</Box>
                          {/* <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                            {e?.label}
                            {e?.showJsonTarget && (
                            <IconButton size="small" onClick={(event) => { event.stopPropagation(); setShowJsonPayload(e?.showJsonTarget); }}>
                              <Info fontSize="small" color={e?.disable ? 'disabled' : 'primary'} />
                            </IconButton>
                            )}
                          </Box> */}
                          {e?.label}
                        </MenuItem>
                      ))
                    }
                  </Menu>
                  <Button size="medium" variant="outlined" onClick={() => setConsistency(true)}>Tape Consistency Logs</Button>
                  <Button size="medium" variant="outlined" startIcon={<CachedIcon color="primary" />} onClick={() => getClientDetailsData()}>Refresh</Button>
                </BoxStyleSecond>
              </Box>
              <Box sx={{ height: '100%', width: '100%', }}>
                <SdTable
                  columns={columns}
                  rows={clientsDetails?.data ? clientsDetails?.data : []}
                  headerColor={darkPrimary.dark}
                  rowUniqFieldName="deviceId"
                  loading={clientsDetails?.loading}
                  autoHeight={false}
                  checkboxSelection={false}
                  hideFooter
                  pagination={false}
                  getRowId={(row) => row.deviceId}
                  rowSelectionModel={rowSelectionModel}
                  onRowSelectionModelChange={(newRowSelectionModel) => {
                    if (clientsDetails?.data?.some((e) => rowSelectionModel?.includes(newRowSelectionModel[0]))) {
                      setRowSelectionModel([]);
                      setSelectedTapeSerial({});
                    } else {
                      const selectedRow = clientsDetails?.data?.find((i) => i?.deviceId === newRowSelectionModel[0]);
                      setRowSelectionModel(newRowSelectionModel);
                      setSelectedTapeSerial(selectedRow);
                    }
                  }}
                  onColumnResize={(newColumns) => handleDrivesColumnResize(newColumns)}
                />
              </Box>
            </Box>
          </Box>
          {
            refreshId !== 'SINGLE_TAPE_DEVICE'
            && (
              <Box sx={{ width: '100%', height: '60%', display: 'flex', gap: '20px' }}>
                <Box sx={{ width: '100%', display: 'flex', gap: '20px', alignItems: 'center', flexDirection: 'column' }}>
                  <Box sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '16px',
                    justifyContent: 'space-between',
                    width: '100%'
                  }}
                  >
                    <Box display="flex" gap="10px">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Typography variant="h4" component="span">
                          Slots
                        </Typography>
                        <IconButton sx={{ p: 0 }} onClick={() => setShowJsonPayload('slot')}>
                          <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
                        </IconButton>
                      </Box>
                    </Box>
                    <Box sx={{ width: 'calc(100% - 600px)', minWidth: '100px', maxWidth: '400px' }}>
                      <SdInput
                        variant="outlined"
                        placeholder="Search slot"
                        value={searchTapeSlot}
                        onChange={(e) => setSearchTapeSlot(e?.target?.value)}
                        InputProps={{
                          startAdornment: (
                            <IconButton size="small" sx={{ pr: 1, pl: 0 }}>
                              <Search sx={{ color: 'gray' }} />
                            </IconButton>
                          ),
                          endAdornment: (
                            <Box sx={{ display: 'flex' }}>
                              {searchTapeSlot?.length > 0 && (
                              <IconButton size="small" sx={{ p: 0 }} onClick={() => { setSearchTapeSlot(''); }}>
                                <Close sx={{ color: 'gray' }} />
                              </IconButton>
                              )}
                            </Box>
                          )
                        }}
                      />
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                        flexWrap: 'wrap'
                      }}
                    >
                      <Typography variant="subtitle2">Drive ID:</Typography>
                      <SdSelect
                        id="driveID"
                        name="driveID"
                        variant="outlined"
                        size="small"
                        onChange={(event) => {
                          setSelectedDiviceID(() => event?.target?.value?.toString());
                        }}
                        value={selectedDiviceID}
                        sx={{ maxWidth: '250px', width: '100%', minWidth: '140px' }}
                      >
                        {/* <MenuItem key="auto" value="auto">Auto</MenuItem> */}
                        {clientsDetails?.data?.map((item) => (
                          <MenuItem key={item?.deviceId} value={item?.deviceId}>
                            {item?.deviceId}
                          </MenuItem>
                        ))}
                      </SdSelect>

                      <Button
                        color="primary"
                        onClick={handleOpenSlotAction}
                        ref={anchorRefSlotAction}
                        size="medium"
                        endIcon={<ArrowDropDownIcon />}
                        variant="outlined"
                        sx={{
                          backgroundColor: '#7B61FF',
                          borderRadius: '6px',
                          border: 'none',
                          width: '130px',
                          padding: '8px 10px',
                          color: '#FFFFFF',
                          display: 'flex',
                          justifyContent: 'center',
                          '&:hover': {
                            backgroundColor: '#7B61FF',
                            border: 'none',
                          },
                        }}
                      >
                        Slot Actions
                      </Button>
                      <Menu
                        anchorEl={anchorRefSlotAction.current}
                        anchorOrigin={{
                          vertical: 'bottom',
                          horizontal: 'center'
                        }}
                        open={openSlotAction}
                        onClose={handleCloseSlotAction}
                        transformOrigin={{
                          vertical: 'top',
                          horizontal: 'center'
                        }}
                      >
                        {
                      slotActionOptions?.map((e, i) => (
                        <MenuItem key={e?.label} value={e?.label} onClick={e?.action} disabled={e?.disable} sx={{ paddingTop: '2px', paddingBottom: '3px' }}>
                          <Box sx={{ marginRight: '10px', marginTop: '2px' }}>{e?.icon}</Box>
                          {/* <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                            {e?.label}
                            {e?.showJsonTarget && (
                            <IconButton size="small" onClick={(event) => { event.stopPropagation(); setShowJsonPayload(e?.showJsonTarget); }}>
                              <Info fontSize="small" color={e?.disable ? 'disabled' : 'primary'} />
                            </IconButton>
                            )}
                          </Box> */}
                          {e?.label}
                        </MenuItem>
                      ))
                    }
                      </Menu>
                      <Button size="medium" variant="outlined" startIcon={<CachedIcon color="primary" />} onClick={() => getTapeData(refreshId)}>Refresh</Button>
                    </Box>

                  </Box>
                  <Box sx={{ height: '100%', width: '100%' }}>
                    <SdTable
                      columns={slotColumns}
                      // rows={tapeData?.data?.slots}
                      rows={displaySlotData}
                      headerColor={darkPrimary.dark}
                      hideFooter
                      pagination={false}
                      loading={tapeData?.loading}
                      rowUniqFieldName="slotId"
                      autoHeight={false}
                      checkboxSelection
                      getRowId={(row) => row.slotId}
                      rowSelectionModel={checkedValue}
                      onRowSelectionModelChange={(newRowSelectionModel) => {
                        setCheckedValue(newRowSelectionModel);
                        const data = tapeData?.data?.slots?.filter((item) => newRowSelectionModel?.includes(item.slotId));
                        setMultiSelectedSlotData([...data]);
                        if (tapeData?.data?.slots?.some((e) => rowSelectionTapeSerial?.includes(newRowSelectionModel[0]))) {
                          setRowSelectionTapeSerial([]);
                          setSelectedSlotData({});
                        } else {
                          const selectedRow = tapeData?.data?.slots?.find((i) => i?.slotId === newRowSelectionModel[0]);
                          setRowSelectionTapeSerial(newRowSelectionModel);
                          setSelectedSlotData(selectedRow);
                        }
                      }}
                      slots={{
                        noRowsOverlay: () => (
                          <Stack height="100%" alignItems="center" justifyContent="center">
                            {activeSlotTableCaption ? 'Tape changer busy' : 'No rows'}
                          </Stack>
                        ),
                      }}
                      onColumnResize={(newColumns) => handleSlotsColumnResize(newColumns)}
                    />
                  </Box>
                </Box>
              </Box>
            )
          }
        </BoxStyle>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '5px', height: '100%' }}>
          <ClientMachineList clientMachine={clientMachines} isLoading={isLoading} setSelectedClientMachineDesc={handleChangeClientMachineDesc} selectedClientMachineDesc={selectedClientMachineDesc} parentComponent="tapeDevices" />

        </Box>
        {
          isOpen && <TapeSettingsDialog parentComponent={parent} isOpen={isOpen} handleClose={handleCloseDialog} data={formateData} handleToastOpen={handleToastOpen} navigatedFrom={navigatedFrom} clientMachineList={clientMachines} />
        }
      </Box>

      <ConfirmationDialog
        message={getWarningMsg(isDriveOrderConfirmOpen)}
        onCancel={() => setDriveOrderConfirmOpen('')}
        onConfirm={() => {
          setIsProcessRunning(isDriveOrderConfirmOpen);
          setTapeActiveProcess([...tapeActiveProcess, isDriveOrderConfirmOpen]);
        }}
        open={!!isDriveOrderConfirmOpen?.length}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
      {
        consistency
        && (
          <DownloadLogs
            open={consistency}
            handleClose={() => setConsistency(false)}
            parent="tapeConsistencyLogs"
          />
        )
      }

      {showJsonPyload?.length > 0 && (
      <SdShowJsonDialog
        open={showJsonPyload?.length > 0}
        handleClose={() => setShowJsonPayload('')}
        data={[
          // { jsonData: {
          //   clientId,
          //   processId: '',
          //   ...((['checkLTFS', 'mountTape', 'unmountTape'].includes(showJsonPyload)) && {
          //     deviceId: rowSelectionModel[0],
          //     noMount: false,
          //     unloadTape: false,
          //   }),
          //   ...((['loadTape', 'unloadTape'].includes(showJsonPyload)) && {
          //     noMount: showJsonPyload === 'loadTape',
          //     unloadTape: showJsonPyload === 'unloadTape',
          //     tapeSerial: tapeData?.data?.slots?.find((element) => element.slotId === rowSelectionTapeSerial[0])?.tapeSerial,
          //     deviceId: selectedDiviceID
          //   }),
          //   ...((['moveToMail', 'moveToSlot'].includes(showJsonPyload)) && {
          //     tapeSerial: tapeData?.data?.slots?.find((element) => element.slotId === rowSelectionTapeSerial[0])?.tapeSerial,
          //     archiveName: '',
          //     autoLoaderId: refreshId
          //   }),
          //   ...((['runDriveOrder'].includes(showJsonPyload)) && {
          //     clientGuid: clientMachines?.find((c) => c.clientdesc === selectedClientMachineDesc)?.clientguid
          //   }),
          // },
          // url: `/wildfly/clientTapeDevice/${showJsonPyload === 'loadTape' ? 'mountTape' : (showJsonPyload === 'unloadTape' ? 'unmountTape' : showJsonPyload)}`
          // },
          {
            url: showJsonPyload === 'drive' ? '/wildfly/clientTapeDevice/details' : '/wildfly/clientTapeDevice/autoLoader/load',
            queryParams: showJsonPyload === 'drive' ? { clientId: clientId || '' } : { clientId: clientId || '', autoLoaderId: refreshId },
            swaggerLink: showJsonPyload === 'drive' && '/wildfly/getWildflyClienttapedeviceDetails'
          }
        ]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
