/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-useless-catch */
/* eslint-disable @typescript-eslint/no-unused-vars */
// eslint-disable no-useless-catch
// eslint-disable @typescript-eslint/no-unused-vars
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  FormGroup,
  IconButton,
  LinearProgress,
  ListItem,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Typography,
  linearProgressClasses,
  styled,
} from '@material-ui/core';
import { useState, useEffect, useMemo, useCallback, useContext } from 'react';
import { SdInput } from 'src/shared/components/sd-input';
import DataUsageIcon from '@mui/icons-material/DataUsage';
import { useFormik } from 'formik';
import { CustomYup } from 'src/shared/utils/custom-yup';
import * as yup from 'yup';
import { StorageService } from 'src/api/storage-service';
import { clientApi } from 'src/api/client';
import { SdSelect } from 'src/shared/components/sd-select';
import StopIcon from '@mui/icons-material/Stop';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { darkBackground, darkError, darkPrimary, darkSuccess } from 'src/colors';
import { TapeIcon } from 'src/icons/tape-icon';
import { projectApi } from 'src/api/project';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { AddCircleOutline, ArrowDownwardRounded, ArrowUpwardRounded, RemoveCircleOutline } from '@material-ui/icons';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import DraggableBrowser from 'src/shared/utils/dragabbleBrowser';
import CloseIcon from '@mui/icons-material/Close';
import { useMounted } from 'src/hooks/use-mounted';
import { FolderSelectSingle } from 'src/components/misc/folder-select-single';
import axios from 'axios';
import { AutocompleteField } from 'src/components/autocomplete-field';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { ViewFormatLogDialog } from './view-format-log-dialog';
import { DownloadLogs } from './download-logs';
import { AutoVerify } from './auto-verify';

interface TapeSettingsDialogProps {
  isOpen: boolean;
  handleClose?: (result?: any) => void;
  data?: any;
  handleToastOpen?: (data: any) => void;
  navigatedFrom?: string
  clientMachineList?: any,
  parentComponent?: string
}

type StatusType = '' | 'success' | 'error' | 'warning';

const formatTypeArr = [
  { name: 'Normal - Standard LTFS Format with Compression', value: 'NORMAL' },
  {
    name: 'Discovery - Delivery tape that meets Discovery Channel’s specification ',
    value: 'DISCOVERY',
  },
];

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

