/* eslint-disable */
import { useContext, useMemo } from "react";
import {
  Grid,
  Card,
  CardContent,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Checkbox,
  FormControlLabel,
  Dialog,
  DialogContent,
  CardHeader,
  Tooltip,
  Typography,
  FormGroup,
  FormControl,
  RadioGroup,
  Radio,
  TextField,
  Button,
  MenuItem,
  Select,
} from "@material-ui/core";
import {
  AddCircleOutline,
  RemoveCircleOutline,
  Refresh,
  DeleteOutline,
  Folder,
  Edit,
  Info,
} from "@material-ui/icons";
import { RefObject, createRef, useState, FormEventHandler, useEffect } from "react";
import { projectApi } from "src/api/project";
import { darkPrimary, darkDisabled, lightNeutral, darkText } from "src/colors";
import { useMounted } from "src/hooks/use-mounted";
import { SdInput } from "src/shared/components/sd-input";
import { LoadingObject } from "src/types/loading-object";
import { ProjectDetailed } from "src/types/project-detailed";
import { ProjectFolder } from "src/types/project-folder";
import { FolderSelect } from "../misc/folder-select";
import { FolderSelectSingle } from "../misc/folder-select-single";
import { ResourceUnavailable } from "../resource-unavailable";
import { ProjectContext } from "src/contexts/project-context";
import { useLocation, useNavigate } from "react-router-dom";
import { useRouterBlocker } from "src/hooks/use-router-blocker";
import { useDialog } from "src/hooks/use-dialog";
import { ConfirmationDialog } from "../confirmation-dialog";
import { StorageService } from "src/api/storage-service";
import DraggableBrowser from "src/shared/utils/dragabbleBrowser";
import CloseIcon from '@mui/icons-material/Close';
import { Resizable } from "re-resizable";
import SortIcon from '@mui/icons-material/Sort';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import { orderBy } from 'lodash'
import { GetJsonIcon } from "src/icons/get-json";
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { getLabel } from "src/shared/utils/commonFunctions";

interface ProjectState {
  data?: ProjectDetailed;
  error?: string;
  isLoading: boolean;
}

interface FormFolderState {
  sourceFolders: Set<string>;
}

interface IdProjectSourceAndTarget {
  defaultData?: any;
  jobGuid?: string;
  clientMachineId?: string;
  isAddMode?: boolean;
  fireAction?: "save" | "reset" | "getRes" | "reqBody" | null;
  getSaveResponse?: any;
  isDuplicate?: boolean;
  resetFireAction?: () => void;
  setSources?: (res: any) => void;
  setTargets?: (res: any) => void;
  setDiskCache?: (res: any) => void;
  setIsSavechanges?: (id: boolean) => void;
  getPayload?: (data?: any) => void;
  getJsonDataClick?: () => void;
  setCsvFolderBrowse?: (data?: boolean) => void;
  handleToastOpen?: (data?: any) => void;
}

interface CheckboxEventTarget {
  checked: boolean;
  id: string;
}

interface CheckboxEvent {
  target: CheckboxEventTarget;
}

const jobsWithoutTarget = ["PROBE", "DUPLICATE", "INDEX", "DELETE"];

// Create/Edit for File system to file system and file system to object should have all checkboxes and label.
// const jobsWithAllCheckBoxesPrefix = ["SYNC"];
const jobTypesWithoutMetaData = [1, 7, 12, 15, 16, 36, 37, 39, 41, 42, 43, 47, 2, 8];

// Duplication,Probe And Object Index NO CHECKBOX.
// const jobsWithoutCheckBoxesPrefix = ["PROBE", "DUPLICATE", "OBJ INDEX"];
const jobsWithoutCheckBoxesTypeId = [14, 35, 17];

// File System Only Extract MetaData,
const jobTypesWithMetaDataOnly = [1, 7, 10, 12, 15, 36, 37, 41, 42, 43, 47, 2, 8];



