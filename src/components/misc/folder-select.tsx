/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
import { FC, useCallback, useEffect, useState, useContext } from 'react';
import PropTypes from 'prop-types';
import { projectApi } from 'src/api/project';
import { useMounted } from 'src/hooks/use-mounted';
import { Box, Breadcrumbs, Button, Dialog, DialogContent, FormControl, IconButton, Link, Typography } from '@material-ui/core';
import SearchIcon from '@mui/icons-material/Search';
import FolderIcon from '@mui/icons-material/Folder';
import HomeIcon from '@mui/icons-material/Home';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import { Close, ConstructionOutlined, Warning } from '@material-ui/icons';
import { GridRowParams } from '@mui/x-data-grid-pro';
import { debounce } from 'lodash';
import { SdTable } from 'src/shared/components/sd-table';
import { SdInput } from 'src/shared/components/sd-input';
import wcmatch from 'wildcard-match';
import { useDialog } from 'src/hooks/use-dialog';
import { useAuth } from 'src/hooks/use-auth';
import useToast from 'src/hooks/use-toast';
import { ProjectContext } from 'src/contexts/project-context';
import { canAddFolders } from 'src/shared/utils/can-add-folder';
import { useLocation } from 'react-router-dom';
import { darkNeutral } from 'src/colors';
import { StorageService } from 'src/api/storage-service';
import { Resizable } from 're-resizable';
import DraggableBrowser from 'src/shared/utils/dragabbleBrowser';
import CloseIcon from '@mui/icons-material/Close';
import { getLabel } from 'src/shared/utils/commonFunctions';
import { Plus as PlusIcon } from '../../icons/plus';
import { ResourceUnavailable } from '../resource-unavailable';
import { ConfirmationDialog } from '../confirmation-dialog';

interface FolderSelectProps {
  onSubmit: (newFolders: string[]) => void;
  pathParts?: string[];
  isPathPartStaticLink?: boolean,
  clientMachine: string;
  sourceConfig?: string;
  sourceBucket?: any;
  existingJobs?: string[];
  isMulti?: boolean;
  sourceProject?: any;
  isDuplicate?: boolean;
  jobOwner?: string;
  sourceBrowse?: string;
  foldersPath?: string;
  configType?: string;
  initialPathParts?: string[];
  frameIoProjectId?: string;
  finalFrameIOFormat?: any;
  parent?: string;
  // setIsErrorPopup?: (type: boolean) => void;
  ticketInterplayPath?: boolean;
  open?: boolean;
  onClose?: () => void;
  isBlackPearl?: boolean;
  isSourceAtempoConfig?: boolean;
  isAlto?: boolean;
}

interface CurrFoldersState {
  data?: string[];
  isLoading?: boolean;
  error?: string;
  statusCode?: number
}