export const TapeSettingsDialog = (props: TapeSettingsDialogProps) => {
  const { isOpen, handleClose, data, handleToastOpen, navigatedFrom, clientMachineList, parentComponent } = props;
  const mounted = useMounted();
  const [selectedTapeSerials, setSelectedTapeSerials] = useState([]);
  const [selectedTargetTapeSerials, setSelectedTargetTapeSerials] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [allChecked, setAllChecked] = useState(false);
  // const [clientMachineList, setClientMachineList] = useState([]);
  const [deviceIds, setDeviceIds] = useState(navigatedFrom === 'quickStart' ? [] : (data?.deviceId ? [data?.deviceId] : []));
  const [isDisable, setIsDisable] = useState(false);
  const [tapesDetail, setTapesDetail] = useState<any>({});
  const [projects, setProjects] = useState<any>([]);
  const [isProjectsLoading, setProjectsLoading] = useState(false);
  const [warning, setWarning] = useState(false);
  const [parent, setParent] = useState('');
  const [maxLengthSerials, setMaxLengthSerials] = useState([]);
  const [openDownloadLogDialog, setOpenDownloadLogDialog] = useState(false);
  const [openAutoVerify, setOpenAutoVerify] = useState(false);
  const [progressStatus, setProgressStatus] = useState<{
    count: string;
    message: string;
    status: StatusType;
  }>({
    count: '0',
    message: '',
    status: '' // Default to empty string
  });
  const [isTapeProcessRunning, setTapeProcessRunning] = useState('');
  const [isWarningForTapeSerial, setWarningForTapeSerial] = useState(false);

  const [activeProcess, setActiveProcess] = useState([]);
  const [openBrowserDialog, setOpenBrowserDialog] = useState(false);
  const [cancelToken, setCancelToken] = useState(null);
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const [jsonDialogProcessId, setJsonDialogProcessId] = useState('');

  const handleDialogClose = () => {
    setIsDialogOpen(false);
  };

  const handleCloseVerify = () => {
    setOpenAutoVerify(false);
  };

  const formik = useFormik({
    initialValues: {
      clientMachine: data?.clientMachine || '',
      deviceId: data?.deviceId || deviceIds[0] || 'No device',
      isAutoLoader: data?.isAutoLoader || 'yes',
      tapeSerial: [],
      targetTapeSerial: [],
      forceFormat: false,
      clearCatalogs: false,
      formatType: 'NORMAL',
      autoLoaderId: data?.autoloaderdeviceid || '',
      archiveType: '',
      targetdeviceId: '',
      terms: false,
      importedCatalogs: false,
      removeCatalogVerify: false,
      produceMhlManifests: false,
      isLabelInclude: false,
      verifyLevel: '1',
      generation: data?.generation,
      diskLocation: ''
    },
    validationSchema: yup.object().shape({
      clientMachine: CustomYup?.stringReq,
      tapeSerial: CustomYup?.arrayReq,
      deviceId: parentComponent === 'duplicate' ? CustomYup?.stringReq : CustomYup?.string,
      targetTapeSerial: parentComponent === 'duplicate' ? CustomYup?.arrayReq : CustomYup?.array,
      formatType: (parentComponent === 'format') ? CustomYup?.stringReq : CustomYup?.string,
      archiveType: parentComponent === 'import' ? CustomYup?.stringReq : CustomYup?.string,
      diskLocation: parentComponent === 'migration' ? CustomYup?.stringReq : CustomYup?.string
    }),
    enableReinitialize: true,
    onSubmit: async (values, helpers) => {

    },
  });

  const tapeProgress = async (progressId, progressType) => {
    const newCancelToken = axios.CancelToken.source();
    setCancelToken(newCancelToken);
    const payload = {
      clientId: parseInt(data?.clientId, 10),
      progressId,
      progressType
    };
    try {
      const result = await StorageService.tapeActionsProgress(payload, { cancelToken: newCancelToken.token });
      setProgressStatus({
        count: result?.result?.progress,
        message: (result?.result?.description1?.length || result?.result?.description2?.length) ? `${result?.result?.description1?.trim()} ${result?.result?.description2?.trim()}` : `Starting tape ${parentComponent}...`,
        status: ''
      });
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  };

  const bulkFormatAPI = async (processId, tapeSerial) => {
    const newCancelToken = axios.CancelToken.source();
    setCancelToken(newCancelToken);
    const payload = {
      clientId: parseInt(data?.clientId, 10),
      deviceId: formik?.values?.deviceId,
      tapeSerial,
      forceFormat: formik?.values?.forceFormat,
      clearCatalogs: formik?.values?.clearCatalogs,
      isAutoLoader: formik?.values?.isAutoLoader,
      formatType: formik?.values?.formatType,
      volumeName: '',
      processId
    };
    try {
      const result = await StorageService.bulkFormatTapSetting(payload, { cancelToken: newCancelToken.token });
      setJsonDialogProcessId(result?.result?.processId ? result?.result?.processId : '');
      if (result?.result?.processId && result?.result?.processId !== '') {
        const response = await tapeProgress(result?.result?.processId, 'FORMAT');
      } else {
        setProgressStatus({
          count: '',
          message: result?.result?.details,
          status: result?.result?.exitCode === '0' ? 'success' : 'error'
        });
        setTapeProcessRunning('');
        setActiveProcess(activeProcess?.filter((e) => e !== parentComponent));
      }
      return result;
    } catch (error) {
      throw error;
    }
  };
  let clearTimeoutId;

  const startTapeFormatSubmit = async (processId = '', tapeSerial = formik?.values?.tapeSerial) => {
    setActiveProcess([...activeProcess, parentComponent]);
    try {
      const result = await bulkFormatAPI(processId, tapeSerial);
      clearTimeout(clearTimeoutId);
      if (result?.result?.processId && result?.result?.processId !== '') {
        clearTimeoutId = setTimeout(async () => {
          await startTapeFormatSubmit(result?.result?.processId, tapeSerial);
        }, 15000);
      } else if (result?.success === '0' && !result?.result?.processId && result?.message?.length > 0) {
        clearTimeout(clearTimeoutId);
        setProgressStatus({
          count: '',
          message: result?.message,
          status: result?.success === '1' ? 'success' : 'error'
        });
        if (isOpen) {
          handleToastOpen({
            status: result?.success !== '0',
            message: result?.message,
            duration: 5000
          });
        }
      } else {
        clearTimeout(clearTimeoutId);
        setProgressStatus({
          count: '',
          message: result?.result?.details,
          status: result?.result?.exitCode === '0' ? 'success' : 'error'
        });
      }
    } catch (error) {
      clearTimeout(clearTimeoutId);
      setProgressStatus({
        count: '0',
        message: error?.data?.message,
        status: 'error'
      });
      setTapeProcessRunning('');
      setActiveProcess(activeProcess?.filter((e) => e !== parentComponent));
    }
    return (() => clearTimeout(clearTimeoutId));
  };

  const tapeCompletionCheck = async (processId = '', tapeSerial, type, completionType) => {
    const newCancelToken = axios.CancelToken.source();
    setCancelToken(newCancelToken);
    const payload = {
      clientId: parseInt(data?.clientId, 10),
      deviceId: formik?.values?.deviceId,
      tapeSerial,
      processId,
      ...((type === 'import') && {
        importExtractMetadata: false,
        importArchiveName: parentComponent === 'migration' ? 'SDNAMIGRATETODISK' : formik?.values?.archiveType,
        checkMd5: false,
        isImportToDisk: parentComponent === 'migration',
        importToDiskPath: formik?.values?.diskLocation,
        // importIncludeLabel: formik?.values?.importedCatalogs,
        importMigratePoolName: '',
        importMigratePoolPath: '',
        isAutoLoader: formik?.values?.isAutoLoader,
        isLabelInclude: parentComponent === 'import' ? formik?.values?.importedCatalogs : formik?.values?.isLabelInclude
      }),
      ...((type === 'duplicate') && {
        targetDeviceId: formik?.values?.targetdeviceId === 'No device' ? '' : formik?.values?.targetdeviceId,
        targetTapeSerial: formik?.values?.targetTapeSerial?.toString(),
        markDuplicateOnly: false,
        requestByUser: ''
      }),
      ...((type === 'verify') && {
        verifyLevel: +formik?.values?.verifyLevel,
        autoClean: false,
        autoRepair: formik?.values?.removeCatalogVerify,
        createLinks: false,
        extractMeta: false,
        produceMhlManifests: formik?.values?.produceMhlManifests
      })
    };
    try {
      const result = await StorageService.tapeSetting(payload, type, { cancelToken: newCancelToken.token });
      setJsonDialogProcessId(result?.result?.processId ? result?.result?.processId : '');
      if (result?.result?.processId && result?.result?.processId !== '') {
        const response = await tapeProgress(result?.result?.processId, completionType);
      } else {
        // setProgressStatus({
        //   count: '',
        //   message: result?.result?.details,
        //   status: result?.result?.exitCode === '0' ? 'success' : 'error'
        // });
        setTapeProcessRunning('');
        setActiveProcess(activeProcess?.filter((e) => e !== parentComponent));
      }
      return result;
    } catch (error) {
      throw error;
    }
  };

  const startTapeSetting = async (type, completionType, processId = '', tapeSerial = formik?.values?.tapeSerial?.toString()) => {
    // let clearTimeoutId;
    setActiveProcess([...activeProcess, parentComponent]);
    try {
      const result = await tapeCompletionCheck(processId, tapeSerial, type === 'migration' ? 'import' : type, completionType);
      clearTimeout(clearTimeoutId);
      if (result?.result?.processId && result?.result?.processId !== '') {
        clearTimeoutId = setTimeout(async () => {
          await startTapeSetting(type, completionType, result?.result?.processId, tapeSerial);
        }, 15000);
      } else if (result?.success === '0' && !result?.result?.processId && result?.message?.length > 0) {
        clearTimeout(clearTimeoutId);
        setProgressStatus({
          count: '',
          message: result?.message,
          status: result?.success === '1' ? 'success' : 'error'
        });
        if (isOpen) {
          handleToastOpen({
            status: result?.success !== '0',
            message: result?.message,
            duration: 5000
          });
        }
      } else {
        clearTimeout(clearTimeoutId);
        setProgressStatus({
          count: '',
          message: result?.result?.details,
          status: result?.result?.exitCode === '0' ? 'success' : 'error'
        });
      }
    } catch (error) {
      clearTimeout(clearTimeoutId);
      setProgressStatus({
        count: '0',
        message: error?.data?.message,
        status: 'error'
      });
      setTapeProcessRunning('');
      setActiveProcess(activeProcess?.filter((e) => e !== parentComponent));
    }
    return (() => clearTimeout(clearTimeoutId));
  };

  const stopTapeRunningProcess = async (progressType) => {
    const payload = {
      progressType,
      clientId: parseInt(data?.clientId, 10),
      deviceId: formik?.values?.deviceId,
      ...(['DUPLICATE', 'MIGRATION']?.includes(progressType) && {
        targetDeviceId: formik?.values?.targetdeviceId
      })
    };
    try {
      const result = await StorageService.stopTapeActions(payload);
      handleToastOpen({
        status: result?.success === '1',
        message: result?.message,
      });
      if (result?.success === '1') {
        clearTimeout(clearTimeoutId);
        setProgressStatus({
          count: '',
          message: result?.message,
          status: result?.success === '1' ? 'success' : 'error'
        });
        setTapeProcessRunning('');
        setActiveProcess(activeProcess?.filter((e) => e !== parentComponent));
      }
    } catch (e) {
      console.error(e);
      handleToastOpen({
        status: false,
        message: e?.data?.message,
      });
    }
  };

  useEffect(() => {
    if (isTapeProcessRunning?.length > 0) {
      if (isTapeProcessRunning?.includes('format') && parentComponent === 'format') {
        setProgressStatus({
          count: '0',
          message: `Starting tape ${parentComponent}...`,
          status: ''
        });
        startTapeFormatSubmit();
      } else if (['import', 'duplicate', 'verify', 'migration'].includes(parentComponent) && isTapeProcessRunning?.includes(parentComponent)) {
        setProgressStatus({
          count: '0',
          message: `Starting tape ${parentComponent}...`,
          status: ''
        });
        startTapeSetting(parentComponent?.toLowerCase(), parentComponent?.toUpperCase());
      }
    }
    return () => {
      clearTimeout(clearTimeoutId);
    };
  }, [isTapeProcessRunning]);

  useEffect(() => {
    (async () => {
      if (formik?.values?.deviceId && formik?.values?.deviceId !== 'No device') {
        try {
          const response = await StorageService.refreshTapeActions(parseInt(data?.clientId, 10), formik?.values?.deviceId);
          if (response?.result?.sdnaLock?.locked === 'true') {
            const formatDetail = response?.result?.dnaltman?.filter((e) => e?.verb === 'bulkformat');
            const verifyDetail = response?.result?.dnaltman?.filter((e) => e?.verb === 'validatetape');
            const duplicateDetail = response?.result?.dnaltman?.filter((e) => e?.verb === 'duplicatetape');
            const importDetail = response?.result?.dnaltman?.filter((e) => e?.verb === 'importtape');
            const migrationDetail = response?.result?.dnaltman?.filter((e) => e?.verb === 'migratetape');
            // const checkForProcess =
            if (formatDetail?.length > 0 && parentComponent === 'format') {
              formik.setFieldValue('tapeSerial', formatDetail[0]?.tape?.split(','));
              startTapeFormatSubmit(formatDetail[0]?.processId, formatDetail[0]?.tape?.split(','));
            } else if (verifyDetail?.length > 0 && parentComponent === 'verify') {
              formik.setFieldValue('tapeSerial', verifyDetail[0]?.tape?.split(','));
              startTapeSetting(parentComponent?.toLowerCase(), parentComponent?.toUpperCase(), verifyDetail[0]?.processId, verifyDetail[0]?.tape);
            } else if (duplicateDetail?.length > 0 && parentComponent === 'duplicate') {
              formik.setFieldValue('tapeSerial', duplicateDetail[0]?.tape?.split(','));
              startTapeSetting(parentComponent?.toLowerCase(), parentComponent?.toUpperCase(), duplicateDetail[0]?.processId, duplicateDetail[0]?.tape);
            } else if (importDetail?.length > 0 && ((parentComponent === 'import' && response?.result?.sdnaLock?.description?.includes('Importing')) || (parentComponent === 'migration' && response?.result?.sdnaLock?.description?.includes('Migrating')))) {
              formik.setFieldValue('tapeSerial', importDetail[0]?.tape?.split(','));
              startTapeSetting(parentComponent?.toLowerCase(), parentComponent?.toUpperCase(), importDetail[0]?.processId, importDetail[0]?.tape);
            }
          } else {
            setActiveProcess(activeProcess?.filter((e) => e !== parentComponent));
          }
        } catch (e) {
          console.error(e);
        }
      }
    })();
    return () => {
      clearTimeout(clearTimeoutId);
    };
  }, [formik?.values?.deviceId]);

  useEffect(() => {
    // if (navigatedFrom === 'quickStart') {
    if (formik.values.clientMachine && data?.clientId) {
      (async () => {
        formik.setFieldValue('deviceId', null);
        try {
          const result = await StorageService.getClientDetails(data?.clientId);
          if (result?.success === '1') {
            setTapesDetail(result?.result);
            const devices = result?.result.map((itm) => itm.deviceId);
            setDeviceIds(devices);
            formik.setFieldValue('deviceId', data?.deviceId ? data?.deviceId : devices[0]);
            // formik.setFieldValue('autoLoaderId', result?.result[0]?.autoLoaderId);
            formik.setFieldValue('isAutoLoader', result?.result[0]?.isAutoLoader);
            formik.setFieldValue('generation', result?.result[0]?.generation);
            setIsDisable(false);
          }
          if (result?.message) {
            setIsDisable(true);
            formik.setFieldValue('deviceId', 'No device');
            handleToastOpen({
              status: false,
              message: result.message
            });
          }
        } catch (err) {
          formik.setFieldValue('deviceId', 'No device');
          handleToastOpen({
            status: false,
            message: err
          });
        }
      })();
    }
    // }
  }, [formik.values.clientMachine, data?.clientId]);

  const handleFormattedDialogSubmit = (tapeSerialData) => {
    if (parent === 'right') {
      formik.setFieldValue('targetTapeSerial', tapeSerialData);
    } else {
      formik.setFieldValue('tapeSerial', tapeSerialData);
    }
    handleDialogClose();
  };

  const handleTapeSerial = (tapeSerialData) => {
    if (parentComponent !== 'duplicate') {
      if (selectedTapeSerials.find((item) => item === tapeSerialData)) {
        setSelectedTapeSerials((prev) => (prev.filter((item) => item !== tapeSerialData)));
      } else {
        setSelectedTapeSerials((prev) => ([...prev, tapeSerialData]));
      }
    } else if (parentComponent === 'duplicate' && selectedTapeSerials?.includes(tapeSerialData)) {
      setSelectedTapeSerials([]);
    } else if (parentComponent === 'duplicate' && !selectedTapeSerials?.includes(tapeSerialData)) {
      setSelectedTapeSerials([tapeSerialData]);
    }
  };

  const handleSelectedRemove = (tapSerials) => {
    const result = formik.values.tapeSerial.filter((item) => !tapSerials.includes(item));
    formik.setFieldValue('tapeSerial', result);
    setSelectedTapeSerials([]);
  };

  const handleRemoveInDuplicate = (tapSerial, type) => {
    const longArray = type === 'right' ? formik?.values?.targetTapeSerial : formik?.values?.tapeSerial;
    const shortArray = type === 'right' ? [...formik?.values?.tapeSerial] : [...formik?.values?.targetTapeSerial];

    const deletedItemIndex = longArray?.findIndex((item) => item === tapSerial);
    longArray?.splice(deletedItemIndex, 1);
    if (shortArray[deletedItemIndex]) { shortArray?.splice(deletedItemIndex, 1); }
    if (type === 'right') {
      formik.setFieldValue('targetTapeSerial', longArray);
      formik.setFieldValue('tapeSerial', shortArray);
    } else {
      formik.setFieldValue('targetTapeSerial', shortArray);
      formik.setFieldValue('tapeSerial', longArray);
    }

    setSelectedTapeSerials([]);
  };

  const handleUpArrow = (position: any) => {
    const updatedList = position === 'right' ? [...formik?.values?.targetTapeSerial] : [...formik?.values?.tapeSerial];
    if (position === 'right') {
      const currIndex = updatedList?.findIndex((i) => i === selectedTargetTapeSerials[0]);
      const prevIndex = currIndex > 0 ? currIndex - 1 : 0;
      updatedList?.splice(currIndex, 1, formik?.values?.targetTapeSerial[currIndex - 1]);
      updatedList?.splice(prevIndex, 1, formik?.values?.targetTapeSerial[currIndex]);
      formik?.setFieldValue('targetTapeSerial', updatedList);
    } else {
      const currIndex = updatedList?.findIndex((i) => i === selectedTapeSerials[0]);
      const prevIndex = currIndex > 0 ? currIndex - 1 : 0;
      updatedList?.splice(currIndex, 1, formik?.values?.tapeSerial[currIndex - 1]);
      updatedList?.splice(prevIndex, 1, formik?.values?.tapeSerial[currIndex]);
      formik?.setFieldValue('tapeSerial', updatedList);
    }
  };

  const handleDownArrow = (position: any) => {
    const updatedList = position === 'right' ? [...formik?.values?.targetTapeSerial] : [...formik?.values?.tapeSerial];
    if (position === 'right') {
      const currIndex = updatedList?.findIndex((i) => i === selectedTargetTapeSerials[0]);
      const prevIndex = currIndex < updatedList?.length - 1 ? currIndex + 1 : updatedList?.length - 1;
      updatedList?.splice(currIndex, 1, formik?.values?.targetTapeSerial[currIndex + 1]);
      updatedList?.splice(prevIndex, 1, formik?.values?.targetTapeSerial[currIndex]);
      formik?.setFieldValue('targetTapeSerial', updatedList);
    } else {
      const currIndex = updatedList?.findIndex((i) => i === selectedTapeSerials[0]);
      const prevIndex = currIndex < updatedList?.length - 1 ? currIndex + 1 : updatedList?.length - 1;
      updatedList?.splice(currIndex, 1, formik?.values?.tapeSerial[currIndex + 1]);
      updatedList?.splice(prevIndex, 1, formik?.values?.tapeSerial[currIndex]);
      formik?.setFieldValue('tapeSerial', updatedList);
    }
  };

  const handleOnCheck = () => {
    if (allChecked) {
      setSelectedTapeSerials([]);
    } else {
      setSelectedTapeSerials(formik.values.tapeSerial);
    }
  };

  const getDialogHeader = () => {
    if (parentComponent === 'format') {
      return 'Format Tape Settings';
    } if (parentComponent === 'import') {
      return 'Tape Import Settings';
    } if (parentComponent === 'duplicate') {
      return 'Tape Duplication Settings';
    } if (parentComponent === 'verify') {
      return 'Tape Verification Settings';
    } if (parentComponent === 'migration') {
      return 'Tape to File System Migration Settings';
    }
    return '';
  };

  const getStatusType = () => {
    if (parentComponent === 'format') {
      return 'Format';
    } if (parentComponent === 'import') {
      return 'Import';
    } if (parentComponent === 'duplicate') {
      return 'Duplication';
    } if (parentComponent === 'verify') {
      return 'Verification';
    } if (parentComponent === 'migration') {
      return 'Migration';
    }
    return '';
  };

  const getWidth = () => {
    if (parentComponent === 'verify') {
      return '1210px';
    } if (parentComponent === 'duplicate') {
      return '1025px';
    }
    return '980px';
  };

  const getHeight = () => {
    if (parentComponent === 'verify') {
      return (data?.autoloaderdeviceid === 'SINGLE_TAPE_DEVICE') ? '740px' : '890px';
    } if (parentComponent === 'duplicate') {
      return '800px';
    } if (['import'].includes(parentComponent)) {
      return (data?.autoloaderdeviceid === 'SINGLE_TAPE_DEVICE') ? '600px' : '780px';
    } if (['migration'].includes(parentComponent)) {
      return (data?.autoloaderdeviceid === 'SINGLE_TAPE_DEVICE') ? '650px' : '830px';
    }
    return (data?.autoloaderdeviceid === 'SINGLE_TAPE_DEVICE') ? '620px' : '810px';
  };

  const handleSortData = (project: any) => {
    project.sort((a, b) => {
      const temp1 = a?.projectName?.toLowerCase();
      const temp2 = b?.projectName?.toLowerCase();

      if (temp1 < temp2) {
        return -1;
      } if (temp1 > temp2) {
        return 1;
      }
      return 0;
    });
  };

  useEffect(() => {
    if (parentComponent === 'import') {
      (async () => {
        setProjectsLoading(true);
        try {
          const result = await projectApi.getCollectionProject('false');
          const availableProjectName = result?.filter((e) => e?.projectName?.length);
          const noProjectName = result?.filter((e) => !e?.projectName);
          const totalProjects = [...availableProjectName, ...noProjectName];
          handleSortData(totalProjects);
          setProjects(totalProjects);
        } catch (err) {
          console.error(err);
        } finally {
          setProjectsLoading(false);
        }
      })();
    }
  }, []);

  useEffect(() => {
    if (selectedTapeSerials.length > 0 && (formik.values.tapeSerial.length === selectedTapeSerials.length)) {
      setAllChecked(true);
    } else {
      setAllChecked(false);
    }
  }, [selectedTapeSerials]);

  useEffect(() => {
    setMaxLengthSerials([]);
    let total: number;
    if (formik?.values?.targetTapeSerial?.length > formik?.values?.tapeSerial?.length) {
      total = formik?.values?.targetTapeSerial?.length - formik?.values?.tapeSerial?.length;
    } else {
      total = formik?.values?.tapeSerial?.length - formik?.values?.targetTapeSerial?.length;
    }
    for (let i = 1; i <= total; i++) {
      setMaxLengthSerials((prev) => [...prev, i]);
    }
  }, [formik?.values?.tapeSerial, formik?.values?.targetTapeSerial]);

  const formateData = useMemo(() => ({
    clientId: data?.clientId,
    clientMachine: formik?.values?.clientMachine,
    deviceId: (parentComponent === 'duplicate' && parent === 'right') ? formik?.values?.targetdeviceId : formik?.values?.deviceId,
    isAutoLoader: tapesDetail?.isAutoLoader,
    autoLoaderId: formik?.values?.autoLoaderId,
    repoGuid: '',
    requestType: parentComponent === 'migration' ? 'verifytape' : 'formattape',
    deviceGeneration: formik?.values?.generation
  }), [formik?.values, parent, parentComponent]);

  const DroppableContainer = ({ value, index, position } : any) => {
    const [hover, setHover] = useState();
    const [, drag] = useDrag({
      type: position === 'right' ? 'ListItemRight' : 'ListItemLeft',
      item: { value },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
        handlerId: monitor.getHandlerId(),
      }),
    });

    const backgroundColor = () => {
      if ((position === 'right' && value === selectedTargetTapeSerials[0]) || (position === 'left' && selectedTapeSerials.find((i) => i === value))) {
        // return '#323669 !important';
        return 'rgba(74, 62, 218, 0.2)';
      }
      return 'inherit';
    };

    const [{ isOver }, drop] = useDrop({
      accept: position === 'right' ? 'ListItemRight' : 'ListItemLeft',
      drop: (item : any) => {
        const updatedList = position === 'right' ? [...formik?.values?.targetTapeSerial] : [...formik?.values?.tapeSerial];
        const draggedIndex = updatedList?.findIndex((i) => i === item?.value);
        const droppedIndex = updatedList?.findIndex((i) => i === value);
        updatedList?.splice(draggedIndex, 1, value);
        updatedList?.splice(droppedIndex, 1, item?.value);
        if (position === 'right') {
          formik?.setFieldValue('targetTapeSerial', updatedList);
        } else {
          formik?.setFieldValue('tapeSerial', updatedList);
        }
      },
      hover: (item, monitor) => {
        setHover(item?.value);
      },
      collect: (monitor) => ({
        isOver: !!monitor.isOver(),
      }),
    });

    return (
      <Box ref={drop}>
        <ListItem
          ref={drag}
          key={value}
          sx={{
            width: parentComponent === 'duplicate' ? '100%' : '482px',
            height: '35px',
            display: 'flex',
            padding: parentComponent === 'duplicate' ? '10px 10px 10px 30px' : '10px 10px',
            backgroundColor,
            // borderBottom: '1px solid rgba(124, 133, 162, 0.5)',
            // opacity: isOver && value !== hover ? 0.2 : 1,
            borderBottom: isOver && value !== hover ? '3px solid #7B61FF' : '1px solid rgba(124, 133, 162, 0.5)',
            cursor: 'pointer',
            ':hover': {
              // backgroundColor: 'rgba(255, 255, 255, 0.06)',
              backgroundColor: 'rgba(74, 62, 218, 0.2)',
            }
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (position === 'right') {
              if (selectedTargetTapeSerials.includes(value)) {
                setSelectedTargetTapeSerials([]);
              } else {
                setSelectedTargetTapeSerials([value]);
              }
            } else {
              handleTapeSerial(value);
            }
          }}
        >
          {parentComponent !== 'duplicate'
          && (
          <>
            <Checkbox checked={!!selectedTapeSerials.find((i) => i === value)} size="small" />
            <ListItemIcon
              sx={{
                margin: '0px 10px 0px 0px',
                minWidth: 'unset',
                color: '#658FFE80',
              }}
            >
              <TapeIcon fontSize="small" />
            </ListItemIcon>
          </>
          )}
          <ListItemText
            sx={{
              margin: '0 auto',
              fontFamily: 'Roboto',
              fontWeight: '400',
              lineHeight: '17px',
              letterSpacing: '0.17px',
              '.MuiTypography-root': {
                fontSize: '12px',
              },
            }}
          >
            {value}
          </ListItemText>
        </ListItem>
      </Box>
    );
  };

  const customList = () => (
    <DndProvider backend={HTML5Backend}>
      <Box sx={{ marginLeft: parentComponent !== 'duplicate' ? '24px' : '68px', }}>
        <Box
          sx={{
            width: parentComponent !== 'duplicate' ? '520px' : '488px',
            height: parentComponent === 'verify' ? '170px' : '217px',
            backgroundColor: '#1E212A',
            border: '1px solid rgba(124, 133, 162, 0.5)',
            boxShadow: '0px 1px 2px rgba(9, 30, 66, 0.08)',
            borderRadius: '6px',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'flex-start',
          }}
        >
          <Box
            width="100%"
            height="100%"
            overflow="hidden auto"
            display="flex"
            flexDirection="row"
          >
            <Box width="50%">
              <ListItem
                sx={{
                  width: parentComponent === 'duplicate' ? '100%' : '482px',
                  height: '40px',
                  display: 'flex',
                  padding: '10px 10px',
                  borderBottom: '1px solid rgba(124, 133, 162, 0.5)',
                  cursor: 'pointer',
                  backgroundColor: darkPrimary?.dark,
                  position: 'sticky',
                  top: 0,
                  zIndex: 1
                }}
              >
                <ListItemText sx={{ width: '22%' }}>
                  {parentComponent === 'duplicate' ? (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                      Source Tape Serial
                      <Box>
                        <IconButton disabled={!formik?.values?.autoLoaderId || !formik?.values?.deviceId || formik?.values?.deviceId === 'No device'} onClick={(e) => { e.stopPropagation(); setIsDialogOpen(true); setSelectedTapeSerials([]); setParent(''); }}>
                          <AddCircleOutline fontSize="small" />
                        </IconButton>

                        <IconButton disabled={!selectedTapeSerials?.length} onClick={() => handleUpArrow('left')}>
                          <ArrowUpwardRounded fontSize="small" />
                        </IconButton>

                        <IconButton disabled={!selectedTapeSerials?.length} onClick={() => handleDownArrow('left')}>
                          <ArrowDownwardRounded fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  )
                    : (
                      <>
                        <Checkbox
                          checked={(formik?.values?.tapeSerial?.length && formik?.values?.tapeSerial?.length === selectedTapeSerials?.length) || allChecked === true}
                          indeterminate={selectedTapeSerials?.length !== 0 && formik?.values?.tapeSerial?.length > selectedTapeSerials?.length}
                          onChange={handleOnCheck}
                        />
                        Select All
                      </>
                    )}

                </ListItemText>
              </ListItem>
              {formik.values.tapeSerial.length > 0
                && formik.values.tapeSerial.map((value, index) => (
                  <DroppableContainer value={value} position="left" index={index} />
                ))}
              {formik.values.tapeSerial.length < formik.values.targetTapeSerial.length
              && maxLengthSerials?.map(() => (
                <ListItem sx={{
                  height: '35px',
                  display: 'flex',
                  padding: parentComponent === 'duplicate' ? '10px 10px 10px 30px' : '10px 10px',
                  borderBottom: '1px solid rgba(124, 133, 162, 0.5)',
                }}
                />
              ))}
            </Box>
            {parentComponent === 'duplicate' && (
              <>
                <Divider
                  orientation="vertical"
                  flexItem
                  sx={{
                    width: '1px',
                    height: '215px',
                    border: '0.7px solid #506176',
                    top: 0,
                    position: 'sticky'
                  }}
                />
                <Box width="50%">
                  <ListItem sx={{
                    width: parentComponent === 'duplicate' ? '100%' : '473px',
                    height: '40px',
                    display: 'flex',
                    padding: '10px 10px',
                    borderBottom: '1px solid rgba(124, 133, 162, 0.5)',
                    cursor: 'pointer',
                    backgroundColor: parentComponent === 'duplicate' ? darkPrimary?.dark : darkBackground?.paper,
                    position: 'sticky',
                    top: 0,
                    zIndex: 1
                  }}
                  >
                    <ListItemText sx={{ width: '22%' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                        Target Tape Serial
                        <Box>
                          <IconButton disabled={!formik?.values?.autoLoaderId || !formik?.values?.targetdeviceId || formik?.values?.targetdeviceId === 'No device'} onClick={(e) => { e.stopPropagation(); setIsDialogOpen(true); setSelectedTapeSerials([]); setParent('right'); }}>
                            <AddCircleOutline fontSize="small" />
                          </IconButton>

                          <IconButton disabled={!selectedTargetTapeSerials?.length} onClick={() => handleUpArrow('right')}>
                            <ArrowUpwardRounded fontSize="small" />
                          </IconButton>
                          <IconButton disabled={!selectedTargetTapeSerials?.length} onClick={() => handleDownArrow('right')}>
                            <ArrowDownwardRounded fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>
                    </ListItemText>
                  </ListItem>
                  {parentComponent === 'duplicate' && formik.values.targetTapeSerial.length > 0
              && formik.values.targetTapeSerial.map((value) => (
                <DroppableContainer value={value} position="right" />
              ))}
                  {formik?.values?.targetTapeSerial?.length < formik?.values?.tapeSerial?.length
              && maxLengthSerials?.map(() => (
                <ListItem sx={{
                  height: '35px',
                  display: 'flex',
                  padding: parentComponent === 'duplicate' ? '10px 10px 10px 30px' : '10px 10px',
                  borderBottom: '1px solid rgba(124, 133, 162, 0.5)',
                }}
                />
              ))}
                </Box>
                {parentComponent === 'duplicate' && (formik?.values?.targetTapeSerial?.length > 0 || formik?.values?.tapeSerial?.length > 0) && (
                <Divider
                  orientation="vertical"
                  flexItem
                  sx={{
                    width: '1px',
                    height: '215px',
                    border: '0.7px solid #506176',
                    top: 0,
                    position: 'sticky'
                  }}
                />
                )}
                <Box>
                  <ListItem sx={{
                    width: parentComponent === 'duplicate' ? '100%' : '473px',
                    height: '40px',
                    display: 'flex',
                    padding: '0px',
                    borderBottom: '1px solid rgba(124, 133, 162, 0.5)',
                    cursor: 'pointer',
                    backgroundColor: parentComponent === 'duplicate' ? darkPrimary?.dark : darkBackground?.paper,
                    position: 'sticky',
                    top: 0,
                    zIndex: 1
                  }}
                  />
                  {
                  (formik?.values?.targetTapeSerial?.length > formik?.values?.tapeSerial?.length
                    ? formik?.values?.targetTapeSerial
                    : formik?.values?.tapeSerial)?.map((value) => (
                      <ListItem
                        sx={{
                          width: parentComponent === 'duplicate' ? '100%' : '473px',
                          height: '35px',
                          display: 'flex',
                          padding: '0px',
                          borderBottom: '1px solid rgba(124, 133, 162, 0.5)',
                          cursor: 'pointer',
                        }}
                      >
                        <IconButton onClick={() => handleRemoveInDuplicate(value, (formik?.values?.targetTapeSerial?.length > formik?.values?.tapeSerial?.length ? 'right' : 'left'))}>
                          <RemoveCircleOutline fontSize="small" />
                        </IconButton>
                      </ListItem>
                  ))
                  }
                </Box>
              </>
            )}
          </Box>
          {parentComponent !== 'duplicate'
            && (
            <>
              <Divider
                orientation="vertical"
                flexItem
                sx={{
                  width: '1px',
                  height: parentComponent === 'verify' ? '168px' : '215px',
                  border: '0.7px solid #7E7F86',
                }}
              />
              <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifyContent="center"
                height="100%"
              >
                <IconButton disabled={!formik?.values?.autoLoaderId || !formik?.values?.deviceId || formik?.values?.deviceId === 'No device'} onClick={(e) => { if (parentComponent !== 'duplicate') { e.stopPropagation(); setIsDialogOpen(true); setSelectedTapeSerials([]); } }}>
                  <AddCircleOutline fontSize="small" />
                </IconButton>

                <IconButton onClick={() => handleSelectedRemove(selectedTapeSerials)}>
                  <RemoveCircleOutline fontSize="small" />
                </IconButton>
              </Box>
            </>
            )}
        </Box>
        {(formik?.errors?.tapeSerial || formik?.errors?.targetTapeSerial) && (
          <Typography variant="body2" color="error.light">{formik.errors.tapeSerial ? formik.errors.tapeSerial : formik?.errors?.targetTapeSerial }</Typography>
        )}
      </Box>
    </DndProvider>
  );

  const checkForSourceAndTarget = () => {
    const similar = [];
    for (let i = 0; i < formik?.values?.tapeSerial?.length; i++) {
      if (formik?.values?.tapeSerial[i] === formik?.values?.targetTapeSerial[i]) {
        similar.push(i);
      }
    }
    return similar;
  };

  const getSwaggerUrl = () => {
    if (parentComponent === 'import' || parentComponent === 'migration') {
      return '/wildfly/postWildflyClienttapedeviceImport';
    }
    if (parentComponent === 'duplicate') {
      return '/wildfly/postWildflyClienttapedeviceDuplicate';
    }
    if (parentComponent === 'verify') {
      return '/wildfly/postWildflyClienttapedeviceVerify';
    }
    return '';
  };

  return (
    <>
      <Dialog
        PaperProps={{
          sx: {
            width: getWidth(),
            height: getHeight(),
          },
        }}
        PaperComponent={DraggableBrowser}
        maxWidth="xl"
        open={isOpen}
        onClose={() => {
          handleClose(); if (isTapeProcessRunning === '') { setProgressStatus({ ...progressStatus, count: '0' }); }
          if (cancelToken) { cancelToken.cancel(); }
        }}
      >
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
        <Box style={{ padding: '5px 32px 20px 32px' }}>
          <Typography
            sx={{
              fontWeight: '600',
              fontSize: '24px',
              lineHeight: '150%',
              marginLeft: '20px',
            }}
          >
            {getDialogHeader()}
          </Typography>
          {
            parentComponent === 'duplicate' && (
              <Typography variant="body2" color="text.secondary" sx={{ marginLeft: '20px', marginTop: '8px' }}>
                Tape duplication will attempt to make a copy of your selected tapes from in source device to a tape loaded in target device. When the duplication completes, you will find full report in the Duplication Logs.
              </Typography>
            )
          }
          {
            parentComponent === 'verify' && (
              <Typography variant="body2" color="text.secondary" sx={{ marginLeft: '20px', marginTop: '8px' }}>
                Verification will compare the list of StorageDNA catalog files to the files that exist on the tapes listed below.
                <br />
                When the verification completes, you will find a full report under Verification Logs.
              </Typography>
            )
          }
          {
            parentComponent === 'migration' && (
              <Typography variant="body2" color="text.secondary" sx={{ marginLeft: '20px', marginTop: '8px' }}>
                Migrate files from tape to file system
              </Typography>
            )
          }
        </Box>
        <form
          id="bulkFormate"
          onSubmit={formik.handleSubmit}
          style={{
            boxSizing: 'border-box',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <DialogContent sx={{ height: '100%' }}>
            <Box marginLeft="20px">
              <Box display="flex" width="100%" maxWidth={parentComponent === 'verify' ? '668px' : '640px'}>
                <FormGroup
                  sx={{ display: 'flex', flexDirection: 'row', rowGap: '10px', width: '100%' }}
                >
                  <FormControlLabel
                    label="Data Manager:"
                    labelPlacement="start"
                    sx={{
                      m: 0,
                      whiteSpace: 'nowrap',
                      width: '100%',
                      justifyContent: 'space-between',
                    }}
                    control={(
                      <SdInput
                        variant="outlined"
                        placeholder="dnaserver"
                        size="small"
                        name="clientMachine"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.clientMachine || 'No Data Manager'}
                        sx={{
                          width: parentComponent !== 'duplicate' ? '520px' : '488px',
                          marginLeft: '16px',
                          '& .MuiOutlinedInput-notchedOutline': {
                            border: 'none !important'
                          }
                        }}
                        InputProps={{
                          readOnly: true
                        }}
                      />
                    )}
                  />

                  {
                    (parentComponent !== 'duplicate') && (
                    <FormControlLabel
                      label="Tape Drive:"
                      labelPlacement="start"
                      sx={{
                        m: 0,
                        whiteSpace: 'nowrap',
                        width: '100%',
                        justifyContent: 'space-between',
                      }}
                      control={(
                      // <SdInput
                      //   variant="outlined"
                      //   placeholder="st0"
                      //   size="small"
                      //   name="deviceId"
                      //   disabled
                      //   onBlur={formik.handleBlur}
                      //   onChange={formik.handleChange}
                      //   value={formik.values.deviceId}
                      //   sx={{
                      //     width: '520px',
                      //   }}
                      // />
                        <SdSelect
                          id="deviceId"
                          name="deviceId"
                          disabled={isDisable}
                          onBlur={formik.handleBlur}
                          onChange={(e) => {
                            formik.setFieldValue('deviceId', e.target.value);
                            // formik.setFieldValue('autoLoaderId', tapesDetail?.find((i) => i?.deviceId === e.target.value)?.autoLoaderId);
                            formik.setFieldValue('isAutoLoader', tapesDetail?.find((i) => i?.deviceId === e.target.value)?.isAutoLoader);
                            formik.setFieldValue('generation', tapesDetail?.find((i) => i?.deviceId === e.target.value)?.generation);
                          }}
                          value={formik.values.deviceId || 'No device'}
                          sx={{
                            width: '520px',
                          }}
                          isLoading={formik.values.deviceId === null}
                        >
                          <MenuItem key="noDevice" disabled value="No device">No device</MenuItem>
                          {
                            deviceIds?.map((deviceId, index) => (
                              <MenuItem data-testid={`machineItem${index}`} key={deviceId} value={deviceId}>
                                {deviceId}
                              </MenuItem>
                            ))
                          }
                        </SdSelect>
                        )}
                    />
                    )
                  }

                  {
                    (parentComponent === 'duplicate') && (
                      <>
                        <FormControlLabel
                          label="Source Drive:"
                          labelPlacement="start"
                          sx={{
                            m: 0,
                            whiteSpace: 'nowrap',
                            width: '100%',
                            justifyContent: 'space-between',
                          }}
                          control={(
                            <SdSelect
                              id="deviceId"
                              name="deviceId"
                              disabled={isDisable}
                              onBlur={formik.handleBlur}
                              onChange={(e) => {
                                formik.setFieldValue('deviceId', e.target.value);
                                // formik.setFieldValue('autoLoaderId', tapesDetail.find((i) => i?.deviceId === e.target.value)?.autoLoaderId);
                                formik.setFieldValue('isAutoLoader', tapesDetail.find((i) => i?.deviceId === e.target.value)?.isAutoLoader);
                                formik.setFieldValue('generation', tapesDetail.find((i) => i?.deviceId === e.target.value)?.generation);
                              }}
                              value={formik.values.deviceId || 'No device'}
                              sx={{
                                width: '488px',
                              }}
                              isLoading={formik.values.deviceId === null}
                            >
                              <MenuItem key="noDevice" disabled value="No device">No device</MenuItem>
                              {
                                deviceIds?.map((deviceId, index) => (
                                  <MenuItem data-testid={`machineItem${index}`} key={deviceId} value={deviceId}>
                                    {deviceId}
                                  </MenuItem>
                                ))
                              }
                            </SdSelect>
                          )}
                        />
                        <FormControlLabel
                          label="Target Drive:"
                          labelPlacement="start"
                          sx={{
                            m: 0,
                            whiteSpace: 'nowrap',
                            width: '100%',
                            justifyContent: 'space-between',
                          }}
                          control={(
                            <SdSelect
                              id="targetdeviceId"
                              name="targetdeviceId"
                              disabled={isDisable}
                              onBlur={formik.handleBlur}
                              onChange={(e) => {
                                formik.setFieldValue('targetdeviceId', e.target.value);
                                // formik.setFieldValue('autoLoaderId', tapesDetail.find((i) => i?.deviceId === e.target.value).autoLoaderId);
                              }}
                              value={formik.values.targetdeviceId || ''}
                              error={Boolean(formik.touched.targetdeviceId && formik.errors.targetdeviceId)}
                              helperText={formik?.errors?.targetdeviceId}
                              sx={{
                                width: '488px',
                              }}
                            >
                              <MenuItem key="noDevice" disabled value="">No device</MenuItem>
                              {
                                deviceIds?.map((deviceId, index) => (
                                  <MenuItem data-testid={`machineItem${index}`} key={deviceId} value={deviceId}>
                                    {deviceId}
                                  </MenuItem>
                                ))
                              }
                            </SdSelect>
                          )}
                        />
                      </>
                    )
                  }

                  <Box
                    display="flex"
                    width="100%"
                    justifyContent="space-between"
                  >
                    <Typography component="span" variant="body2" sx={{ paddingTop: '8px', whiteSpace: 'nowrap' }}>{(data?.autoloaderdeviceid === 'SINGLE_TAPE_DEVICE' && parentComponent === 'duplicate') ? 'Source Tape Serial:' : 'Tape Serials:'}</Typography>
                    {(data?.autoloaderdeviceid === 'SINGLE_TAPE_DEVICE' && parentComponent !== 'duplicate')
                      ? (
                        <Box sx={{ marginLeft: '24px', width: '520px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Box sx={{ width: '100%' }}>
                            <SdInput
                              variant="outlined"
                              autoFocus={false}
                              placeholder={(data?.autoloaderdeviceid === 'SINGLE_TAPE_DEVICE' && parentComponent === 'duplicate') ? 'Add a source tape serial' : 'Add a tape serial'}
                              value={formik.values.tapeSerial[0]}
                              onChange={(e) => {
                                if (e.target.value?.length > 0) {
                                  formik.setFieldValue('tapeSerial', [e.target.value]);
                                } else {
                                  formik.setFieldValue('tapeSerial', []);
                                }
                              }}
                              // style={{ width: '100%' }}
                              error={(formik.values.tapeSerial[0]?.length > 0 && !formik?.values?.tapeSerial[0]?.trim().match(/^[A-Za-z0-9*?]{1,6}$/gm))}
                              helperText={(formik.values.tapeSerial[0]?.length > 0 && !formik?.values?.tapeSerial[0]?.trim().match(/^[A-Za-z0-9*?]{1,6}$/gm)) && 'Please enter valid tape expression'}
                            />
                          </Box>
                        </Box>
                      ) : (data?.autoloaderdeviceid === 'SINGLE_TAPE_DEVICE' && parentComponent === 'duplicate') ? (
                        <Box sx={{ marginLeft: '24px', width: '520px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Box sx={{ width: '100%' }}>
                            <SdInput
                              variant="outlined"
                              autoFocus={false}
                              placeholder={(data?.autoloaderdeviceid === 'SINGLE_TAPE_DEVICE' && parentComponent === 'duplicate') ? 'Add a source tape serial' : 'Add a tape serial'}
                              value={formik.values.tapeSerial[0]}
                              onChange={(e) => {
                                if (e.target.value?.length > 0) {
                                  formik.setFieldValue('tapeSerial', [e.target.value]);
                                } else {
                                  formik.setFieldValue('tapeSerial', []);
                                }
                              }}
                              // style={{ width: '100%' }}
                              error={(formik.values.tapeSerial[0]?.length > 0 && !formik?.values?.tapeSerial[0]?.trim().match(/^[A-Za-z0-9*?]{1,6}$/gm))}
                              helperText={(formik.values.tapeSerial[0]?.length > 0 && !formik?.values?.tapeSerial[0]?.trim().match(/^[A-Za-z0-9*?]{1,6}$/gm)) && 'Please enter valid tape expression'}
                            />
                          </Box>
                        </Box>
                      ) : customList()}
                  </Box>

                  {(data?.autoloaderdeviceid === 'SINGLE_TAPE_DEVICE' && parentComponent === 'duplicate')
                    && (
                    <Box
                      display="flex"
                      width="100%"
                      justifyContent="space-between"
                    >
                      <Typography component="span" variant="body2" sx={{ paddingTop: '8px', whiteSpace: 'nowrap' }}>Target Tape Serial:</Typography>
                      <Box sx={{ marginLeft: '28px', width: '520px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ width: '100%' }}>
                          <SdInput
                            variant="outlined"
                            autoFocus={false}
                            placeholder="Add a target tape serial"
                            value={formik.values.targetTapeSerial[0]}
                            onChange={(e) => {
                              if (e.target.value?.length > 0) {
                                formik.setFieldValue('targetTapeSerial', [e.target.value]);
                              } else {
                                formik.setFieldValue('targetTapeSerial', []);
                              }
                            }}
                              // style={{ width: '100%' }}
                            error={(formik.values.targetTapeSerial[0]?.length > 0 && !formik?.values?.targetTapeSerial[0]?.trim().match(/^[A-Za-z0-9*?]{1,6}$/gm))}
                            helperText={(formik.values.targetTapeSerial[0]?.length > 0 && !formik?.values?.targetTapeSerial[0]?.trim().match(/^[A-Za-z0-9*?]{1,6}$/gm)) && 'Please enter valid tape expression'}
                          />
                        </Box>
                      </Box>
                    </Box>
                    )}

                  {
                    (parentComponent === 'format') && (
                      <FormControlLabel
                        label="Format Type:"
                        labelPlacement="start"
                        sx={{
                          m: '10px 0 0 0',
                          whiteSpace: 'nowrap',
                          width: '100%',
                          justifyContent: 'space-between',
                          alignItems: 'baseline'
                        }}
                        control={(
                          <Box>
                            <Select
                              id="formatType"
                              name="formatType"
                              variant="outlined"
                              size="small"
                              displayEmpty
                              sx={{
                                width: '520px',
                              }}
                              onBlur={formik.handleBlur}
                              onChange={formik.handleChange}
                              value={formik.values.formatType}
                              renderValue={(selected) => {
                                if (selected?.length === 0) {
                                  return (
                                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                      Select Format Type
                                    </Typography>
                                  );
                                }
                                return formatTypeArr.find((item) => item?.value === selected)?.name;
                              }}
                            >
                              {formatTypeArr.map((item) => (
                                <MenuItem value={item.value} key={item.value}>
                                  {item.name}
                                </MenuItem>
                              ))}
                            </Select>
                            {formik.errors.formatType && (
                              <Typography variant="body2" color="error.light">{formik.errors.formatType}</Typography>
                            )}
                          </Box>
                        )}
                      />
                    )
                  }

                  {
                    (parentComponent === 'import') && (
                      <FormControlLabel
                        label="Project Name:"
                        labelPlacement="start"
                        sx={{
                          m: '10px 0 0 0',
                          whiteSpace: 'nowrap',
                          width: '100%',
                          justifyContent: 'space-between',
                          alignItems: 'baseline'
                        }}
                        control={(
                          <Box sx={{ width: 'calc(100% - 120px)' }}>
                            <AutocompleteField
                              id="archiveType"
                              name="archiveType"
                              options={projects || []}
                              getOptionLabel={(option: any) => option.projectName || ''}
                              size="small"
                              fullWidth
                              onBlur={formik.handleBlur}
                              isLoading={isProjectsLoading}
                              onChange={(event, newVal: any) => {
                                formik?.setFieldValue('archiveType', newVal ? newVal.repoName : '');
                              }}
                              value={projects.find((item) => item.repoName === formik.values.archiveType) || null}
                              placeholder="Select Project"
                            />
                            {formik.errors.archiveType && (
                              <Typography variant="body2" color="error.light">{formik.errors.archiveType}</Typography>
                            )}
                          </Box>
                        )}
                      />
                    )
                  }
                </FormGroup>
              </Box>

              {
                    (parentComponent === 'verify') && (
                      <Box sx={{
                        display: 'flex',
                        width: '100%',
                        flexDirection: 'column',
                        paddingTop: '15px'
                      }}
                      >
                        <Box sx={{ display: 'flex' }}>
                          <Typography width="145px">Verify level:</Typography>
                          <RadioGroup
                            name="verifyLevel"
                            sx={{ marginLeft: '4px', width: '84%', gap: 0 }}
                            value={formik?.values?.verifyLevel}
                            onChange={formik?.handleChange}
                          >
                            <FormControlLabel
                              value="1"
                              control={<Radio />}
                              label="Quick (Recommended): Verifies files on tape with existence (name and size) in the catalog"
                            />
                            <FormControlLabel
                              value="2"
                              control={<Radio />}
                              label="Full: Performs a file read back and compares the checksum to the catalog"
                            />
                          </RadioGroup>
                        </Box>
                        <Box sx={{ display: 'flex', paddingTop: '8px', alignItems: 'center' }}>
                          <Typography>Advanced:</Typography>
                          <FormControlLabel
                            label="Re-archive the file if the job is re-run"
                            sx={{
                              fontWeight: '400',
                              fontSize: '14px',
                              letterSpacing: '0.15 px',
                              marginLeft: '58px'
                            }}
                            control={(
                              <Checkbox
                                name="removeCatalogVerify"
                                onChange={formik?.handleChange}
                                checked={formik?.values?.removeCatalogVerify}
                              />
                                )}
                          />
                        </Box>
                        <Box sx={{ display: 'flex', paddingTop: '8px', alignItems: 'center' }}>
                          <Typography>MHL Manifests:</Typography>
                          <FormControlLabel
                            label="Produces MHL manifests for verified files"
                            sx={{
                              fontWeight: '400',
                              fontSize: '14px',
                              letterSpacing: '0.15 px',
                              marginLeft: '20px',
                            }}
                            control={(
                              <Checkbox
                                name="produceMhlManifests"
                                onChange={formik?.handleChange}
                                checked={formik?.values?.produceMhlManifests}
                              />
                                )}
                          />
                        </Box>
                      </Box>
                    )
                  }

              {
                    (parentComponent === 'migration') && (
                      <>
                        <Typography variant="subtitle2" sx={{ mt: '20px' }}>Select the location on file system where your files will be migrated to</Typography>
                        <Box sx={{ display: 'flex', mb: '10px', mt: '10px', gap: '12px', maxWidth: '640px', width: '100%' }}>
                          <Box sx={{ width: '100%' }}>
                            <SdInput name="diskLocation" placeholder="Select the file system location" value={formik?.values?.diskLocation} onChange={formik?.handleChange} autoFocus={false} variant="outlined" sx={{ width: '100%' }} />
                            {formik.errors.diskLocation && (
                              <Typography variant="body2" color="error.light">{formik.errors.diskLocation}</Typography>
                            )}
                          </Box>
                          <Button sx={{ height: '38px' }} variant="outlined" disabled={!data?.clientguid} onClick={() => setOpenBrowserDialog(true)}>Browse</Button>
                        </Box>

                        <FormControlLabel
                          name="isLabelInclude"
                          label="Auto creates a directory of the tape serial at the top of the migrated content per tape"
                          sx={{
                            fontWeight: '400',
                            fontSize: '14px',
                            letterSpacing: '0.15 px',
                          }}
                          control={(
                            <Checkbox
                              name="isLabelInclude"
                              onChange={formik.handleChange}
                              checked={formik.values.isLabelInclude}
                            />
                        )}
                        />
                      </>
                    )
                  }

              <Box
                sx={{
                  height: '22px',
                  marginTop: '28px',
                }}
              >
                {
                  (parentComponent === 'format') && (
                    <>
                      <FormControlLabel
                        label="Force format option - Existing files written to tape will be permanently erased"
                        sx={{
                          fontWeight: '400',
                          fontSize: '14px',
                          letterSpacing: '0.15 px',
                          marginBottom: '10px',
                        }}
                        control={(
                          <Checkbox
                            name="forceFormat"
                            onChange={formik.handleChange}
                            checked={formik.values.forceFormat}
                          />
                        )}
                      />
                      <FormControlLabel
                        label="Clear catalogs for all files written on tape being formatted"
                        sx={{
                          fontWeight: '400',
                          fontSize: '14px',
                          letterSpacing: '0.15 px',
                          marginBottom: '33px',
                        }}
                        control={(
                          <Checkbox
                            name="clearCatalogs"
                            onChange={formik.handleChange}
                            checked={formik.values.clearCatalogs}
                          />
                        )}
                      />
                    </>
                  )
                }

                {
                  (parentComponent === 'import') && (
                    <>
                      <FormControlLabel
                        label="Create tape serial at the top of the imported catalogs"
                        sx={{
                          fontWeight: '400',
                          fontSize: '14px',
                          letterSpacing: '0.15 px',
                          marginBottom: '18px',
                        }}
                        control={(
                          <Checkbox
                            name="importedCatalogs"
                            onChange={formik.handleChange}
                            checked={formik.values.importedCatalogs}
                          />
                        )}
                      />
                    </>
                  )
                }

                <Box sx={{ backgroundColor: '#1B1B23' }} padding="16px 32px" margin="0px -30px 0px -54px">
                  <Box display="flex" alignItems="baseline" paddingBottom="8px">
                    <Typography sx={{ fontSize: '16px', fontWeight: 500 }}>
                      {`${getStatusType()} Status`}
                      :
                    </Typography>
                    {progressStatus?.message?.length ? (
                      <Typography style={{ fontSize: '13px', fontWeight: 400, marginLeft: '5px', width: 'calc(100% - 175px)', color: progressStatus?.status?.length ? (progressStatus?.status === 'success' ? darkSuccess?.dark : darkError?.light) : '#FFFFFF' }}>{progressStatus?.message}</Typography>
                    ) : ''}
                  </Box>
                  <Box>
                    {progressStatus?.count?.length ? (
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <BorderLinearProgress variant="determinate" value={+progressStatus?.count} />
                        <Typography sx={{ fontSize: '14px', fontWeight: 400, marginRight: '16px' }}>
                          {progressStatus?.count}
                          %
                        </Typography>
                      </Box>
                    ) : ''}
                  </Box>
                </Box>

                {
                  (parentComponent === 'duplicate') && (
                    <>
                      <FormControlLabel
                        label="I understand that the source tapes should be loaded sg3 with write protection tabs pulled over on source tapes before clicking Start. "
                        sx={{
                          fontWeight: '400',
                          fontSize: '14px',
                          letterSpacing: '0.15 px',
                          marginBottom: '10px',
                          marginTop: '20px',
                        }}
                        control={(
                          <Checkbox
                            name="terms"
                            onChange={formik?.handleChange}
                            checked={formik?.values?.terms}
                          />
                        )}
                      />
                    </>
                  )
                }

                {
                  (parentComponent === 'verify') && (
                    <>
                      <FormControlLabel
                        label="I understand that all tapes should be unmounted and the write protection tab pulled over before clicking Start. "
                        sx={{
                          fontWeight: '400',
                          fontSize: '14px',
                          letterSpacing: '0.15 px',
                          marginBottom: '10px',
                          marginTop: '24px'
                        }}
                        control={(
                          <Checkbox
                            name="terms"
                            onChange={formik?.handleChange}
                            checked={formik?.values?.terms}
                          />
                        )}
                      />
                    </>
                  )
                }
              </Box>
            </Box>
          </DialogContent>

          <DialogActions>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '11px'
              }}
            >
              <Button
                size="small"
                variant="outlined"
                onClick={() => setOpenDownloadLogDialog(true)}
                disabled={parentComponent === 'verify' && !formik?.values?.tapeSerial?.length}
              >
                Download Logs
              </Button>
              {parentComponent === 'verify' && (
              <Button
                size="small" variant="outlined" onClick={() => setOpenAutoVerify(true)}
                disabled={!formik?.values?.deviceId || formik?.values?.deviceId === 'No device'}
              >
                Auto Verify
              </Button>
              )}
              {/* {parentComponent !== 'format' && (
              <Button size="small" color="error" disabled={!activeProcess?.includes(parentComponent)} startIcon={<StopIcon />} onClick={() => stopTapeRunningProcess(parentComponent?.toUpperCase())}>
                {`Stop ${getStatusType()}`}
              </Button>
              )} */}
              {parentComponent !== 'format' && (
              <SdButtonGroup
                variant="contained"
                size="small" color="error"
                disabled={!activeProcess?.includes(parentComponent)}
                startIcon={<StopIcon />}
                onClick={() => stopTapeRunningProcess(parentComponent?.toUpperCase())}
                label={`Stop ${getStatusType()}`}
                handleJsonClick={() => setShowJsonPayload('stop')}
              />
              )}
              {/* <Button
                size="small"
                onClick={() => {
                  const checkForSerials = checkForSourceAndTarget();
                  if (parentComponent === 'duplicate' && formik?.values?.deviceId === formik?.values?.targetdeviceId) {
                    setWarning(true);
                  } else if (parentComponent === 'duplicate' && checkForSerials?.length > 0) {
                    setWarningForTapeSerial(true);
                  } else {
                    setTapeProcessRunning(parentComponent);
                  }
                }}
                disabled={!formik?.isValid || (['verify', 'duplicate'].includes(parentComponent) && !formik?.values?.terms) || (parentComponent === 'duplicate' && !formik?.values?.targetdeviceId) || (parentComponent === 'migration' && !formik?.values?.diskLocation?.length) || activeProcess?.includes(parentComponent) || !formik?.values?.deviceId || formik?.values?.deviceId === 'No device' || (data?.autoloaderdeviceid === 'SINGLE_TAPE_DEVICE' && (formik.values.tapeSerial[0]?.length > 0 && !formik?.values?.tapeSerial[0]?.trim().match(/^[A-Za-z0-9*?]{1,6}$/gm)))} color="success"
                startIcon={activeProcess?.includes(parentComponent) ? <CircularProgress size="1rem" /> : <PlayArrowIcon />}
              >
                {`Start ${getStatusType()}`}
              </Button> */}
              <SdButtonGroup
                variant="contained"
                size="small"
                onClick={() => {
                  const checkForSerials = checkForSourceAndTarget();
                  if (parentComponent === 'duplicate' && formik?.values?.deviceId === formik?.values?.targetdeviceId) {
                    setWarning(true);
                  } else if (parentComponent === 'duplicate' && checkForSerials?.length > 0) {
                    setWarningForTapeSerial(true);
                  } else {
                    setTapeProcessRunning(parentComponent);
                  }
                }}
                disabled={!formik?.isValid || (['verify', 'duplicate'].includes(parentComponent) && !formik?.values?.terms) || (parentComponent === 'duplicate' && !formik?.values?.targetdeviceId) || (parentComponent === 'migration' && !formik?.values?.diskLocation?.length) || activeProcess?.includes(parentComponent) || !formik?.values?.deviceId || formik?.values?.deviceId === 'No device' || (data?.autoloaderdeviceid === 'SINGLE_TAPE_DEVICE' && (formik.values.tapeSerial[0]?.length > 0 && !formik?.values?.tapeSerial[0]?.trim().match(/^[A-Za-z0-9*?]{1,6}$/gm)))} color="success"
                startIcon={activeProcess?.includes(parentComponent) ? <CircularProgress size="1rem" /> : <PlayArrowIcon />}
                label={`Start ${getStatusType()}`}
                handleJsonClick={() => setShowJsonPayload('start')}
              />
            </Box>
          </DialogActions>
        </form>
      </Dialog>

      {
  openAutoVerify && (
    <AutoVerify handleCloseVerify={handleCloseVerify} openAutoVerify={openAutoVerify} deviceId={formik?.values?.deviceId} clientGuid={data?.clientguid} />
  )
}
      <ConfirmationDialog
        message="Target drive cannot be same as the source drive."
        onConfirm={() => setWarning(false)}
        onCancel={() => setWarning(false)}
        open={warning}
        confirmText="Ok"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
      <ConfirmationDialog
        message="Target tape serials cannot be same as the source tape serials."
        onConfirm={() => setWarningForTapeSerial(false)}
        onCancel={() => setWarningForTapeSerial(false)}
        open={isWarningForTapeSerial}
        confirmText="Ok"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
      {isDialogOpen && (
      <ViewFormatLogDialog
        isDialogOpen={isDialogOpen}
        handleDialogClose={handleDialogClose}
        data={formateData}
        selectedData={parent === 'right' ? formik?.values?.targetTapeSerial : formik?.values?.tapeSerial}
        onSubmit={handleFormattedDialogSubmit}
        closeParent={handleClose}
        parent={parentComponent === 'migration' ? 'migrate' : parentComponent}
      />
      )}
      {openDownloadLogDialog && (
      <DownloadLogs
        open={openDownloadLogDialog}
        handleClose={() => setOpenDownloadLogDialog(false)}
        parent={parentComponent}
        tapeSerials={parentComponent === 'verify' && formik?.values?.tapeSerial?.toString()}
        isSingleTapeLog={false}
      />
      )}

      {openBrowserDialog && (
      <FolderSelectSingle
        targetValue=""
        pathParts={[]}
        clientMachine={data?.clientguid}
        isShowTargetLocation
        onSubmit={(newFolder: string) => {
          formik.setFieldValue('diskLocation', newFolder);
          setOpenBrowserDialog(false);
        }}
        isFileSystemConfig
        open={openBrowserDialog}
        onClose={() => setOpenBrowserDialog(false)}
      />
      )}

      {showJsonPyload?.length > 0 && (
        <SdShowJsonDialog
          open={showJsonPyload?.length > 0}
          handleClose={() => setShowJsonPayload('')}
          data={[{
            jsonData: showJsonPyload === 'stop' ? {
              progressType: parentComponent?.toUpperCase(),
              clientId: parseInt(data?.clientId, 10),
              deviceId: formik?.values?.deviceId,
              ...(['DUPLICATE', 'MIGRATION']?.includes(parentComponent?.toUpperCase()) && {
                targetDeviceId: formik?.values?.targetdeviceId
              })
            } : {
              clientId: parseInt(data?.clientId, 10),
              deviceId: formik?.values?.deviceId,
              tapeSerial: formik?.values?.tapeSerial?.toString(),
              processId: jsonDialogProcessId,
              ...((parentComponent === 'format') && {
                forceFormat: formik?.values?.forceFormat,
                clearCatalogs: formik?.values?.clearCatalogs,
                isAutoLoader: formik?.values?.isAutoLoader,
                formatType: formik?.values?.formatType,
                volumeName: '',
              }),
              ...((parentComponent === 'import' || parentComponent === 'migration') && {
                importExtractMetadata: false,
                importArchiveName: parentComponent === 'migration' ? 'SDNAMIGRATETODISK' : formik?.values?.archiveType,
                checkMd5: false,
                isImportToDisk: parentComponent === 'migration',
                importToDiskPath: formik?.values?.diskLocation,
                // importIncludeLabel: formik?.values?.importedCatalogs,
                importMigratePoolName: '',
                importMigratePoolPath: '',
                isAutoLoader: formik?.values?.isAutoLoader,
                isLabelInclude: parentComponent === 'import' ? formik?.values?.importedCatalogs : formik?.values?.isLabelInclude
              }),
              ...((parentComponent === 'duplicate') && {
                targetDeviceId: formik?.values?.targetdeviceId === 'No device' ? '' : formik?.values?.targetdeviceId,
                targetTapeSerial: formik?.values?.targetTapeSerial?.toString(),
                markDuplicateOnly: false,
                requestByUser: ''
              }),
              ...((parentComponent === 'verify') && {
                verifyLevel: +formik?.values?.verifyLevel,
                autoClean: false,
                autoRepair: formik?.values?.removeCatalogVerify,
                createLinks: false,
                extractMeta: false,
                produceMhlManifests: formik?.values?.produceMhlManifests
              })
            },
            url: showJsonPyload === 'stop' ? '/wildfly/clientTapeDevice/stopProcess' : parentComponent === 'format' ? '/wildfly/clientTapeDevice/bulkFormat' : `/wildfly/clientTapeDevice/${parentComponent?.toLowerCase() === 'migration' ? 'import' : parentComponent?.toLowerCase()}`,
            swaggerLink: showJsonPyload === 'stop'
              ? '/wildfly/postWildflyClienttapedeviceStopprocess'
              : parentComponent !== 'format' && getSwaggerUrl()
          }]}
          handleToastOpen={handleToastOpen}
        />
      )}
    </>
  );
};