export const ProjectSourceAndTarget = (props: IdProjectSourceAndTarget) => {
  const {
    defaultData,
    isAddMode = false,
    isDuplicate = false,
    resetFireAction,
    setSources,
    setTargets,
    setDiskCache,
    setIsSavechanges,
    getPayload,
    getJsonDataClick = () => {},
    setCsvFolderBrowse = () => {},
    handleToastOpen = () => {}
  } = props;
  const location = useLocation();
  const navigate = useNavigate();
  const tempWorkFlowId = location?.pathname?.split("/");
  const tempLoc: any = location?.state;
  const [updateTargetOpen, handleOpenUpdateTarget, handleCloseUpdateTarget] = useDialog();
  const [dryRunInfoOpen, handleOpenDryRunInfo, handleCloseDryRunInfo] = useDialog();
  const [folderOptionWarningOpen, setFolderOptionWarningOpen] = useState('');

  const mounted = useMounted();
  const sortedData = orderBy(defaultData?.sourceFolders, ['path'], ['asc']);
  const {
    project: { projectPrefix, projectTypeId, projectFlowDescription, sourceObjectProvider, multiJobProjectType, targetObjectProvider }, setProject
  } = useContext(ProjectContext);
  const sourceTargetCardStyle = {
    border: "1px solid #43434B",
    width: "100%",
    "&::-webkit-scrollbar": {
      width: 0,
    },
    overflow: "auto",
    // height: !(isAddMode
    //   ? ![7, 8, 9, 10, 13, 14, 15, 16].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))
    //   : !jobsWithoutTarget.includes(projectPrefix?.toUpperCase()))
    //   ? "410px"
    //   : "345px",
    height: !(isAddMode
      ? ![7, 8, 9, 10, 13, 14, 15, 16, 30, 31].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))
      : !jobsWithoutTarget.includes(projectPrefix?.toUpperCase()))
      ? "calc(60vh - 100px)"
      : "calc(60vh - 250px)",
    maxHeight: !(isAddMode
      ? ![7, 8, 9, 10, 13, 14, 15, 16, 30, 31].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))
      : !jobsWithoutTarget.includes(projectPrefix?.toUpperCase()))
      ? "calc(60vh - 150px)"
      : "calc(60vh - 250px)",
  };
  const sidebarScroll: RefObject<HTMLDivElement> = createRef();
  const contentScroll: RefObject<HTMLDivElement> = createRef();
  let preventEvent = false;
  let contentLastScrollTop = 0;
  const [isMediaLabelRequired, setIsMediaLabelRequired] = useState(false);
  const [openSelectSource, setOpenSelectSource] = useState<boolean>(false);
  const [openEditTargetFolder, setOpenEditTargetFolder] = useState<boolean>(false);
  const [isCsvSourceBrowse, setIsCsvSourceBrowse] = useState<boolean>(false);
  const [csvImportAddFolderWarning, setCsvImportAddFolderWarning] = useState(false);
  const [pathLabel, setPathLabel] = useState(defaultData?.pathLabel || "");
  const [initialPathLabel, setInitialPathLabel] = useState(defaultData?.pathLabel || "");
  const [targetFolder, setTargetFolder] = useState(defaultData?.browseTargetFolder || "");
  const [initialTargetFolder, setInitialTargetFolder] = useState(
    defaultData?.browseTargetFolder || ""
  );
  const [removeOnDemandFiles, setRemoveOnDemandFiles] = useState([]);
  const [isUpdate, setIsUpdate] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const { setIsTabChanged, routeBlocker } = useContext(ProjectContext);
  const [diskCachePath, setDiskCachePath] = useState(defaultData?.diskCachePath || "");
  const [openDiskCache, setOpenDiskCache] = useState(false);
  const [FinalFrameIoAssetId, setFinalFrameIoAssetId] = useState<any>(defaultData?.FinalFrameIoAssetId)
  const [projectIdForFrameio, setProjectIdForFrameio] = useState('');
  const [storecheckboxEvent, setStorecheckboxEvent] = useState<CheckboxEvent | null>(null);
  const [foldersState, setFoldersState] = useState<LoadingObject<ProjectFolder>>({
    isLoading: false,
    data: {
      id: defaultData?.id || 0,
      jobId: defaultData?.jobId || 0,
      path: defaultData?.path || "",
      type: defaultData?.type || "",
      enabled: defaultData?.enabled || 0,
      flags: defaultData?.flags || 0,
      frameioPathInfo: defaultData?.frameioPathInfo || "",
      lastChangeDate: defaultData?.lastChangeDate || null,
      lastChangeUser: defaultData?.lastChangeUser || "",
      statusCode: defaultData?.statusCode || 0,
      statusMessage: defaultData?.statusMessage || "",
      targetFolder: defaultData?.targetFolder || [],
      sourceFolders: sortedData || [],
      settings: defaultData?.settings || { label: "" },
      configInfo: defaultData?.configInfo?.sourceProject || "",
      diskCachePath: defaultData?.diskCachePath || diskCachePath
    },
  });
  const [origfoldersState, setOrigFoldersState] = useState<LoadingObject<ProjectFolder>>({
    isLoading: false,
    data: {
      id: defaultData?.id || 0,
      jobId: defaultData?.jobId || 0,
      path: defaultData?.path || "",
      type: defaultData?.type || "",
      enabled: defaultData?.enabled || 0,
      flags: defaultData?.flags || 0,
      frameioPathInfo: defaultData?.frameioPathInfo || "",
      lastChangeDate: defaultData?.lastChangeDate || null,
      lastChangeUser: defaultData?.lastChangeUser || "",
      statusCode: defaultData?.statusCode || 0,
      statusMessage: defaultData?.statusMessage || "",
      targetFolder: defaultData?.targetFolder || [],
      sourceFolders: defaultData?.sourceFolders || [],
      settings: defaultData?.settings || { label: "" },
      configInfo: defaultData?.configInfo?.sourceProject || "",
      diskCachePath: defaultData?.diskCachePath || diskCachePath
    },
  });
  const [initialFoldersState, setinitialFoldersState] = useState<LoadingObject<ProjectFolder>>({
    isLoading: false,
    data: {
      id: defaultData?.id || 0,
      jobId: defaultData?.jobId || 0,
      path: defaultData?.path || "",
      type: defaultData?.type || "",
      enabled: defaultData?.enabled || 0,
      flags: defaultData?.flags || 0,
      frameioPathInfo: defaultData?.frameioPathInfo || "",
      lastChangeDate: defaultData?.lastChangeDate || null,
      lastChangeUser: defaultData?.lastChangeUser || "",
      statusCode: defaultData?.statusCode || 0,
      statusMessage: defaultData?.statusMessage || "",
      targetFolder: defaultData?.targetFolder || [],
      sourceFolders: defaultData?.sourceFolders || [],
      settings: defaultData?.settings || { label: "" },
      configInfo: defaultData?.configInfo?.sourceProject || "",
      diskCachePath: defaultData?.diskCachePath || diskCachePath
    },
  });
  const [modifiedList, setModifiedList] = useState(
    defaultData?.sourceFolders?.length > 0
      ? defaultData?.sourceFolders?.map((data) => data?.id)
      : []
  );
  const [projectState, setProjectState] = useState<ProjectState>({ isLoading: true });
  const [checkBoxValues, setCheckBoxValues] = useState({
    extractMeta: defaultData?.extractMeta || false,
    keepTop: defaultData?.keepTop || false,
    stripPath: defaultData?.stripPath || false,
    pathLabel: defaultData?.pathLabel || false,
    dryRun: defaultData?.dryRun || false,
    useCsvImport: defaultData?.useCsvImport || false
  });
  const [initialCheckBoxValues, setInitialCheckBoxValues] = useState({
    extractMeta: defaultData?.extractMeta || false,
    keepTop: defaultData?.keepTop || false,
    stripPath: defaultData?.stripPath || false,
    pathLabel: defaultData?.pathLabel || false,
    dryRun: defaultData?.dryRun || false,
    useCsvImport: defaultData?.useCsvImport || false
  });
  const [formFolderState, setFormFolderState] = useState<FormFolderState>({
    sourceFolders: new Set(),
  });
  const [folderStatus, setFolderStatus] = useState("");
  const [foldersPath, setFoldersPath] = useState('');
  const [diskCacheError, setDiskCacheError] = useState(false);
  const [sortOrder, setSortOrder] = useState('asc');
  const [initialPreventSpanning, setInitialPreventSpanning] = useState({
    isDirectoryLevelEnable: false,
    directoryLevel: 12
  });
  const [preventSpanning, setPreventSpanning] = useState({
    isDirectoryLevelEnable: false,
    directoryLevel: 12
  });
  const [isCopyVisible, setIsCopyVisible] = useState('');

  const directoryLevels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

  const BlackPearlConfig = [8, 17, 23, 31, 45]?.includes(defaultData?.workflowId) && ['blackpearl', 'diva', 'archiware', 'alto']?.includes(defaultData?.configPrvoider) || (isDuplicate && !['OBJECTTOOBJECT']?.includes(multiJobProjectType) && ['blackpearl', 'diva', 'archiware', 'alto']?.includes(sourceObjectProvider));
  const isMultipleBlackPearlBuckets = [10, 14].includes(isAddMode ? defaultData?.projectTypeId : projectTypeId) && (isAddMode ? ['blackpearl']?.includes(defaultData?.configPrvoider) : (!['OBJECTTOOBJECT']?.includes(multiJobProjectType) && ['blackpearl']?.includes(sourceObjectProvider)));
  const isIconik = isAddMode && [8, 17, 23, 31, 45]?.includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && defaultData?.sourceBucketId?.length > 0;
  const isTargetIconik = (isAddMode && ([2, 4, 6, 34, 36]?.includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && defaultData?.sourceBucketId?.length > 0) || ([23, 45]?.includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && defaultData?.targetBucketId?.length?.length > 0));
  const isSourceAtempoConfig = ([8, 17, 23, 31, 45]?.includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && defaultData?.configPrvoider === 'atempo') || (isDuplicate && ['Remote Source Index', 'Remote Target to FS', 'Remote Target Deletion', 'Remote Source to Remote Target']?.includes(projectFlowDescription) && ['atempo']?.includes(sourceObjectProvider));
  const isTargetAtempoConfig = (isAddMode && ([2, 4, 6, 34, 36]?.includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && defaultData?.configPrvoider === 'atempo') || ([23, 45]?.includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && ['atempo']?.includes(defaultData?.targetConfigProvider))) || (isDuplicate && ['atempo']?.includes(targetObjectProvider));
  const isMultipleAltoBuckets = [10, 14].includes(isAddMode ? defaultData?.projectTypeId : projectTypeId) && (isAddMode ? ['alto']?.includes(defaultData?.configPrvoider) : (!['OBJECTTOOBJECT']?.includes(multiJobProjectType) && ['alto']?.includes(sourceObjectProvider)));
  const ismatchMultipleBuckets = defaultData?.configPrvoider === 'alto' ? !isMultipleAltoBuckets : !isMultipleBlackPearlBuckets

  useMemo(() => {
    if (['sdna-rest-api']?.includes(defaultData?.ltoConfig)) setTargetFolder(`${defaultData?.sourceConfig}:/`)
    if ([2, 4, 6]?.includes(defaultData?.workflowId) && ['blackpearl', 'diva', 'archiware', 'alto']?.includes(defaultData?.configPrvoider)) setTargetFolder(`${defaultData?.sourceConfig}:${defaultData?.sourceBucket}/`)
    if ([23, 45]?.includes(defaultData?.workflowId) && ['blackpearl', 'diva', 'archiware', 'alto']?.includes(defaultData?.targetConfigProvider)) setTargetFolder(`${defaultData?.targetConfig}:${defaultData?.targetBucket}/`)
    if (BlackPearlConfig && ismatchMultipleBuckets) {
      const random = Math.random()
      setModifiedList([random])
      setFoldersState({
        isLoading: false,
        data: { ...foldersState?.data, sourceFolders: [{ id: random, isNew: true, path: `${defaultData?.sourceConfig}:${defaultData?.sourceBucket}/` }] }
      })
    }
    
    //  if (isMultipleBlackPearlBuckets) {
    //   const random = [];
    //   const multipleBucketFolders = defaultData?.sourceBucket?.split('|')?.map((e) => {
    //     const id = Math.random();
    //     random.push(id);
    //     return { id: id, isNew: true, path: `${defaultData?.sourceConfig}:${e}/` }
    //   });
    //   setModifiedList(random)
    //   setFoldersState({
    //     isLoading: false,
    //     data: { ...foldersState?.data, sourceFolders: multipleBucketFolders }
    //   })
    // }
  }, [defaultData?.ltoConfig, defaultData?.configPrvoider, defaultData?.targetConfigProvider])

  const finalFrameIOFormat = (frameIoAssetId) => {
    setFinalFrameIoAssetId(FinalFrameIoAssetId?.length ? [...frameIoAssetId, ...FinalFrameIoAssetId] : [...frameIoAssetId]);
  }

  const getCloudConfigs = async () => {
    try {
      const result = await StorageService.getObjectConfigsList();
      const configList = result?.filter((i) => i?.provider !== 'wan' && i?.provider !== 'avideod');
      configList?.map((e) => e?.name === foldersState?.data?.configInfo?.sourceConfig && setProjectIdForFrameio(e?.frameio_project_id));
    } catch (err) {
      console.error(err);
    }
  };

  useMemo(() => {
    if (isDuplicate && (['Remote Source Index', 'Remote Target to FS', "Remote Target Deletion", 'Remote Source to Remote Target']?.includes(projectFlowDescription) 
      || (['FS to Remote Target', 'Remote Target to FS', 'Remote Source to Remote Target']?.includes(projectFlowDescription) 
        && ['OBJECTTOOBJECT']?.includes(multiJobProjectType))) && foldersState?.data?.configInfo?.sourceConfig?.length > 0) getCloudConfigs()
  }, [foldersState?.data?.configInfo?.sourceConfig])

  const compareSourceFolders = (prev, curr) => {
    // Step 1: Check lengths
    if (prev?.length !== curr?.length) {
      return false;
    }

    // Step 2: Compare each element
    for (let i = 0; i < prev?.length; i++) {
      const obj1 = prev[i];
      const obj2 = curr[i];

      // Compare path of the objects
      if (obj1?.path !== obj2?.path) {
        return false;
      }
    }

    return true; // All elements are equal
  };

  useEffect(() => {
    const areSourceFoldersEqual = compareSourceFolders(
      defaultData?.sourceFolders,
      foldersState?.data?.sourceFolders
    );
    if (isAddMode) {
      if (!areSourceFoldersEqual) {
        setIsSavechanges(true);
      } else if (defaultData?.browseTargetFolder !== targetFolder) {
        setIsSavechanges(true);
      } else if (defaultData?.stripPath !== checkBoxValues?.stripPath) {
        setIsSavechanges(true);
      } else if (defaultData?.keepTop !== checkBoxValues?.keepTop) {
        setIsSavechanges(true);
      } else if (defaultData?.extractMeta !== checkBoxValues?.extractMeta) {
        setIsSavechanges(true);
      } else if (defaultData?.pathLabel !== pathLabel) {
        setIsSavechanges(true);
      } else if (defaultData?.useCsvImport !== checkBoxValues?.useCsvImport) {
        setIsSavechanges(true);
      } else {
        setIsSavechanges(false);
      }
    }
  }, [foldersState, defaultData, checkBoxValues, pathLabel, targetFolder]);

  useEffect(() => {
    if (isDuplicate || [10, 16].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))) {
      foldersState?.data?.sourceFolders?.length ? setFolderStatus("ANY") : setFolderStatus("ALL");
    } else {
      setFolderStatus("");
    }
  }, [foldersState?.data?.sourceFolders]);

  useEffect(() => {
    if (foldersState?.data?.sourceFolders && setSources) {
      setSources(foldersState?.data?.sourceFolders);
    }
    if (targetFolder && setTargets) {
      setTargets([targetFolder]);
    }
  }, [foldersState, targetFolder]);

  useEffect(() => {
    diskCachePath && setDiskCache(diskCachePath);
  }, [diskCachePath])

  useEffect(() => {
    if (folderStatus === "ALL") {
      setFoldersState(() => ({
        isLoading: false,
        data: { ...foldersState?.data, sourceFolders: [] },
      }));
    }
  }, [folderStatus]);

  useEffect(() => {
    if (isAddMode && [17].includes(defaultData?.workflowId) && defaultData?.sourceBucketId?.length > 0) {
      setCheckBoxValues({
        stripPath: false,
        keepTop: false,
        pathLabel: checkBoxValues?.pathLabel,
        extractMeta: checkBoxValues?.extractMeta,
        dryRun: checkBoxValues?.dryRun,
        useCsvImport: checkBoxValues?.useCsvImport,
      });
    }
  }, [defaultData?.sourceBucketId, defaultData?.workflowId, isAddMode]);

  const onSidebarScroll = (e) => {
    if (preventEvent) {
      preventEvent = false;
      return;
    }
    preventEvent = true;
    if (contentScroll?.current) {
      contentScroll.current.scrollTop = e.target.scrollTop || 0;
    }
  };

  const onContentScroll = (e) => {
    if (preventEvent) {
      preventEvent = false;
      return;
    }
    if (e.target.scrollTop !== contentLastScrollTop) {
      preventEvent = true;
      sidebarScroll.current.scrollTop = e.target.scrollTop;
      contentLastScrollTop = e.target.scrollTop;
    }
  };

  const handleRemoveFiles = (): void => {
    const removedList = foldersState?.data?.sourceFolders
      ?.map((e) => {
        if (!removeOnDemandFiles.includes(e.id)) {
          return e.id;
        }
      })
      .filter((item) => item);
    const data = foldersState?.data?.sourceFolders?.filter((item) => {
      if (removedList?.includes(item?.id)) {
        return item;
      }
    });

    setFoldersState(() => ({
      isLoading: false,
      data: { ...foldersState?.data, sourceFolders: data },
    }));
    setModifiedList(removedList);
    setRemoveOnDemandFiles([]);
  };

  const finalSourceData = (id, path) => {
    if (modifiedList?.includes(id)) {
      if (path.includes("/./")) {
        const targetModification = path.split("/./").filter((e) => e !== "/");
        const modifiedPath = targetModification?.length > 1 ? `${targetModification[0]}/${targetModification[1]?.replace("/", "")}` : `${targetModification[0]}`;
        if (modifiedPath?.includes('##FrameioPathInfo') && (['Remote Source Index', 'Remote Target to FS', "Remote Target Deletion", 'Remote Source to Remote Target']?.includes(projectFlowDescription) || (['FS to Remote Target', 'Remote Target to FS', 'Remote Source to Remote Target']?.includes(projectFlowDescription) && ['OBJECTTOOBJECT']?.includes(multiJobProjectType))) && ['frameio']?.includes(sourceObjectProvider)) {
          return modifiedPath?.substring(0, modifiedPath.indexOf('##FrameioPathInfo'));
        }
        if (isIconik && path?.includes(':')) {
          return path?.substring(path?.indexOf(':') + 1)
        }
        if (foldersState?.data?.configInfo?.sourceBucket?.includes(':') && path?.includes(':')) {
          return path?.substring(path?.indexOf(':') + 1)
        }
        // if ((isDuplicate && ['Remote Source Index', 'Remote Target to FS', 'Remote Target Deletion']?.includes(projectFlowDescription)) && path?.includes(':')) {
        //   return path?.substring(path?.indexOf(':') + 1)
        // }
        return modifiedPath;
      } else if (path?.includes('##FrameioPathInfo') && (['Remote Source Index', 'Remote Target to FS', "Remote Target Deletion", 'Remote Source to Remote Target']?.includes(projectFlowDescription) || (['FS to Remote Target', 'Remote Target to FS', 'Remote Source to Remote Target']?.includes(projectFlowDescription) && ['OBJECTTOOBJECT']?.includes(multiJobProjectType))) && ['frameio']?.includes(sourceObjectProvider)) {
        return path?.substring(0, path.indexOf('##FrameioPathInfo'));
      } else if (isIconik && path?.includes(':')) {
        return path?.substring(path?.indexOf(':') + 1)
      } else if ((isDuplicate && ['Remote Source Index', 'Remote Target to FS', 'Remote Target Deletion', 'Remote Source to Remote Target']?.includes(projectFlowDescription)) && foldersState?.data?.configInfo?.sourceBucket?.includes(':') && path?.includes(':')) {
        return path?.substring(path?.indexOf(':') + 1)
      }
      return path;
    }
  };

  const getIconikTargetFolder = (path) => {
    if (path?.includes(':')) {
      const temp = path;
      if (isAddMode) {
        return temp?.split(':')?.map((v, i) => i === 1 ? ':' : i === 2 ? v?.split('/')[0] : v)?.filter((e) => e)?.join('');
      }
      return temp?.split('/')?.map((v, i) => i === 1 && v?.slice(-1) === ':' ? '' : v)?.filter((e) => e)?.join('/');
    }
    return path;
  };

  const finalTargetData = (id, sourcePath) => {
    let path = sourcePath;
    let finalModification = "";
    let target = "";

    if ([7].includes(projectTypeId)) {
      target = targetFolder?.split(':')[2]?.length ? targetFolder?.split(':')[2] : targetFolder
    } else {
      target = targetFolder;
    }
    
    if (checkBoxValues?.useCsvImport) {
      path = '';
    }

    if ([7, 8, 9, 10, 13, 14, 15, 16, 31].includes(defaultData?.workflowId)) {
      const paths = sourcePath?.split(":");
      const bucketPath = paths?.[1];

      path = bucketPath ? `/${bucketPath}` : sourcePath;
    }
    
    if (isTargetIconik && targetFolder?.includes(':')) {
      target = getIconikTargetFolder(targetFolder)
    }
    
    if (!isAddMode && targetFolder?.split('/')[1]?.slice(-1) === ':') {
      target = getIconikTargetFolder(targetFolder)
    }

    if (checkBoxValues?.stripPath && checkBoxValues?.keepTop) {
      const pathFolders = path?.split("/");
      let lastFolder;
      if (path?.includes('##FrameioPathInfo') && (['Remote Source Index', 'Remote Target to FS', "Remote Target Deletion", 'Remote Source to Remote Target']?.includes(projectFlowDescription) || (['FS to Remote Target', 'Remote Target to FS', 'Remote Source to Remote Target']?.includes(projectFlowDescription) && ['OBJECTTOOBJECT']?.includes(multiJobProjectType))) && ['frameio']?.includes(sourceObjectProvider)) {
        const modifiedPath = pathFolders?.[pathFolders?.length - 1];
        lastFolder = modifiedPath?.substring(0, modifiedPath.indexOf('##FrameioPathInfo'));
      } else {
        lastFolder = pathFolders?.[pathFolders?.length - 1];
      }

      finalModification = `/${lastFolder}`;
    } else if (!checkBoxValues?.stripPath && !checkBoxValues?.keepTop) {
      finalModification = finalSourceData(id, path);
    } else if (
      checkBoxValues?.stripPath &&
      [7, 8, 9, 10, 13, 14, 15, 16, 31].includes(defaultData?.workflowId) &&
      !pathLabel
    ) {
      finalModification = "/";
    }

    return `${targetFolder 
      ? (['blackpearl', 'diva', 'archiware', 'alto']?.includes(defaultData?.configPrvoider || defaultData?.targetConfigProvider) 
      ? (([2, 4, 6]?.includes(defaultData?.workflowId) || ([23, 45]?.includes(defaultData?.workflowId) 
      && ['blackpearl', 'diva', 'archiware', 'alto']?.includes(defaultData?.targetConfigProvider))) 
      ? target?.substring(0, target?.length - 1) : ([17, 23, 45]?.includes(defaultData?.workflowId) && !['blackpearl', 'diva', 'archiware', 'alto']?.includes(defaultData?.configPrvoider)) ? `${target}/` : target) : target) : ""}${pathLabel?.length > 0 ? `/${pathLabel}` 
        : ""
      }${(['blackpearl']?.includes(isAddMode ? ([8, 14, 17, 23,31, 45].includes(defaultData?.workflowId) && defaultData?.configPrvoider) : sourceObjectProvider)) ? '' : finalModification}`;
  };

  const addFolders = (newFolders) => {
    const newSourceFolders = new Set(formFolderState.sourceFolders);
    newFolders.forEach((f) => newSourceFolders.add(f));
    const newData = [];
    const newModifiedList = [];
    newFolders.forEach((e) => {
      const randomId = Math.random();
      newData.push({ id: randomId, path: e, isNew: true });
      newModifiedList.push(randomId);
    });
    const allFolders = foldersState?.data?.sourceFolders
    ? [...foldersState?.data?.sourceFolders, ...newData]
    : [...newData];
    const sortedData = orderBy(allFolders, ['path'], ['asc']);

    setFoldersState({
      isLoading: false,
      data: {
        ...foldersState?.data,
        sourceFolders: sortedData,
      },
    });
    setOrigFoldersState({
      isLoading: false,
      data: {
        ...foldersState?.data,
        sourceFolders: sortedData,
      },
    });
    modifiedList
      ? setModifiedList([...modifiedList, ...newModifiedList])
      : setModifiedList([...newModifiedList]);
    setFormFolderState({
      ...formFolderState,
      sourceFolders: newSourceFolders,
    });
    setOpenSelectSource(false);
  };

  const addImportCsvFolder = (newFolder) => {
    const randomId = Math.random();
    const newData = [{ id: randomId, path: newFolder, isNew: true }];
    const newModifiedList = [randomId];
  
    const sortedData = orderBy(newData, ['path'], ['asc']);
  
    setFoldersState({
      isLoading: false,
      data: {
        ...foldersState?.data,
        sourceFolders: sortedData,
      },
    });
  
    setOrigFoldersState({
      isLoading: false,
      data: {
        ...foldersState?.data,
        sourceFolders: sortedData,
      },
    });
  
    setModifiedList(newModifiedList);
  
    setFormFolderState({
      ...formFolderState,
      sourceFolders: new Set([newFolder]),
    });
  
    setOpenEditTargetFolder(false);
  };

  const customTarget = () => {
    let res;
    if (targetFolder) {
      res = pathLabel
        ? `${targetFolder}${pathLabel?.length ? "/" : ""}${pathLabel}`
        : `${targetFolder}`;
    } else {
      res = pathLabel
        ? `...${pathLabel?.length ? "/" : ""}${pathLabel} `
        : `...${pathLabel?.length ? "/" : ""}`;
    }
    return res;
  };

  const handleCheckBoxData = (e: any) => {
    if (e.target.id === "mediaCardType") {
      setCheckBoxValues({
        stripPath: checkBoxValues?.stripPath,
        keepTop: checkBoxValues?.keepTop,
        pathLabel: checkBoxValues?.pathLabel,
        extractMeta: e.target.checked,
        dryRun: checkBoxValues?.dryRun,
        useCsvImport: checkBoxValues?.useCsvImport,
      });
    } else if (e.target.id === "stripPath") {
      setCheckBoxValues({
        stripPath: e.target.checked,
        keepTop: false,
        pathLabel: checkBoxValues?.pathLabel,
        extractMeta: checkBoxValues?.extractMeta,
        dryRun: checkBoxValues?.dryRun,
        useCsvImport: checkBoxValues?.useCsvImport,
      });
    } else if (e.target.id === "keepTop" && checkBoxValues?.stripPath) {
      setCheckBoxValues({
        stripPath: checkBoxValues?.stripPath,
        keepTop: e.target.checked,
        pathLabel: checkBoxValues?.pathLabel,
        extractMeta: checkBoxValues?.extractMeta,
        dryRun: checkBoxValues?.dryRun,
        useCsvImport: checkBoxValues?.useCsvImport,
      });
    } else if (e.target.id === "pathLabel") {
      setCheckBoxValues({
        stripPath: checkBoxValues?.stripPath,
        keepTop: checkBoxValues?.keepTop,
        pathLabel: e.target.checked,
        extractMeta: checkBoxValues?.extractMeta,
        dryRun: checkBoxValues?.dryRun,
        useCsvImport: checkBoxValues?.useCsvImport,
      });
      e.target.checked ? setPathLabel(foldersState?.data?.settings?.label) : setPathLabel("");
    } else if (e.target.id === "scanDryRun") {
      setCheckBoxValues({
        stripPath: checkBoxValues?.stripPath,
        keepTop: checkBoxValues?.keepTop,
        pathLabel: checkBoxValues?.pathLabel,
        extractMeta: checkBoxValues?.extractMeta,
        dryRun: e?.target?.checked,
        useCsvImport: checkBoxValues?.useCsvImport,
      });
    }
    setStorecheckboxEvent({target: {checked: false, id:'' }});
  };

  const handleImportCsvChange = (checked) => {
    if (checked) {
      setPathLabel('');
      setCheckBoxValues({
        stripPath: false,
        keepTop: false,
        pathLabel: false,
        extractMeta: false,
        dryRun: checkBoxValues?.dryRun,
        useCsvImport: checked
      });
    } else {
      setCheckBoxValues({
        stripPath: checkBoxValues?.stripPath,
        keepTop: checkBoxValues?.keepTop,
        pathLabel: checkBoxValues?.pathLabel,
        extractMeta: checkBoxValues?.extractMeta,
        dryRun: checkBoxValues?.dryRun,
        useCsvImport: checked
      });
    }
    handleDeleteFiles();
  };

  useEffect(() => {
    setCsvFolderBrowse(checkBoxValues?.useCsvImport)
  }, [checkBoxValues?.useCsvImport]);

  const LisItems = () => {
    if (foldersState?.data) {
      if (foldersState?.data?.sourceFolders) {
        return foldersState?.data?.sourceFolders?.map(
          (folder, index) =>
            modifiedList.includes(folder?.id) && (
              <ListItem disablePadding key={folder.id} data-testid={`targetFolder${index}`}>
                <ListItemButton
                  sx={{ py: 0, ...(folder?.isNew && { backgroundColor: darkDisabled.main }) }}
                  selected={removeOnDemandFiles.includes(folder?.id)}
                >
                  <ListItemIcon sx={{ minWidth: "auto", mr: 1.5 }}>
                    <Folder fontSize="small" style={{ color: "#658FFE" }} />
                  </ListItemIcon>
                  <ListItemText primary={finalTargetData(folder?.id, folder?.path)} />
                </ListItemButton>
              </ListItem>
            )
        );
      }
      return (
        <ListItem disablePadding>
          <ListItemButton>
            <ListItemIcon sx={{ minWidth: "auto", mr: 1.5 }}>
              <Folder fontSize="small" style={{ color: "#658FFE" }} />
            </ListItemIcon>
            <ListItemText primary={customTarget()} />
          </ListItemButton>
        </ListItem>
      );
    }
    return <ResourceUnavailable />;
  };

  const getLoadJobSource = async () => {
    if (props?.jobGuid) {
      setFoldersState(() => ({ isLoading: true }));

      try {
        const result: any = await projectApi.getLoadJobSource(props?.jobGuid);
        if (mounted.current) {
          if (result?.success === "0") {
            handleToastOpen({
              status: result?.success === "1",
              message: result?.message,
            });
          } else {
          const sortedData = orderBy(result.sourceFolders, ['path'], ['asc']);
          // setFoldersState({ isLoading: false, data: result });
          setFoldersState({ isLoading: false, data: { ...result, sourceFolders: sortedData } })
          if (!isAddMode && [15].includes(projectTypeId)) {
          setFoldersPath(result?.configInfo?.sourceConfig);
          }
          setOrigFoldersState({ isLoading: false, data: result });
          setinitialFoldersState({ isLoading: false, data: result });
          const allPath = result?.sourceFolders?.map((data) => data?.id);
          setModifiedList(allPath);
          setCheckBoxValues({
            extractMeta: result?.settings?.captureMetaData,
            keepTop: result?.settings?.keepTop,
            stripPath: result?.settings?.stripPath,
            pathLabel: result?.settings?.label,
            dryRun: result?.settings?.dryRun,
            useCsvImport: result?.settings?.useCsvImport,
          });
          setInitialCheckBoxValues({
            extractMeta: result?.settings?.captureMetaData,
            keepTop: result?.settings?.keepTop,
            stripPath: result?.settings?.stripPath,
            pathLabel: result?.settings?.label,
            dryRun: result?.settings?.dryRun,
            useCsvImport: result?.settings?.useCsvImport,
          });
          setTargetFolder(result?.targetFolder);
          setInitialTargetFolder(result?.targetFolder);
          setPathLabel(result?.settings?.label);
          setInitialPathLabel(result?.settings?.label);
          setInitialPreventSpanning({
            isDirectoryLevelEnable: result?.settings?.preventSpanning,
            directoryLevel: result?.settings?.preventSpanningDepth
          });
          setPreventSpanning({
            isDirectoryLevelEnable: result?.settings?.preventSpanning,
            directoryLevel: result?.settings?.preventSpanningDepth
          });
        }
      }
      } catch (err) {
        console.error(err);
        if (mounted.current)
          setFoldersState(() => ({
            isLoading: false,
            data: {
              id: 0,
              jobId: 0,
              path: "",
              type: "",
              enabled: 0,
              flags: 0,
              frameioPathInfo: "",
              lastChangeDate: null,
              lastChangeUser: "",
              configInfo: "",
              statusCode: 0,
              statusMessage: "",
              targetFolder: [],
              sourceFolders: [],
              settings: { label: "" },
            },
          }));
      }
    }
  };

  const handleSaveFolderOptions = (): void => {
    if (
      !foldersState?.data?.sourceFolders?.length &&
      !(
        ([10, 16].includes(defaultData?.workflowId) || projectPrefix === "Duplicate") &&
        folderStatus === "ALL"
      )
    ) {
      handleToastOpen({
        status: false,
        message: "Please select source location.",
      });

      if (props.fireAction === "getRes") {
        props.getSaveResponse(null);
      }
      return;
    }

    if (
      targetFolder === "" &&
      isAddMode &&
      ![7, 8, 9, 10, 13, 14, 15, 16,30,31, 32, 33].includes(defaultData?.workflowId)
    ) {
      handleToastOpen({
        status: false,
        message: "Please select target location.",
      });

      if (props.fireAction === "getRes") {
        props.getSaveResponse(null);
      }
      return;
    }

    if (diskCachePath === "" && isAddMode && [23].includes(defaultData?.workflowId)) {
      setDiskCacheError(true)

      if (props.fireAction === "getRes") {
        props.getSaveResponse(null);
      }
      return;
    }

    if (!isAddMode && [47, 48].includes(projectTypeId) && preventSpanning?.isDirectoryLevelEnable && (!!preventSpanning?.directoryLevel ? isNaN(preventSpanning?.directoryLevel) : true)) {

      handleToastOpen({
        status: false,
        message: "Please select directory level.",
      });
      if (props.fireAction === "getRes") {
        props.getSaveResponse(null);
      }
      return;
    }

    if (
      checkBoxValues?.pathLabel &&
      !pathLabel &&
      ![7, 8, 9, 10, 13, 14, 15, 16, 31].includes(defaultData?.workflowId)
    ) {
      setIsMediaLabelRequired(true);

      if (props.fireAction === "getRes") {
        props.getSaveResponse(null);
      }
      return;
    } else {
      setIsMediaLabelRequired(false);
    }

    if (props.fireAction === "getRes") {
      const listOfFolders = foldersState?.data?.sourceFolders
        ?.map((res) => {
          if (modifiedList?.includes(res?.id)) {
            return { id: res.id, path: res?.path };
          }
        })
        .filter((item) => item);
      const response = {
        ...foldersState?.data,
        stripPath: checkBoxValues?.stripPath,
        keepTop: checkBoxValues?.keepTop,
        extractMeta: checkBoxValues?.extractMeta,
        useCsvImport: checkBoxValues?.useCsvImport,
        browseTargetFolder: targetFolder,
        pathLabel: pathLabel,
        sourceFolders: listOfFolders,
        foldersPath: foldersPath,
        FinalFrameIoAssetId: FinalFrameIoAssetId,
        diskCachePath
      };
      props.getSaveResponse(response);
    } else if (props.fireAction === "save" || props.fireAction === "reqBody") {
      let listOfFolders;
      if ((['Remote Source Index', 'Remote Target to FS', "Remote Target Deletion", 'Remote Source to Remote Target']?.includes(projectFlowDescription) || (['FS to Remote Target', 'Remote Target to FS', 'Remote Source to Remote Target']?.includes(projectFlowDescription) && ['OBJECTTOOBJECT']?.includes(multiJobProjectType))) && ['frameio']?.includes(sourceObjectProvider) && FinalFrameIoAssetId?.length) {
        listOfFolders = foldersState?.data?.sourceFolders
          ?.map((res) => {
            if (modifiedList?.includes(res?.id)) {
              if (!res?.path?.includes('##')) {
                return `${res?.path}##FrameioPathInfo##${FinalFrameIoAssetId?.find((e) => e?.name === res?.path?.split('/')[res?.path?.split('/')?.length - 1])?.id}##SDNA##${projectIdForFrameio}##SDNA##${foldersState?.data?.configInfo?.sourceConfig}`
              } else {
                return res?.path
              }
            }
          })
          .filter((item) => item);
      } else {
        listOfFolders = foldersState?.data?.sourceFolders
          ?.map((res) => {
            if (modifiedList?.includes(res?.id)) {
              return res?.path;
            }
          })
          .filter((item) => item);
      }

      const listOfFileTypes = listOfFolders?.map(() => "folder") || "";

      // api
      const response = {
        jobGuid: props.jobGuid,
        stripPath: checkBoxValues?.stripPath,
        keepTop: checkBoxValues?.keepTop,
        cardType: checkBoxValues?.extractMeta ? "on" : "",
        customLabel: pathLabel ?? "",
        frameioDeets: "",
        listOfFolders: (listOfFolders && listOfFolders?.join("|")) || "",
        listOfFileTypes: listOfFileTypes && listOfFileTypes?.join("|"),
        ...(![7, 8, 9, 10, 13, 14, 15, 16, 31].includes(defaultData?.workflowId) && {
          targetFolder: targetFolder ?? "",
        }),
        dryRun: checkBoxValues?.dryRun || false,
        useCsvImport: checkBoxValues?.useCsvImport || false,
        preventSpanning: preventSpanning?.isDirectoryLevelEnable || false,
        preventSpanningDepth: preventSpanning?.isDirectoryLevelEnable ? preventSpanning?.directoryLevel : 0
        // ...(!isAddMode && (foldersState?.data?.targetFolder?.length > 0) && {targetFolder: targetFolder ?? ""}),
      };

      const responseForAllFiles = {
        jobGuid: props.jobGuid,
      };

      if (props.fireAction === "save") {
        if (isDuplicate && folderStatus === "ALL") {
          postOnDemandAllFiles(responseForAllFiles);
        } else {
          postSaveFolderOptions(response);
        }
      } else {
        projectPrefix === "Index" ||
        (isAddMode 
          ? ![7, 8, 9, 10, 13, 14, 15, 16, 31].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))
          : !jobsWithoutTarget.includes(projectPrefix?.toUpperCase()) && projectFlowDescription === "FS to Remote Target"
            ? delete response.targetFolder
            : "")
        getPayload(response);
      }
    }
  };

  const postSaveFolderOptions = async (response: any) => {
    try {
      projectPrefix === "Index" ||
        (isAddMode
          ? ![7, 8, 9, 10, 13, 14, 15, 16, 31].includes(
            Number(tempWorkFlowId[tempWorkFlowId.length - 1])
          )
          : !jobsWithoutTarget.includes(projectPrefix?.toUpperCase()) &&
            projectFlowDescription === "FS to Remote Target"
            ? delete response.targetFolder
            : "");
      const res = await projectApi.postSaveFolderOptions(response);
      res?.error
        ? handleToastOpen({
          status: false,
          message: res?.message,
        })
        : handleToastOpen({
          status: res?.success === "1" ? true : false,
          message: res?.message,
        });

      getLoadJobSource();
      (!isAddMode && [1, 2, 7, 12, 13, 15, 16, 47, 48].includes(projectTypeId)) && getProject();
    } catch (err) {
      console.error(err);
    }
  };

  const postOnDemandAllFiles = async (response: any) => {
    try {
      const res = await projectApi.postOnDemandAllFiles(response);
      res?.error
        ? handleToastOpen({
          status: false,
          message: res?.message,
        })
        : handleToastOpen({
          status: res?.success === "1" ? true : false,
          message: res?.message,
        });
      getLoadJobSource();
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetFiles = () => {
    getLoadJobSource().catch(console.error);
    setRemoveOnDemandFiles([]);
  };

  const handleRefreshFiles = () => {
    getLoadJobSource().catch(console.error);
    setRemoveOnDemandFiles([]);
  };

  const handleDeleteFiles = () => {
    setFinalFrameIoAssetId([])
    setModifiedList([]);
    isDuplicate && setIsDeleted(true);
    setFoldersState(() => ({
      isLoading: false,
      data: { ...foldersState?.data, sourceFolders: [] },
    }));
  };

  const handleListData = (listId: FormEventHandler<HTMLLIElement>) => {
    if (!removeOnDemandFiles.includes(listId)) {
      setRemoveOnDemandFiles([...removeOnDemandFiles, listId]);
    } else {
      const deselectFile = removeOnDemandFiles.filter((item) => item !== listId);
      setRemoveOnDemandFiles(deselectFile);
    }
  };

  // api
  const getProject = async () => {
    if (props.jobGuid) {
      setProjectState(() => ({ isLoading: true }));

      try {
        const result = await projectApi.getProject(props.jobGuid); // TODO: include job guid or something

        setProject({
          id: result?.id,
          jobGuid: result?.jobGuid,
          projectPrefix: result?.projectPrefix,
          restoreJobGuid: result?.restoreJobGuid,
          isApiProject: result?.isApiProject,
          storeJobGuid: result?.storeJobGuid,
          sourceProjectName: result?.sourceProjectName,
          jobType: result?.jobType,
          jobName: result?.jobName,
          repoName: result?.repoName,
          jobOwner: result?.jobOwner,
          projectTypeId: result?.projectTypeId,
          repoGuid: result?.repoGuid,
          projectTypeName: result?.projectTypeName,
          jobEnabled: result?.jobEnabled,
          loggingEnabled: result?.loggingEnabled,
          clientmachineId: result?.clientmachineId,
          clientMachine: result?.clientMachine,
          projectFlowDescription: result?.projectFlowDescription,
          clearDetailsEnabled: result?.clearDetailsEnabled,
          sourceObjectProvider: result?.sourceObjectProvider,
          sourceProjectDisplayName: result?.sourceProjectDisplayName,
          sourceProjectStoreGuid: result?.sourceProjectStoreGuid,
          targetObjectProvider: result?.targetObjectProvider,
          indexInfo: result?.indexInfo,
          multiJobProjectType: result?.multiJobProjectType,
          targetFolder: result?.targetFolder,
          isTapePool: result?.isTapePool,
          tapePoolVale: result?.tapePoolVale,
          tapes: result?.tapes,
          dryRun: result?.dryRun,
          machineClientId: result?.machineClientId,
          preferredDrive: result?.preferredDrive
        });

        if (mounted.current) {
          setProjectState(() => ({
            isLoading: false,
            data: result,
          }));
        }
        return result;
      } catch (err) {
        console.error(err);

        if (mounted.current) {
          setProjectState(() => ({
            isLoading: false,
            error: err.message,
          }));
        }
        return null;
      }
    }
  };

  const getTargetFolder = (type: string): string => {
    var targetType = "TARGET";

    if ([7, 8, 13, 14].includes(defaultData?.workflowId)) {
      targetType = "INDEX";
    } else if ([9, 15].includes(defaultData?.workflowId)) {
      targetType = "PROBE";
    } else if ([10, 16].includes(defaultData?.workflowId)) {
      targetType = "ANALYSIS";
    }

    return type === "title"
      ? targetType
      : targetType === "TARGET"
        ? "Target folders will appear as below"
        : `Preview ${targetType.toLowerCase()} folders`;
  };

  useEffect(() => {
    getProject().catch(console.error);
    getLoadJobSource().catch(console.error);
  }, []);

  useEffect(() => {
    if ([20, 21].includes(defaultData?.workflowId)) {
      (async () => {
        try {
          const userName = await StorageService.loadSelectedConfig(defaultData?.sourceConfig, defaultData?.selectedConfigId, 'username');
          const foldersIp = await StorageService.loadSelectedConfig(defaultData?.sourceConfig, defaultData?.selectedConfigId, 'ip_address');
          const foldersport = await StorageService.loadSelectedConfig(defaultData?.sourceConfig, defaultData?.selectedConfigId, 'port');
          const path = `${userName?.remotConfig?.username}@${foldersIp?.remotConfig?.ipAddress}:${foldersport?.remotConfig?.port}:${defaultData?.sourceBucket}`
          setFoldersPath(path)
        } catch (err) {
          console.error(err);
        }
      })();
    }
  }, [])

  useEffect(() => {
    if (props.fireAction === "save" || props.fireAction === "getRes" || props.fireAction === "reqBody") {
      handleSaveFolderOptions();
    } else if (props?.fireAction === "reset") {
      handleResetFiles();
    }
    !isAddMode && resetFireAction();
  }, [props.fireAction]);

  useEffect(() => {
    if (projectPrefix === "Duplicate" && initialFoldersState?.data?.sourceFolders === null) {
      if (modifiedList === undefined) {
        isDuplicate && setIsUpdate(false);
        isDuplicate && setIsTabChanged(false);
      } else if (modifiedList?.length === 0) {
        isDuplicate && setIsUpdate(false);
        isDuplicate && setIsTabChanged(false);
      } else {
        isDuplicate && setIsUpdate(true);
        isDuplicate && setIsTabChanged(true);
      }
    }

    if (
      initialFoldersState?.data?.sourceFolders?.length &&
      isDeleted &&
      modifiedList?.length <= 0
    ) {
      if (
        JSON.stringify(initialFoldersState?.data?.sourceFolders?.map((e) => e?.id)) !==
        JSON.stringify(modifiedList)
      ) {
        isDuplicate && setIsUpdate(true);
        isDuplicate && setIsTabChanged(true);
      }
    }

    if (
      initialFoldersState?.data?.sourceFolders?.length &&
      foldersState?.data?.sourceFolders?.length
    ) {
      let arr1 = initialFoldersState?.data?.sourceFolders;
      let arr2 = initialFoldersState?.data?.sourceFolders;

      const sortedArr1 = arr1.slice().sort();
      const sortedArr2 = arr2.slice().sort();
      if (
        JSON.stringify(sortedArr1) !== JSON.stringify(sortedArr2)
      ) {
        isDuplicate && setIsUpdate(true);
        isDuplicate && setIsTabChanged(true);
      } else if (targetFolder !== initialTargetFolder) {
        isDuplicate && setIsUpdate(true);
        isDuplicate && setIsTabChanged(true);
      } else if (JSON.stringify(checkBoxValues) !== JSON.stringify(initialCheckBoxValues)) {
        isDuplicate && setIsUpdate(true);
        isDuplicate && setIsTabChanged(true);
      } else if (
        JSON.stringify(initialFoldersState?.data?.sourceFolders?.map((e) => e?.id)) !==
        JSON.stringify(modifiedList)
      ) {
        isDuplicate && setIsUpdate(true);
        isDuplicate && setIsTabChanged(true);
      } else if (initialPathLabel !== pathLabel) {
        isDuplicate && setIsUpdate(true);
        isDuplicate && setIsTabChanged(true);
      } else if (JSON.stringify(initialPreventSpanning) !== JSON.stringify(preventSpanning)) {
        isDuplicate && setIsUpdate(true);
        isDuplicate && setIsTabChanged(true);
      } else {
        isDuplicate && setIsUpdate(false);
        isDuplicate && setIsTabChanged(false);
      }
    }
  }, [
    foldersState?.data?.sourceFolders,
    initialFoldersState?.data?.sourceFolders,
    targetFolder,
    initialTargetFolder,
    checkBoxValues,
    initialCheckBoxValues,
    modifiedList,
    initialPathLabel,
    pathLabel,
    isDeleted,
    initialPreventSpanning,
    preventSpanning
  ]);

  const ConfirmationBlockerDialog = useRouterBlocker({ when: !routeBlocker ? isUpdate : false });

  useEffect(() => {
    if (routeBlocker) {
      setIsTabChanged(false);
    }
  }, [routeBlocker]);

  const sourceFooter = (type: string) => {
    const ipAddress = foldersPath?.split('@')[1]?.split(':')[0];
    const port = foldersPath?.split(':')[1]
    if (isAddMode) {
      if ([8, 14, 17, 23,31, 45].includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1]))) {
        return type === 'config' ? defaultData?.sourceConfig : (!ismatchMultipleBuckets ? defaultData?.sourceBucket?.split('|')?.join(', ') : defaultData?.sourceBucket?.includes('#SDNA#') ? getLabel(defaultData?.sourceBucket) : defaultData?.sourceBucket);
      } else if ([21].includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1]))) {
        return type === 'config' ? ipAddress : port;
      }
    } else {
      if (foldersState?.data?.configInfo?.sourceConfig || foldersState?.data?.configInfo?.sourceBucket) {
        return type === 'config' 
        ? ([15].includes(projectTypeId) 
          ? foldersState?.data?.configInfo?.sourceConfig?.split('@')[1]?.split(':')[0] 
          : foldersState?.data?.configInfo?.sourceConfig) 
        : ([15].includes(projectTypeId) 
          ? foldersState?.data?.configInfo?.sourceConfig?.split(':')[1] 
          : foldersState?.data?.configInfo?.sourceBucket?.includes(':') ? foldersState?.data?.configInfo?.sourceBucket?.split(':')[1] : foldersState?.data?.configInfo?.sourceBucket);
      }
    }
  }
  const targetFooter = (type: string) => {
    const ipAddress = foldersPath?.split('@')[1]?.split(':')[0];
    const port = foldersPath?.split(':')[1]
    const isTargetFolder = String(foldersState?.data?.targetFolder).split("/")[0]?.split(":");

    if (isAddMode) {
      if ([2, 4, 6, 12].includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1]))) {
        return type === 'config' ? defaultData?.sourceConfig : type === 'evolution' ? defaultData?.evolutionProject : defaultData?.sourceBucket;
      } else if ([20].includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1]))) {
        return type === 'config' ? ipAddress : port;
      } else if ([23, 45].includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1]))) {
        return type === 'config' ? defaultData?.targetConfig : defaultData?.targetBucket;
      }
    } else {
      if (foldersState?.data?.targetFolder && isTargetFolder?.length > 1) {
        return type === 'config' ? ([15].includes(projectTypeId) ? isTargetFolder[0]?.split('@')[1] : isTargetFolder[0]) : isTargetFolder[1];
      }
    }
  }

  const handleJumpToSourceProject = () => {
    navigate(`/dashboard/projects/${projectState?.data?.sourceProjectStoreGuid}/Folders`, { state: { state: { type: 'store' } }, replace: true })
  }

  const handleSorting = () => {
    let sortedData;
    if (sortOrder === 'asc') {
      sortedData = orderBy(origfoldersState.data.sourceFolders, ['path'], ['desc']);
      setSortOrder('desc');
    } else if (sortOrder === 'desc') {
      sortedData = orderBy(origfoldersState.data.sourceFolders, ['path'], ['asc']);
      setSortOrder('asc');
    }
    setFoldersState({ ...foldersState, data: { ...foldersState.data, sourceFolders: sortedData } })
  }

   const copyContentToClipboard = async (val) => {
    try {
      await navigator.clipboard.writeText(val);
      handleToastOpen({
        status: true,
        message: 'Copied folder path',
      });
    } catch (err) {
      console.error('Failed to copy: ', err);
      handleToastOpen({
        status: false,
        message: 'Failed to copy',
      });
    }
  };

  return (
    <>
      <Grid container spacing={3}>
        <Box
          sx={{
            display: "flex",
            width: "100%",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {([10, 16].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && isAddMode) && (
            <Box sx={{ padding: "24px", mb: '20px', borderBottom: `1px solid ${lightNeutral[800]}` }}>
              <Typography variant="h6" sx={{ mb: '10px' }}>Analyze ALL files/folders from the source project</Typography>
              <Typography variant="body2" sx={{ color: darkText.secondary }}>The duplication project can search for subfolders within the project. You can select the sub folders within the project by clicking on the folder tab within the project you've created</Typography>
            </Box>
          )}
          {(projectPrefix === "Duplicate") && (
              <FormGroup sx={{ padding: "24px 24px 0px" }}>
                <FormControl>
                  <RadioGroup
                    aria-labelledby="demo-row-radio-buttons-group-label"
                    name="row-radio-buttons-group"
                    sx={{ display: "flex", flexDirection: "column" }}
                    defaultValue="ALL"
                    value={folderStatus}
                    onChange={(e) => setFolderStatus(e.target.value)}
                  >
                    <FormControlLabel
                      value="ALL"
                      control={<Radio data-testid="allSourceProject" />}
                      label="Analyze ALL files/folders from the source project"
                    />
                    <FormControlLabel
                      value="ANY"
                      control={<Radio data-testid="selectedSourceProject" />}
                      label="Analyze SELECTED folders from the source project"
                    />
                  </RadioGroup>
                </FormControl>
              </FormGroup>
            )}
          {!isAddMode && projectState?.data?.sourceProjectDisplayName?.length ? (
            <Box sx={{ display: 'flex', width: '400px', alignItems: 'center', gap: '10px', paddingTop: '20px' }}>
              <Typography
                sx={{
                  fontSize: "14px",
                  padding: "7px 0px",
                }}
              >
                Source Project{' '}
              </Typography>
              <Box width="calc(100% - 180px)">
                <Tooltip title={projectState?.data?.sourceProjectDisplayName}>
                  <TextField
                    data-testid="editSourceProject"
                    fullWidth
                    autoFocus={false}
                    variant="outlined"
                    value={projectState?.data?.sourceProjectDisplayName}
                    InputProps={{
                      readOnly: true,
                      sx: {
                        "& input": {
                          color: "rgba(255, 255, 255, 0.7)",
                          fontWeight: 400,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        },
                      },
                    }}
                  />
                </Tooltip>
              </Box>
              <Button variant="outlined" onClick={() => handleJumpToSourceProject()} style={{ padding: '0px', minWidth: '48px', height: '36px' }}>
                <OpenInNewRoundedIcon fontSize="small" color="primary" />
              </Button>
            </Box>
          ) : null}
        </Box>

        {([1, 2, 7, 10, 12, 13, 14, 15, 16, 47, 48].includes(isAddMode ? defaultData.projectTypeId : projectTypeId)) && (
          <Box sx={{ width: '100%', padding: "24px 24px 0px", display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', mb: '-12px' }}>
            <RadioGroup
              id="useCsvImport"
              value={checkBoxValues?.useCsvImport === true ? 'csv' : 'local'}
              // onChange={(e) => handleImportCsvChange(e?.target?.value === 'csv' ? true : false)}
              onChange={(e) => setFolderOptionWarningOpen(e?.target?.value)}
              sx={{ display: 'flex', flexDirection: 'row' }}
            >
              <Tooltip title="Select folder(s) from Source directory"
                placement="bottom"
                PopperProps={{
                  className: 'custom-tooltip-popper', // 👈 added a custom class
                }}              
              >
                <FormControlLabel
                  value="local"
                  label="Source Folders"
                  control={
                    <Radio />
                  }
                  sx={{ mr: '26px' }}
                />
              </Tooltip>
              <Tooltip title="Select folder from CSV File directory"
                placement="bottom"
                PopperProps={{
                  className: 'custom-tooltip-popper', // 👈 added a custom class
                }}
              >
                <FormControlLabel
                  value="csv"
                  label="CSV Watch"
                  control={
                    <Radio />
                  }
                />
              </Tooltip>
            </RadioGroup>
          </Box>
        )
       }

        {/* source */}
        {![10, 16].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) && <Grid
          sx={{ position: "relative" }}
          item
          sm={12}
          lg={
            !(isAddMode
              ? ![7, 8, 9, 10, 13, 14, 15, 16, 30,31].includes(
                Number(tempWorkFlowId[tempWorkFlowId.length - 1])
              )
              : !jobsWithoutTarget.includes(projectPrefix?.toUpperCase()))
              ? 12
              : 6
          }
        >
          <Card
            id="sidebar-scroll"
            ref={sidebarScroll}
            onScroll={onSidebarScroll}
            sx={sourceTargetCardStyle}
          >
            <CardHeader
              title="SOURCE"
              subheader={checkBoxValues?.useCsvImport ? "Selected CSV file folder" : "Selected source folders"}
              action={
                <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  {isDuplicate && <Tooltip title="Show JSON">
                    <span>
                      <IconButton size="small" onClick={() => getJsonDataClick()}>
                        <GetJsonIcon />
                      </IconButton>
                    </span>
                  </Tooltip>}

                  <Tooltip title="Add" arrow>
                    <IconButton
                      data-testid="openSelectSource"
                      size="small"
                      disabled={
                        (([10, 16].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) ||
                          projectPrefix === "Duplicate") &&
                          folderStatus === "ALL") || (isDuplicate && ['OBJECTTOOBJECT']?.includes(multiJobProjectType) && ["FS to Remote Target"]?.includes(projectFlowDescription)) || (BlackPearlConfig && ismatchMultipleBuckets)
                          || ([21].includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1])) && !foldersPath?.length)
                      }
                      onClick={() => {
                        if (checkBoxValues?.useCsvImport) {
                          if (foldersState?.data?.sourceFolders?.length > 0) {
                            setCsvImportAddFolderWarning(true);
                          } else {
                            setIsCsvSourceBrowse(true);
                            setOpenEditTargetFolder(true);
                          }
                        } else {
                          setOpenSelectSource(() => true);
                        }
                      }}
                    >
                      <AddCircleOutline />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Remove" arrow>
                    <Box>
                      <IconButton
                        data-testid="removeSourceItem"
                        size="small"
                        onClick={handleRemoveFiles}
                        disabled={removeOnDemandFiles?.length < 1 || (isDuplicate && ['OBJECTTOOBJECT']?.includes(multiJobProjectType) && ["FS to Remote Target"]?.includes(projectFlowDescription)) || (BlackPearlConfig  && ismatchMultipleBuckets)}
                      >
                        <RemoveCircleOutline />
                      </IconButton>
                    </Box>
                  </Tooltip>

                  {props?.jobGuid && (
                    <Tooltip title="Refresh" arrow>
                      <IconButton
                        data-testid="refreshSourceItem"
                        size="small"
                        onClick={handleRefreshFiles}
                        disabled={(isDuplicate && ['OBJECTTOOBJECT']?.includes(multiJobProjectType) && ["FS to Remote Target"]?.includes(projectFlowDescription)) || (BlackPearlConfig && ismatchMultipleBuckets)}
                      >
                        <Refresh />
                      </IconButton>
                    </Tooltip>
                  )}

                  <Tooltip title="Delete" arrow>
                    <IconButton
                      data-testid="deleteSourceItems"
                      size="small"
                      disabled={
                        (([10, 16].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) ||
                          projectPrefix === "Duplicate") &&
                          folderStatus === "ALL") || (isDuplicate && ['OBJECTTOOBJECT']?.includes(multiJobProjectType) && ["FS to Remote Target"]?.includes(projectFlowDescription)) || (BlackPearlConfig && ismatchMultipleBuckets)
                      }
                      onClick={handleDeleteFiles}
                    >
                      <DeleteOutline />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title= {sortOrder === 'asc' ? 'Sort by Descending' : 'Sort by Ascending' } arrow>
                    <IconButton
                      sx={{ transform: sortOrder === 'asc' && 'scaleY(-1)' }}
                      data-testid="sort"
                      size="small"
                      onClick={() => handleSorting()}
                    // disabled={
                    //   (([10, 16].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) ||
                    //     projectPrefix === "Duplicate") &&
                    //   folderStatus === "ALL") || (isDuplicate && ['OBJECTTOOBJECT']?.includes(multiJobProjectType) && ["FS to Remote Target"]?.includes(projectFlowDescription)) || (BlackPearlConfig)
                    // }
                    // onClick={handleDeleteFiles}
                    >
                      <SortIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              }
              sx={{ backgroundColor: darkPrimary.dark, color: "white", position: 'sticky', top: 0, zIndex: 1 }}
            />
            <CardContent sx={{ p: 0 }}>
              <List sx={{ padding: "0px" }}>
                {foldersState?.data ? (
                  foldersState?.data?.sourceFolders?.map(
                    (folder, index) =>
                      modifiedList?.includes(folder?.id) && (
                        <ListItem
                          data-testid={`sourceItem${index}`}
                          disablePadding
                          key={folder?.id}
                          onClick={() => handleListData(folder?.id)}
                          onMouseEnter={() =>  setIsCopyVisible(folder?.id)}
                          onMouseLeave={() => {setIsCopyVisible('')}}
                        >
                          <ListItemButton
                            sx={{
                              py: 0,
                              ...(folder?.isNew && { backgroundColor: darkDisabled.main }),
                            }}
                            selected={removeOnDemandFiles.includes(folder?.id)}
                          >
                            <ListItemIcon sx={{ minWidth: "auto", mr: 1.5 }}>
                              <Folder fontSize="small" style={{ color: "#658FFE" }} />
                            </ListItemIcon>

                            <ListItemText primary={finalSourceData(folder?.id, folder?.path)} />
                            {(isCopyVisible === folder?.id) && (
                              <IconButton sx={{ minWidth: "auto", mr: 1.5, p: 0 }} onClick={(e) => {e.stopPropagation(); copyContentToClipboard(folder?.path)}}>
                              <ContentCopyIcon fontSize="small" style={{ color: "#658FFE" }} />
                            </IconButton>
                            )}
                          </ListItemButton>
                        </ListItem>
                      )
                  )
                ) : (
                  <ResourceUnavailable />
                )}
              </List>
            </CardContent>
            {(isAddMode
              ? (([8, 14, 17, 23, 31, 45].includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1])) && (defaultData?.sourceConfig || defaultData?.sourceBucket)) 
              || ([21].includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1])) && foldersPath?.length > 0))
              : foldersState?.data?.configInfo?.sourceConfig ||
              foldersState?.data?.configInfo?.sourceBucket) && (
                <Box
                  sx={{
                    backgroundColor: "rgba(42, 47, 60, 1)",
                    position: "absolute",
                    bottom: "1px",
                    width: "calc(100% - 26px)",
                  }}
                >
                  <Typography sx={{ fontSize: "12px", padding: "14px 16px" }}>
                    Source Remote Config:{" "}
                    {sourceFooter('config')} {" "}
                    {
                      (((isDuplicate && (['Remote Source Index', 'Remote Target to FS',"Remote Target Deletion", 'Remote Source to Remote Target']?.includes(projectFlowDescription)
                        || (['FS to Remote Target', 'Remote Target to FS', 'Remote Source to Remote Target']?.includes(projectFlowDescription) && ['OBJECTTOOBJECT']?.includes(multiJobProjectType))))
                        && ['filecatalyst', 'frameio', 'atempo']?.includes(sourceObjectProvider)) ||
                        (isAddMode && [8, 17, 23,31, 45]?.includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1]))
                          && ['filecatalyst', 'frameio', 'atempo']?.includes(defaultData?.configPrvoider)) || !ismatchMultipleBuckets) ? '' :
                        `| ${(defaultData?.projectTypeId === 15 || projectTypeId === 15) ? 'Source Port' : 'Source Remote Bucket'}:
                            ${sourceFooter('bucket')}`
                    }
                  </Typography>
                </Box>
              )}
          </Card>
        </Grid>}

        {/* target */}
        {(isAddMode
          ? ![7, 8, 9, 10, 13, 14, 15, 16, 30,31].includes(
            Number(tempWorkFlowId[tempWorkFlowId.length - 1])
          )
          : !jobsWithoutTarget.includes(projectPrefix?.toUpperCase())) && (
            <Grid item sm={12} lg={6} sx={{ position: "relative" }}>
              <Card
                id="content-scroll"
                ref={contentScroll}
                onScroll={onContentScroll}
                sx={sourceTargetCardStyle}
              >
                <CardHeader
                  title={getTargetFolder("title")}
                  subheader={getTargetFolder("subheader")}
                  action={
                    <Box sx={{ display: "flex", alignItems: "end", pr: "8px", gap: "8px" }}>
                      {((isAddMode && ![32, 33]?.includes(defaultData?.workflowId)) || foldersState?.data?.targetFolder?.length > 0) &&
                        ![7, 8, 9, 10, 13, 14, 15, 16,31].includes(defaultData?.workflowId) && (
                          <Tooltip title={([7].includes(projectTypeId)) ? (targetFolder?.split(':')[2]?.length ? targetFolder?.split(':')[2] : targetFolder) : (getIconikTargetFolder(targetFolder) || targetFolder)} arrow>
                            <SdInput
                              data-testid="createTargetField"
                              id="outlined-adornment-weight"
                              size="small"
                              value={([7].includes(projectTypeId)) ? (targetFolder?.split(':')[2]?.length ? targetFolder?.split(':')[2] : targetFolder) : (getIconikTargetFolder(targetFolder) || targetFolder)}
                              onChange={(e) => setTargetFolder(e.target.value)}
                              autoFocus={false}
                              InputProps={{
                                readOnly: ((projectFlowDescription === "FS to Remote Target") || ([2, 4, 6]?.includes(defaultData?.workflowId) && (['sdna-rest-api']?.includes(defaultData?.ltoConfig) || ["blackpearl", "diva", "archiware", 'alto']?.includes(defaultData?.configPrvoider))) || (isDuplicate && ["OBJECTTOOBJECT"]?.includes(multiJobProjectType) && ['Remote Target to FS', 'Remote Source to Remote Target']?.includes(projectFlowDescription))) ? true : false,
                                endAdornment: (
                                  <IconButton
                                    data-testid="openEditTarget1"
                                    sx={{ p: 0 }}
                                    onClick={() => {
                                      if (!isAddMode) {
                                        handleOpenUpdateTarget();
                                      } else {
                                        setOpenEditTargetFolder(true);
                                      }
                                    }}
                                    disabled={([20].includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1])) && !foldersPath?.length)}
                                  >
                                    {isAddMode && ([2, 4, 6]?.includes(defaultData?.workflowId) && !['sdna-rest-api']?.includes(defaultData?.ltoConfig) && !["blackpearl", "diva", "archiware", 'alto']?.includes(defaultData?.configPrvoider)) ? (
                                      <AddCircleOutline
                                        fontSize="small"
                                        sx={{ color: "text.secondary" }}
                                      />
                                    ) : isDuplicate &&
                                      projectFlowDescription === "FS to Remote Target" ? (
                                      ""
                                    ) : (isAddMode && ([2, 4, 6]?.includes(defaultData?.workflowId) && !['sdna-rest-api']?.includes(defaultData?.ltoConfig) && !["blackpearl", "diva", "archiware", 'alto']?.includes(defaultData?.configPrvoider))) && (
                                      <Edit fontSize="small" sx={{ color: "text.secondary" }} />
                                    )}
                                  </IconButton>
                                ),
                              }}
                              aria-describedby="outlined-weight-helper-text"
                              variant="outlined"
                            />
                          </Tooltip>
                        )}
                      <Tooltip title= {sortOrder === 'asc' ? 'Sort by Descending' : 'Sort by Ascending' } arrow>
                        <IconButton
                          sx={{ transform: sortOrder === 'asc' && 'scaleY(-1)' }}
                          data-testid="sort"
                          size="small"
                          onClick={() => handleSorting()}
                        >
                          <SortIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  }
                  sx={{ backgroundColor: darkPrimary.dark, color: "white", position: 'sticky', top: 0, zIndex: 1 }}
                />
                <CardContent sx={{ p: 0 }}>
                  {targetFolder === "" &&
                    ![7, 8, 9, 10, 13, 14, 15, 16,30,31, 32, 33].includes(defaultData?.workflowId) && (!['sdna-rest-api']?.includes(defaultData?.ltoConfig)) ? (
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        alignItems: "center",
                        height: "280px",
                      }}
                    >
                      <IconButton
                        data-testid="openEditTarget2"
                        onClick={() => {
                          if (!isAddMode) {
                            handleOpenUpdateTarget();
                          } else {
                            setOpenEditTargetFolder(true);
                          }
                        }}
                      >
                        <AddCircleOutline sx={{ fontSize: "40px", color: "text.secondary" }} />
                      </IconButton>
                      <Typography variant="subtitle2" fontWeight="light">
                        Please select target folder to see how it will appear
                      </Typography>
                    </Box>
                  ) : (
                    <List sx={{ padding: "0px" }}>{LisItems()}</List>
                  )}
                </CardContent>
                {(isAddMode
                  ? (([2, 4, 6, 12, 23, 45].includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1])) && (defaultData?.sourceConfig || defaultData?.sourceBucket)) 
                    || ([20].includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1])) && foldersPath?.length > 0))
                  : foldersState?.data?.targetFolder &&
                  String(foldersState?.data?.targetFolder).includes(":")) && (
                    <Box
                      sx={{
                        backgroundColor: "rgba(42, 47, 60, 1)",
                        position: "absolute",
                        bottom: "1px",
                        width: "calc(100% - 26px)",
                      }}
                    >
                      <Typography sx={{ fontSize: "12px", padding: "14px 16px" }}>
                        Target Remote Config:{" "}
                        {targetFooter('config')}{" "}
                        {
                          (((isDuplicate && projectFlowDescription === 'FS to Remote Target') && ['filecatalyst', 'frameio', 'atempo']?.includes(targetObjectProvider))
                            || (isAddMode && [2, 4, 6]?.includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1])) && ['filecatalyst', 'frameio', 'atempo']?.includes(defaultData?.configPrvoider))) ? '' :
                            ((isAddMode && [2, 4, 6]?.includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1])) && ['sdna-rest-api']?.includes(defaultData?.ltoConfig)) || (isDuplicate && ['sdna-rest-api']?.includes(targetObjectProvider))) ? `| Evolution Project: ${targetFooter('evolution')}` :
                              ((isAddMode && [23, 45]?.includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1])) && ['filecatalyst', 'frameio', 'atempo']?.includes(defaultData?.targetConfigProvider))
                                ? '' : (`| ${(defaultData?.projectTypeId === 7 || projectTypeId === 7) ? 'Target Port' : 'Target Remote Bucket'}: ${targetFooter('bucket')}`))
                        }
                      </Typography>
                    </Box>
                  )}
              </Card>
            </Grid>
          )}

        {/* checkboxes */}
        {((!(isDuplicate && multiJobProjectType === "OBJECTTOOBJECT") && (jobTypesWithoutMetaData.includes(isAddMode ? defaultData.projectTypeId : projectTypeId) ||
          jobTypesWithMetaDataOnly.includes(
            isAddMode ? defaultData.projectTypeId : projectTypeId
          ))) || (!isAddMode && [1, 2, 7, 12, 13, 15, 16, 47, 48].includes(projectTypeId))) && (
            <Grid item md={12} paddingTop="20px">
              <Card sx={{ mt: 0, mb: 0, border: "1px solid #282836", backgroundColor: "#000000" }}>
                <CardContent 
                style={{ 
                  paddingBottom: '16px', 
                  display: 'flex', 
                  flexDirection: 
                    !((!isAddMode && [47, 48].includes(projectTypeId)) || (['blackpearl', 'alto']?.includes(isAddMode ? ([8, 14, 17, 23,31, 45].includes(defaultData?.workflowId) && defaultData?.configPrvoider) : sourceObjectProvider)) || (isAddMode ? ([17].includes(defaultData?.workflowId) && defaultData?.sourceBucketId?.length > 0) : (['Remote Target to FS', 'Remote Source to Remote Target'].includes(projectFlowDescription) && foldersState?.data?.configInfo?.sourceBucket?.includes(':')))) 
                    ? 'column' : 'row', 
                  gap: ((!isAddMode && [47, 48].includes(projectTypeId) || (['blackpearl', 'alto']?.includes(isAddMode ? ([8, 14, 17, 23,31, 45].includes(defaultData?.workflowId) && defaultData?.configPrvoider) : sourceObjectProvider))) || (isAddMode ? ([17].includes(defaultData?.workflowId) && defaultData?.sourceBucketId?.length > 0) : (['Remote Target to FS', 'Remote Source to Remote Target'].includes(projectFlowDescription) && foldersState?.data?.configInfo?.sourceBucket?.includes(':')))) && '60px' 
                  }}>
                  {(!(isDuplicate && multiJobProjectType === "OBJECTTOOBJECT") && jobTypesWithoutMetaData.includes(
                    isAddMode ? defaultData.projectTypeId : projectTypeId
                  )) && (
                      <>
                        <Box sx={{ display: 'flex', flexDirection: !(!isAddMode && [47, 48].includes(projectTypeId)) ? 'row' : 'column', justifyContent: 'space-between', width: '100%', gap: !(!isAddMode && [47, 48].includes(projectTypeId)) && '24px' }}>
                          {!(['blackpearl', 'alto']?.includes(isAddMode ? ([8, 14, 23,31].includes(defaultData?.workflowId) && defaultData?.configPrvoider) : sourceObjectProvider)) && (isAddMode ? !([17].includes(defaultData?.workflowId) && defaultData?.sourceBucketId?.length > 0) : !(['Remote Target to FS', 'Remote Source to Remote Target'].includes(projectFlowDescription) && foldersState?.data?.configInfo?.sourceBucket?.includes(':'))) && 
                          <Box sx={{ display: "flex", flexDirection: "column", width: '100%' }}>
                            <FormControlLabel
                              label="Strip off empty path information from stored files"
                              control={
                                <Checkbox
                                  data-testid="selectStripPath"
                                  id="stripPath"
                                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>  { (isAddMode === true ? handleCheckBoxData(e) : (initialCheckBoxValues?.stripPath || false) !== e?.target?.checked) ? setStorecheckboxEvent({target: {checked:e?.target?.checked, id:e?.target?.id} }) : handleCheckBoxData(e)}}
                                  checked={checkBoxValues?.stripPath}
                                  disabled={checkBoxValues?.useCsvImport}
                                />
                              }
                            />

                            <FormControlLabel
                              sx={{ padding: "0 0 0 26px" }}
                              label="Preserve the top level folder of each path"
                              control={
                                <Checkbox
                                  data-testid="selectKeepTop"
                                  id="keepTop"
                                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => { (isAddMode === false && (initialCheckBoxValues?.keepTop || false) !== e?.target?.checked) ? setStorecheckboxEvent({target: {checked:e?.target?.checked, id:e?.target?.id} }) : handleCheckBoxData(e)}}
                                  disabled={!checkBoxValues?.stripPath || checkBoxValues?.useCsvImport}
                                  checked={checkBoxValues?.keepTop}
                                />
                              }
                            />
                          </Box>}

                          <Box sx={{ display: "flex", flexDirection: "column", width: '100%' }}>
                            <FormControlLabel
                              label="Include a media label to the stored path"
                              control={
                                <Checkbox
                                  data-testid="selectPathLabel"
                                  id="pathLabel"
                                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => { (isAddMode === false && (initialCheckBoxValues?.pathLabel || false) !== e?.target?.checked) ? setStorecheckboxEvent({target: {checked:e?.target?.checked, id:e?.target?.id} }) : handleCheckBoxData(e)}}
                                  checked={checkBoxValues?.pathLabel}
                                  disabled={checkBoxValues?.useCsvImport}
                                />
                              }
                            />
                            <SdInput
                              data-testid="addPathLabel"
                              id="outlined-adornment-weight"
                              value={pathLabel || ""}
                              onChange={(e) => setPathLabel(e.target.value)}
                              variant="outlined"
                              disabled={!checkBoxValues?.pathLabel || checkBoxValues?.useCsvImport}
                              sx={{ padding: "0 0 0 26px" }}
                              error={isMediaLabelRequired && checkBoxValues?.pathLabel && !pathLabel}
                              helperText={
                                isMediaLabelRequired &&
                                checkBoxValues?.pathLabel &&
                                !pathLabel &&
                                "Please enter media label."
                              }
                              FormHelperTextProps={{ style: { color: "rgb(244, 67, 54)" } }}
                            />
                          </Box>
                        </Box>
                      </>
                    )}
                  <Box sx={{ display: (isAddMode && [8, 14, 17, 23,31, 45].includes(defaultData?.workflowId) &&  ['blackpearl', 'alto']?.includes(defaultData?.configPrvoider)) ? 'none' : 'flex', flexDirection: !(!isAddMode && [47, 48].includes(projectTypeId)) ? 'row' : 'column', width: '100%', gap: !(!isAddMode && [47, 48].includes(projectTypeId)) && '24px', alignItems: 'flex-start' }}>
                  {(!(isDuplicate && multiJobProjectType === "OBJECTTOOBJECT") && jobTypesWithMetaDataOnly.includes(
                    isAddMode ? defaultData.projectTypeId : projectTypeId) && !['sdna-rest-api']?.includes(defaultData?.ltoConfig)) && (
                      <Box sx={{ width: '100%' }}>
                        <FormControlLabel
                          label="Extract camera/application metadata"
                          control={
                            <Checkbox
                              data-testid="selectMediaCardType"
                              id="mediaCardType"
                              onChange={handleCheckBoxData}
                              checked={checkBoxValues?.extractMeta}
                              disabled={checkBoxValues?.useCsvImport}
                            />
                          }
                        />
                      </Box>
                   )}
                  {!isAddMode && <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', gap: isAddMode && '24px' }}>
                  {[1, 2, 7, 12, 13, 15, 16, 47, 48].includes(projectTypeId) && (
                      <Box sx={{ width: '100%', display: 'flex', alignItems: 'center' }}>
                        <FormControlLabel
                          label="Dry run (scan only)"
                          control={
                            <Checkbox
                              data-testid="selectScanDryRun"
                              id="scanDryRun"
                              onChange={handleCheckBoxData}
                              checked={checkBoxValues?.dryRun}
                            />
                          }
                          sx={{ mr: 0 }}
                        />
                        <IconButton onClick={handleOpenDryRunInfo}><Info fontSize="small" color="primary" /></IconButton>
                      </Box>
                    )}
                  {(!isAddMode && [47, 48].includes(projectTypeId)) && (
                      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', ml: '-10px !important', width: '100%' }}>
                        <Checkbox 
                          data-testid="selectDirectoryLevel"
                          id="directoryLevel"
                          onChange={(e) => setPreventSpanning((prev) => ({ ...prev, isDirectoryLevelEnable : e?.target?.checked}))}
                          checked={preventSpanning?.isDirectoryLevelEnable}
                        />
                        <Typography variant="body2" sx={{ lineHeight: 1.43 }}>Prevent spanning of directories at level</Typography>
                        <Select 
                          value={preventSpanning?.directoryLevel} 
                          onChange={(e: any) => setPreventSpanning((prev) => ({ ...prev, directoryLevel : e?.target?.value}))} 
                          disabled={!preventSpanning?.isDirectoryLevelEnable} 
                          size="small" 
                          sx={{ m: '0px 10px 0px 10px', width: '65px' }}
                          MenuProps={{ PaperProps: { sx: { maxHeight: 150 } } }}
                        >
                          {directoryLevels?.map((e) => <MenuItem key={e} value={e}>{e}</MenuItem>)}
                        </Select>
                        <Typography variant="body2" sx={{ lineHeight: 1.43 }}>across tapes</Typography>
                      </Box>
                    )}
                  </Box>}
                 </Box>
                </CardContent>
              </Card>
            </Grid>
          )}
        {/* DISK CACHE  */}
        {
          ((isAddMode && [29].includes(defaultData?.projectTypeId) && ![45].includes(defaultData?.workflowId))) &&
          <Grid item md={12} paddingTop="20px">
            <Card sx={{ mt: 0, mb: 0, border: "1px solid #282836", backgroundColor: "#000000" }}>
              <CardContent style={{ paddingBottom: '16px' }}>

                <Box sx={{ display: 'flex', flexDirection: 'column', ml: '12px', alignItems: 'start', gap: '5px', mt: '10px' }}>
                  <Typography>Please select an intermediate disk cache:</Typography>
                  <Box display="flex" justifyContent={"space-between"} width="100%" gap="10px" >
                    <Box width="100%">
                      <SdInput
                        fullWidth
                        variant="outlined"
                        data-testid="softHardDirectory"
                        value={diskCachePath}
                        onChange={(event) => setDiskCachePath(() => event.target.value)}
                        error={diskCacheError && !diskCachePath?.length}
                        helperText={diskCacheError && !diskCachePath?.length && 'This field is required'}
                      // placeholder="Select the directory where links will be created"
                      />
                    </Box>
                    <Button
                      variant="outlined"
                      // disabled={!isOptionCreateLinks}
                      onClick={() => setOpenDiskCache(true)}
                      data-testid="softHardBrowse"
                    >
                      Browse
                    </Button>
                  </Box>
                        {/* DISK CACHE */}
                        {openDiskCache && <FolderSelectSingle
                          jobOwner={defaultData?.dnaFabricOwner}
                          // targetValue=""
                          // sourceConfig={defaultData?.targetConfig}
                          // sourceBucket={defaultData?.targetBucket}
                          onSubmit={(newFolder: string) => {
                            setDiskCachePath(newFolder);
                            setOpenDiskCache(false);
                          }}
                          pathParts={[]}
                          clientMachine={defaultData?.dataManager?.clientguid}
                          open={openDiskCache} 
                          onClose={() => setOpenDiskCache(() => false)}
                        />}

                </Box>
              </CardContent>
            </Card>
          </Grid>
        }
      </Grid>
{openSelectSource && 
              <FolderSelect
              open={openSelectSource}
              onClose={() => setOpenSelectSource(false) }
                onSubmit={(newFolders: string[]) => addFolders(newFolders)}
                jobOwner={defaultData?.dnaFabricOwner}
                sourceBrowse="source"
                frameIoProjectId={defaultData?.frameIoProjectId?.length ? defaultData?.frameIoProjectId : projectIdForFrameio}
                finalFrameIOFormat={finalFrameIOFormat}
                initialPathParts={
                  ([10, 16].includes(defaultData?.workflowId) &&
                    defaultData?.sourceProject?.projectName) ||
                    (foldersState?.data?.configInfo?.sourceProject !== "No Parent" && isDuplicate)
                    ? [
                      "sdna_fs",
                      "PROXIES",
                      "ARCHIVES",
                      defaultData?.sourceProject?.repoGuid ||
                      foldersState?.data?.configInfo?.sourceProject,
                      "1", //need to fetch folder of 1 only
                    ]
                    : []
                }
                pathParts={[]}
                isPathPartStaticLink={Boolean(
                  [10, 16].includes(defaultData?.workflowId) &&
                  defaultData?.sourceProject?.projectName
                )}
                configType={defaultData?.configPrvoider}
                clientMachine={projectState?.data?.clientmachineId || props?.clientMachineId}
                // check for object index
                sourceConfig={
                  [8, 14, 17, 20, 21, 23,31, 45].includes(defaultData?.workflowId)
                    ? ([14, 17].includes(defaultData?.workflowId) && checkBoxValues?.useCsvImport ? '' : defaultData?.sourceConfig)
                    : ['Remote Target to FS', 'Remote Source to Remote Target'].includes(projectFlowDescription) && checkBoxValues?.useCsvImport ? '' : foldersState?.data?.configInfo?.sourceConfig
                }
                sourceBucket={
                  [8, 14, 17, 23,31, 45].includes(defaultData?.workflowId)
                    ? ([14, 17].includes(defaultData?.workflowId) && checkBoxValues?.useCsvImport ? '' 
                      : defaultData?.sourceBucketId?.length > 0 ? `${defaultData?.sourceBucketId}:${defaultData?.sourceBucket}` : defaultData?.sourceBucket)
                    : ['Remote Target to FS', 'Remote Source to Remote Target'].includes(projectFlowDescription) && checkBoxValues?.useCsvImport ? '' : foldersState?.data?.configInfo?.sourceBucket
                }
                existingJobs={foldersState?.data?.sourceFolders
                  ?.filter((folder) => finalSourceData(folder?.id, folder?.path))
                  .map((data) => {
                    return data.path;
                  })}
                sourceProject={
                  [10, 16].includes(defaultData?.workflowId) &&
                    defaultData?.sourceProject?.projectName
                    ? { sourceProject: "" }
                    : foldersState?.data?.configInfo
                }
                isDuplicate={
                  [10, 16].includes(defaultData?.workflowId) &&
                    defaultData?.sourceProject?.projectName
                    ? true
                    : isDuplicate
                }
                foldersPath={foldersPath}
                isBlackPearl={isMultipleBlackPearlBuckets}
                isSourceAtempoConfig={isSourceAtempoConfig}
                isAlto={isMultipleAltoBuckets}
              />}

      <ConfirmationDialog
        message="Are you sure you want to change your target path?
          All new data written will be sent to this new location.
          Press the OK button to confirm and save your changes."
        onCancel={handleCloseUpdateTarget}
        onConfirm={() => {
          setOpenEditTargetFolder(true);
          handleCloseUpdateTarget();
        }}
        open={updateTargetOpen}
        cancelText="No"
        confirmText="Yes"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

              {/* TARGET FOLDERS */}
              {openEditTargetFolder && <FolderSelectSingle
                targetValue={targetFolder}
                pathParts={[]}
                jobOwner={defaultData?.dnaFabricOwner}
                clientMachine={projectState?.data?.clientmachineId || props?.clientMachineId}
                frameIoProjectId={defaultData?.frameIoProjectId?.length ? defaultData?.frameIoProjectId : ([23, 45]?.includes(defaultData?.workflowId) && ["frameio", "iconik"]?.includes(defaultData?.targetConfigProvider)) ? defaultData?.targetFrameIoProjectId : projectIdForFrameio}
                sourceConfig={
                  isCsvSourceBrowse ? '' : (
                  ![7, 8, 9, 10, 13, 14, 15, 16, 17, 23,31, 45].includes(defaultData?.workflowId)
                    ? defaultData?.sourceConfig
                    : defaultData?.targetConfig
                  )
                }
                targetConfigProvider={[23, 45]?.includes(defaultData?.workflowId) && defaultData?.targetConfigProvider?.length ? defaultData?.targetConfigProvider : ''}
                sourceBucket={
                  isCsvSourceBrowse ? '' : (
                  ![7, 8, 9, 10, 13, 14, 15, 16, 17, 20, 21, 23,31, 45].includes(defaultData?.workflowId)
                    ? defaultData?.sourceBucketId?.length > 0 ? `${defaultData?.sourceBucketId}:${defaultData?.sourceBucket}` : defaultData?.sourceBucket
                    : defaultData?.targetBucketId?.length > 0 ? `${defaultData?.targetBucketId}:${defaultData?.targetBucket}` : defaultData?.targetBucket
                  )
                }
                onSubmit={(newFolder: string) => {
                  if (isCsvSourceBrowse) {
                    addImportCsvFolder(newFolder)
                  } else {
                    setTargetFolder(newFolder);
                  setOpenEditTargetFolder(false);
                  }
                  setIsCsvSourceBrowse(false);
                }}
                configType={defaultData?.configPrvoider}
                sourcePathList={foldersState?.data?.sourceFolders}
                foldersPath={foldersPath}
                open={openEditTargetFolder}
                isCsvSourceBrowse={isCsvSourceBrowse}
                onClose={() => {setOpenEditTargetFolder(() => false); setIsCsvSourceBrowse(false); }}
                // setIsErrorPopup={setIsErrorPopup}
                isTargetAtempoConfig={isTargetAtempoConfig}
              />}

              <ConfirmationDialog
                message='Dry run will scan and compile a list of files that will be attempted for transfer.\n
                         NOTE: No files are transferred during the dry run but if the source files are resident in a cloud store where you are billed for IOPS, you could incur a charge.\n
                         NOTE: Files listed in the dry run could be skipped during the actual transfer if additional options such as "skip on target" are enabled.'
                onCancel={handleCloseDryRunInfo}
                onConfirm={handleCloseDryRunInfo}
                open={dryRunInfoOpen}
                confirmText="Ok"
                confirmBtncolor="primary"
                confirmVariant="contained"
                title="Info"
                variant="info"
              />

              <ConfirmationDialog
                message='Switching between the Source Folders and CSV File folders will clear the folder selection. Do you want to continue?'
                onCancel={() => setFolderOptionWarningOpen('')}
                onConfirm={() => {
                  handleImportCsvChange(folderOptionWarningOpen === 'csv' ? true : false)
                  setFolderOptionWarningOpen('');
                }}
                open={folderOptionWarningOpen?.length > 0}
                confirmText="Yes"
                confirmBtncolor="success"
                confirmVariant="contained"
                cancelText="No"
                cancelBtnColor="error"
                cancelVariant="contained"
                title="Warning"
                variant="warning"
              />

              <ConfirmationDialog
                message='Only one CSV file folder is allowed. Please remove the existing folder before adding a new one.'
                onCancel={() => setCsvImportAddFolderWarning(false)}
                onConfirm={() => setCsvImportAddFolderWarning(false)}
                open={csvImportAddFolderWarning}
                confirmText="Ok"
                confirmBtncolor="primary"
                confirmVariant="contained"
                title="Info"
                variant="info"
              />

              <ConfirmationDialog
                message='Changing this option may result in data being retransferred. Are you sure you want to change this option?'
                onCancel={() => setStorecheckboxEvent({target: {checked: false, id:'' }})}
                onConfirm={() => handleCheckBoxData(storecheckboxEvent)}
                open={storecheckboxEvent?.target?.checked?.toString()?.length > 0 && storecheckboxEvent?.target?.id?.length > 0}
                confirmText="Ok"
                confirmBtncolor="primary"
                confirmVariant="contained"
                cancelText="cancel"
                cancelBtnColor="primary"
                cancelVariant="text"
                title="Warning"
                variant="warning"
              />
              
      {isDuplicate && <ConfirmationBlockerDialog />}
    </>
  );
};
