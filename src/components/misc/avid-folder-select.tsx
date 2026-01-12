/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-lonely-if */
/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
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
import { Close } from '@material-ui/icons';
import { GridRowParams } from '@mui/x-data-grid-pro';
import { SdTable } from 'src/shared/components/sd-table';
import { SdInput } from 'src/shared/components/sd-input';
import wcmatch from 'wildcard-match';
import { useDialog } from 'src/hooks/use-dialog';
import { useAuth } from 'src/hooks/use-auth';
import useToast from 'src/hooks/use-toast';
import { ProjectContext } from 'src/contexts/project-context';
import { useLocation } from 'react-router-dom';

import { darkBackground, darkText, lightNeutral } from 'src/colors';
import { AvidEodWorkspace } from 'src/icons/avidEodWorkspace';
import { EditBay } from 'src/icons/editBay';
import { Tooltip } from '@mui/material';
import WarningIcon from '@material-ui/icons/Warning';
import CloseIcon from '@mui/icons-material/Close';
import { Resizable } from 're-resizable';
import DraggableBrowser from 'src/shared/utils/dragabbleBrowser';
import { Plus as PlusIcon } from '../../icons/plus';
import { ResourceUnavailable } from '../resource-unavailable';
import { ConfirmationDialog } from '../confirmation-dialog';

interface FolderSelectProps {
  onSubmit: (newFolders: string[]) => void;
  setInitialPath?: (path: any) => void;
  initialPath?: string;
  pathParts: string[];
  clientMachine: string;
  sourceConfig?: string;
  sourceBucket?: string;
  existingJobs?: string[];
  isMulti?: boolean;
  sourceProject?: any;
  isDuplicate?: boolean;
  jobOwner?: string;
  sourceBrowse?: string;
  foldersPath?: string;
  folderType?: string;
  clientGuid?: string;
  vendorConfig?: string;
  previousFolders?: any;
  oppositeSideInitialPath?: any;
  workflowId?: any;
  configType?: any;
  parent?: string;
  // setIsErrorPopup?: (type: boolean) => void;
  open: boolean;
  onClose: () => void;
}

interface CurrFoldersState {
  data?: any[];
  isLoading?: boolean;
  error?: string;
}

