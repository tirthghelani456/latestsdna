/* eslint-disable */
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
  Dialog,
  DialogContent,
  CardHeader,
  Tooltip,
  InputAdornment,
  Typography,
  CardActionArea,
  DialogTitle,
  DialogActions,
  Button,
  FormControlLabel,
  Checkbox,
} from "@material-ui/core";
import {
  AddCircleOutline,
  RemoveCircleOutline,
  Refresh,
  DeleteOutline,
  Folder,
  Info,
} from "@material-ui/icons";
import { RefObject, createRef, useState, FormEventHandler, useEffect, useContext } from "react";
import { projectApi } from "src/api/project";
import { darkPrimary, darkDisabled } from "src/colors";
import { useMounted } from "src/hooks/use-mounted";
import useToast from "src/hooks/use-toast";
import { SdInput } from "src/shared/components/sd-input";
import { LoadingObject } from "src/types/loading-object";
import { ProjectDetailed } from "src/types/project-detailed";
import { ProjectFolder } from "src/types/project-folder";
import { ProjectContext } from "src/contexts/project-context";
import { useLocation } from "react-router-dom";
import { useRouterBlocker } from "src/hooks/use-router-blocker";
import { useDialog } from "src/hooks/use-dialog";
import SyncAltIcon from "@mui/icons-material/SyncAlt";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { ResourceUnavailable } from "../../../resource-unavailable";
import { AvidFolderSelect } from "src/components/misc/avid-folder-select";
import { ConfirmationDialog } from "src/components/confirmation-dialog";
import DraggableBrowser from "src/shared/utils/dragabbleBrowser";
import { Resizable } from "re-resizable";
import CloseIcon from "@mui/icons-material/Close";
import WarningIcon from '@material-ui/icons/Warning';
import { GetJsonIcon } from "src/icons/get-json";

interface ProjectState {
  data?: ProjectDetailed;
  error?: string;
  isLoading: boolean;
}

interface FormFolderState {
  sourceFolders: Set<string>;
  remoteFolder: Set<string>;
}

interface IdAvidProjectSourceAndTarget {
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
  setIsSavechanges?: (id: boolean) => void;
  getPayload?: (data?: any) => void;
  getJsonDataClick?: () => void
}
const jobsWithoutTarget = ["PROBE", "DUPLICATE", "INDEX"];

