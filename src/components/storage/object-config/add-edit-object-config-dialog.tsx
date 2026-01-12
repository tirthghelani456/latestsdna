/* eslint-disable no-constant-condition */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Dialog, DialogTitle, DialogContent, Box, Typography, TextField, DialogActions, Button, FormHelperText, Grid, MenuItem, IconButton, FormControlLabel, Tooltip, Menu, Snackbar, SnackbarContent, Chip, Divider, Radio, RadioGroup, Badge } from '@material-ui/core';
import { ColorLens, DeleteOutline, Edit } from '@material-ui/icons';
import { GridCellModes, GridCellModesModel, GridCellParams, GridColDef, GridPreProcessEditCellProps, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useCallback, useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { darkPrimary, lightNeutral } from 'src/colors';
import { useMounted } from 'src/hooks/use-mounted';
import { SdTable } from 'src/shared/components/sd-table';
import { CustomYup } from 'src/shared/utils/custom-yup';
import { StorageService } from 'src/api/storage-service';
import debounce from 'src/shared/utils/debounce';
import { SdInput } from 'src/shared/components/sd-input';
import { SdSelect } from 'src/shared/components/sd-select';
import LiveHelpIcon from '@mui/icons-material/LiveHelp';
import DraggableBrowser from 'src/shared/utils/dragabbleBrowser';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import GroupsIcon from '@mui/icons-material/Groups';
import { useAuth } from 'src/hooks/use-auth';
import { projectApi } from 'src/api/project';
import { Plus } from 'src/icons/plus';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import Draggable from 'react-draggable';
import { AllTapes } from 'src/icons/allTapes';
import { connectionIcons } from 'src/shared/utils/object-config-icons';
import { useDialog } from 'src/hooks/use-dialog';
import { SdPopper } from 'src/shared/components/sd-popper';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import DownloadIcon from '@mui/icons-material/Download';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import { usePopover } from 'src/hooks/use-popover';
import styled from '@emotion/styled';
import { JSONEditor } from 'src/icons/jsonEditorIcon';
import { StepsForGuide } from './get-steps-for-guide';

interface IAddEditObjectConfigDialog {
  isOpen?: boolean,
  editData?: any,
  fileNames?: any,
  handleClose?: (result?: any) => void;
  reloadData?: any
  handleToastOpen?: (result?: any) => void;
  parentComponent?: string,
  isGuideOpen?: boolean,
  setIsGuideOpen?: (id?: boolean) => void;
  handleToastClose?: () => void,
}

const convertAPIStringToArray = (apiString = '') => {
  const result = apiString.split('\n')
    .filter((itm) => itm.includes('='))
    .join(',')
    .replace(/=/g, ' : ')
    .split(',')
    .map((itm) => {
      const [key, value] = itm.split(' : ');
      return {
        key: key.replace(/\s/g, ''), value: value?.trim()
      };
    });

  return result;
};

const convertArrayToAPIString = (array = [], name) => {
  let stringResult = `[${name}]`;
  array.forEach((itm) => {
    stringResult += `\n${itm.key} = ${itm.value}`;
  });
  stringResult += '\n\n';
  return stringResult;
};

// Function to calculate available indices
const calculateAvailableIndices = (list) => {
  const existingIndices = list
    .map((folder) => parseInt(folder?.toLowerCase().match(/^untitled-(\d+)$/)?.[1], 10) || 0) // Convert index to number
    .filter(Boolean); // Filter out any non-numeric values or zero

  return Array.from({ length: Math.max(...existingIndices, 0) }, (_, i) => i + 1)
    .filter((i) => !existingIndices?.includes(i));
};

// Function to generate the next unique default folder name
const generateConfigName = (list) => {
  const baseName = 'Untitled';
  const availableIndices = calculateAvailableIndices(list); // Calculate available indices dynamically

  // If there are available indices, use the lowest one
  if (availableIndices?.length > 0) {
    return `${baseName}-${Math.min(...availableIndices)}`;
  }

  // If there are no items in the list, start with "Untitled-1"
  if (list?.length === 0) {
    return `${baseName}-1`;
  }

  // Calculate the highest existing number and return the next one
  const highestNumber = list?.reduce((max, folder) => {
    const match = folder?.toLowerCase()?.match(/^untitled-(\d+)$/);
    return match ? Math.max(max, parseInt(match[1], 10)) : max;
  }, 0);

  return `${baseName}-${highestNumber + 1}`;
};

const AccessList: GridColDef[] = [
  {
    field: 'icon',
    headerName: '',
    width: 10,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const { type } = row;

      return (
        <Tooltip title={(type === 'selectedClient' || type === 'users') ? 'Users' : 'Groups'} arrow>
          {(type === 'selectedClient' || type === 'users') ? (
            <PersonIcon sx={{ minWidth: 'auto' }} />
          ) : (
            <GroupsIcon sx={{ minWidth: 'auto' }} />
          )}
        </Tooltip>
      );
    },
  },
  {
    field: 'userName',
    headerName: 'Username',
    flex: 1,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const { userName } = row;

      return (
        <Tooltip title={userName || ''} arrow>
          <Typography variant="subtitle2" fontWeight={300} noWrap>
            {userName}
          </Typography>
        </Tooltip>
      );
    },
  },
  {
    field: 'fullName',
    headerName: 'Full Name',
    flex: 1,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const { fullName } = row;

      return (
        <Tooltip title={fullName || ''} arrow>
          <Typography variant="subtitle2" fontWeight={300} noWrap>
            {fullName}
          </Typography>
        </Tooltip>
      );
    },
  },
];