export const AvidFolderSelect: FC<FolderSelectProps> = (props) => {
  const mounted = useMounted();
  const {
    onSubmit,
    setInitialPath,
    initialPath,
    pathParts: pathPartsProp,
    clientMachine,
    sourceConfig,
    sourceBucket,
    // existingJobs: existingPaths,
    sourceProject: data,
    isDuplicate,
    jobOwner = '',
    sourceBrowse = '',
    folderType = '',
    clientGuid = '',
    vendorConfig = '',
    workflowId = '',
    previousFolders = [],
    oppositeSideInitialPath = '',
    configType = '',
    parent = '',
    // setIsErrorPopup = () => {},
    open,
    onClose: handleClose = () => {},
  } = props;
  // state
  const { logout } = useAuth();
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [currFoldersState, setCurrFoldersState] = useState<CurrFoldersState>({ isLoading: false });
  const [pathParts, setPathParts] = useState<any[]>(pathPartsProp);
  const [duplicatePathParts, setDuplicatePathParts] = useState<any[]>(initialPath ? [...pathPartsProp] : []);
  const [selectedFolders, setSelectedFolders] = useState<string[]>([]);
  const [searchValue, setSearchValue] = useState<string>('');
  const [folders, setFolders] = useState([]);
  const [AddFolderOpen, handleOpenAddFolder, handleCloseAddFolder] = useDialog();
  const [addNewFolder, setAddNewFolder] = useState('');
  const [isFetchEditBay, setIsFetchEditBay] = useState(false);
  const [selectedRowData, setSelectedRowData] = useState([]);
  const { project } = useContext(ProjectContext);
  const [isAvidMediaFolderList, setIsAvidMediaFolderList] = useState(false);
  const [folderWarningModel, setFolderWarningModel] = useState(false);
  const [isEditBayVisible, setIsEditBayVisible] = useState(true);
  const [warningType, setWarningType] = useState('');
  const [isTroubleshootingOpen, setTroubleshootingOpen] = useState(false);
  const [width, setWidth] = useState(1050);
  const [height, setHeight] = useState(675);
  const [isErrorPopup, setIsErrorPopup] = useState(false);

  const location = useLocation();
  const tempWorkFlowId = location?.pathname?.split('/');

  const listFolder = [];
  let newArr = [];

  const isUpAvidJob = ((project?.multiJobProjectType !== '') && (['AVIDEODMEDIA', 'AVIDPROJECT', 'AVIDPROJECTFOLDER']?.includes(project?.multiJobProjectType)) && project?.projectFlowDescription === 'FS to Remote Target');
  const isDownAvidJob = ((project?.multiJobProjectType !== '') && (['AVIDEODMEDIA', 'AVIDPROJECT', 'AVIDPROJECTFOLDER']?.includes(project?.multiJobProjectType)) && ['Remote Target to FS', 'Remote Source to Remote Target'].includes(project?.projectFlowDescription));

  // const isUpAvidFolderJob = project?.multiJobProjectType !== '' && project?.multiJobProjectType === 'DISKTODISK' && project?.jobName?.toLowerCase()?.includes('up');
  // const isDownAvidFolderJob = project?.multiJobProjectType !== '' && project?.multiJobProjectType === 'DISKTODISK' && project?.jobName?.toLowerCase()?.includes('down');

  const isDualAvidJob = project?.multiJobProjectType !== '' && project?.multiJobProjectType === 'DISKTODISK' && project?.projectFlowDescription === 'FS to FS';

  const editBay = (([24].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && folderType === 'local') || (isDuplicate && folderType === 'local' && isUpAvidJob && project?.multiJobProjectType === 'AVIDEODMEDIA'));

  const getFullPath = (sourceConfig, sourceBucket, pathParts: string[], folder: string) => {
    if (sourceConfig && sourceBucket) {
      const fullPathParts = pathParts.map((path) => `/${path}`);
      return `${fullPathParts.join('')}/${folder}`;
    }
    const fullParts = [''];
    let sourcePath = '';
    if (sourceConfig && sourceBucket) sourcePath = `${sourceConfig}:${sourceBucket}`;
    if (pathParts.length > 0 && isEditBayVisible) fullParts.push(...pathParts);
    if ((folder && folder !== '') && isEditBayVisible) fullParts.push(folder);
    if (!isEditBayVisible && (folder && folder !== '')) {
      fullParts.push(folder);
    }
    if (!isEditBayVisible) {
      return sourcePath + fullParts.filter((e) => e).join('/');
    }
    return sourcePath + fullParts.join('/');
  };

  // api
  const getAvideodFilecatalystFolderList = async () => {
    setCurrFoldersState(() => ({ isLoading: true }));
    const clientMachine = isDuplicate ? project?.clientmachineId : clientGuid;
    try {
      const foundFolders = await projectApi.getAvideodFilecatalystFolderList(clientMachine, 'avideod', vendorConfig, `/${pathParts.join('/')}`);

      if (mounted) {
        foundFolders?.map((e) => listFolder.push({ folder: e?.folder, type: e?.type }));

        if (([24, 25, 32].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && folderType === 'remote') || ((isDuplicate && isDownAvidJob && folderType === 'local'))) {
          newArr = listFolder.map((item) => {
            if (item?.folder?.charAt(item?.folder?.length - 1) !== '@') {
              return item;
            }
          }).filter((e) => e);
        }
        const tempArr = newArr.map((e) => ({ folder: e?.folder, type: e?.type }));
        setFolders(tempArr);

        if (pathParts.length === 0 || (pathPartsProp.length === pathParts.length)) {
          setCurrFoldersState({ isLoading: false, data: (([24, 25, 32].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && folderType === 'remote') || (isDuplicate && isDownAvidJob && folderType === 'local')) ? newArr : listFolder });
        } else {
          if (([24, 25, 32].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && folderType === 'remote') || (isDuplicate && isDownAvidJob && folderType === 'local')) {
            setCurrFoldersState({ isLoading: false, data: [{ folder: '..', type: '' }, ...newArr] });
          } else {
            setCurrFoldersState({ isLoading: false, data: [{ folder: '..', type: '' }, ...listFolder] });
          }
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
  const getFetchAvidEditBays = async (data) => {
    setCurrFoldersState(() => ({ isLoading: true }));
    const clientMachine = isDuplicate ? project?.clientmachineId : clientGuid;
    try {
      const foundFolders = await projectApi.getFetchAvidEditBays(clientMachine, `/${data.join('/')}`, vendorConfig);

      if (mounted) {
        setFolders(foundFolders);
        foundFolders?.map((e) => listFolder.push({ folder: e?.folder, type: e?.type }));
        setIsEditBayVisible(false);
        setIsAvidMediaFolderList(false);
        setIsFetchEditBay(false);
        if (pathParts.length === 0 || (pathPartsProp.length === pathParts.length)) {
          setCurrFoldersState({ isLoading: false, data: listFolder });
        } else {
          setCurrFoldersState({ isLoading: false, data: [{ folder: '..', type: '' }, ...listFolder] });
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
  const getAvidMediaFolderListing = async () => {
    setCurrFoldersState(() => ({ isLoading: true }));
    const clientMachine = isDuplicate ? project?.clientmachineId : clientGuid;
    try {
      const foundFolders = await projectApi.getAvidMediaFolderListing(clientMachine, `/${pathParts.join('/')}`, vendorConfig);
      if (mounted) {
        setFolders(foundFolders);
        foundFolders?.map((e) => listFolder.push({ folder: e?.folder, type: e?.type }));

        if (pathParts.length === 0 || (pathPartsProp.length === pathParts.length)) {
          setCurrFoldersState({ isLoading: false, data: listFolder });
        } else {
          setCurrFoldersState({ isLoading: false, data: [{ folder: '..', type: '' }, ...listFolder] });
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
  const getCurrFolders = async () => {
    setCurrFoldersState(() => ({ isLoading: true }));
    try {
      const foundFolders = (sourceConfig && sourceBucket)
        ? await projectApi.getCloudFolderList(sourceConfig, sourceBucket, clientMachine, `/${pathParts.join('/')}`)
        : await projectApi.getSourceFolders(clientMachine, `/${pathParts.join('/')}`);
      // : await projectApi.getSourceFolders(clientMachine, `${initialPath || ''}/${pathParts.join('/')}`);
      if (mounted) {
        const folderData = foundFolders.map(({ folder, type }) => ({ folder, type }));
        setFolders(folderData);
        foundFolders?.map(({ folder, type }) => listFolder.push({ folder, type }));

        if (pathParts.length === 0 || (pathPartsProp.length === pathParts.length)) {
          setCurrFoldersState({ isLoading: false, data: listFolder });
        } else {
          setCurrFoldersState({ isLoading: false, data: [{ folder: '..', type: '' }, ...listFolder] });
          // this gives us the 'go up 1 folder' option whenever we aren't at the root. BEEG BRAIN.
        }
      }
    } catch (err) {
      console.error(err.message);
      if (mounted) setCurrFoldersState({ isLoading: false, error: err.message });
    }
  };

  // useEffect(() => {
  //   if (isAvidMediaFolderList) {
  //     getFetchAvidEditBays();
  //   }
  // }, [pathParts]);

  useEffect(() => {
    if (selectedRowData?.length) {
      selectedRowData?.map((item) => {
        if (item?.type === 'WORKSPACE') {
          setIsFetchEditBay(true);
        }
      });
    } else {
      setIsFetchEditBay(false);
    }
  }, [selectedRowData]);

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
        getCurrFolders();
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

  //   const shouldDisableFolderSelect = useCallback(
  //     () => {
  //       const currentPath = `/${pathParts.join('/')}`;
  //       let isDisabled = false;
  //       existingPaths?.forEach((path) => {
  //         if (currentPath.startsWith(path)) {
  //           isDisabled = true;
  //         }
  //       });
  //       return isDisabled;
  //     },
  //     [existingPaths, pathParts],
  //   );

  //   const isRowSelectionEnabled = useCallback(
  //     (name) => {
  //       if (shouldDisableFolderSelect()) {
  //         return false;
  //       }
  //       let selectedPath = `/${pathParts.join('/')}/${name}`;

  //       selectedPath = selectedPath[1] === '/' ? selectedPath.slice(1) : selectedPath;

  //       return !existingPaths?.includes(selectedPath);
  //     },
  //     [currFoldersState, pathParts, existingPaths]
  //   );

  // handlers
  const handleSelect = (selectionModel) => {
    if (editBay) {
      const selectedIDs = new Set(Array.isArray(selectionModel) ? selectionModel : [selectionModel]);
      const selectedRows = folders?.filter((row) => selectedIDs.has(row.folder));
      // setPathParts([...pathParts, selectionModel]);
      setSelectedRowData(selectedRows);
      setSelectedFolders(selectionModel);
    }
    setSelectedFolders(selectionModel);

    // const folderList = selectionModel.filter((name) => isRowSelectionEnabled(name));
    // setSelectedFolders(folderList);
  };

  // lifecycle hooks
  useEffect(() => {
    if (!isAvidMediaFolderList) {
      if (([24, 25, 32].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && folderType === 'remote') || (isDuplicate && isDownAvidJob && folderType === 'local') || configType === 'avideod') {
        getAvideodFilecatalystFolderList();
      } else if (editBay) {
        getAvidMediaFolderListing();
      } else {
        getCurrFolders();
      }
    }
  }, [pathParts]);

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
          <Tooltip title={`${cellValues?.row?.type === 'WORKSPACE' ? 'Workspace' : cellValues?.row?.type === 'EDITBAY' ? 'Editbays' : ''}`}>
            <Box
              sx={{ display: 'flex', alignItems: 'center' }}
            >
              {
              cellValues?.row?.type === 'WORKSPACE' ? (
                <AvidEodWorkspace sx={{ pr: '4px', width: '25px' }} />
              ) : cellValues?.row?.type === 'EDITBAY' ? (
                <EditBay sx={{ pr: '4px' }} />
              ) : (
                <FolderIcon sx={{ pr: '8px', color: lightNeutral[600] }} />
              )
            }
              {cellValues.value}
            </Box>
          </Tooltip>
        )
      }
    </>
  );

  // const optionSearchOnChange = debounce((val) => {
  //   if (val) {
  //     const res = folders?.filter((item) => {
  //       if (val.match(/[*,?]/gi)?.length > 0) {
  //         const isMatch = wcmatch(val);
  //         return isMatch(item?.toLowerCase());
  //       }
  //       return item?.toLowerCase().includes(val?.toLowerCase());
  //     });
  //     setCurrFoldersState({ isLoading: false, data: res });
  //   } else {
  //     setCurrFoldersState({ isLoading: false, data: folders });
  //   }
  // }, 300);

  const optionSearchOnChange = (val) => {
    if (val) {
      const res = folders?.filter(({ folder, type }) => {
        if (val.match(/[*,?]/gi)?.length > 0) {
          const isMatch = wcmatch(val);
          return isMatch(folder?.toLowerCase());
        }
        return folder?.toLowerCase().includes(val?.toLowerCase());
      });
      setCurrFoldersState({ isLoading: false, data: res });
    } else {
      setCurrFoldersState({ isLoading: false, data: folders });
    }
  };

  const searchAndSetValue = (search) => {
    setSearchValue(search);
    optionSearchOnChange(search);
  };

  const customLicenseOverlay = () => (
    <Box display="flex" justifyContent="center" alignItems="center">
      {
        (currFoldersState?.isLoading && (([24, 25, 32].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && folderType === 'remote') || (isDuplicate && isDownAvidJob && folderType === 'local'))) ? (
          <Box display="flex" flexDirection="column" justifyContent="center">
            <Box>
              <Box height="0px">
                <ResourceUnavailable
                  sx={{
                    m: '0px',
                    p: '5px'
                  }}
                />
              </Box>
              <Box sx={{ mt: '50px', pb: '10px' }}>
                <Typography variant="caption" fontSize="small" color={darkBackground.dark}>Browsing the remote file system may take longer</Typography>
              </Box>
            </Box>
          </Box>
        ) : (
          <Box>
            <ResourceUnavailable />
          </Box>
        )
      }
    </Box>
  );

  const getWarningMessage = (type) => {
    if (warningType === 'parentNotMatched') {
      return `You can add folders only from the parent level directory "${initialPath || '/'}" that you initially added.If you wish to add any other directory please clear the initial folder selection and add the desired folder.`;
    } if (warningType === 'rootLevel') {
      return 'You cannot add any root level folder(s).';
    } if (warningType === 'immediateParentOfOppositeSide') {
      if (folderType === 'local') {
        return 'You cannot add this folder(s) because it is the parent of the folder(s) selected in the target. To proceed, please clear the current selection in the target and then add the desired folder.';
      }
      return 'You cannot add this folder(s) because it is the parent of the folder(s) selected in the source. To proceed, please clear the current selection in the source and then add the desired folder.';
    }
    return 'Selected folder already exists in the list.';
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
      setHeight(675);
      setWidth(1050);
    }
  }, [isErrorPopup, open]);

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
              <Box>
                <Box sx={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  {!['fileSystem', 'object'].includes(parent) && <WarningIcon color="warning" sx={{ fontSize: '32px' }} />}
                  <Typography variant="body1">{getErrorMsg()}</Typography>
                  {['fileSystem', 'object'].includes(parent) && <IconButton sx={{ p: 0 }} onClick={() => setTroubleshootingOpen(true)}><WarningIcon color="warning" sx={{ mt: '2px' }} /></IconButton>}
                </Box>
                <br />
                <Box sx={{ width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
                  <Button variant="outlined" onClick={() => onSubmit([])}>Ok</Button>
                </Box>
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
                ((pathParts.length > 0) || pathParts.length === 0 || (sourceConfig && sourceBucket)) ? (
                  [<HomeIcon data-testid="initialFolderIcon" key="breadcrumbs" sx={{ transform: 'translateY(3px)' }} />]
                ) : (
                  <Link
                    data-testid="clickableInitialFolderIcon" href="#" color="inherit" onClick={() => {
                      if (initialPath) {
                        setWarningType('parentNotMatched');
                        setFolderWarningModel(true);
                      } else {
                        setPathParts(isDuplicate && data?.sourceProject !== 'No Parent' ? pathPartsProp : []);
                        setDuplicatePathParts([]);
                      }
                    }}
                  >
                    <HomeIcon sx={{ transform: 'translateY(3px)' }} />
                  </Link>
                )
              }
                      {
                sourceConfig && sourceBucket && (
                  <Typography color="inherit">{`${sourceConfig} / ${sourceBucket}`}</Typography>
                )
              }
                      {pathParts.length === 0 ? (<Typography>&nbsp;</Typography>) : [undefined]}
                      {
                isDuplicate && data?.sourceProject !== 'No Parent' ? duplicatePathParts.map((part, i) => {
                  if (i < duplicatePathParts.length - 1) {
                    return (
                      <Link
                        data-testid={`duplicatePathPart${i}`}
                        key={part} href="#" color="inherit" underline="hover"
                        onClick={() => {
                          if (initialPath) {
                            setWarningType('parentNotMatched');
                            setFolderWarningModel(true);
                          } else {
                            setPathParts(pathParts.slice(0, pathPartsProp?.length + i + 1));
                            setDuplicatePathParts(duplicatePathParts.slice(0, i + 1));
                          }
                        }}
                      >
                        {part}
                      </Link>
                    );
                  }
                  return <Typography key={part} color="text.primary">{part}</Typography>;
                }) : pathParts.map((part, i) => {
                  if (i < pathParts.length - 1) {
                    return (
                      <Link
                        data-testid={`pathPart${i}`}
                        key={part} href="#" color="inherit" underline="hover"
                        onClick={() => {
                          if (initialPath) {
                            setWarningType('parentNotMatched');
                            setFolderWarningModel(true);
                          } else {
                            setPathParts(pathParts.slice(0, i + 1));
                          }
                        }}
                      >
                        {part}
                      </Link>
                    );
                  }
                  return <Typography key={part} color="text.primary">{part}</Typography>;
                })
              }
                    </Breadcrumbs>
                  </Box>
                  {
            (sourceBrowse === 'source' || configType === 'avideod') ? '' : (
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
                    helperText={parent !== 'object' && 'You can also select folders using wildcard characters ( * ? ). e.g ?1-disk* '}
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
                      ),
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

                {/* datagrid */}
                <Box sx={{ height: parent === 'object' ? 'calc(100% - 150px)' : (editBay ? 'calc(100% - 215px)' : 'calc(100% - 190px)'), width: '100%', overflowY: 'auto', paddingTop: parent === 'object' ? '40px' : '0px' }}>
                  {
                    <SdTable
                      dataTestId="currFoldersTable"
                      rows={(currFoldersState.isLoading ? [] : currFoldersState?.data?.map((f, i) => ({ id: i, name: f?.folder, type: f?.type })))}
                      columns={[{
                        field: 'name',
                        headerName: 'Name.',
                        flex: 1,
                        renderCell,
                      }]}
                      columnVisibilityModel={{
                        __check__: true
                      }}
                      rowUniqFieldName="name"
              //   loading={currFoldersState.isLoading}
                      columnHeaderHeight={0}
                      density="compact"
                      hideFooter
                      getRowId={(row) => row.name}
                      checkboxSelection
                      onRowSelectionModelChange={handleSelect}
                      isRowSelectable={(params: GridRowParams) => {
                        let res = false;
                        if (params.row.name.includes('..')) {
                          res = false;
                        } else if (([24].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && folderType === 'remote') || (isDuplicate && isDownAvidJob && project?.multiJobProjectType === 'AVIDEODMEDIA')) {
                          folders?.map((item) => {
                            if (item?.folder === params.row.name) {
                              if (item?.type !== 'EDITBAY') {
                                res = false;
                              } else {
                                res = true;
                              }
                            }
                          });
                        } else if (([24].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && folderType === 'local') || (isDuplicate && isUpAvidJob && project?.multiJobProjectType === 'AVIDEODMEDIA')) {
                          folders?.map((item) => {
                            if (item?.folder === params.row.name) {
                              if (item?.type === 'NORMAL') {
                                res = false;
                              } else {
                                res = true;
                              }
                            }
                          });
                        } else {
                          res = true;
                        }
                        return res;
                        // return params;
                        // return (params?.row?.name !== '' || pathParts.length === 0) && isRowSelectionEnabled(params?.row?.name);
                      }}
                      borderRadius="0px"
              // paginationModel={{ page: 0, pageSize: currFoldersState?.data?.length }}
              // pageSizeOptions={[currFoldersState?.data?.length]}
                      onRowDoubleClick={(params: any) => {
                        if (!initialPath && initialPath !== '') {
                          if (params.id !== '..') {
                            if (!isEditBayVisible) {
                              return false;
                            }

                            if (oppositeSideInitialPath?.length > 0) {
                              const currentPath = getFullPath(sourceConfig, sourceBucket, pathParts, params?.id);
                              if (oppositeSideInitialPath === currentPath) {
                                setWarningType('immediateParentOfOppositeSide');
                                setFolderWarningModel(true);
                                return false;
                              }
                            }

                            setPathParts([...pathParts, params.id]);
                            if (isDuplicate && data?.sourceProject !== 'No Parent') {
                              setDuplicatePathParts([...duplicatePathParts, params.id]);
                            }
                          } else if ((([24].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && folderType === 'local') || (isDuplicate && isUpAvidJob)) && params.id !== '..') {
                            folders?.map((item) => {
                              if (item?.folder === params.row.name) {
                                if (item?.type === 'EDITBAY') {
                                  return false;
                                }
                                return true;
                              }
                            });
                            setSearchValue('');
                          } else {
                            setPathParts(pathParts.slice(0, pathParts.length - 1));
                            if (isDuplicate && data?.sourceProject !== 'No Parent') {
                              setDuplicatePathParts(duplicatePathParts.slice(0, duplicatePathParts.length - 1));
                            }
                            setSearchValue('');
                          }
                          setSelectedFolders([]);
                          setIsFetchEditBay(false);
                          setIsEditBayVisible(true);
                          setSearchValue('');
                        } else if (initialPath) {
                          setWarningType('parentNotMatched');
                          setFolderWarningModel(true);
                        }
                      }}
                      slots={{
                        noRowsOverlay: customLicenseOverlay,
                      }}
                    />
          }
                </Box>
                {/* {
        (currFoldersState?.isLoading && [24, 25].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && folderType === 'remote') ? (
          <Box display="flex" justifyContent="end">
            <Typography variant="caption" fontSize="small" color="text.secondary">Browsing the remote file system may take longer</Typography>
          </Box>
        ) : ''
      } */}
                {/* <Divider /> */}
                {
        editBay && (
        <Box>
          <Typography variant="body2" color={darkText.secondary} sx={{ mt: 1 }}>
            You must select Avid edit bays. Click on the "Fetch Edit Bays" button to get a list of edit bays.
          </Typography>
        </Box>
        )
      }
                {/* footer? idk */}
                <Box sx={{ display: 'flex', justifyContent: editBay && isEditBayVisible ? 'space-between' : 'end', gap: '24px', mt: '24px' }}>
                  {
            editBay && isEditBayVisible ? (
              <Box sx={{ display: 'flex', justifyContent: 'start' }}>
                <Button
                  data-testid="SelectWildcardFolders"
                  disabled={!isFetchEditBay}
                  onClick={() => {
                    const foldersToAdd = selectedFolders.map((folder) => (
                      getFullPath(sourceConfig, sourceBucket, pathParts, folder)
                    ));
                    const data = foldersToAdd.join('/').split('/').filter((e) => e);
                    setPathParts(data);
                    setIsAvidMediaFolderList(true);
                    getFetchAvidEditBays(data);
                    setSelectedFolders([]);
                  }}
                  startIcon={<SearchIcon />}
                >
                  Fetch Edit Bays
                </Button>
              </Box>
            ) : ''
          }

                  <Box sx={{ display: 'flex', justifyContent: 'end' }}>
                    <Button data-testid="cancelFolderSelect" variant="text" onClick={() => onSubmit([])}>Cancel</Button>
                    { configType !== 'avideod' && (
                    <Button
                      data-testid="AddSelectedFolders"
                      disabled={selectedFolders.length === 0 || searchValue?.match(/[*,?]/gi)?.length > 0 || (selectedFolders.length && isFetchEditBay)}
                      onClick={() => {
                        let foldersToAdd = selectedFolders.map((folder) => (
                          getFullPath(sourceConfig, sourceBucket, pathParts, folder)
                        ));
                        const newPaths = [];
                        let index = null;
                        foldersToAdd.map((e) => {
                          const path = e?.split('/');
                          if (isDuplicate && project?.multiJobProjectType === 'AVIDEODMEDIA' && (isDownAvidJob || isUpAvidJob)) {
                            path.map((e, num) => {
                              if (e === 'Avid MediaFiles') {
                                index = num - 1;
                              }
                            });
                          } else {
                            index = path?.length - 1;
                          }
                          const newArr = [
                            ...path.slice(0, index),
                            '.',
                            ...path.slice(index)
                          ].filter((e) => e);
                          newPaths.push(newArr);
                        });

                        const mediaDownNewFolders = newPaths.map((e) => `${vendorConfig}:/${e.join('/')}`);
                        const mediaUpNewFolders = newPaths.map((e) => `/${e?.join('/')}`);
                        const projectUpNewFolders = newPaths.map((e) => `/${e?.join('/')}`);
                        const projectDownNewFolders = newPaths.map((e) => `${vendorConfig}:/${e.join('/')}`);
                        const dualFolderUpNewFolders = newPaths.map((e) => `/${e?.join('/')}`);
                        const dualFolderDownNewFolders = newPaths.map((e) => `/${e.join('/')}`);

                        if (isDuplicate && (['AVIDPROJECT', 'AVIDPROJECTFOLDER']?.includes(project?.multiJobProjectType)) && isDownAvidJob) {
                          foldersToAdd = projectDownNewFolders;
                        } else if (isDuplicate && (['AVIDPROJECT', 'AVIDPROJECTFOLDER']?.includes(project?.multiJobProjectType)) && isUpAvidJob) {
                          foldersToAdd = projectUpNewFolders;
                        } else if (isDuplicate && project?.multiJobProjectType === 'AVIDEODMEDIA' && isDownAvidJob) {
                          foldersToAdd = mediaDownNewFolders;
                        } else if (isDuplicate && project?.multiJobProjectType === 'AVIDEODMEDIA' && isUpAvidJob) {
                          foldersToAdd = mediaUpNewFolders;
                        } else if (isDuplicate && project?.multiJobProjectType === 'DISKTODISK' && isDualAvidJob) {
                          foldersToAdd = dualFolderDownNewFolders;
                        }

                        const newPath = `/${pathParts.join('/')}`;
                        let canAdd = true;

                        if (([24, 25, 32, 22].includes(workflowId) && pathParts.length === 0) || (isDuplicate && project?.multiJobProjectType.length > 0 && pathParts.length === 0)) {
                          canAdd = false;
                          setWarningType('rootLevel');
                        }

                        if (oppositeSideInitialPath?.length > 0) {
                          if (canAdd) {
                            const temp = foldersToAdd?.some((e) => oppositeSideInitialPath === e);
                            if (!temp) {
                              canAdd = true;
                            } else {
                              canAdd = false;
                              setWarningType('immediateParentOfOppositeSide');
                            }
                          }
                        }

                        // restricting the folder selection when jobid = 25 and user has alre4ady added folder previously
                        if (previousFolders.length > 0 && [25, 32, 22].includes(workflowId)) {
                          // Only folders from the parent of the 1st item added.
                          if (canAdd) {
                            let requiredPath = '';
                            requiredPath = `${previousFolders[0]?.substring(0, previousFolders[0]?.lastIndexOf('/'))}`;
                            if (requiredPath === (newPath === '/' ? '' : newPath)) {
                              canAdd = true;
                            } else {
                              canAdd = false;
                              setWarningType('parentNotMatched');
                            }
                          }
                        }

                        if (previousFolders.length > 0 && (isDuplicate && (['AVIDPROJECT', 'AVIDPROJECTFOLDER', 'DISKTODISK']?.includes(project?.multiJobProjectType)) && ((isDownAvidJob || isDualAvidJob)))) {
                          if (canAdd) {
                            let requiredPath = '';
                            const targetPath = isDualAvidJob ? `${newPath}/.` : `${vendorConfig}:${newPath}/.`;
                            requiredPath = `${previousFolders[0]?.substring(0, previousFolders[0]?.lastIndexOf('/'))}`;
                            if (requiredPath === (targetPath === '/' ? '' : targetPath)) {
                              canAdd = true;
                            } else {
                              canAdd = false;
                              setWarningType('parentNotMatched');
                            }
                          }
                        }

                        if (previousFolders.length > 0 && (isDuplicate && (['AVIDPROJECT', 'AVIDPROJECTFOLDER', 'DISKTODISK']?.includes(project?.multiJobProjectType)) && ((isUpAvidJob || isDualAvidJob)))) {
                          if (canAdd) {
                            let requiredPath = '';
                            const targetPath = `${newPath}/.`;
                            requiredPath = `${previousFolders[0]?.substring(0, previousFolders[0]?.lastIndexOf('/'))}`;

                            if (requiredPath === (targetPath === '/' ? '' : targetPath)) {
                              canAdd = true;
                            } else {
                              canAdd = false;
                              setWarningType('parentNotMatched');
                            }
                          }
                        }

                        if (canAdd) {
                          previousFolders.map((path) => {
                            foldersToAdd.map((path1) => {
                              if (path === path1) {
                                canAdd = false;
                                setWarningType('alreadyExist');
                              }
                            });
                          });
                        }

                        if (canAdd) {
                          onSubmit(foldersToAdd);
                        } else {
                          setFolderWarningModel(true);
                        }
                      }}
                    >
                      {(selectedFolders.length === 0 || (selectedFolders.length && isFetchEditBay))
                        ? ((([24].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))) || (isDuplicate && project?.multiJobProjectType === 'AVIDEODMEDIA'))
                          ? 'Select edit bays (0 selected)'
                          : `Select ${((!isDuplicate && folderType === 'local') || (isDuplicate && project?.multiJobProjectType === 'AVIDEODMEDIA') || (isDuplicate && (['AVIDPROJECT', 'AVIDPROJECTFOLDER', 'DISKTODISK']?.includes(project?.multiJobProjectType)) && (isUpAvidJob || isDualAvidJob)))
                            ? (([22].includes(workflowId) || (isDuplicate && isDualAvidJob)) ? 'source' : 'local')
                            : (([22].includes(workflowId) || (isDuplicate && isDualAvidJob)) ? 'target' : 'remote')} folders (0 selected)`)
                        : ((([24].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))) || (isDuplicate && project?.multiJobProjectType === 'AVIDEODMEDIA'))
                          ? `Add edit bays (${selectedFolders.length} selected)`
                          : `Add selected folders (${selectedFolders.length} selected)`)}
                    </Button>
                    )}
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
        message={getWarningMessage(warningType)}
          // onCancel={() => setFolderWarningModel(false)}
        open={folderWarningModel}
          // cancelText="Ok"
        confirmText="Ok"
        onConfirm={() => setFolderWarningModel(false)}
        onCancel={() => setFolderWarningModel(false)}
          // cancelBtnColor="primary"
          // cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Folder Warning"
        variant="error"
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

AvidFolderSelect.propTypes = {
  onSubmit: PropTypes.func,
  setInitialPath: PropTypes.func,
  initialPath: PropTypes.string,
  pathParts: PropTypes.array,
  clientMachine: PropTypes.string,
  sourceConfig: PropTypes.string,
  sourceBucket: PropTypes.string,
  clientGuid: PropTypes.string,
  sourceProject: PropTypes.string,
  isDuplicate: PropTypes.bool,
  jobOwner: PropTypes.string,
  sourceBrowse: PropTypes.string,
  folderType: PropTypes.string,
  vendorConfig: PropTypes.string,
  previousFolders: PropTypes.array,
  oppositeSideInitialPath: PropTypes.string,
  workflowId: PropTypes.any,
  configType: PropTypes.any,
  parent: PropTypes.string,
  // setIsErrorPopup: PropTypes.func,
  open: PropTypes.bool,
  onClose: PropTypes.func,
};