export const FolderSelect: FC<FolderSelectProps> = (props) => {
  const mounted = useMounted();

  // props
  const {
    onSubmit,
    pathParts: pathPartsProp,
    isPathPartStaticLink = false,
    clientMachine,
    sourceConfig,
    sourceBucket,
    existingJobs: existingPaths,
    sourceProject: data,
    isDuplicate,
    jobOwner = '',
    sourceBrowse = '',
    foldersPath,
    configType = '',
    initialPathParts = [],
    frameIoProjectId = '',
    finalFrameIOFormat,
    parent,
    // setIsErrorPopup = () => {},
    ticketInterplayPath = false,
    open,
    onClose: handleClose = () => {},
    isBlackPearl = false,
    isSourceAtempoConfig = false,
    isAlto = false,
  } = props;
  // state
  const { logout } = useAuth();
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [currFoldersState, setCurrFoldersState] = useState<CurrFoldersState>({ isLoading: false });
  const [pathParts, setPathParts] = useState<any[]>(pathPartsProp);
  const [duplicatePathParts, setDuplicatePathParts] = useState<any[]>([]);
  const [selectedFolders, setSelectedFolders] = useState<string[]>([]);
  const [searchValue, setSearchValue] = useState<string>('');
  const [folders, setFolders] = useState([]);
  const [AddFolderOpen, handleOpenAddFolder, handleCloseAddFolder] = useDialog();
  const [addNewFolder, setAddNewFolder] = useState('');
  const [folderWarningModel, setFolderWarningModel] = useState(false);
  const { project } = useContext(ProjectContext);
  const [error, setError] = useState('');
  const [selectedPathId, setSelectedPathId] = useState('');
  const [isFrameIoBrowse, setIsFrameIoBrowse] = useState(false);
  const [frameIoFolders, setFrameIoFolders] = useState([]);
  const [frameIOPaths, setFrameIoPaths] = useState<any[]>([]);
  const [frameIoAssetId, setFrameIoAssetId] = useState<any>([]);

  const [width, setWidth] = useState(1050);
  const [isErrorPopup, setIsErrorPopup] = useState(false);
  const [height, setHeight] = useState(650);

  const location = useLocation();
  const tempWorkFlowId = location?.pathname?.split('/');

  const isFileCatalyst = ([8, 17, 23, 31, 45]?.includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && configType === 'filecatalyst') || (isDuplicate && ['Remote Source Index', 'Remote Target to FS', 'Remote Target Deletion', 'Remote Source to Remote Target']?.includes(project?.projectFlowDescription) && ['filecatalyst']?.includes(project?.sourceObjectProvider));
  const isFrameIo = ([8, 17, 23, 31, 45]?.includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && ['frameio'].includes(configType)) || (isDuplicate && ['Remote Source Index', 'Remote Target to FS', 'Remote Target Deletion', 'Remote Source to Remote Target']?.includes(project?.projectFlowDescription) && ['frameio']?.includes(project?.sourceObjectProvider));
  const isWan = ([21].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) || (isDuplicate && [15].includes(project?.projectTypeId)) || (parent === 'access' && configType === 'wan'));
  const isBlackPearlConfig = isBlackPearl;
  const isIconik = sourceBucket?.includes(':');
  const isAtempoConfig = isSourceAtempoConfig;

  const getFullPath = (sourceConfig, sourceBucket, pathParts: string[], folder: string) => {
    if (sourceConfig && sourceBucket) {
      if (isIconik) {
        const lastFolderId = folder?.split(':')[0];
        const res = pathParts?.length > 0 ? `/${pathParts?.map((e) => e?.split(':')[1])?.join('/')}` : '';
        return `${lastFolderId}:${res}/${folder?.substring(folder?.indexOf(':') + 1)}`;
      }
      const fullPathParts = pathParts.map((path) => `/${path}`);
      return `${fullPathParts.join('')}/${folder}`;
    }
    const framePath = [''];
    let fullParts = [''];
    let test = '';
    let sourcePath = '';
    if (sourceConfig && sourceBucket) sourcePath = `${sourceConfig}:${sourceBucket}`;
    if (pathParts.length > 0) {
      if (isFrameIoBrowse) {
        frameIOPaths?.forEach((e) => {
          test = e?.folder;
          framePath.push(test);
        });
        fullParts = framePath;
      } else {
        fullParts.push(...pathParts);
      }
    }
    if (folder && folder !== '') {
      if (isFrameIoBrowse) {
        frameIOPaths?.forEach((e) => {
          if (fullParts?.includes(e?.id)) {
            test = e?.folder;
            framePath.push(test);
          }
        });
        fullParts = framePath;
        fullParts.push(folder);
      } else {
        fullParts.push(folder);
      }
    }
    // if (isFrameIoBrowse) {
    //   const data = frameIOPaths?.map((e) => {
    //     if (fullParts?.includes(e?.id)) {
    //       return e?.folder;
    //     }
    //   });
    //   return data.join('/');
    // }
    return sourcePath + fullParts.join('/');
  };

  // api
  const getCurrFolders = async () => {
    setCurrFoldersState(() => ({ isLoading: true }));
    try {
      const foundCurrFolders = (sourceConfig && sourceBucket)
        ? await projectApi.getCloudFolderList(sourceConfig, sourceBucket, clientMachine, isIconik ? (!pathParts?.length ? `/${sourceBucket}` : `/${pathParts[pathParts?.length - 1].split(':')[0]}`) : `/${pathParts.join('/')}`)
        : await projectApi.getSourceFolders(clientMachine, (project?.isApiProject === false && ticketInterplayPath) ? `interplay://${pathParts.join('/')}` : (initialPathParts?.length ? `/${initialPathParts.join('/')}/${pathParts.join('/')}` : `/${pathParts.join('/')}`));
      const foundFolders = Array.isArray(foundCurrFolders) ? foundCurrFolders?.map((i) => (i?.id ? `${i?.id}:${i?.folder}` : i?.folder)) : [];
      if (mounted) {
        setFolders(foundFolders?.filter((item) => item));
        if ((pathParts.length === 0 || (pathPartsProp.length === pathParts.length)) && foundCurrFolders?.statusCode !== 403) {
          setCurrFoldersState({ isLoading: false, data: foundFolders?.filter((item) => item) });
        } else if (foundCurrFolders?.statusCode === 403 && foundCurrFolders?.success === '0') {
          setCurrFoldersState({ isLoading: false, error: foundCurrFolders?.message, statusCode: foundCurrFolders?.statusCode });
        } else {
          setCurrFoldersState({ isLoading: false, data: ['..', ...foundFolders?.filter((item) => item)] });
          // this gives us the 'go up 1 folder' option whenever we aren't at the root. BEEG BRAIN.
        }
      }
    } catch (err) {
      console.error(err.message);
      if (mounted) setCurrFoldersState({ isLoading: false, error: err.message });
    }
  };

  const getWanFolders = async () => {
    const path = pathParts.join('/')?.length ? `${foldersPath}/${pathParts.join('/')}` : foldersPath;
    setCurrFoldersState(() => ({ isLoading: true }));
    try {
      const foundWanFolders = await projectApi.getWanFolders(path, clientMachine, (isDuplicate && [15].includes(project?.projectTypeId)) ? '' : sourceConfig);
      const foundFolders = foundWanFolders?.map((i) => i?.folder);

      if (mounted) {
        setFolders(foundFolders);
        if (pathParts?.length === 0 || (pathPartsProp?.length === pathParts?.length)) {
          setCurrFoldersState({ isLoading: false, data: foundFolders });
        } else {
          setCurrFoldersState({ isLoading: false, data: ['..', ...foundFolders] });
          // this gives us the 'go up 1 folder' option whenever we aren't at the root. BEEG BRAIN.
        }
      }
    } catch (err) {
      console.error(err.message);
      if (mounted) setCurrFoldersState({ isLoading: false, error: err.message });
    }
  };

  // api
  const getAvideodFilecatalystFolderList = async () => {
    setCurrFoldersState(() => ({ isLoading: true }));
    const clientMachineID = clientMachine;
    let finalFolders = [];
    try {
      const foundFolders = await projectApi.getAvideodFilecatalystFolderList(clientMachineID, 'filecatalyst', sourceConfig, `/${pathParts.join('/')}`);
      const fileCatalystFolders = [];
      foundFolders?.map((e) => fileCatalystFolders.push(e?.folder));
      finalFolders = fileCatalystFolders.filter((item) => item?.charAt(item?.length - 1) !== '@');

      if (mounted) {
        setFolders(finalFolders);
        if (pathParts.length === 0) {
          setCurrFoldersState({ isLoading: false, data: finalFolders });
        } else {
          setCurrFoldersState({ isLoading: false, data: ['..', ...finalFolders] });
          // this gives us the 'go up 1 folder' option whenever we aren't at the root. BEEG BRAIN.
        }
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }
      if (mounted) setCurrFoldersState({ isLoading: false, error: err.message });
    }
  };

  // api
  const getFrameioFolderList = async () => {
    setCurrFoldersState(() => ({ isLoading: true }));
    const clientMachineID = clientMachine;
    let finalFolders = [];

    const browsePath = frameIOPaths?.map((item) => item?.folder);

    try {
      const foundFolders: any = await projectApi.getFrameioFolderList(clientMachineID, sourceConfig, frameIoProjectId, selectedPathId?.length ? selectedPathId : '', frameIOPaths?.length ? `/${browsePath.join('/')}` : '/');
      finalFolders = foundFolders?.map((e) => e?.id);
      setIsFrameIoBrowse(true);
      setFrameIoFolders(foundFolders);
      if (mounted) {
        setFolders(finalFolders);
        if (pathParts.length === 0) {
          setCurrFoldersState({ isLoading: false, data: finalFolders });
        } else {
          setCurrFoldersState({ isLoading: false, data: ['..', ...finalFolders] });
          // this gives us the 'go up 1 folder' option whenever we aren't at the root. BEEG BRAIN.
        }
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }
      if (mounted) setCurrFoldersState({ isLoading: false, error: err.message });
    }
  };

  // api
  const getBlackPearlBucketList = async () => {
    setCurrFoldersState(() => ({ isLoading: true }));
    try {
      const foundCurrFolders = await projectApi.getCloudBuckets(clientMachine, sourceConfig);
      const foundFolders = Array.isArray(foundCurrFolders) ? foundCurrFolders?.map((i) => i?.name) : [];
      if (mounted) {
        setFolders(foundFolders);
        if ((pathParts.length === 0 || (pathPartsProp.length === pathParts.length)) && foundCurrFolders?.statusCode !== 403) {
          setCurrFoldersState({ isLoading: false, data: foundFolders });
        } else if (foundCurrFolders?.statusCode === 403 && foundCurrFolders?.success === '0') {
          setCurrFoldersState({ isLoading: false, error: foundCurrFolders?.message, statusCode: foundCurrFolders?.statusCode });
        } else {
          setCurrFoldersState({ isLoading: false, data: ['..', ...foundFolders] });
          // this gives us the 'go up 1 folder' option whenever we aren't at the root. BEEG BRAIN.
        }
      }
    } catch (err) {
      console.error(err.message);
      if (mounted) setCurrFoldersState({ isLoading: false, error: err.message });
    }
  };

  const getAtempoFolders = async () => {
    setCurrFoldersState(() => ({ isLoading: true }));
    try {
      const foundAtempoFolders = await projectApi.getAtempoFolders(`/${pathParts.join('/')}`, clientMachine, sourceConfig);
      const foundFolders = foundAtempoFolders?.map((i) => i?.folder);

      if (mounted) {
        setFolders(foundFolders);
        if (pathParts?.length === 0 || (pathPartsProp?.length === pathParts?.length)) {
          setCurrFoldersState({ isLoading: false, data: foundFolders });
        } else {
          setCurrFoldersState({ isLoading: false, data: ['..', ...foundFolders] });
          // this gives us the 'go up 1 folder' option whenever we aren't at the root. BEEG BRAIN.
        }
      }
    } catch (err) {
      console.error(err.message);
      if (mounted) setCurrFoldersState({ isLoading: false, error: err?.message });
    }
  };

  const getAltoList = async () => {
    setCurrFoldersState(() => ({ isLoading: true }));
    try {
      const foundCurrFolders = await projectApi.getCloudBuckets(clientMachine, sourceConfig);
      const foundFolders = Array.isArray(foundCurrFolders) ? foundCurrFolders?.map((i) => i?.name) : [];
      if (mounted) {
        setFolders(foundFolders);
        if ((pathParts.length === 0 || (pathPartsProp.length === pathParts.length)) && foundCurrFolders?.statusCode !== 403) {
          setCurrFoldersState({ isLoading: false, data: foundFolders });
        } else if (foundCurrFolders?.statusCode === 403 && foundCurrFolders?.success === '0') {
          setCurrFoldersState({ isLoading: false, error: foundCurrFolders?.message, statusCode: foundCurrFolders?.statusCode });
        } else {
          setCurrFoldersState({ isLoading: false, data: ['..', ...foundFolders] });
          // this gives us the 'go up 1 folder' option whenever we aren't at the root. BEEG BRAIN.
        }
      }
    } catch (err) {
      console.error(err.message);
      if (mounted) setCurrFoldersState({ isLoading: false, error: err.message });
    }
  };

  const handleConfirmAddFolder = (): void => {
    // api
    const payload = {
      clientMachine,
      folderPath: `/${pathParts?.length ? `${pathParts?.join('/')}/${addNewFolder}` : `${addNewFolder}`}`,
      newFolder: addNewFolder,
      jobOwner: project?.jobOwner?.length > 0 ? project?.jobOwner : jobOwner
    };

    const postCreateFolder = async () => {
      try {
        const result = await projectApi.createFolder(payload);
        if ([21].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))) {
          getWanFolders();
        } else {
          getCurrFolders();
        }
        handleToastOpen({
          status: result?.success !== '0',
          message: `${result?.message}`,
        });
      } catch (err) {
        handleToastOpen({
          status: false,
          message: `${err.data.message}`,
        });
        if (err?.response?.status === 401) {
          await logout();
        }
      }
    };
    postCreateFolder();
    handleCloseAddFolder();
    setAddNewFolder('');
  };

  const shouldDisableFolderSelect = useCallback(
    () => {
      const currentPath = `/${pathParts.join('/')}`;
      let isDisabled = false;
      existingPaths?.forEach((path) => {
        if (currentPath.startsWith(path)) {
          isDisabled = true;
        }
      });
      return isDisabled;
    },
    [existingPaths, pathParts],
  );

  const isRowSelectionEnabled = useCallback(
    (name) => {
      if (shouldDisableFolderSelect()) {
        return false;
      }
      let selectedPath = `/${pathParts.join('/')}/${name}`;

      selectedPath = selectedPath[1] === '/' ? selectedPath.slice(1) : selectedPath;

      return !existingPaths?.includes(selectedPath);
    },
    [currFoldersState, pathParts, existingPaths]
  );

  // handlers
  const handleSelect = (selectionModel) => {
    const temp = frameIoFolders?.map((e) => selectionModel?.includes(e?.id) && { name: e?.folder, id: e?.id })?.filter((e) => e);
    setFrameIoAssetId([...temp]);
    const folderList = selectionModel.filter((name) => isRowSelectionEnabled(name));
    if (isFrameIoBrowse) {
      const test = [];
      if (frameIOPaths?.length) {
        frameIoFolders?.map((e) => {
          if (selectionModel?.includes(e?.id)) {
            test?.push(e?.folder);
          }
          setSelectedFolders(test);
        });
      } else {
        frameIoFolders?.map((e) => {
          if (selectionModel?.includes(e?.id)) {
            test?.push(e?.folder);
          }
          setSelectedFolders(test);
        });
      }
    } else if (isIconik) {
      const allFolders = currFoldersState?.data?.map((f, i) => ({ id: i, name: f !== '..' ? (f?.split(':')[1] || f) : f, path: f }));
      const selectedFolderPath = allFolders?.map((e) => selectionModel?.includes(e?.name) && e?.path)?.filter((e) => e);
      setSelectedFolders(selectedFolderPath);
    } else {
      setSelectedFolders(selectionModel);
    }
  };

  // lifecycle hooks
  useEffect(() => {
    if (isWan) {
      getWanFolders();
    } else if (isFileCatalyst || (parent === 'access' && configType === 'avideod')) {
      getAvideodFilecatalystFolderList();
    } else if (isFrameIo || (parent === 'access' && ['frameio'].includes(configType))) {
      getFrameioFolderList();
    } else if (isBlackPearlConfig) {
      getBlackPearlBucketList();
    } else if (isAtempoConfig) {
      getAtempoFolders();
    } else if (isAlto) {
      getAltoList();
    } else {
      getCurrFolders();
    }
  }, [pathParts, selectedPathId]);

  useEffect(() => {
    if (currFoldersState?.error && currFoldersState?.error?.length > 0) {
      setIsErrorPopup(true);
    } else {
      setIsErrorPopup(false);
    }
  }, [currFoldersState?.error]);

  useEffect(() => {
    if (isErrorPopup) {
      setHeight(170);
      setWidth(650);
    } else {
      setHeight(650);
      setWidth(1050);
    }
  }, [isErrorPopup, open]);

  // render
  // error cases
  const getErrorMsg = () => {
    let errorMsg;
    if (currFoldersState.error === 'Request failed with status code 404') {
      errorMsg = 'Invalid path or data manager GUID.';
    } if (currFoldersState.error === 'Request failed with status code 400') {
      errorMsg = `The selected data manager (${clientMachine}) is not connected. Please select a different data manager.`;
    } if (currFoldersState?.statusCode === 403) {
      errorMsg = currFoldersState?.error;
    } else errorMsg = 'Error browsing the selected data manager.';
    return errorMsg;
  };

  const renderCell = (cellValues) => (
    <>
      {
        cellValues.value === '..' ? (
          <Box
            sx={{ display: 'flex', alignItems: 'center' }}
          >
            <ArrowUpward sx={{ pr: '8px' }} />
            {cellValues.value}
          </Box>
        ) : (
          <Box
            sx={{ display: 'flex', alignItems: 'center' }}
          >
            <FolderIcon sx={{ pr: '8px' }} />
            {isFrameIoBrowse
              ? frameIoFolders?.map((e) => {
                if (e?.id === cellValues?.value) {
                  return e?.folder;
                }
              })
              : cellValues?.value}
          </Box>
        )
      }
    </>
  );

  const optionSearchOnChange = debounce((val) => {
    if (val) {
      const res = folders?.filter((item) => {
        if (val.match(/[*,?]/gi)?.length > 0) {
          const isMatch = wcmatch(val);
          return isMatch(item?.toLowerCase());
        }

        return item?.toLowerCase().includes(val?.toLowerCase());
      });
      setCurrFoldersState({ isLoading: false, data: res });
    } else {
      setCurrFoldersState({ isLoading: false, data: folders });
    }
  }, 300);

  const searchAndSetValue = (search) => {
    setSearchValue(search);
    optionSearchOnChange(search);
  };

  const handleResize = (e, direction, ref, size) => {
    setWidth(width + size?.width);
    setHeight(height + size?.height);
  };

  // success case
  return (
    <>
      <Toast />
      <Dialog
        PaperProps={{ sx: { margin: '0px', padding: ' 0px', overflow: 'hidden' } }}
        PaperComponent={DraggableBrowser}
        maxWidth={false}
        open={open}
        onClose={() => { handleClose(); setIsErrorPopup(false); }}
      >
        {(isErrorPopup && !currFoldersState?.isLoading)
          ? (
            <Box sx={{ padding: '20px 24px', minWidth: '800px' }}>
              <Box>
                <IconButton
                  aria-label="close"
                  onClick={() => { handleClose(); setIsErrorPopup(false); }}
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
              <Box sx={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <Warning color="warning" sx={{ fontSize: '32px' }} />
                <Typography variant="body1">{getErrorMsg()}</Typography>
              </Box>
              <br />
              <Box sx={{ width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={() => onSubmit([])}>Ok</Button>
              </Box>
            </Box>
          )
          : (
            <Resizable
              style={{ width: isErrorPopup ? 'fit-content' : width, height: isErrorPopup ? 'fit-content' : height, margin: 0, padding: 0 }}
              minHeight={!isErrorPopup && 650}
              minWidth={!isErrorPopup && 700}
              maxWidth={1200}
              maxHeight={870}
              defaultSize={{ width: isErrorPopup ? 'fit-content' : width, height: isErrorPopup ? 'fit-content' : height }}
              enable={{ bottomRight: true, bottomLeft: true, topLeft: true }}
              onResizeStop={handleResize}
              bounds="window"
            >
              <Box id="draggableDialog" style={{ cursor: 'move', height: '30px' }}>
                <IconButton
                  aria-label="close"
                  onClick={() => { handleClose(); setIsErrorPopup(false); }}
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

              <DialogContent sx={{ height: 'calc(100% - 30px)' }}>
                {/* breadcrumbs */}
                <Box sx={{ mx: '10px' }} display="flex" justifyContent="space-between" gap={1}>
                  <Box>
                    <Breadcrumbs>
                      {
              ((pathParts.length > 0 && isPathPartStaticLink === true) || pathParts.length === 0 || (sourceConfig && sourceBucket)) ? (
                [<HomeIcon data-testid="initialFolderIcon" key="breadcrumb" sx={{ transform: 'translateY(3px)' }} />]
              ) : (
                <Link data-testid="clickableInitialFolderIcon" href="#" color="inherit" onClick={() => { setSelectedFolders([]); setPathParts(isDuplicate && data?.sourceProject !== 'No Parent' ? pathPartsProp : []); setDuplicatePathParts([]); setSelectedPathId(''); setFrameIoPaths([]); setFrameIoAssetId([]); }}>
                  <HomeIcon sx={{ transform: 'translateY(3px)' }} />
                </Link>
              )
            }
                      {
              sourceConfig && sourceBucket && (
                <Typography color="inherit">{`${sourceConfig} / ${(sourceBucket?.includes(':')) ? sourceBucket?.split(':')[1] : sourceBucket?.includes('#SDNA#') ? getLabel(sourceBucket) : sourceBucket}`}</Typography>
              )
            }

                      {pathParts.length === 0 ? (<Typography>&nbsp;</Typography>) : [undefined]}
                      {
              isFrameIoBrowse && (
                frameIOPaths.map((part, i) => {
                  if (i < frameIOPaths.length - 1 && isPathPartStaticLink === false) {
                    return (
                      <Link
                        data-testid={`pathPart${i}`}
                        key={part?.folder} href="#" color="inherit" underline="hover"
                        onClick={() => {
                          setSelectedPathId(part?.id);
                          setFrameIoPaths(frameIOPaths.slice(0, i + 1));
                          setFrameIoAssetId([]);
                          setSelectedFolders([]);
                        }}
                      >
                        {part?.folder}
                      </Link>
                    );
                  }
                  return (
                    <Typography key={part} color="text.primary">
                      {part?.folder}
                    </Typography>
                  );
                })
              )
            }
                      { !isFrameIoBrowse && (
                        isDuplicate && data?.sourceProject !== 'No Parent' ? duplicatePathParts.map((part, i) => {
                          if (i < duplicatePathParts.length - 1 && isPathPartStaticLink === false) {
                            return (
                              <Link
                                data-testid={`duplicatePathPart${i}`}
                                key={part} href="#" color="inherit" underline="hover"
                                onClick={() => {
                                  setPathParts(pathParts.slice(0, pathPartsProp?.length + i + 1));
                                  setDuplicatePathParts(duplicatePathParts.slice(0, i + 1));
                                }}
                              >
                                {part}
                              </Link>
                            );
                          }
                          return <Typography key={part} color="text.primary">{part}</Typography>;
                        }) : pathParts.map((part, i) => {
                          if (i < pathParts.length - 1 && isPathPartStaticLink === false) {
                            return (
                              <Link
                                data-testid={`pathPart${i}`}
                                key={part} href="#" color="inherit" underline="hover"
                                onClick={() => {
                                  setPathParts(pathParts.slice(0, i + 1));
                                }}
                              >
                                {
                  isFrameIoBrowse
                    ? frameIoFolders?.map((e) => {
                      if (e?.id === selectedPathId) {
                        return e?.folder;
                      }
                    })
                    : isIconik ? (
                      part?.split(':')[1]
                    )
                      : part
                  }
                              </Link>
                            );
                          }
                          return (
                            <Typography key={part} color="text.primary">
                              {
                  isFrameIoBrowse
                    ? frameIoFolders?.map((e) => {
                      if (e?.id === selectedPathId) {
                        return e?.folder;
                      }
                    })
                    : isIconik ? (
                      part?.split(':')[1]
                    )
                      : part
                  }
                            </Typography>
                          );
                        })
                      )}
                    </Breadcrumbs>
                  </Box>
                  {
          sourceBrowse === 'source' ? '' : (
            <Box>
              <Button data-testid="addNewFolder" variant="outlined" sx={{ height: '36px', whiteSpace: 'nowrap' }} onClick={handleOpenAddFolder} startIcon={<PlusIcon />}>Add New Folder</Button>
            </Box>
          )
        }
                </Box>

                <Box sx={{ my: '16px', mb: '24px' }}>
                  <SdInput
                    data-testid="searchFolder"
                    placeholder="Search this directory level (Folder only browse)"
                    variant="outlined"
                    size="small"
                    helperText="You can also select folders using wildcard characters ( * ? ). e.g ?1-disk* "
                    value={searchValue}
                    onChange={(event) => searchAndSetValue(event.target.value)}
                    InputProps={{
                      startAdornment: (
                        <SearchIcon fontSize="small" sx={{ color: 'text.secondary', mr: 1 }} />
                      ),
                      style: {
                        position: 'absolute'
                      },
                      endAdornment: searchValue && (
                        <IconButton
                          data-testid="resetSearchField"
                          sx={{ p: 0 }}
                          onClick={() => searchAndSetValue('')}
                        >
                          <Close fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
                        </IconButton>
                      )
                    }}
                    FormHelperTextProps={{
                      style: {
                        display: 'flex',
                        justifyContent: 'end',
                        position: 'relative',
                        paddingTop: '23px',
                        paddingBottom: '10px'
                      }
                    }}
                  />
                </Box>
                {/* <Divider /> */}

                {/* datagrid */}
                <Box sx={{ height: 'calc(100% - 200px)', width: '100%', overflowY: 'auto' }}>
                  {
          currFoldersState?.isLoading ? (
            <ResourceUnavailable sx={{ width: '100%' }} />
          ) : (
            <SdTable
              dataTestId="currFoldersTable"
              rows={currFoldersState.isLoading ? [] : currFoldersState?.data?.map((f, i) => ({ id: i, name: (isIconik && f !== '..') ? (f?.split(':')[1] || f) : f, ...(isIconik && { path: f }) }))}
              columns={[{
                field: 'name',
                headerName: 'Name.',
                flex: 1,
                renderCell,
              }]}
              columnVisibilityModel={{
                __check__: false
              }}
              rowUniqFieldName="name"
              loading={currFoldersState.isLoading}
              columnHeaderHeight={0}
              density="compact"
              hideFooter
              checkboxSelection
              onRowSelectionModelChange={handleSelect}
              isRowSelectable={(params: GridRowParams) => {
                if (params.row.name.includes('..')) return false;
                return true;
                // return params;
                // return (params?.row?.name !== '' || pathParts.length === 0) && isRowSelectionEnabled(params?.row?.name);
              }}
              borderRadius="0px"
              paginationModel={{ page: 0, pageSize: currFoldersState?.data?.length }}
              pageSizeOptions={[currFoldersState?.data?.length]}
              onRowDoubleClick={(params) => {
                if (!isBlackPearlConfig && !isAlto) {
                  if (params?.row?.name !== '..') {
                    if (!isIconik) {
                      if (isFrameIoBrowse) {
                        let selectedPath = '';
                        frameIoFolders?.forEach((e) => {
                          if (e?.id === params.row.name) {
                            selectedPath += e?.folder;
                          }
                        });
                        setFrameIoPaths([...frameIOPaths, { id: params.row.name, folder: selectedPath }]);
                        setSelectedPathId(params.row.name);
                      }
                      setPathParts([...pathParts, params.id]);
                      if (isDuplicate && data?.sourceProject !== 'No Parent') {
                        setDuplicatePathParts([...duplicatePathParts, params.id]);
                      }
                    }
                    if (isIconik) {
                      setPathParts([...pathParts, params?.row?.path]);
                    }
                    setFrameIoAssetId([]);
                  } else {
                    setFrameIoAssetId([]);
                    if (isFrameIoBrowse) {
                      setFrameIoPaths(frameIOPaths.slice(0, frameIOPaths.length - 1));
                      const backId = frameIOPaths[frameIOPaths?.length - 2]?.id;
                      setSelectedPathId(backId);
                    }
                    setPathParts(pathParts.slice(0, pathParts.length - 1));
                    if (isDuplicate && data?.sourceProject !== 'No Parent') {
                      setDuplicatePathParts(duplicatePathParts.slice(0, duplicatePathParts.length - 1));
                    }
                  }
                  setSelectedFolders([]);
                }
              }}
            />
          )
        }
                </Box>
                {/* <Divider /> */}
                {/* footer? idk */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: '24px', mt: '24px' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'start' }}>
                    <Button
                      data-testid="SelectWildcardFolders"
                      disabled={!(searchValue?.match(/[*,?]/gi)?.length > 0)}
                      onClick={() => {
                        const foldersToAdd = [getFullPath(sourceConfig, sourceBucket, pathParts, searchValue)];
                        onSubmit(foldersToAdd);
                      }}
                    >
                      Select Wildcard Folders
                    </Button>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'end' }}>
                    <Button data-testid="cancelFolderSelect" variant="text" onClick={() => onSubmit([])}>Cancel</Button>
                    <Button
                      data-testid="AddSelectedFolders"
                      disabled={selectedFolders.length === 0 || searchValue?.match(/[*,?]/gi)?.length > 0}
                      onClick={() => {
                        const foldersToAdd = selectedFolders?.map((folder) => (
                          getFullPath(sourceConfig, sourceBucket, pathParts, folder)
                        ));

                        const { result, msg } = canAddFolders(existingPaths, foldersToAdd, 'source');

                        if (result) {
                          onSubmit(foldersToAdd);
                        } else {
                          setFolderWarningModel(true);
                          setError(msg);
                        }

                        if (['frameio']?.includes(configType || project?.sourceObjectProvider)) finalFrameIOFormat(frameIoAssetId);
                      }}
                    >
                      {selectedFolders.length === 0 ? 'Select source folders (0 selected)' : `Add selected folders (${selectedFolders.length} selected)`}
                    </Button>
                  </Box>
                </Box>
              </DialogContent>
            </Resizable>
          )}
      </Dialog>
      <ConfirmationDialog
        message={`Folder will be created in /${pathParts?.length ? pathParts?.join('/') : ''}`}
        onCancel={() => {
          handleCloseAddFolder();
          setAddNewFolder('');
        }}
        disabled={!addNewFolder?.length}
        onConfirm={handleConfirmAddFolder}
        open={AddFolderOpen}
        cancelText="Cancel"
        confirmText="Confirm"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Add new folder"
        extensionField={(
          <FormControl fullWidth variant="outlined" sx={{ mt: 1 }}>
            <SdInput
              data-testid="addNewSubfolder"
              variant="outlined"
              value={addNewFolder}
              onChange={(e) => {
                setAddNewFolder(e.target.value);
              }}
              size="small"
              placeholder="Enter the name of the subfolder you would like to create."
            />
          </FormControl>
        )}
      />
      <ConfirmationDialog
        message={error}
        // onCancel={() => setFolderWarningModel(false)}
        open={folderWarningModel}
        // cancelText="Ok"
        confirmText="Ok"
        onConfirm={() => setFolderWarningModel(false)}
        // cancelBtnColor="primary"
        // cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Folder Warning"
        variant="error"
      />
    </>
  );
};

FolderSelect.propTypes = {
  onSubmit: PropTypes.func,
  pathParts: PropTypes.array,
  isPathPartStaticLink: PropTypes.bool,
  clientMachine: PropTypes.string,
  sourceConfig: PropTypes.string,
  sourceBucket: PropTypes.string,
  existingJobs: PropTypes.array,
  sourceProject: PropTypes.string,
  isDuplicate: PropTypes.bool,
  jobOwner: PropTypes.string,
  sourceBrowse: PropTypes.string,
  foldersPath: PropTypes.string,
  configType: PropTypes.string,
  initialPathParts: PropTypes.array,
  frameIoProjectId: PropTypes.string,
  finalFrameIOFormat: PropTypes.func,
  parent: PropTypes.string,
  // setIsErrorPopup: PropTypes.func,
  ticketInterplayPath: PropTypes.bool,
  open: PropTypes.bool,
  onClose: PropTypes.func,
  isBlackPearl: PropTypes.bool,
  isSourceAtempoConfig: PropTypes.bool,
  isAlto: PropTypes.bool,
};