export const AddEditObjectConfigDialog = (props: IAddEditObjectConfigDialog) => {
  const { logout } = useAuth();
  const { isOpen, editData, handleClose, fileNames = [], reloadData, handleToastOpen, handleToastClose, parentComponent, isGuideOpen, setIsGuideOpen } = props;
  const [cellModesModel, setCellModesModel] = useState<GridCellModesModel>({});
  const [editedData, setEditedData] = useState(null);
  const [providerList, setProviderList] = useState([]);
  const [objectConfigurationRow, setObjectConfigurationRow] = useState([]);
  const [resetSteps, setResetSteps] = useState(false);
  const modelRef = useRef(null);
  const [leftSelectedData, setLeftSelectedData] = useState([]);
  const [rightSelectedData, setRightSelectedData] = useState([]);
  const [leftSideListData, setLeftSideListData] = useState(null);
  const [rightSideListData, setRightSideListData] = useState(null);
  const [fileJSON, setFileJSON] = useState(null);

  // const [initialRightSideListData, setInitialRightSideListData] = useState(null);
  const leftSideData = [];
  const rightSideData = [];
  const [userGroupData, setUserGroupData] = useState({
    users: [],
    groups: [],
  });
  const [tourProvider, setTourProvider] = useState('');
  const [addKeyValue, setAddKeyValue] = useState(false);
  const [deleteKeyValue, setDeleteKeyValue] = useState('');
  // const [openDialog, handleOpenDialog, handleCloseDialog] = useDialog();
  // const [isRemoteAccess, setIsRemoteAccess] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const [isDownloadJSONEnabled, setIsDownloadJSONEnabled] = useState({ config: true, sample: true });

  const QueryRoot = styled('div')({
    overflowX: 'auto',
    overflowY: 'hidden',
    display: 'flex',
    width: 'auto',
    height: 'auto',
    margin: '0px 0px 10px 0px',
    '&::-webkit-scrollbar': { display: 'none', width: '0px' }
  });

  const getColumns = useMemo(() => {
    const columns: GridColDef[] = [
      {
        field: 'key',
        headerName: 'Key',
        flex: 1,
      },
      {
        field: 'value',
        headerName: 'Value',
        editable: true,
        flex: 1,
        preProcessEditCellProps: (params: GridPreProcessEditCellProps) => {
          setEditedData({ key: params.id, value: params.props.value });
          return { ...params.props };
        },
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { key, value } = row;

          return (
            <Typography variant="subtitle2" fontWeight={300} color={(['type', 'mode', 'provider', 'actions', 'pathtype', 'permissions', 'skip_restore'].includes(key)) && 'secondary.main'} noWrap>
              {value}
            </Typography>
          );
        },
      },
      {
        field: 'action',
        headerName: '',
        width: 32,
        minWidth: 32,
        sortable: false,
        disableColumnMenu: true,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { key, value } = row;

          return (
            <IconButton data-testid={key} size="small" color={(['type', 'mode', 'provider', 'actions', 'pathtype', 'permissions', 'skip_restore'].includes(key)) ? 'secondary' : 'success'}>
              <Edit fontSize="small" />
            </IconButton>
          );
        },
      },
      {
        field: 'delete',
        headerName: '',
        width: 44,
        minWidth: 44,
        sortable: false,
        disableColumnMenu: true,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { key, value } = row;

          return (
            <IconButton data-testid={key} size="small" disabled={['type', 'mode', 'provider', 'actions', 'pathtype', 'permissions', 'skip_restore'].includes(key)} color={(['type', 'mode', 'provider', 'actions', 'pathtype', 'permissions', 'skip_restore'].includes(key)) ? 'secondary' : 'error'}>
              <DeleteOutline fontSize="small" />
            </IconButton>
          );
        },
      },
    ];
    return columns;
  }, []);

  const getUploadJSON = async (name) => {
    const formData = new FormData();
    formData.append('file', fileJSON);
    formData.append('configName', name);
    try {
      const result = await projectApi.GetUploadConfigJSON(formData);
      handleToastOpen({ status: true, message: result?.message });
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.data?.message
      });
      console.error(error);
    }
  };

  const navigate = useNavigate();
  const mounted = useMounted();

  const formik = useFormik({
    initialValues: {
      name: editData?.name || generateConfigName([...fileNames]) || '',
      provider: editData?.provider || providerList[0]?.name || '',
      submit: null,
      userids: editData?.userids || '',
      key: '',
      value: ''
    },
    validationSchema: yup.object().shape({
      name: CustomYup.stringReqMax64.lowercase().notOneOf([...fileNames], 'Name already exists').matches(/^[a-zA-Z0-9-_]+$/, 'Only alphanumeric, hyphen or underscore allowed'),
      provider: CustomYup.stringReq,
      // userids: CustomYup.stringReq,
      key: CustomYup.string,
      value: CustomYup.string
    }),
    enableReinitialize: true,
    onSubmit: async (val, helpers) => {
      localStorage.removeItem('guideSize');
      if (formik.values.userids) {
        try {
          const reqBody = { ...val };
          delete reqBody.submit;
          if (fileJSON?.name) {
            getUploadJSON(formik?.values?.name);
          }
          const mode = editData?.name ? 'edit' : 'add';
          const configName = formik.values.name;
          const configSettings = convertArrayToAPIString(objectConfigurationRow, formik.values.name);
          const configId = editData?.id || 0;
          const { userids } = formik.values;

          const result = await StorageService.updateConfig(mode, configName, configSettings, configId, userids);
          handleToastOpen({ status: true, message: result.message });

          if (parentComponent === 'welcomeScreen' && isGuideOpen) {
            localStorage.setItem('recentConfig', JSON.stringify(reqBody));
          }

          if (parentComponent === 'welcomeScreen') {
            setTimeout(() => {
              navigate('/dashboard/storage/object');
            }, 2000);
          }

          if (mounted.current) {
            formik.resetForm();
            helpers.setStatus({ success: true });
            helpers.setSubmitting(false);
            handleClose(reqBody);
          }
        } catch (err) {
          console.error(err);
          if (err.code === 'UserNotConfirmedException') {
            navigate('/verify-code', { state: { username: val.name } });
            return;
          }
          if (mounted.current) {
            helpers.setStatus({ success: false });
            helpers.setErrors({ submit: err.message });
            helpers.setSubmitting(false);
            handleToastOpen({ status: false, message: err?.data?.message });
          }
        }
      } else {
        handleToastOpen({
          status: false,
          message: 'Atleast one user or group is required'
        });
      }
    }
  });

  useEffect(() => {
    (async () => {
      try {
        const result = await StorageService.getProviders();
        setProviderList(() => result?.sort((a, b) => a?.desc?.toLowerCase()?.localeCompare(b?.desc?.toLowerCase())));
      } catch (err) {
        handleToastOpen({ status: false, message: err?.data?.message });
      }
    })();
  }, []);

  const getJSONConfig = async (fileType, config, provider) => {
    try {
      const result = await projectApi?.getConfigJSON(fileType, config, provider);
      if (fileType === 'samples') {
        setIsDownloadJSONEnabled((pre) => ({ ...pre, sample: !result?.success }));
      } else {
        setIsDownloadJSONEnabled((pre) => ({ ...pre, config: !result?.success }));
      }
    } catch (error) {
      console.error(error);
    }
  };
  useEffect(() => {
    if (formik?.values?.provider?.length > 0) {
      getJSONConfig('samples', '', formik?.values?.provider);
    }
  }, [formik?.values?.provider]);

  useEffect(() => {
    if (editData?.name?.length > 0) {
      getJSONConfig('configs', editData?.name, '');
    }
  }, [editData?.name]);

  const getDownloadConfigJSON = async (fileType, config, provider) => {
    try {
      const result = await projectApi?.getDownloadConfigJSON(fileType, config, provider);
      const jsonString = JSON.stringify(result, null, 2);
      const timestamp = Date.now();
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = fileType === 'configs' ? `${config}-${timestamp}.json` : `sample-${formik?.values?.provider}-${timestamp}.json`;
      link.click();

      URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (editData?.name) {
      (async () => {
        try {
          const result = await StorageService.loadSelectedConfig(editData.name, editData.id, '');
          setObjectConfigurationRow(() => convertAPIStringToArray(result.remotConfig));
        } catch (err) {
          handleToastOpen({
            status: false,
            message: err?.data?.message
          });
        }
      })();
    }
  }, [editData]);

  const getDefaultConfig = useCallback(async (configName: string, configProvider: string) => {
    try {
      const result = await StorageService.getDefaultConfig(configName, configProvider);
      setObjectConfigurationRow(convertAPIStringToArray(result.remotConfig));
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }
  }, []);

  const counterRef = useRef(0); // useRef to persist the counter

  useEffect(() => {
    if (counterRef.current === 0 && formik?.values?.name && formik?.values?.provider && !editData?.name) {
      getDefaultConfig(formik?.values?.name, formik?.values?.provider);
      counterRef.current += 1; // Increment the counter to prevent future calls
    }
  }, [formik?.values?.name, formik?.values?.provider, editData?.name]);

  const handleCellClick = useCallback((params: GridCellParams) => {
    if (['type', 'mode', 'provider', 'actions', 'pathtype', 'permissions', 'skip_restore'].includes(params.row.key)) {
      return;
    }
    if (['key', 'value', 'action'].includes(params?.field)) {
      setCellModesModel((prevModel) => ({
        ...Object.keys(prevModel).reduce(
          (acc, id) => ({
            ...acc,
            [id]: { value: { mode: GridCellModes.View } }
          }),
          {}
        ),
        [params.id]: {
          value: { mode: GridCellModes.Edit }
        }
      }));
    }
    if (['delete'].includes(params?.field)) {
      setDeleteKeyValue(params?.row?.key);
    }
  }, []);

  const handleEditStop = () => {
    if (editedData) {
      const updatedRow = objectConfigurationRow.map((itm) => (editedData.key === itm.key ? { key: itm.key, value: editedData.value } : itm));
      setObjectConfigurationRow(updatedRow);
    }
  };

  const handleCellModesModelChange = useCallback((newModel) => {
    setCellModesModel(newModel);
  }, []);

  useEffect(() => {
    const getUserGroups = async () => {
      try {
        const result = await projectApi.getUserGroups();
        if (mounted.current) {
          setUserGroupData({
            users: result?.users,
            groups: result?.groups,
          });
        }
      } catch (err) {
        console.error(err.message);
        if (mounted) {
          setUserGroupData({
            users: [],
            groups: [],
          });
        }
      }
    };
    getUserGroups();
  }, []);

  useEffect(() => {
    const users = rightSideListData?.map((item) => item.userName).join(',');
    formik.setFieldValue('userids', users);
  }, [rightSideListData]);

  const updatedData = () => {
    if (userGroupData) {
      userGroupData?.users?.forEach((item, index) => leftSideData.push({
        userName: item?.username,
        fullName: `${item?.firstname}, ${item?.lastname}`,
        type: 'users',
        id: `user${index}`,
      }));

      userGroupData?.groups?.forEach((item, index) => leftSideData.push({
        userName: item?.groupname,
        fullName: `${item?.groupname} group`,
        type: 'groups',
        id: `group${index}`,
      }));
      const rsData = [];
      const lsData = [];

      if (editData?.name && leftSideData?.length > 0) {
        const arr = editData.userids.split(',');
        arr.forEach((user) => {
          leftSideData?.forEach((item) => {
            if (item.userName === user) {
              rsData.push(item);
            }
          });
        });

        leftSideData.forEach((item) => {
          const present = rsData.some((item1) => item.userName === item1.userName);
          if (!present) {
            lsData.push(item);
          }
        });
      }

      // for default user to add to right
      if (!editData?.name && leftSideData?.length > 0) {
        rsData.push({
          userName: localStorage.getItem('userName'),
          fullName: localStorage.getItem('Name'),
          type: 'users',
          id: 'user0',
        });
        leftSideData?.forEach((item) => {
          const present = rsData.some((item1) => item.userName === item1.userName);
          if (!present) {
            lsData.push(item);
          }
        });
      }

      // selectedClientInfo?.users?.forEach((item, index) => rightSideData.push({
      //   userName: item?.split('|')?.[0],
      //   fullName: item?.split('|')?.[1] !== 'null' ? item?.split('|')?.[1] : `${item?.split('|')?.[0]} group`,
      //   type: item?.split('|')?.[1] !== 'null' ? 'selectedClient' : 'groups',
      //   id: `selectedClient${index}`,
      // }));
      setLeftSideListData(lsData);
      setRightSideListData(rsData);
      // setInitialRightSideListData(rightSideData);
    }
  };

  useEffect(() => {
    updatedData();
  }, [userGroupData]);

  const customList = (title: React.ReactNode, items, isLeft: boolean) => (
    <Box sx={{ height: '100%' }}>
      <SdTable
        // loading={loading}
        columns={AccessList}
        rows={items}
        headerColor={darkPrimary.dark}
        rowUniqFieldName="userName"
        checkboxSelection
        autoHeight={false}
        density="compact"
        hideFooter
        pagination={false}
        onRowSelectionModelChange={(ids) => {
          const selectedIDs = new Set(ids);

          if (isLeft) {
            const selectedLeftRows = leftSideListData.filter((row) => selectedIDs.has(row.userName));
            setLeftSelectedData(selectedLeftRows);
            setRightSelectedData([]);
          } else {
            const selectedRightRows = rightSideListData.filter((row) => selectedIDs.has(row.userName));
            setRightSelectedData(selectedRightRows);
            setLeftSelectedData([]);
          }
        }}
      />
    </Box>
  );

  const handleAllRight = () => {
    const result = leftSideListData.map((i) => {
      if (rightSideListData.find((item) => item.userName === i.userName)) {
        return null;
      }
      return i;
    }).filter((i) => i);

    setRightSideListData([...rightSideListData, ...result]);
    setLeftSideListData([]);
    setLeftSelectedData([]);
  };

  const handleAllLeft = () => {
    const result = rightSideListData.map((i) => {
      if (leftSideListData.find((item) => item.userName === i.userName)) {
        return null;
      }
      return i;
    })
      .filter((i) => i);

    setLeftSideListData([...leftSideListData, ...result]);
    setRightSideListData([]);
    setRightSelectedData([]);
  };

  const handleCheckedRight = () => {
    const result = leftSelectedData.map((i) => {
      if (rightSideListData.find((item) => item.userName === i.userName)) {
        return null;
      }
      return i;
    }).filter((i) => i);

    const removeCheckedItem = leftSideListData.filter((i) => {
      if (leftSelectedData.find((item) => item.userName === i.userName)) {
        return false;
      }
      return true;
    });

    setRightSideListData([...rightSideListData, ...result]);
    setLeftSideListData(removeCheckedItem);
    setLeftSelectedData([]);
  };

  const handleCheckedLeft = () => {
    const result = rightSelectedData.map((i) => {
      if (leftSideListData.find((item) => item.userName === i.userName)) {
        return null;
      }
      return i;
    }).filter((i) => i);

    const removeCheckedItem = rightSideListData.filter((i) => {
      if (rightSelectedData.find((item) => item.userName === i.userName)) {
        return false;
      }
      return true;
    });

    setLeftSideListData([...leftSideListData, ...result]);
    setRightSideListData(removeCheckedItem);
    setRightSelectedData([]);
  };

  useEffect(() => {
    if (formik?.values?.provider?.length) {
      setTourProvider(formik?.values?.provider);
    }
  }, [formik?.values?.provider]);

  // useEffect(() => {
  //   if (isGuideOpen) {
  //     setTimeout(() => {
  //       setOpen(isGuideOpen);
  //     }, 1000);
  //     setIsSetupGuide(true);
  //   }
  // }, [isGuideOpen]);

  useEffect(() => {
    setResetSteps(true);
    setTimeout(() => {
      setResetSteps(false);
    }, 3000);
  }, [tourProvider]);

  // useEffect(() => {
  //   if (resetSteps) { setHighlightParent(false); }
  // }, [resetSteps]);

  const steps = StepsForGuide(['AWS', 'cloud'].includes(tourProvider) ? '' : tourProvider, setTourProvider, providerList);
  // const steps = StepsForGuide((tourProvider === 'AWS' ? 'amazon' : (tourProvider === 'cloud' ? 's3-compatible' : tourProvider)), setTourProvider, providerList);

  // const className = isSetupGuide ? (isGuideOpen ? 'user-guide-dialog-open' : 'user-guide-dialog-close') : '';

  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target) && !event.target.closest('.MuiPopover-root') && !isGuideOpen && !addKeyValue && !deleteKeyValue?.length && !showJsonPyload) {
        handleClose(); setIsGuideOpen(false); localStorage.removeItem('guideSize'); handleToastClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [wrapperRef, isGuideOpen, addKeyValue, deleteKeyValue, showJsonPyload]);

  // useEffect(() => {
  //   (async () => {
  //     try {
  //       const result = await projectApi.getGlobalAccess();
  //       if (mounted.current) {
  //         setIsRemoteAccess(result?.settings?.remoteAccessEnabled);
  //       }
  //     } catch (err) {
  //       console.error(err.message);
  //     }
  //   })();
  // }, []);

  const getJsonEditor = (fileType, config, provider) => {
    const jsonData = {
      fileType,
      config,
      provide: provider

    };
    sessionStorage.setItem('JSONData', JSON.stringify(jsonData));
    window.open('/dashboard/storage/json', '_blank');
  };

  return (
    <>
      <Dialog
        id="object-dialog"
        PaperProps={{
          style: {
            width: '100%',
            height: '100%',
            backgroundColor: 'transparent',
            margin: 0,
            border: 'none',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            maxWidth: 'unset',
            overflowX: 'hidden',
            alignItems: 'center'
          }
        }} maxWidth="md" open={isOpen} onClose={() => { if (isGuideOpen) { setIsGuideOpen(false); handleToastClose(); } else { handleClose(); } }}
      >
        <Box component={DraggableBrowser} sx={{ backgroundColor: '#000000', border: '1px solid #65676E', borderRadius: '6px', maxWidth: '900px', height: 'fit-content', maxHeight: 'calc(100vh - 70px)', overflowY: 'auto' }}>
          <Box ref={wrapperRef} sx={{ height: '100%', width: '100%' }}>
            <Box marginBottom="10px" className="dialog-content" ref={modelRef}>
              <Box id="draggableDialog" style={{ cursor: 'move', height: '30px', position: 'sticky', top: 0, zIndex: 1, backgroundColor: 'black' }}>
                <IconButton
                  aria-label="close"
                  onClick={() => { handleClose(); setIsGuideOpen(false); localStorage.removeItem('guideSize'); handleToastClose(); }}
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
              <Typography
                sx={{
                  fontWeight: '600',
                  fontSize: '24px',
                  lineHeight: '150%',
                  marginLeft: '25px',
                }}
              >
                {editData?.name ? 'Update' : 'Add a new'}
                {' '}
                remote configuration
              </Typography>

            </Box>

            <DialogContent>
              <Grid
                id="add-edit-object-config-form"
                container
                direction="row"
                justifyContent="start"
                alignItems="flex-start"
                component="form"
                padding="0px 0px 20px 0px"
                onSubmit={formik.handleSubmit}
                spacing={3}
              >
                {
              formik.errors.submit && (
                <FormHelperText error>
                  {formik.errors.submit}
                </FormHelperText>
              )
            }

                <Box marginTop="40px" marginLeft="30px" width="100%">
                  <Box display="flex" justifyContent="space-between" gap="10px">
                    <Box width="40%" display="flex" justifyContent="space-between" marginRight="30px">
                      <FormControlLabel
                        label="Config Name:"
                        labelPlacement="start"
                        sx={{
                          m: 0,
                          whiteSpace: 'nowrap',
                          justifyContent: 'space-between',
                        }}
                        control={(
                          <SdInput
                            className="configName"
                            id="name"
                            data-testid="objectConfigName"
                            name="name"
                            variant="outlined"
                            error={formik.values.name.length === 0 || !!(formik.errors.name)}
                            helperText={formik.errors.name || (formik.values.name.length === 0 && 'Please enter config name')}
                            onChange={(e) => {
                              if (!formik.values.name && formik.values.provider) debounce(() => { getDefaultConfig(e.target.value, formik.values.provider); }, 100);
                              formik.handleChange(e);
                            }}
                            value={formik.values.name}
                            disabled={!!(editData?.name)}
                            fullWidth
                            sx={{ marginLeft: '20px' }}
                          />
                    )}
                      />
                    </Box>
                    <Box display="flex" justifyContent={!editData?.name ? 'space-between' : 'flex-end'} data-tut="selectObjectProvider" width="60%">
                      {
                      !editData?.name && (
                      <FormControlLabel
                        label="Select Provider:"
                        labelPlacement="start"
                        sx={{
                          m: 0,
                          whiteSpace: 'nowrap',
                          justifyContent: 'space-between',
                        }}
                        control={(
                          <SdSelect
                            id="provider"
                            data-testid="objectProvider"
                            name="provider"
                            variant="outlined"
                            error={Boolean(formik.touched.provider && formik.errors.provider)}
                            helperText={formik.touched.provider && formik.errors.provider}
                            onChange={(e) => {
                              formik.handleChange(e);
                              if (e.target.value && formik?.values.name) debounce(() => getDefaultConfig(formik.values.name, e.target.value.toString()), 500);
                            }}
                            value={formik.values.provider}
                            disabled={Boolean(editData?.provider || !formik.values.name)}
                            sx={{
                              width: '215px',
                              marginLeft: '20px'
                            }}
                            MenuProps={{ PaperProps: { sx: { maxHeight: 500 } } }}
                          >
                            {
                              providerList.map((provider, index) => (
                                <MenuItem
                                  data-testid={`objectProvider${index}`}
                                  key={provider.name}
                                  value={provider.name}
                                >
                                  <Box display="flex" gap={2} alignItems="center">
                                    {connectionIcons[provider?.name]}
                                    {provider.desc}
                                  </Box>
                                </MenuItem>
                              ))
                            }
                          </SdSelect>
                        )}
                      />
                      )
                    }
                      <Button variant="text" onClick={() => setIsGuideOpen(true)} startIcon={<LiveHelpIcon color="primary" />} sx={{ padding: '0px' }}>
                        Setup Guide
                      </Button>
                    </Box>
                  </Box>
                </Box>

                <Grid item xs={12} md={12}>
                  <Box sx={{ mt: '12px', height: '240px' }}>
                    <SdTable
                      dataTestId="objectConfigTable"
                      columns={getColumns}
                      // columns={columns}
                      rows={(formik.values.name.length !== 0 && !formik.errors.name) && objectConfigurationRow}
                      rowUniqFieldName="key"
                      density="compact"
                      hideFooter
                      cellModesModel={cellModesModel}
                      onCellModesModelChange={handleCellModesModelChange}
                      onCellClick={handleCellClick}
                      onCellEditStop={handleEditStop}
                      isCellEditable={(params) => !['type', 'mode', 'provider', 'actions', 'pathtype', 'permissions', 'skip_restore'].includes(params.row.key)}
                      checkboxSelection={false}
                      isSelectedRowHighlight={false}
                      paginationModel={{ page: 0, pageSize: objectConfigurationRow?.length }}
                      pageSizeOptions={[objectConfigurationRow?.length]}
                      editMode="cell"
                      autoHeight={false}
                      columnHeaderHeight={40}
                      components={{
                        Toolbar: () => (
                          <Box sx={{ p: '12px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: darkPrimary.dark }}>
                            <Typography variant="h6">
                              {editData?.name ? 'Edit' : 'Setup'}
                              {' '}
                              the remote configuration settings
                            </Typography>
                            {(formik.values.name.length !== 0 && !formik.errors.name) && (
                              <IconButton
                                sx={{ padding: 0 }} onClick={() => {
                                  if (objectConfigurationRow[objectConfigurationRow?.length - 1]?.key !== '') {
                                    setAddKeyValue(true);
                                  }
                                }}
                              >
                                <Plus />
                              </IconButton>
                            )}
                          </Box>
                        ),
                      }}
                    />
                  </Box>
                </Grid>
              </Grid>

              <Typography
                variant="h4"
                fontWeight="600"
                sx={{ pt: '10px' }}
              >
                Advanced Options
              </Typography>
              <Box sx={{ paddingTop: '20px', paddingBottom: '0px', display: 'flex' }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', pr: '16px', gap: '30px' }}>
                  <Tooltip title={`Upload Advanced Options for ${editData?.name || formik?.values?.name} config`}>
                    <Badge sx={{ cursor: 'pointer' }} badgeContent={fileJSON?.name ? 1 : 0} onClick={() => setFileJSON(null)} color="primary">
                      <Button variant="outlined" startIcon={<FileUploadIcon />} component="label">
                        Upload
                        <input
                          type="file"
                          hidden
                          accept=".JSON"
                          onChange={(e) => {
                            const file = e?.target?.files?.[0];
                            if (!file) {
                              e.target.value = null;
                              return;
                            }
                            if (!file.type.startsWith('application/')) {
                              handleToastOpen?.({
                                status: false,
                                message: 'Please select a JSON file.',
                              });
                              e.target.value = null;
                              return;
                            }
                            if (!['application/json'].includes(file?.type)) {
                              handleToastOpen?.({
                                status: false,
                                message: 'Only JSON files are allowed!',
                              });
                              e.target.value = null;
                              return;
                            }
                            setFileJSON(file);
                            e.target.value = null;
                          }}
                        />
                      </Button>
                    </Badge>
                  </Tooltip>
                  <Tooltip title={`Download Advanced Options for ${editData?.name || formik?.values?.name} config`}>
                    <Button onClick={() => getDownloadConfigJSON('configs', editData?.name, '')} disabled={isDownloadJSONEnabled?.config} variant="outlined" startIcon={<DownloadIcon />} component="label" size="small">Download</Button>
                  </Tooltip>
                  <Tooltip title={`Download Sample Advanced Options for ${formik?.values?.provider} provider`}>
                    <Button onClick={() => getDownloadConfigJSON('samples', '', formik?.values?.provider)} disabled={isDownloadJSONEnabled?.sample} variant="outlined" startIcon={<DownloadIcon />} component="label" size="small">Download Sample</Button>
                  </Tooltip>
                  <Tooltip title="Open Advanced Options in JSON Editor">
                    <Button onClick={() => getJsonEditor('configs', editData?.name, '')} disabled={isDownloadJSONEnabled?.config} variant="outlined" startIcon={<JSONEditor sx={{ 'svg path': { fill: isDownloadJSONEnabled?.config && 'grey' } }} />} component="label" size="small">Open in Editor</Button>
                  </Tooltip>
                </Box>
              </Box>
              <Box sx={{ marginBottom: '0px', height: '24px', mt: '0px' }}>
                {/* {fileJSON?.name && (
                <QueryRoot style={{ marginTop: 'auto' }}>
                  <Tooltip title={fileJSON?.name}>
                    <Chip style={{ cursor: 'pointer', maxWidth: '304px' }} label={fileJSON?.name} onDelete={() => setFileJSON(null)} sx={{ backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                  </Tooltip>
                </QueryRoot>
                )} */}
              </Box>
              <Divider />

              <Box sx={{ paddingTop: '20px' }}>
                <Typography
                  variant="h4"
                  fontWeight="600"
                >
                  User/Group Access Rights
                </Typography>

                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Box width="360px">
                    <Box display="flex" justifyContent="space-between" alignItems="center" mt="10px" mb="8px">
                      <Typography variant="subtitle2" fontWeight="light">
                        Available users/groups:
                        {' '}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: '100%',
                        // maxWidth: '520px',
                        height: '254px',
                        bgcolor: 'background.paper',
                        '&::-webkit-scrollbar': {
                          width: 0,
                        },
                        overflow: 'auto',
                        borderRadius: '4px',
                        boxShadow: '0px 0px 0px 1px rgba(255, 255, 255, 0.12)',
                      }}
                    >
                      {customList('Choices', leftSideListData, true)}
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      padding: '0px',
                      display: 'flex',
                      margin: '20px',
                      alignItems: 'center'
                    }}
                  >
                    <Box>
                      <Button
                        sx={{ my: 0.5, minWidth: '14px', border: leftSideListData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: leftSideListData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                        variant="outlined"
                        size="small"
                        onClick={handleAllRight}
                        disabled={leftSideListData?.length === 0}
                        aria-label="move all right"
                      >
                        <KeyboardDoubleArrowRightIcon sx={{ color: leftSideListData?.length === 0 ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                      </Button>
                      <Button
                        sx={{ my: 0.5, minWidth: '14px', border: leftSelectedData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: leftSelectedData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                        variant="outlined"
                        size="small"
                        onClick={handleCheckedRight}
                        disabled={leftSelectedData?.length === 0}
                        aria-label="move selected right"
                      >
                        <KeyboardArrowRightIcon sx={{ color: leftSelectedData?.length === 0 ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                      </Button>
                      <Button
                        sx={{ my: 0.5, minWidth: '14px', border: rightSelectedData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: rightSelectedData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                        variant="outlined"
                        size="small"
                        onClick={handleCheckedLeft}
                        aria-label="move selected left"
                        disabled={rightSelectedData?.length === 0}
                      >
                        <KeyboardArrowLeftIcon sx={{ color: rightSelectedData?.length === 0 ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                      </Button>
                      <Button
                        sx={{ my: 0.5, minWidth: '14px', border: rightSideListData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: rightSideListData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                        variant="outlined"
                        size="small"
                        onClick={handleAllLeft}
                        disabled={rightSideListData?.length === 0}
                        aria-label="move all left"
                      >
                        <KeyboardDoubleArrowLeftIcon sx={{ color: rightSideListData?.length === 0 ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                      </Button>
                    </Box>
                  </Box>
                  <Box width="360px">
                    <Box display="flex" justifyContent="space-between" alignItems="center" mt="10px" mb="8px">
                      <Typography variant="subtitle2" fontWeight="light">
                        Authorized users/groups :
                        {' '}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: '100%',
                        // maxWidth: '520px',
                        height: '254px',
                        bgcolor: 'background.paper',
                        '&::-webkit-scrollbar': {
                          width: 0,
                        },
                        overflow: 'auto',
                        borderRadius: '4px',
                        boxShadow: '0px 0px 0px 1px rgba(255, 255, 255, 0.12)',
                      }}
                    >
                      {customList('Chosen', rightSideListData, false)}
                    </Box>
                  </Box>
                </Box>
              </Box>
            </DialogContent>

            <DialogActions sx={{ position: 'sticky', bottom: 0, backgroundColor: 'black' }}>
              <Button data-testid="objectConfigCancel" size="small" variant="text" onClick={() => { handleClose(); handleToastClose(); setIsGuideOpen(false); localStorage.removeItem('guideSize'); }}>Cancel</Button>

              {/* <Button data-testid="objectConfigSave" size="small" type="submit" form="add-edit-object-config-form" disabled={formik.isSubmitting || !formik.values.userids || !formik.values.name || Boolean(formik.errors.name)}>
                {editData?.name ? 'Update & Save' : 'Add Config'}
              </Button> */}
              <SdButtonGroup
                data-testid="objectConfigSave"
                size="small"
                type="submit" form="add-edit-object-config-form"
                disabled={formik.isSubmitting || !formik.values.userids || !formik.values.name || Boolean(formik.errors.name)}
                label={editData?.name ? 'Update & Save' : 'Add Config'}
                handleJsonClick={() => setShowJsonPayload(true)}
                sx={{ ml: 1 }}
              />
            </DialogActions>
          </Box>
        </Box>
        <Draggable handle="#draggableGuide" cancel={'[class*="MuiDialogContent-root"]'}>

          <Box sx={{ zIndex: 4, height: 'fit-content', width: 'fit-content', position: 'absolute', top: '20%' }}>
            {steps?.length && isGuideOpen && (
            // position: 'absolute', display: 'flex', alignItems: 'center'
            <SdPopper
              open={steps?.length && isGuideOpen}
              steps={steps || []}
              placement="right-start"
              target={modelRef?.current}
              handleClose={() => { setIsGuideOpen(false); }}
                        // totalSteps={9}
              showSteps
              resetSteps={resetSteps}
              isDraggable
              handleToastOpen={handleToastOpen}
              handleToastClose={handleToastClose}
              defaultHeight={500}
              parent="object"
            />
            )}
          </Box>
        </Draggable>
      </Dialog>

      <ConfirmationDialog
        title="Add New Field"
        open={addKeyValue}
        message=""
        onCancel={() => { setAddKeyValue(false); formik?.setFieldValue('key', ''); formik?.setFieldValue('value', ''); }}
        onConfirm={() => {
          if (formik?.values?.key?.length && !(objectConfigurationRow?.some((e) => e?.key === formik?.values?.key))) {
            setObjectConfigurationRow((prev) => [...prev, { key: formik?.values?.key, value: formik?.values?.value }]);
            setAddKeyValue(false);
            formik?.setFieldValue('key', '');
            formik?.setFieldValue('value', '');
          }
        }}
        cancelText="Cancel"
        confirmText="Add"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        extensionField={(
          <Box sx={{
            width: '400px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '22px'
          }}
          >
            <FormControlLabel
              label="Key: "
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
                <SdInput
                  autoFocus
                  name="key"
                  value={formik?.values?.key}
                  placeholder="Enter key"
                  variant="outlined"
                  onChange={formik?.handleChange}
                  size="medium"
                  error={Boolean(!formik?.values?.key?.length) || (objectConfigurationRow?.some((e) => e?.key === formik?.values?.key))}
                  helperText={(!formik?.values?.key?.length && 'This field is required') || ((objectConfigurationRow?.some((e) => e?.key === formik?.values?.key)) && 'This key is already exist')}
                  sx={{ width: '300px' }}
                />
              )}
            />
            <FormControlLabel
              label="Value: "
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
                <SdInput
                  autoFocus={false}
                  name="value"
                  value={formik?.values?.value}
                  placeholder="Enter value"
                  variant="outlined"
                  onChange={formik?.handleChange}
                  size="medium"
                  sx={{ width: '300px' }}
                />
              )}
            />
          </Box>
        )}
      />

      <ConfirmationDialog
        message={`Are you sure you want to delete the key "${deleteKeyValue}"?`}
        onCancel={() => setDeleteKeyValue('')}
        onConfirm={() => {
          const records = objectConfigurationRow?.filter((e, i) => e?.key !== deleteKeyValue);
          setObjectConfigurationRow(records);
          setDeleteKeyValue('');
        }}
        open={!!deleteKeyValue?.length}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      {/* <ConfirmationDialog
        message="No users assigned for selected remote access. Go to Access Control?"
        onCancel={() => { handleCloseDialog(); handleClose(); setIsGuideOpen(false); localStorage.removeItem('guideSize'); handleToastClose(); }}
        onConfirm={() => {
          navigate('/dashboard/settings/access-control', { state: { from: 'Remote' } });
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
      /> */}

      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{
          jsonData: {
            mode: editData?.name ? 'edit' : 'add',
            configName: formik.values.name,
            configSettings: convertArrayToAPIString(objectConfigurationRow, formik?.values?.name),
            configId: editData?.id || 0,
            userIds: formik.values?.userids
          },
          url: '/wildfly/remoteConfig/update',
          swaggerLink: '/wildfly/putWildflyRemoteconfigUpdate'
        }]}
        handleToastOpen={handleToastOpen}
      />
      )}

    </>
  );
};
