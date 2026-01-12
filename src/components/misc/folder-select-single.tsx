/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable array-callback-return */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
import { FC, useEffect, useState, useContext } from 'react';
import PropTypes from 'prop-types';
import { projectApi } from 'src/api/project';
import { useMounted } from 'src/hooks/use-mounted';
import { Box, Breadcrumbs, Button, Dialog, DialogContent, FormControl, IconButton, Link, Typography } from '@material-ui/core';
import SearchIcon from '@mui/icons-material/Search';
import FolderIcon from '@mui/icons-material/Folder';
import HomeIcon from '@mui/icons-material/Home';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import { Close, Info } from '@material-ui/icons';
import { debounce } from 'lodash';
import { SdTable } from 'src/shared/components/sd-table';
import { SdInput } from 'src/shared/components/sd-input';
import { useDialog } from 'src/hooks/use-dialog';
import { useAuth } from 'src/hooks/use-auth';
import useToast from 'src/hooks/use-toast';
import { ProjectContext } from 'src/contexts/project-context';
import { useLocation } from 'react-router-dom';
import WarningIcon from '@material-ui/icons/Warning';
import DraggableBrowser from 'src/shared/utils/dragabbleBrowser';
import { Resizable } from 're-resizable';
import CloseIcon from '@mui/icons-material/Close';
import { getLabel } from 'src/shared/utils/commonFunctions';
import { ConfirmationDialog } from '../confirmation-dialog';
import { Plus as PlusIcon } from '../../icons/plus';

interface FolderSelectSingleProps {
  onSubmit: (newFolder: string) => void;
  pathParts: string[];
  clientMachine: string;
  targetValue?: string;
  sourceConfig?: string;
  sourceBucket?: string;
  isShowTargetLocation?: boolean;
  jobOwner?: boolean;
  isFileSystemConfig?: boolean;
  sourcePathList?: any;
  foldersPath?: string;
  configType?: string;
  parent?: string;
  type?: string;
  // setFrameioTargetAssetId?: (id: string) => void;
  frameIoProjectId?: string;
  targetConfigProvider?: string;
  // setIsErrorPopup?: (type: boolean) => void,
  ticketInterplayPath?: boolean;
  open: boolean;
  onClose?: () => void;
  isTargetAtempoConfig?: boolean;
  isCsvSourceBrowse?: boolean;
}

interface CurrFoldersState {
  data?: string[];
  isLoading?: boolean;
  error?: string;
  statusCode?: number
}