export const AvidProjectSourceAndTarget = (props: IdAvidProjectSourceAndTarget) => {
  const {
    defaultData,
    isAddMode = false,
    isDuplicate = false,
    resetFireAction,
    setSources,
    setTargets,
    setIsSavechanges,
    getPayload,
    getJsonDataClick = () => {}
  } = props;
  const location = useLocation();
  const tempWorkFlowId = location?.pathname?.split("/");
  const mounted = useMounted();
  const [suffixInfoOpen, handleOpenSuffixInfo, handleCloseSuffixInfo] = useDialog();

  const {
    project: { projectPrefix, projectFlowDescription, multiJobProjectType, jobName, projectTypeId, clientmachineId }, setProject
  } = useContext(ProjectContext);
  const sourceTargetCardStyle = {
    border: "1px solid #43434B",
    width: "100%",
    "&::-webkit-scrollbar": {
      width: 0,
    },
    overflow: "auto",
    height: !(isAddMode
      ? ![7, 8, 9, 10, 13, 14, 15, 16].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))
      : !jobsWithoutTarget.includes(projectPrefix?.toUpperCase()))
      ? "515px"
      : "360px",
  };
  const sidebarScroll: RefObject<HTMLDivElement> = createRef();
  const contentScroll: RefObject<HTMLDivElement> = createRef();
  let preventEvent = false;
  const [openLocalFolder, setOpenLocalFolder] = useState<boolean>(false);
  const [openRemoteFolder, setOpenRemoteFolder] = useState<boolean>(false);
  const [pathLabel, setPathLabel] = useState(defaultData?.pathLabel || "");
  const [initialPathLabel, setInitialPathLabel] = useState(defaultData?.pathLabel || "");
  const [targetFolder, setTargetFolder] = useState(defaultData?.browseTargetFolder || "");
  const [initialTargetFolder, setInitialTargetFolder] = useState(
    defaultData?.browseTargetFolder || ""
  );
  const [removeOnDemandFiles, setRemoveOnDemandFiles] = useState([]);
  const [removeOnDemandFilesRemote, setRemoveOnDemandFilesRemote] = useState([]);
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [isRepeatedDownloadSuffix, setIsRepeatedDownloadSuffix] = useState(false);
  const [isRepeatedUploadSuffix, setIsRepeatedUploadSuffix] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const { setIsTabChanged, routeBlocker } = useContext(ProjectContext);
  const [initialPathLocal, setInitialPathLocal] = useState(null);
  const [initialPathRemote, setInitialPathRemote] = useState(null);
  const [avidFileCatalyst, setAvidFileCatalyst] = useState({
    isLoading: false,
    data: {
      folder: defaultData?.remoteFolder || [],
      type: defaultData?.type || "",
      access: defaultData?.access || "",
      downloadSuffix: defaultData?.downloadSuffix || "",
    },
  });
  const [deleteSourceItemsWarning, setDeleteSourceItemsWarning] = useState(false)
  const [avidInstructionOpen, setAvidInstructionOpen] = useState('')
  const dontShowWarning = JSON.parse(localStorage.getItem('dontShowWarning')) || []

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
      sourceFolders: defaultData?.sourceFolders || [],
      settings: defaultData?.settings || { label: "", jobSuffix: '' },
      configInfo: defaultData?.configInfo?.sourceProject || "",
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
    },
  });
  const [modifiedList, setModifiedList] = useState(
    defaultData?.sourceFolders?.length > 0
      ? defaultData?.sourceFolders?.map((data) => data?.id)
      : []
  );
  const [modifiedRemoteList, setModifiedRemoteList] = useState(
    defaultData?.remoteFolder?.length > 0 ? defaultData?.remoteFolder?.map((data) => data?.id) : []
  );
  const [projectState, setProjectState] = useState<ProjectState>({ isLoading: true });
  const [formFolderState, setFormFolderState] = useState<FormFolderState>({
    sourceFolders: new Set(),
    remoteFolder: new Set(),
  });
  const [folderStatus, setFolderStatus] = useState("");
  const [foldersPath, setFoldersPath] = useState("");
  const [initialScanDryRun, setInitialScanDryRun] = useState(false);
  const [scanDryRun, setScanDryRun] = useState(false);
  const [dryRunInfoOpen, handleOpenDryRunInfo, handleCloseDryRunInfo] = useDialog();

  const downloadSuffixValidation =
    avidFileCatalyst?.data?.downloadSuffix?.length &&
    !avidFileCatalyst?.data?.downloadSuffix?.match(/^[a-zA-Z0-9-_]+$/);
  const uploadSuffixValidation =
    foldersState?.data?.path?.length && !foldersState?.data?.path?.match(/^[a-zA-Z0-9-_]+$/);

  const isUpAvidJob =
    multiJobProjectType !== "" &&
    (['AVIDEODMEDIA', 'AVIDPROJECT', 'AVIDPROJECTFOLDER']?.includes(multiJobProjectType)) &&
    projectFlowDescription === "FS to Remote Target";
  const isDownAvidJob =
    multiJobProjectType !== "" &&
    (['AVIDEODMEDIA', 'AVIDPROJECT', 'AVIDPROJECTFOLDER']?.includes(multiJobProjectType)) &&
    projectFlowDescription === "Remote Target to FS" || projectFlowDescription === 'Remote Source to Remote Target';

    // const isUpAvidFolderJob = multiJobProjectType !== "" && multiJobProjectType === 'DISKTODISK' && jobName?.toLowerCase()?.includes('up');
    // const isDownAvidFolderJob = multiJobProjectType !== "" && multiJobProjectType === 'DISKTODISK' && jobName?.toLowerCase()?.includes('down');

    const isDualAvidJob = multiJobProjectType !== "" && multiJobProjectType === 'DISKTODISK' && projectFlowDescription === "FS to FS";

  const targetPath = foldersState?.data?.targetFolder?.length && foldersState?.data?.targetFolder?.split(":")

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

    if ([25, 32, 22]?.includes(defaultData?.workflowId)) {
      if (foldersState?.data?.sourceFolders.length > 0) {
        const localFolders = foldersState?.data?.sourceFolders.map((item) => item.path);
        setInitialPathLocal(`${localFolders[0]?.substring(0, localFolders[0]?.lastIndexOf("/"))}`);
      } else {
        setInitialPathLocal(null);
      }
    }

    if (isDuplicate && (['AVIDPROJECT', 'AVIDPROJECTFOLDER', 'DISKTODISK']?.includes(multiJobProjectType)) && (isDownAvidJob || isDualAvidJob)) {
      const vendor = foldersState?.data?.configInfo?.sourceConfig
      const ln = vendor?.length + 1
      if (foldersState?.data?.sourceFolders.length > 0) {
        const localFolders = foldersState?.data?.sourceFolders.map((item) => item.path);
        setInitialPathLocal(`${localFolders[0]?.substring(ln, localFolders[0]?.lastIndexOf("/./"))}`);
      } else {
        setInitialPathLocal(null);
      }
    }
    
    if (isDuplicate && (['AVIDPROJECT', 'AVIDPROJECTFOLDER', 'DISKTODISK']?.includes(multiJobProjectType)) && (isUpAvidJob || isDualAvidJob)) {
      if (foldersState?.data?.sourceFolders.length > 0) {
        const localFolders = foldersState?.data?.sourceFolders.map((item) => item.path);
        setInitialPathLocal(`${localFolders[0]?.substring(0, localFolders[0]?.lastIndexOf("/./"))}`);
      } else {
        setInitialPathLocal(null);
      }
    }
  }, [foldersState?.data?.sourceFolders]);

  useEffect(() => {
    if ([25, 32, 22]?.includes(defaultData?.workflowId) || ((isDuplicate && (['AVIDPROJECT', 'AVIDPROJECTFOLDER', 'DISKTODISK']?.includes(multiJobProjectType)) && (isDownAvidJob || isDualAvidJob)))) {
      if (avidFileCatalyst?.data?.folder.length > 0) {
        const remoteFolders = avidFileCatalyst?.data?.folder.map((item) => item.path);
        setInitialPathRemote(
          `${remoteFolders[0]?.substring(0, remoteFolders[0]?.lastIndexOf("/"))}`
        );
      } else {
        setInitialPathRemote(null);
      }
    }
  }, [avidFileCatalyst?.data?.folder]);

  useEffect(() => {
    if ([25, 32, 22]?.includes(defaultData?.workflowId) && !isDuplicate) {
      const areSourceFoldersEqual = compareSourceFolders(
        defaultData?.sourceFolders,
        foldersState?.data?.sourceFolders
      );
      if (isAddMode) {
        if (!areSourceFoldersEqual) {
          setIsSavechanges(true);
        } else if (defaultData?.browseTargetFolder !== targetFolder) {
          setIsSavechanges(true);
        } else if (defaultData?.pathLabel !== pathLabel) {
          setIsSavechanges(true);
        } else {
          setIsSavechanges(false);
        }
      }
    }
  }, [foldersState, defaultData, pathLabel, targetFolder, avidFileCatalyst]);

  // useEffect(() => {
  //   if (isDuplicate || [10, 16].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))) {
  //     foldersState?.data?.sourceFolders?.length ? setFolderStatus('ANY') : setFolderStatus('ALL');
  //   } else {
  //     setFolderStatus('');
  //   }
  // }, [foldersState?.data?.sourceFolders]);

  useEffect(() => {
    if (foldersState?.data?.sourceFolders && setSources) {
      setSources(foldersState?.data?.sourceFolders);
    }
    if (avidFileCatalyst?.data?.folder && setTargets) {
      setTargets(avidFileCatalyst?.data?.folder);
    }
  }, [foldersState, avidFileCatalyst]);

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

  const handleRemoveFiles = (): void => {
    if (isDualAvidJob && (foldersState?.data?.sourceFolders?.length === removeOnDemandFiles?.length)) {
      setDeleteSourceItemsWarning(true);
    } else {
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
    }
  };

  const handleRemoveRemoteFiles = (): void => {
    const removedList = avidFileCatalyst?.data?.folder
      ?.map((e) => {
        if (!removeOnDemandFilesRemote.includes(e.id)) {
          return e.id;
        }
      })
      .filter((item) => item);
    const data = avidFileCatalyst?.data?.folder?.filter((item) => {
      if (removedList?.includes(item?.id)) {
        return item;
      }
    });
    setAvidFileCatalyst(() => ({
      isLoading: false,
      data: { ...avidFileCatalyst?.data, folder: data },
    }));
    setModifiedRemoteList(removedList);
    setRemoveOnDemandFilesRemote([]);
  };

  const addFolders = (newFolders, type) => {
    if (type === "local") {
      const newSourceFolders = new Set(formFolderState.sourceFolders);
      newFolders.forEach((f) => newSourceFolders.add(f));
      const newData = [];
      const newModifiedList = [];
      newFolders.forEach((e) => {
        const randomId = Math.random();
        newData.push({ id: randomId, path: e, isNew: true });
        newModifiedList.push(randomId);
      });

      setFoldersState({
        isLoading: false,
        data: {
          ...foldersState?.data,
          sourceFolders: foldersState?.data?.sourceFolders
            ? [...foldersState?.data?.sourceFolders, ...newData]
            : [...newData],
        },
      });

      modifiedList
        ? setModifiedList([...modifiedList, ...newModifiedList])
        : setModifiedList([...newModifiedList]);

      setFormFolderState({
        ...formFolderState,
        sourceFolders: newSourceFolders,
      });
    }

    if (type === "remote") {
      const newRemoteFolders = new Set(formFolderState.remoteFolder);
      newFolders.forEach((f) => newRemoteFolders.add(f));
      const newData = [];
      const newModifiedList = [];
      newFolders.forEach((e) => {
        const randomId = Math.random();
        newData.push({ id: randomId, path: e, isNew: true });
        newModifiedList.push(randomId);
      });

      setAvidFileCatalyst({
        isLoading: false,
        data: {
          ...avidFileCatalyst?.data,
          folder: avidFileCatalyst?.data?.folder
            ? [...avidFileCatalyst?.data?.folder, ...newData]
            : [...newData],
        },
      });

      modifiedRemoteList
        ? setModifiedRemoteList([...modifiedRemoteList, ...newModifiedList])
        : setModifiedRemoteList([...newModifiedList]);

      setFormFolderState({
        ...formFolderState,
        remoteFolder: newRemoteFolders,
      });
    }
    setOpenLocalFolder(false);
    setOpenRemoteFolder(false);
  };

  const getLoadJobSource = async () => {
    if (props?.jobGuid) {
      setFoldersState(() => ({ isLoading: true }));

      try {
        const result: any = await projectApi.getLoadJobSource(props?.jobGuid);
        if (mounted.current) {
          setFoldersState({ isLoading: false, data: result });
          setinitialFoldersState({ isLoading: false, data: result });
          const allPath = result?.sourceFolders?.map((data) => data?.id);
          setModifiedList(allPath);
          setModifiedRemoteList(allPath);
          setTargetFolder(result?.targetFolder);
          setInitialTargetFolder(result?.targetFolder);
          setPathLabel(result?.settings?.label);
          setInitialPathLabel(result?.settings?.label);
          setInitialScanDryRun(result?.settings?.dryRun);
          setScanDryRun(result?.settings?.dryRun);
        }
      } catch (err) {
        console.error(err);
        if (mounted.current) {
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
              settings: { label: "", jobSuffix: '' },
            },
          }));
        }
      }
    }
  };

  const handleSaveFolderOptions = (): void => {
    if (
      !foldersState?.data?.sourceFolders?.length &&
      ([24, 25, 32, 22].includes(defaultData?.workflowId) || isDuplicate)
    ) {
      const data = (isDuplicate && isDownAvidJob) ? "Please select remote folders" : "Please select local folders";
      const dataForDual = "Please select source folders"
      handleToastOpen({
        status: false,
        message: ([22].includes(defaultData?.workflowId) || (isDuplicate && isDualAvidJob)) ? dataForDual : data,
      });

      if (props.fireAction === "getRes") {
        props.getSaveResponse(null);
      }
      return;
    }

    if (
      isAddMode &&
      [24, 25, 32, 22].includes(defaultData?.workflowId) &&
      !avidFileCatalyst?.data?.folder?.length
    ) {
      handleToastOpen({
        status: false,
        message: ([22].includes(defaultData?.workflowId || isDualAvidJob)) ? "Please select target folders" : "Please select remote folders",
      });

      if (props.fireAction === "getRes") {
        props.getSaveResponse(null);
      }
      return;
    }

    if (
      isAddMode &&
      [24, 25].includes(defaultData?.workflowId) &&
      (!foldersState?.data?.path?.length || !avidFileCatalyst?.data?.downloadSuffix?.length)
    ) {
      handleToastOpen({
        status: false,
        message: "Add an upload suffix or a download suffix ",
      });

      if (props.fireAction === "getRes") {
        props.getSaveResponse(null);
      }
      return;
    }

    if (
      isAddMode &&
      [32].includes(defaultData?.workflowId) &&
      ((!foldersState?.data?.path?.length && avidFileCatalyst?.data?.downloadSuffix?.length) || (foldersState?.data?.path?.length && !avidFileCatalyst?.data?.downloadSuffix?.length))
    ) {
        handleToastOpen({
          status: false,
          message: "Add an upload suffix and a download suffix or leave both as empty",
        });

      if (props.fireAction === "getRes") {
        props.getSaveResponse(null);
      }
      return;
    }

    if (
      isAddMode &&
      [24, 25, 32].includes(defaultData?.workflowId) &&
      (uploadSuffixValidation || downloadSuffixValidation)
    ) {
      handleToastOpen({
        status: false,
        message: "Please enter a valid suffix",
      });

      if (props.fireAction === "getRes") {
        props.getSaveResponse(null);
      }
      return;
    }

    if (isAddMode && (isRepeatedDownloadSuffix || isRepeatedUploadSuffix)) {
      if (props.fireAction === "getRes") {
        props.getSaveResponse(null);
      }
      return;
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
        ...avidFileCatalyst?.data,
        browseTargetFolder: targetFolder,
        pathLabel: pathLabel,
        sourceFolders: listOfFolders,
        foldersPath: foldersPath,
        remoteFolder: avidFileCatalyst?.data?.folder || [],
      };
      props.getSaveResponse(response);
    } else if (props.fireAction === "save" || props.fireAction === "reqBody") {
      const listOfFolders = foldersState?.data?.sourceFolders
        ?.map((res) => {
          if (modifiedList?.includes(res?.id)) {
            return res?.path;
          }
        })
        .filter((item) => item);

      const listOfFileTypes = listOfFolders?.map(() => "folder") || "";

      // api
      const response = {
        jobGuid: props.jobGuid,
        stripPath: false,
        keepTop: false,
        cardType: "",
        customLabel: pathLabel ?? "",
        frameioDeets: "",
        listOfFolders: (listOfFolders && listOfFolders?.join("|")) || "",
        listOfFileTypes: listOfFileTypes && listOfFileTypes?.join("|"),
        targetFolder: foldersState?.data?.targetFolder ?? "",
        dryRun: scanDryRun || false,
        preventSpanning: false,
        preventSpanningDepth: 0
        // ...(!isAddMode && (foldersState?.data?.targetFolder?.length > 0) && {targetFolder: targetFolder ?? ""}),
      };

      if (props.fireAction === "save") {
        postSaveFolderOptions(response);
      } else {
        getPayload(response);
      }
    }
  };

  const postSaveFolderOptions = async (response: any) => {
    try {
      const res = await projectApi.postSaveFolderOptions(response);
      res?.error
        ? handleToastOpen({
          status: false,
          message: res?.message,
        })
        : handleToastOpen({
          status: res?.success === "1",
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
    setRemoveOnDemandFilesRemote([]);
  };

  const handleRefreshFiles = () => {
    getLoadJobSource().catch(console.error);
    setRemoveOnDemandFiles([]);
  };

  const handleRefreshFilesRemote = () => {
    // getLoadJobSource().catch(console.error);
    setRemoveOnDemandFilesRemote([]);
  };

  const handleDeleteFiles = () => {
    if (isDualAvidJob) {
      setDeleteSourceItemsWarning(true);
    } else {
      setModifiedList([]);
      setInitialPathLocal(null);
      isDuplicate && setIsDeleted(true);
      setFoldersState(() => ({
        isLoading: false,
        data: { ...foldersState?.data, sourceFolders: [] },
      }));
    }
  };

  const handleDeleteFilesRemote = () => {
    setModifiedRemoteList([]);
    setInitialPathRemote(null);
    isDuplicate && setIsDeleted(true);
    setAvidFileCatalyst(() => ({
      isLoading: false,
      data: { ...avidFileCatalyst?.data, folder: [] },
    }));
  };

  const handleListData = (listId: FormEventHandler<HTMLLIElement>, type) => {
    if (type == "local") {
      if (!removeOnDemandFiles.includes(listId)) {
        setRemoveOnDemandFiles([...removeOnDemandFiles, listId]);
      } else {
        const deselectFile = removeOnDemandFiles.filter((item) => item !== listId);
        setRemoveOnDemandFiles(deselectFile);
      }
    }
    if (type === "remote") {
      if (!removeOnDemandFilesRemote.includes(listId)) {
        setRemoveOnDemandFilesRemote([...removeOnDemandFilesRemote, listId]);
      } else {
        const deselectFile = removeOnDemandFilesRemote.filter((item) => item !== listId);
        setRemoveOnDemandFilesRemote(deselectFile);
      }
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

  useEffect(() => {
    getProject().catch(console.error);
    getLoadJobSource().catch(console.error);
  }, []);

  useEffect(() => {
    if (props.fireAction === "save" || props.fireAction === "getRes" || props.fireAction === "reqBody") {
      handleSaveFolderOptions();
    } else if (props?.fireAction === "reset") {
      handleResetFiles();
    }
    !isAddMode && resetFireAction();
  }, [props.fireAction]);

  const ConfirmationBlockerDialog = useRouterBlocker({ when: !routeBlocker ? isUpdate : false });

  useEffect(() => {
    if (routeBlocker) {
      setIsTabChanged(false);
    }
  }, [routeBlocker]);

  useEffect(()=>{
    if(isDuplicate && initialFoldersState?.data?.sourceFolders?.length){
        if(foldersState?.data?.sourceFolders !== initialFoldersState?.data?.sourceFolders){
          setIsUpdate(true);
          setIsTabChanged(true);
        } else if (initialScanDryRun !== scanDryRun) {
          setIsUpdate(true);
          setIsTabChanged(true);
        } else{
          setIsUpdate(false);
          setIsTabChanged(false);
        }
    }
  },[foldersState?.data?.sourceFolders, initialFoldersState?.data?.sourceFolders, initialScanDryRun, scanDryRun])

  const editRemoteFolder = (path) => {
    const temp = path?.split("/./");
    return `${foldersState?.data?.targetFolder}/${temp[1]}`;
  };

  const getLeftsideTitle = (type = '') => {
    let title: string;
    let subTitle: string;
    if (isAddMode && [22].includes(defaultData?.workflowId)) {
      title = "SOURCE FOLDERS";
      subTitle = "Select source folders to upload";
    } else if (isDuplicate && isDualAvidJob) {
      title = "SOURCE";
      subTitle = "Selected source folders";
    } else if (isDuplicate && isDownAvidJob) {
      title = "REMOTE FOLDERS";
      subTitle = "Select remote folders to download";
    } else {
      title = "LOCAL FOLDERS";
      subTitle = "Select local folders to upload";
    }
    return type === 'header' ? title : subTitle;
  }

  const getRightsideTitle = (type = '') => {
    let title: string;
    let subTitle: string;
    if (isAddMode && [22].includes(defaultData?.workflowId)) {
      title = "TARGET FOLDERS";
      subTitle = "Select target folders to download";
    } else if (isDuplicate && isDualAvidJob) {
      title = "TARGET";
      subTitle = "Target folders will appear as below";
    } else if (isDuplicate && isDownAvidJob) {
      title = "LOCAL FOLDERS";
      subTitle = "Select local folders to upload";
    } else {
      title = "REMOTE FOLDERS";
      subTitle = "Select remote folders to download";
    }
    return type === 'header' ? title : subTitle;
  }

  return (
    <>
      <Toast />
      <Grid container display="flex" spacing={isDuplicate ? 3 : 0}>
        {/* LOCAL FOLDERS */}
        <Grid sx={{ position: "relative", width: isDuplicate ? "50%" : "47%" }} item>
          <Card
            id="sidebar-scroll"
            ref={sidebarScroll}
            onScroll={onSidebarScroll}
            sx={sourceTargetCardStyle}
          >
            <CardHeader
              // title={isDuplicate && (isDownAvidJob || isDownAvidFolderJob) ? "REMOTE FOLDERS" : "LOCAL FOLDERS"}
              title={getLeftsideTitle('header')}
              subheader={getLeftsideTitle()}
              action={
                <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  {isDuplicate && 
                    <Tooltip title="Show JSON">
                      <span>
                        <IconButton onClick={() => getJsonDataClick()}>
                          <GetJsonIcon />
                        </IconButton>
                      </span>
                    </Tooltip>
                  }

                  <Tooltip title="Add" arrow>
                    <IconButton
                      data-testid="openLocalFolder"
                      size="small"
                      disabled={
                        ([10, 16].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) ||
                          projectPrefix === "Duplicate") &&
                        folderStatus === "ALL"
                      }
                      onClick={() => {
                        if(((([25].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))) || (isUpAvidJob  && multiJobProjectType === 'AVIDPROJECT') || (isDownAvidJob && multiJobProjectType === 'AVIDPROJECT')) 
                          && !dontShowWarning?.includes('AVIDPROJECT-LOCAL')) || 
                          ((([32].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))) || (isUpAvidJob  && multiJobProjectType === 'AVIDPROJECTFOLDER') || (isDownAvidJob && multiJobProjectType === 'AVIDPROJECTFOLDER')) 
                          && !dontShowWarning?.includes('AVIDPROJECTFOLDER-LOCAL'))){
                          setAvidInstructionOpen('LOCAL');
                        } else{
                          setOpenLocalFolder(() => true)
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
                        disabled={removeOnDemandFiles?.length < 1}
                      >
                        <RemoveCircleOutline />
                      </IconButton>
                    </Box>
                  </Tooltip>

                  <Tooltip title="Refresh" arrow>
                    <IconButton
                      data-testid="refreshSourceItem"
                      size="small"
                      onClick={handleRefreshFiles}
                    >
                      <Refresh />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Delete" arrow>
                    <IconButton
                      data-testid="deleteSourceItems"
                      size="small"
                      disabled={
                        ([10, 16].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) ||
                          projectPrefix === "Duplicate") &&
                        folderStatus === "ALL"
                      }
                      onClick={handleDeleteFiles}
                    >
                      <DeleteOutline />
                    </IconButton>
                  </Tooltip>
                </Box>
              }
              sx={{ backgroundColor: darkPrimary.dark, color: "white" }}
            />
            <CardContent sx={{ p: 0 }}>
              <List sx={{ padding: "0px" }}>
                {foldersState?.data ? (
                  foldersState?.data?.sourceFolders?.map(
                    (folder, index) =>
                      modifiedList?.includes(folder?.id) && (
                        <ListItem
                          data-testid={`localItem${index}`}
                          disablePadding
                          key={folder?.id}
                          onClick={() => handleListData(folder?.id, "local")}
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
                            <ListItemText primary={folder?.path} />
                          </ListItemButton>
                        </ListItem>
                      )
                  )
                ) : (
                  <ResourceUnavailable />
                )}
              </List>
            </CardContent>
            {(isDuplicate && isDownAvidJob && foldersState?.data?.configInfo?.sourceConfig) && (
              <Box
                sx={{
                  backgroundColor: "rgba(42, 47, 60, 1)",
                  position: "absolute",
                  bottom: "1px",
                  width: "calc(100% - 26px)",
                }}
              >
                <Typography sx={{ fontSize: "12px", padding: "14px 16px" }}>
                  Source Remote Config : {foldersState?.data?.configInfo?.sourceConfig}
                </Typography>
              </Box>
            )}
          </Card>
        </Grid>

        {isAddMode ? (
          <Grid
            sx={{
              position: "relative",
              width: "6%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            item
          >
            <SyncAltIcon sx={{ color: "#506176" }} />
          </Grid>
        ) : (
          ""
        )}

        {/* REMOTE FOLDERS */}
        <Grid sx={{ position: "relative", width: isDuplicate ? "50%" : "47%" }} item>
          <Card
            id="sidebar-scroll"
            ref={sidebarScroll}
            onScroll={onSidebarScroll}
            sx={sourceTargetCardStyle}
          >
            <CardHeader
              // title={isDuplicate && (isDownAvidJob || isDownAvidFolderJob) ? "LOCAL FOLDERS" : "REMOTE FOLDERS"}
              title={getRightsideTitle('header')}
              subheader={getRightsideTitle()}
              action={
                isDuplicate ? (
                  <Box sx={{ display: "flex", alignItems: "end", pr: "8px" }}>
                    <Tooltip title={foldersState?.data?.targetFolder} arrow>
                      <SdInput
                        data-testid="createTargetField"
                        id="outlined-adornment-weight"
                        size="small"
                        value={foldersState?.data?.targetFolder}
                        aria-describedby="outlined-weight-helper-text"
                        variant="outlined"
                        InputProps={{
                          readOnly:
                            projectFlowDescription === "FS to Remote Target" ||
                              projectFlowDescription === "Remote Target to FS" || projectFlowDescription === 'Remote Source to Remote Target'
                              ? true
                              : false,
                        }}
                      />
                    </Tooltip>
                  </Box>
                ) : (
                  <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Tooltip title="Add" arrow>
                      <IconButton
                        data-testid="openRemoteFolder"
                        size="small"
                        disabled={
                          ([10, 16].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) ||
                            projectPrefix === "Duplicate") &&
                          folderStatus === "ALL"
                        }
                        onClick={() => {
                          if(((([25].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))) || (isUpAvidJob  && multiJobProjectType === 'AVIDPROJECT') || (isDownAvidJob && multiJobProjectType === 'AVIDPROJECT')) 
                          && !dontShowWarning?.includes('AVIDPROJECT-REMOTE')) || 
                          ((([32].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))) || (isUpAvidJob  && multiJobProjectType === 'AVIDPROJECTFOLDER') || (isDownAvidJob && multiJobProjectType === 'AVIDPROJECTFOLDER')) 
                          && !dontShowWarning?.includes('AVIDPROJECTFOLDER-REMOTE'))){
                            setAvidInstructionOpen('REMOTE');
                          } else{
                            setOpenRemoteFolder(() => true)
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
                          onClick={handleRemoveRemoteFiles}
                          disabled={removeOnDemandFilesRemote?.length < 1}
                        >
                          <RemoveCircleOutline />
                        </IconButton>
                      </Box>
                    </Tooltip>

                    <Tooltip title="Refresh" arrow>
                      <IconButton
                        data-testid="refreshSourceItem"
                        size="small"
                        onClick={handleRefreshFilesRemote}
                      >
                        <Refresh />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Delete" arrow>
                      <IconButton
                        data-testid="deleteSourceItems"
                        size="small"
                        disabled={
                          ([10, 16].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1])) ||
                            projectPrefix === "Duplicate") &&
                          folderStatus === "ALL"
                        }
                        onClick={handleDeleteFilesRemote}
                      >
                        <DeleteOutline />
                      </IconButton>
                    </Tooltip>
                  </Box>
                )
              }
              sx={{ backgroundColor: darkPrimary.dark, color: "white" }}
            />
            {isDuplicate ? (
              <CardContent sx={{ p: 0 }}>
                <List sx={{ padding: "0px" }}>
                  {foldersState?.data ? (
                    foldersState?.data?.sourceFolders?.map(
                      (folder, index) =>
                        modifiedRemoteList?.includes(folder?.id) && (
                          <ListItem
                            data-testid={`remoteItem${index}`}
                            disablePadding
                            key={folder?.id}
                            onClick={() => handleListData(folder?.id, "remote")}
                          >
                            <ListItemButton
                              sx={{
                                py: 0,
                                ...(folder?.isNew && { backgroundColor: darkDisabled.main }),
                              }}
                              selected={removeOnDemandFilesRemote.includes(folder?.id)}
                            >
                              <ListItemIcon sx={{ minWidth: "auto", mr: 1.5 }}>
                                <Folder fontSize="small" style={{ color: "#658FFE" }} />
                              </ListItemIcon>
                              <ListItemText primary={editRemoteFolder(folder?.path)} />
                            </ListItemButton>
                          </ListItem>
                        )
                    )
                  ) : (
                    <ResourceUnavailable />
                  )}
                </List>
              </CardContent>
            ) : (
              <CardContent sx={{ p: 0 }}>
                <List sx={{ padding: "0px" }}>
                  {avidFileCatalyst?.data ? (
                    avidFileCatalyst?.data?.folder?.map(
                      (folder, index) =>
                        modifiedRemoteList?.includes(folder?.id) && (
                          <ListItem
                            data-testid={`remoteItem${index}`}
                            disablePadding
                            key={folder?.id}
                            onClick={() => handleListData(folder?.id, "remote")}
                          >
                            <ListItemButton
                              sx={{
                                py: 0,
                                ...(folder?.isNew && { backgroundColor: darkDisabled.main }),
                              }}
                              selected={removeOnDemandFilesRemote.includes(folder?.id)}
                            >
                              <ListItemIcon sx={{ minWidth: "auto", mr: 1.5 }}>
                                <Folder fontSize="small" style={{ color: "#658FFE" }} />
                              </ListItemIcon>
                              <ListItemText primary={folder?.path} />
                            </ListItemButton>
                          </ListItem>
                        )
                    )
                  ) : (
                    <ResourceUnavailable />
                  )}
                </List>
              </CardContent>
            )}
            {(isAddMode
              ? [24, 25, 32].includes(Number(tempWorkFlowId[tempWorkFlowId?.length - 1])) &&
              defaultData?.sourceProject?.name
              : (isUpAvidJob && foldersState?.data?.targetFolder)) && (
                <Box
                  sx={{
                    backgroundColor: "rgba(42, 47, 60, 1)",
                    position: "absolute",
                    bottom: "1px",
                    width: isDuplicate ? "calc(100% - 26px)" : "calc(100% - 3px)",
                  }}
                >
                  <Typography sx={{ fontSize: "12px", padding: "14px 16px" }}>
                    Target Remote Config : {isAddMode ? defaultData?.sourceProject?.name : (isUpAvidJob && targetPath[0])}
                  </Typography>
                </Box>
              )}
          </Card>
        </Grid>
      </Grid>

      {([24, 25, 32]?.includes(defaultData?.workflowId) || (isDuplicate && (['AVIDPROJECT', 'AVIDPROJECTFOLDER']?.includes(multiJobProjectType)))) &&
        <Grid container display="flex" spacing={isDuplicate ? 3 : 0}>
        <Grid sx={{ position: "relative", width: isDuplicate ? "50%" : "47%" }} item>
          <Box sx={{ display: "flex", flexDirection: "column", mt: "18px" }}>
            <SdInput
              variant="outlined"
              data-testid="localFolder"
              fullWidth
              value={isDuplicate ? foldersState?.data?.settings?.jobSuffix : foldersState?.data?.path}
              sx={{ ...((uploadSuffixValidation || isRepeatedUploadSuffix) && { mb: "10px" }) }}
              error={uploadSuffixValidation || isRepeatedUploadSuffix}
              helperText={
                (uploadSuffixValidation
                  ? "Suffix can only contain numbers, letters, underscores and dashes"
                  : "") ||
                (isRepeatedUploadSuffix
                  ? "Upload suffix cannot be the same as the download suffix"
                  : "")
              }
              onChange={(e) => {
                setFoldersState(() => ({
                  isLoading: false,
                  data: { ...foldersState?.data, path: e.target.value },
                }));

                if (avidFileCatalyst?.data?.downloadSuffix?.length) {
                  if (e.target.value === avidFileCatalyst?.data?.downloadSuffix) {
                    setIsRepeatedUploadSuffix(true);
                  } else {
                    setIsRepeatedUploadSuffix(false);
                  }
                }
                setIsRepeatedDownloadSuffix(false);
              }}
              spellCheck={false}
              size="small"
              placeholder={
                isDuplicate ? "" : ([24, 25]?.includes(defaultData?.workflowId) ? "Enter an upload suffix" : 'Enter an upload suffix (optional)')
              }
              InputProps={{
                readOnly: isDuplicate ? true : false,
                sx: { pr: "0px" },
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={handleOpenSuffixInfo}>
                      <HelpOutlineIcon sx={{ color: "#506176" }} />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Typography
              variant="caption"
              fontSize="small"
              sx={{ ml: "0px", color: darkDisabled.contrast, mt: "3px" }}
            >
              {isDuplicate && isDownAvidJob
                ? "The download suffix will be added to the remote folders as they are downloaded"
                : "The upload suffix will be added to the local folders as they are uploaded"}
            </Typography>
          </Box>
        </Grid>
        <Grid
          sx={{
            position: "relative",
            width: "6%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          item
        ></Grid>
        <Grid sx={{ position: "relative", width: isDuplicate ? "50%" : "47%" }} item>
          {isAddMode ? (
            <Box sx={{ display: "flex", flexDirection: "column", mt: "18px" }}>
              <SdInput
                variant="outlined"
                data-testid="remoteFolder"
                fullWidth
                value={avidFileCatalyst?.data?.downloadSuffix}
                onChange={(e) => {
                  setAvidFileCatalyst(() => ({
                    isLoading: false,
                    data: { ...avidFileCatalyst?.data, downloadSuffix: e.target.value },
                  }));

                  if (foldersState?.data?.path?.length) {
                    if (e.target.value === foldersState?.data?.path) {
                      setIsRepeatedDownloadSuffix(true);
                    } else {
                      setIsRepeatedDownloadSuffix(false);
                    }
                  }
                  setIsRepeatedUploadSuffix(false);
                }}
                sx={{
                  ...((downloadSuffixValidation || isRepeatedDownloadSuffix) && { mb: "10px" }),
                }}
                error={downloadSuffixValidation || isRepeatedDownloadSuffix}
                helperText={
                  (downloadSuffixValidation
                    ? "Suffix can only contain numbers, letters, underscores and dashes"
                    : "") ||
                  (isRepeatedDownloadSuffix
                    ? "Download suffix cannot be the same as the upload suffix"
                    : "")
                }
                spellCheck={false}
                size="small"
                placeholder={([24, 25]?.includes(defaultData?.workflowId) ? "Enter a download suffix" : "Enter a download suffix (optional)")}
                InputProps={{
                  readOnly: isDuplicate ? true : false,
                  sx: { pr: "0px" },
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={handleOpenSuffixInfo}>
                        <HelpOutlineIcon sx={{ color: "#506176" }} />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Typography
                variant="caption"
                fontSize="small"
                sx={{ ml: "0px", color: darkDisabled.contrast, mt: "3px" }}
              >
                The download suffix will be added to the remote folders as they are downloaded
              </Typography>
            </Box>
          ) : (
            ""
          )}
        </Grid>
      </Grid>}

      {!isAddMode && [1, 2, 7, 12, 13, 15, 16, 47, 48].includes(projectTypeId) && (
      <Box paddingTop="20px">
              <Card sx={{ mt: 0, mb: 0, border: "1px solid #282836", backgroundColor: "#000000" }}>
                <CardContent style={{ paddingBottom: '16px' }}>
                <Box sx={{ width: '100%', display: 'flex', alignItems: 'center' }}>
                        <FormControlLabel
                          label="Dry run (scan only)"
                          control={
                            <Checkbox
                              data-testid="selectScanDryRun"
                              id="scanDryRun"
                              onChange={(e) => setScanDryRun(e?.target?.checked)}
                              checked={scanDryRun}
                            />
                          }
                          sx={{ mr: 0 }}
                        />
                        <IconButton onClick={handleOpenDryRunInfo}><Info fontSize="small" color="primary" /></IconButton>
                        </Box>
                    </CardContent>
                    </Card>
                    </Box>
                    )}

              {openLocalFolder && <AvidFolderSelect
                onSubmit={(newFolders: string[]) => {
                  addFolders(newFolders, "local");
                }}
                jobOwner={defaultData?.dnaFabricOwner}
                sourceBrowse="source"
                folderType="local"
                clientGuid={defaultData?.dataManager?.clientguid}
                vendorConfig={
                  isDuplicate
                    ? (foldersState?.data?.configInfo?.sourceConfig || (isUpAvidJob && targetPath?.[0]))
                    : defaultData?.sourceProject?.name
                }
                pathParts={
                  (initialPathLocal === ""
                    ? []
                    : initialPathLocal?.substring(1, initialPathLocal?.length).split("/")) || []
                }
                initialPath={initialPathLocal}
                setInitialPath={setInitialPathLocal}
                workflowId={defaultData?.workflowId}
                previousFolders={
                  foldersState?.data?.sourceFolders.length > 0
                    ? foldersState?.data?.sourceFolders.map((e) => e.path)
                    : []
                }
                oppositeSideInitialPath={initialPathRemote}
                clientMachine={clientmachineId || props?.clientMachineId}
                // check for object index
                isDuplicate={
                  [10, 16].includes(defaultData?.workflowId) &&
                    defaultData?.sourceProject?.projectName
                    ? true
                    : isDuplicate
                }
                foldersPath={foldersPath}
                open={openLocalFolder}
        onClose={() => setOpenLocalFolder(() => false)}
              />}

              {openRemoteFolder && <AvidFolderSelect
                onSubmit={(newFolders: string[]) => {
                  addFolders(newFolders, "remote");
                }}
                jobOwner={defaultData?.dnaFabricOwner}
                sourceBrowse="source"
                folderType="remote"
                pathParts={
                  initialPathRemote === ""
                    ? []
                    : initialPathRemote?.substring(1, initialPathRemote?.length).split("/") || []
                }
                initialPath={initialPathRemote}
                setInitialPath={setInitialPathRemote}
                previousFolders={
                  avidFileCatalyst?.data?.folder.length > 0
                    ? avidFileCatalyst?.data?.folder.map((e) => e.path)
                    : []
                }
                oppositeSideInitialPath={initialPathLocal}
                workflowId={defaultData?.workflowId}
                clientGuid={defaultData?.dataManager?.clientguid}
                vendorConfig={defaultData?.sourceProject?.name}
                clientMachine={clientmachineId || props?.clientMachineId}
                // check for object index
                isDuplicate={
                  [10, 16].includes(defaultData?.workflowId) &&
                    defaultData?.sourceProject?.projectName
                    ? true
                    : isDuplicate
                }
                foldersPath={foldersPath}
                open={openRemoteFolder}
        onClose={() => setOpenRemoteFolder(() => false)}
              />}

      <ConfirmationDialog
        message="Select a suffix that identifies the location that the data is being transferred from. Suffixes ensure that folders with the same name do not end up overwriting each other’s data and also serves as a way to identify where data was transferred from."
        onCancel={handleCloseSuffixInfo}
        open={suffixInfoOpen}
        title="Info"
        variant="info"
      />

      <ConfirmationDialog
        message="You need atleast one source folder."
        onConfirm={() => setDeleteSourceItemsWarning(false)}
        open={deleteSourceItemsWarning}
        confirmText="Ok"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

<Dialog open={avidInstructionOpen?.length > 0} onClose={() => setAvidInstructionOpen('')}>
        <DialogTitle sx={{ alignItems: 'center', display: 'flex', gap: 2 }}>
        <WarningIcon color="warning" fontSize="large" />
          Warning
        </DialogTitle>
        <IconButton
            onClick={() => setAvidInstructionOpen('')}
            sx={{
              position: 'absolute',
              right: 0,
              top: 0,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        <DialogContent sx={{ fontSize: '16px', fontWeight: 400 }}>
        Please select folders within a workspace.  Make sure that the folders you select are not workspaces themselves or mount points.
        </DialogContent>
        <DialogActions sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button onClick={() => {
            if ((([25].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))) || (isUpAvidJob  && multiJobProjectType === 'AVIDPROJECT') || (isDownAvidJob && multiJobProjectType === 'AVIDPROJECT'))) {
              localStorage.setItem('dontShowWarning', JSON.stringify([...dontShowWarning, `AVIDPROJECT-${avidInstructionOpen}`]));
            } if ((([32].includes(Number(tempWorkFlowId[tempWorkFlowId.length - 1]))) || (isUpAvidJob  && multiJobProjectType === 'AVIDPROJECTFOLDER') || (isDownAvidJob && multiJobProjectType === 'AVIDPROJECTFOLDER'))) {
              localStorage.setItem('dontShowWarning', JSON.stringify([...dontShowWarning, `AVIDPROJECTFOLDER-${avidInstructionOpen}`]));
            }
          if (avidInstructionOpen === 'LOCAL') {setOpenLocalFolder(() => true)}
          if (avidInstructionOpen === 'REMOTE') {setOpenRemoteFolder(() => true)}
          setAvidInstructionOpen('');
        }}>Don't Show Again</Button>
          <Button onClick={() => {
          if (avidInstructionOpen === 'LOCAL') {setOpenLocalFolder(() => true)}
          if (avidInstructionOpen === 'REMOTE') {setOpenRemoteFolder(() => true)}
          setAvidInstructionOpen('');
        }}>Ok</Button>
        </DialogActions>
      </Dialog>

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


      {isDuplicate && <ConfirmationBlockerDialog />}
    </>
  );
};