export const FolderSelectSingle: FC<FolderSelectSingleProps> = (props) => {
  const mounted = useMounted();

  // props
  const {
    onSubmit,
    pathParts: pathPartsProp,
    clientMachine,
    targetValue,
    sourceConfig,
    sourceBucket,
    isShowTargetLocation,
    jobOwner = '',
    isFileSystemConfig = false,
    sourcePathList = [],
    foldersPath,
    configType = '',
    parent = '',
    type = '',
    targetConfigProvider = '',
    // setFrameioTargetAssetId,
    frameIoProjectId = '',
    // setIsErrorPopup = () => {},
    ticketInterplayPath = false,
    open,
    onClose: handleClose = () => {},
    isTargetAtempoConfig = false,
    isCsvSourceBrowse = false
  } = props;
  // state
  const { logout } = useAuth();
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [currFoldersState, setCurrFoldersState] = useState<CurrFoldersState>({ isLoading: false });
  const [pathParts, setPathParts] = useState<any[]>(pathPartsProp);
  const [selectedFolder, setSelectedFolder] = useState<string>('');
  const [searchValue, setSearchValue] = useState<string>('');
  const [folders, setFolders] = useState([]);
  const [AddFolderOpen, handleOpenAddFolder, handleCloseAddFolder] = useDialog();
  const [addNewFolder, setAddNewFolder] = useState('');
  const { project } = useContext(ProjectContext);
  const [selectedPathId, setSelectedPathId] = useState('');
  const [isFrameIoBrowse, setIsFrameIoBrowse] = useState(false);
  const [frameIoFolders, setFrameIoFolders] = useState([]);
  const [frameIOPaths, setFrameIoPaths] = useState<any[]>([]);
  const [isTroubleshootingOpen, setTroubleshootingOpen] = useState(false);
  const [width, setWidth] = useState(1050);
  const [isErrorPopup, setIsErrorPopup] = useState(false);
  const [height, setHeight] = useState(650);

  const location = useLocation();
  const tempWorkFlowId = location?.pathname?.split('/');

  const browsePath = frameIOPaths?.map((item) => item?.folder);
  const isIconik = sourceBucket?.includes(':');
  const isAtempoConfig = isTargetAtempoConfig;

  const getFullPath = (sourceConfig, sourceBucket, pathParts: string[], folder: string) => {
    const framePath = [''];
    let fullParts = [''];
    let test = '';
    let sourcePath = '';
    if (sourceConfig && sourceBucket) {
      sourcePath = `${sourceConfig}:${sourceBucket}`;
    }
    if (pathParts.length > 0) {
      if (isFrameIoBrowse) {
        frameIOPaths?.forEach((e) => {
          test = e?.folder;
          framePath.push(test);
        });
        fullParts = framePath;
      } else if (isIconik) {
        const lastFolderId = !folder?.length ? pathParts[pathParts?.length - 1]?.split(':')[0] : folder?.split(':')[0];
        const res = `/${pathParts?.map((e) => e?.split(':')[1])?.join('/')}`;
        fullParts.push(`${lastFolderId}:${res}`);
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
      } else if (isIconik) {
        const lastFolderId = folder?.split(':')[0];
        fullParts.push(!pathParts?.length ? `${lastFolderId}:/${folder?.substring(folder?.indexOf(':') + 1)}` : `${folder?.substring(folder?.indexOf(':') + 1)}`);
      } else {
        fullParts.push(folder);
      }
    }
    return sourcePath + fullParts.join('/');
  };

  const getIconicConfirmButtonPath = (sourceConfig, sourceBucket, pathParts: string[], folder: string) => {
    const res = pathParts?.length > 0 ? `/${pathParts?.map((e) => e?.split(':')[1])?.join('/')}` : '';
    return `${sourceConfig}:${sourceBucket?.substring(sourceBucket?.indexOf(':') + 1)}${res}/${folder?.substring(folder?.indexOf(':') + 1)}`;
  };

  // api
  const getCurrFolders = async () => {
    setCurrFoldersState(() => ({ isLoading: true }));
    setSelectedFolder('');

    try {
      const foundCurrFolders = (sourceConfig && sourceBucket)
        ? await projectApi.getCloudFolderList(sourceConfig, sourceBucket, clientMachine, isIconik ? (!pathParts?.length ? `/${sourceBucket}` : `/${pathParts[pathParts?.length - 1].split(':')[0]}`) : `/${pathParts.join('/')}`)
        : await projectApi.getSourceFolders(clientMachine, (project?.isApiProject === false && ticketInterplayPath) ? `interplay://${pathParts.join('/')}` : `/${pathParts.join('/')}`);
      const foundFolders = Array.isArray(foundCurrFolders) ? foundCurrFolders?.map((i) => (i?.id ? `${i?.id}:${i?.folder}` : i?.folder)) : [];
      if (mounted) {
        setFolders(foundFolders?.filter((item) => item));
        if ((pathParts.length === 0 || (pathPartsProp.length === pathParts.length)) && foundCurrFolders?.statusCode !== 403) {
          if (parent === 'retriveTicket' && foundCurrFolders?.success === '0') {
            setPathParts([]);
          } else {
            setCurrFoldersState({ isLoading: false, data: foundFolders?.filter((item) => item) });
          }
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
    setSelectedFolder('');
    try {
      const foundWanFolders = await projectApi.getWanFolders(path, clientMachine, sourceConfig);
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

  const getAtempoFolders = async () => {
    setCurrFoldersState(() => ({ isLoading: true }));
    setSelectedFolder('');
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

  const handleConfirmAddFolder = (): void => {
    // api

    const postCreateFolder = async () => {
      const payload: any = {
        clientMachine,
        folderPath: isIconik ? (!pathParts?.length ? `/${sourceBucket.split(':')[0]}:${addNewFolder}` : `/${pathParts[pathParts?.length - 1].split(':')[0]}:${addNewFolder}`) : (`${sourceConfig && sourceBucket ? `${sourceConfig}:/${sourceBucket}` : ''}/${pathParts?.length ? `${pathParts?.join('/')}/${addNewFolder}` : `${addNewFolder}`}`),
      };
      if (sourceBucket && sourceConfig) {
        payload.vendorConfig = sourceConfig;
        payload.bucketName = sourceBucket;
      } else {
        payload.newFolder = addNewFolder;
        payload.jobOwner = project?.jobOwner?.length > 0 ? project?.jobOwner : jobOwner;
      }

      try {
        let result;
        if (sourceBucket && sourceConfig) {
          result = await projectApi.createCloudFolder(payload);
        } else {
          result = await projectApi.createFolder(payload);
        }
        if ([20].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))) {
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

    const postFrameIoCreateFolder = async () => {
      const folderPath = frameIOPaths?.map((i) => i?.folder)?.join('/');
      const payload = {
        clientGuid: clientMachine,
        projectId: frameIoProjectId,
        configName: sourceConfig,
        folderPath: frameIOPaths?.length ? `/${folderPath}/${addNewFolder}` : `/${addNewFolder}`
      };

      try {
        const result = await projectApi.createFrameIoFolder(payload);
        getFrameioFolderList();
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

    if (['frameio'].includes(configType)) {
      postFrameIoCreateFolder();
    } else {
      postCreateFolder();
    }
    handleCloseAddFolder();
    setAddNewFolder('');
  };

  // lifecycle hooks
  useEffect(() => {
    if ([20].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) || (parent === 'object' && configType === 'wan') || (parent === 'options' && configType === 'wan')) {
      getWanFolders();
    } else if (([2, 4, 6, 34, 36, 41]?.includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && ['filecatalyst']?.includes(configType)) || ([23, 45]?.includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && ['filecatalyst']?.includes(targetConfigProvider)) || (parent === 'object' && configType === 'filecatalyst') || (parent === 'options' && configType === 'filecatalyst')) {
      getAvideodFilecatalystFolderList();
    } else if ((([2, 4, 6, 23, 34, 36, 41, 45]?.includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && ((![23, 45]?.includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && ['frameio']?.includes(configType)) || (targetConfigProvider?.length && ['frameio'].includes(targetConfigProvider)))) || (type === 'OptionsFrame.IO')) || (parent === 'object' && ['frameio'].includes(configType)) || (parent === 'options' && ['frameio'].includes(configType))) {
      getFrameioFolderList();
    } else if (isAtempoConfig || (parent === 'object' && configType === 'atempo') || (parent === 'options' && configType === 'atempo')) {
      getAtempoFolders();
    } else {
      getCurrFolders();
    }
  }, [pathParts, selectedPathId]);

  // handlers
  const handleSelect = (selectionModel) => {
    // if (selectionModel[0] >= currFoldersState.data.length) return;
    // ^^ When a folder is expanded, handleSelect and getCurrFolders() both get triggered.
    // The state changes actually work as intended outside of 1 scenario which is if handleSelect()
    // runs slower than getCurrFolders() and the selected folder is outside the max index of the
    // new currFolders. This prevents this error from happening. I haven't seen this happen but
    // it's possible I think. Maybe not
    if (selectionModel.length !== 1) {
      setSelectedFolder('');
    } else if (isFrameIoBrowse) {
      let test = '';
      frameIoFolders?.map((e) => {
        if (e?.id === selectionModel[0]) {
          test = e?.folder;
        }
        setSelectedFolder(test);
      });
    } else if (isIconik) {
      const allFolders = currFoldersState?.data?.map((f, i) => ({ id: i, name: f !== '..' ? (f?.split(':')[1] || f) : f, path: f }));
      const selectedFolderPath = allFolders?.map((e) => selectionModel?.includes(e?.name) && e?.path)?.filter((e) => e);
      setSelectedFolder(selectedFolderPath[0]);
    } else {
      setSelectedFolder(selectionModel[0]);
    }
  };

  useEffect(() => {
    if (currFoldersState?.error && currFoldersState?.error?.length > 0) {
      setIsErrorPopup(true);
    } else {
      setIsErrorPopup(false);
    }
  }, [currFoldersState?.error]);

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
      const res = folders.filter((item) => item?.toLowerCase().includes(val.toLowerCase()));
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

  useEffect(() => {
    if (isErrorPopup) {
      setHeight(170);
      setWidth(650);
    } else {
      setHeight(650);
      setWidth(1050);
    }
  }, [isErrorPopup, open]);

  const iconicTargetPath = getFullPath(sourceConfig, sourceBucket, pathParts, selectedFolder);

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
                {!['fileSystem', 'object'].includes(parent) && <WarningIcon color="warning" sx={{ fontSize: '32px' }} />}
                <Typography variant="body1">{getErrorMsg()}</Typography>
                {['fileSystem', 'object'].includes(parent) && <IconButton sx={{ p: 0 }} onClick={() => setTroubleshootingOpen(true)}><WarningIcon color="warning" /></IconButton>}
              </Box>
              <br />
              <Box sx={{ width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={() => onSubmit('')}>Ok</Button>
              </Box>
            </Box>
          )
          : (
            <Resizable
              style={{ margin: 0, padding: 0, width, height }}
              minHeight={!isErrorPopup && 650}
              minWidth={!isErrorPopup && 700}
              maxWidth={1200}
              maxHeight={870}
              defaultSize={{ width, height }}
              enable={{ bottomRight: true, bottomLeft: true, topLeft: true }}
              onResizeStop={handleResize}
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
                <Box sx={{ mt: '0px', width: '100%' }} />
                {/* breadcrumbs */}
                <Box sx={{ mx: '10px' }} display="flex" justifyContent="space-between" gap={1}>
                  <Box>
                    <Breadcrumbs>
                      {pathParts.length === 0 ? (
                        [<HomeIcon data-testid="initialFolderIcon" key="a key" sx={{ transform: 'translateY(3px)' }} />]
                      ) : (
                        <Link color="inherit" onClick={() => { setPathParts([]); setSelectedPathId(''); setFrameIoPaths([]); }}>
                          <HomeIcon data-testid="clickableInitialFolderIcon" sx={{ transform: 'translateY(3px)' }} />
                        </Link>
                      )}
                      {
              sourceConfig && sourceBucket && (
                <Typography color="inherit">{`${sourceConfig} / ${(isIconik && sourceBucket?.includes(':')) ? sourceBucket?.split(':')[1] : sourceBucket?.includes('#SDNA#') ? getLabel(sourceBucket) : sourceBucket}`}</Typography>
              )
            }
                      {pathParts.length === 0 ? (<Typography>&nbsp;</Typography>) : [undefined]}
                      {
              isFrameIoBrowse && (
                frameIOPaths.map((part, i) => {
                  if (i < frameIOPaths.length - 1) {
                    return (
                      <Link
                        data-testid={`pathPart${i}`}
                        key={part?.folder} href="#" color="inherit" underline="hover"
                        onClick={() => {
                          setSelectedPathId(part?.id);
                          setFrameIoPaths(frameIOPaths.slice(0, i + 1));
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
                        pathParts.filter((i) => i !== '').map((part, i) => {
                          if (i < pathParts.length - 1) {
                            return (
                              <Link
                                key={part} color="inherit" underline="hover"
                                onClick={() => {
                                  setPathParts(pathParts.slice(0, i + 1));
                                }}
                                data-testid={`pathPart${i}`}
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
          !isFileSystemConfig && !isCsvSourceBrowse ? (
            <Box>
              <Button data-testid="addNewFolder" variant="outlined" sx={{ height: '36px', whiteSpace: 'nowrap' }} onClick={handleOpenAddFolder} startIcon={<PlusIcon />}>Add New Folder</Button>
            </Box>
          ) : ''
        }
                </Box>

                <Box sx={{ my: '16px' }}>
                  <SdInput
                    data-testid="searchFolder"
                    placeholder="Search this directory level (Folder only browse)"
                    variant="outlined"
                    size="small"
                    value={searchValue}
                    onChange={(event) => searchAndSetValue(event.target.value)}
                    InputProps={{
                      startAdornment: (
                        <SearchIcon fontSize="small" sx={{ color: 'text.secondary', mr: 1 }} />
                      ),
                      endAdornment: searchValue && (
                      <IconButton
                        data-testid="clearSearch"
                        sx={{ p: 0 }}
                        onClick={() => searchAndSetValue('')}
                      >
                        <Close fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
                      </IconButton>
                      )
                    }}
                  />
                </Box>

                {/* datagrid */}
                {!['fileSystem', 'object'].includes(parent) && !isCsvSourceBrowse && (<Typography color="text.secondary" variant="caption">&nbsp;&nbsp;&nbsp;&nbsp;* ctrl/cmd + click to deselect folder</Typography>)}
                <Box sx={{ height: (['fileSystem', 'object'].includes(parent) || isCsvSourceBrowse) ? 'calc(100% - 170px)' : 'calc(100% - 215px)', width: '100%', overflowY: 'auto' }}>
                  {
          currFoldersState?.data?.length === 0 ? (
            // <ResourceUnavailable sx={{ height: '100%', width: '100%' }} />
            <Box display="flex" justifyContent="center" alignItems="center" height="100%">
              <Typography variant="h6">No rows</Typography>
            </Box>
          ) : (
            <SdTable
              getRowId={(row) => row?.name}
              dataTestId="folderSelectSingle"
              rows={currFoldersState?.isLoading ? [] : currFoldersState?.data?.map((f, i) => ({ id: i, name: (isIconik && f !== '..') ? (f?.split(':')[1] || f) : f, ...(isIconik && { path: f }) }))}
              columns={[{
                field: 'name',
                headerName: 'Name.',
                flex: 1,
                renderCell,
              }]}
              rowUniqFieldName="name"
              loading={currFoldersState.isLoading}
              columnHeaderHeight={0}
              density="compact"
              hideFooter
              checkboxSelection={false}
              disableMultipleRowSelection
              onRowSelectionModelChange={handleSelect}
              isRowSelectable={(params: any) => params.name !== '' && (params.row.name !== '..') && !['fileSystem', 'object'].includes(parent)}
              borderRadius="0px"
              paginationModel={{ page: 0, pageSize: currFoldersState?.data?.length }}
              pageSizeOptions={[currFoldersState?.data?.length]}
              onRowDoubleClick={(params) => {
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
                  }
                  if (isIconik) {
                    setPathParts([...pathParts, params?.row?.path]);
                  }
                } else {
                  if (isFrameIoBrowse) {
                    setFrameIoPaths(frameIOPaths.slice(0, frameIOPaths.length - 1));
                    const backId = frameIOPaths[frameIOPaths?.length - 2]?.id;
                    setSelectedPathId(backId);
                  }
                  setPathParts(pathParts.slice(0, pathParts.length - 1));
                }
              }}
            />
          )
        }
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'end', gap: '24px', mt: '24px', width: '100%' }}>
                  <Button data-testid="cancelFolderSelect" variant="text" onClick={() => onSubmit(targetValue)}>Cancel</Button>
                  {
          isShowTargetLocation && (
            <Button
              data-testid="AddSelectedFolders"
              onClick={() => {
                const foldersToAdd = getFullPath(sourceConfig, sourceBucket, pathParts, selectedFolder);
                onSubmit(foldersToAdd);
              }}
              disabled={(isCsvSourceBrowse && !selectedFolder?.length) || ([2]?.includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && !selectedFolder?.length)}
            >
              {isCsvSourceBrowse ? (selectedFolder?.length ? 'Add selected folder' : 'Select source folder') : (
                <>
                  <Typography variant="button">Confirm target location:&nbsp;</Typography>
                  <b>{`${sourceBucket?.includes(':') ? getIconicConfirmButtonPath(sourceConfig, sourceBucket, pathParts, selectedFolder) : getFullPath(sourceConfig, sourceBucket, pathParts, selectedFolder)}`}</b>
                </>
              )}

            </Button>
          )
        }
                </Box>
              </DialogContent>
            </Resizable>
          )}
      </Dialog>
      <ConfirmationDialog
        message={`Folder will be created in ${sourceConfig && sourceBucket ? `/${sourceConfig}/${isIconik ? sourceBucket?.split(':')[1] : sourceBucket}` : ''}${(sourceConfig && sourceBucket) ? '/' : ' /'}${['frameio'].includes(configType) ? frameIOPaths?.length ? browsePath.join('/') : '' : pathParts?.length ? (isIconik ? pathParts?.map((item) => item?.split(':')[1])?.filter((item) => item) : pathParts)?.join('/') : ''}`}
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
              data-testid="AddSelectedFolders"
              variant="outlined"
              value={addNewFolder}
              onChange={(e) => setAddNewFolder(e.target.value)}
              size="small"
              placeholder="Enter the name of the subfolder you would like to create."
            />
          </FormControl>
        )}
      />
      <ConfirmationDialog
        message="If you are getting a “Unable to browse config” error, you may want to check if the keys and/or licenses have expired for the provider. If you need more help, contact StorageDNA support."
        onCancel={() => setTroubleshootingOpen(false)}
        onConfirm={() => setTroubleshootingOpen(false)}
        open={isTroubleshootingOpen}
        confirmText="Ok"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Troubleshooting"
        variant="warning"
      />

    </>
  );
};

FolderSelectSingle.defaultProps = {
  pathParts: [],
  clientMachine: '',
  targetValue: '',
  sourceConfig: '',
  sourceBucket: '',
  isShowTargetLocation: true,
  isFileSystemConfig: false,
};

FolderSelectSingle.propTypes = {
  onSubmit: PropTypes.func,
  pathParts: PropTypes.array,
  clientMachine: PropTypes.string,
  targetValue: PropTypes.string,
  sourceConfig: PropTypes.string,
  sourceBucket: PropTypes.string,
  isShowTargetLocation: PropTypes.bool,
  jobOwner: PropTypes.bool,
  isFileSystemConfig: PropTypes.bool,
  sourcePathList: PropTypes.array,
  foldersPath: PropTypes.string,
  configType: PropTypes.string,
  parent: PropTypes.string,
  type: PropTypes.string,
  frameIoProjectId: PropTypes.string,
  targetConfigProvider: PropTypes.string,
  // setIsErrorPopup: PropTypes.func,
  ticketInterplayPath: PropTypes.bool,
  open: PropTypes.bool,
  onClose: PropTypes.func,
  isTargetAtempoConfig: PropTypes.bool,
  isCsvSourceBrowse: PropTypes.bool,
};
