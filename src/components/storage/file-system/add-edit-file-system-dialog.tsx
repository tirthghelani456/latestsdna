/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable react/jsx-indent */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Dialog, DialogTitle, DialogContent, Grid, Box, FormControlLabel, Checkbox, MenuItem, Divider, Radio, Card, CardHeader, IconButton, CardContent, DialogActions, Button, FormHelperText, RadioGroup, Tooltip, Typography, Select, InputAdornment } from '@material-ui/core';
import { AddCircleOutline, RemoveCircleOutline, DeleteOutline } from '@material-ui/icons';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { useFormik } from 'formik';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StorageService } from 'src/api/storage-service';
import { darkPrimary } from 'src/colors';
import { SdTable } from 'src/shared/components/sd-table';
import { CustomYup } from 'src/shared/utils/custom-yup';
import { SdUtils } from 'src/shared/utils/sd-utils';
import { SdInput } from 'src/shared/components/sd-input';
import { SdSelect } from 'src/shared/components/sd-select';
import * as yup from 'yup';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import DraggableBrowser from 'src/shared/utils/dragabbleBrowser';
import CloseIcon from '@mui/icons-material/Close';
import LiveHelpIcon from '@mui/icons-material/LiveHelp';
import { SdPopper } from 'src/shared/components/sd-popper';
import Draggable from 'react-draggable';
import PersonIcon from '@mui/icons-material/Person';
import GroupsIcon from '@mui/icons-material/Groups';
import { projectApi } from 'src/api/project';
import { connectionIcons } from 'src/shared/utils/file-system-connnection-icons';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { AddParametersDialog } from './add-parameters-dialog';
import { AddSharesDialog } from './add-shares-dialog';
import { StepsForFileSystemGuide } from './get-steps-file-system-guide';

const fsSharesColumns: GridColDef[] = [
  {
    field: 'name',
    headerName: 'Share Name',
    flex: 1
  }
];

const fsParametersColumns: GridColDef[] = [
  {
    field: 'name',
    headerName: 'Name',
    flex: 1
  },
  {
    field: 'value',
    headerName: 'Value',
    width: 80
  }
];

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

interface IAddEditFileSystemDialog {
  editData?: any,
  isOpen?: boolean,
  clientMachine?: string,
  fileNames?: any,
  handleClose?: (result?: any) => void,
  parentComponent?: string,
  reloadData?: any;
  handleToastOpen?: (result?: any) => void,
  isGuideOpen?: boolean,
  setIsGuideOpen?: (id?: boolean) => void;
  handleToastClose?: () => void
}

export const AddEditFileSystemDialog = (props: IAddEditFileSystemDialog) => {
  const { editData = '', isOpen, clientMachine, handleClose, fileNames, parentComponent, reloadData, handleToastOpen, isGuideOpen, setIsGuideOpen, handleToastClose } = props;
  const [handleOpenReadOnly, handleConfirmReadOnly, handleCloseReadOnly] = useDialog();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [cmFileNames, setCmFileNames] = useState([]);
  const [adminPasswordVisible, setAdminPasswordVisible] = useState(false);
  const [connectionTypes, setConnectionTypes] = useState([]);
  const [isOpenAddSharesDialog, setIsOpenAddSharesDialog] = useState(false);
  const [isOpenAddParametersDialog, setIsOpenAddParametersDialog] = useState(false);
  const [selectedShares, setSelectedShares] = useState([]);
  const [selectedParameters, setSelectedParameters] = useState([]);
  const [clientMachines, setClientMachines] = useState([]);
  const [selectedClientMachine, setSelectedClientMachine] = useState('');
  const [resetSteps, setResetSteps] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState(false);

  const modelRef = useRef();
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      clientMachine: clientMachine || localStorage.getItem('selectedClientMachine'),
      configName: editData?.configName || '',
      includeConfigName: editData?.configName ? editData?.includeConfigName : true,
      connectionType: { name: '', allowDirect: false, basePath: '', params: '', defaultExcludeList: '', defaultIncludeList: '', defaultFilter: '', includeOnly: false },
      basePath: editData?.basePath || '',
      hostName: editData?.hostName || '',
      portNo: editData?.portNo || '',
      username: editData?.username || '',
      password: editData?.password || '',
      adminUsername: editData?.adminUsername || '',
      adminPassword: editData?.adminPassword || '',
      allowDirect: editData?.allowDirect || false,
      directPath: editData?.directPath || '',
      isReadOnly: editData?.readOnly,
      isReload: editData?.refreshRate > 0 || false,
      refreshRate: editData?.refreshRate || 0,
      sharesFilter: editData?.filterType || 'NONE',
      shareList: SdUtils?.strToArrOfObjSingleKey(editData?.shareList, ',', 'name') || [],
      paramsList: SdUtils?.strToArrObj(editData?.paramsList, ['name', 'value']) || [],
      type: editData?.type || 'Volume',
      medium: editData?.medium || 'DISK',
      submit: null,
      disableConfig: editData?.disableConfig || false
    },
    enableReinitialize: true,
    validationSchema: yup.object().shape({
      configName: CustomYup.stringReqMax64.lowercase().notOneOf(parentComponent === 'welcomeScreen' ? [...cmFileNames] : [...fileNames], 'Name already exist.').matches(/^[a-zA-Z0-9-_]+$/, 'Only alphanumeric, hyphen or underscore allowed'),
      includeConfigName: CustomYup.boolean,
      connectionType: CustomYup.objectReq,
      basePath: CustomYup.stringReq.notOneOf(['/'], 'Root directory cannot be used as base mount'),
      hostName: CustomYup.stringReq,
      portNo: CustomYup.string,
      username: CustomYup.string,
      password: CustomYup.string,
      adminUsername: CustomYup.string,
      adminPassword: CustomYup.string,
      allowDirect: CustomYup.boolean,
      directPath: CustomYup.string,
      isReadOnly: CustomYup.boolean,
      isReload: CustomYup.boolean,
      refreshRate: CustomYup.number,
      sharesFilter: CustomYup.string,
      shareList: CustomYup.array.nullable(),
      paramsList: CustomYup.array.nullable(),
      type: CustomYup.string,
      medium: CustomYup.string,
      disableConfig: CustomYup.boolean
    }),
    onSubmit: async (values, helpers) => {
      localStorage.removeItem('guideSize');
      try {
        const reqBody = { ...values } as any;
        delete reqBody.isReload;
        delete reqBody.submit;
        reqBody.connectionType = reqBody?.connectionType?.name || '';
        reqBody.portNo = reqBody.portNo.toString();
        reqBody.paramsList = SdUtils.arrObjToStr(reqBody?.paramsList ? reqBody?.paramsList : []) || '';
        reqBody.shareList = SdUtils.arrObjToStr(reqBody?.shareList ? reqBody?.shareList : []) || '';

        // reqBody.paramsList === '' && delete reqBody.paramsList;
        reqBody.shareList === '' && delete reqBody.shareList;
        // reqBody.clientMachine = selectedClientMachine;
        if (reqBody?.connectionType !== 'Avid Nexis') {
          delete reqBody.adminUsername;
          delete reqBody.adminPassword;
        }
        if (editData?.configName && (editData?.readOnly !== reqBody.isReadOnly)) reqBody.disableConfig = true;

        const resBody = await StorageService.addFileSystemConfig(reqBody);

        if (parentComponent === 'welcomeScreen') {
          setTimeout(() => {
            navigate('/dashboard/storage/file-system');
          }, 2000);
          if (isGuideOpen) {
            localStorage.setItem('recentConfig', JSON.stringify(reqBody));
          }
        }

        if (resBody.statusCode === 400) {
          handleToastOpen({
            status: false,
            message: resBody?.message
          });
        } else {
          handleToastOpen({
            status: true,
            message: resBody?.result
          });

          formik.resetForm();
          helpers.setStatus({ success: true });
          helpers.setSubmitting(false);
          handleClose({ configName: reqBody?.configName });
        }
      } catch (err) {
        console.error(err);

        if (err.code === 'UserNotConfirmedException') {
          navigate('/verify-code', { state: { username: values.configName } });
          return;
        }

        helpers.setStatus({ success: false });
        helpers.setErrors({ submit: err.message });
        helpers.setSubmitting(false);
      }
    }
  });

  const getFileSystemConnectionTypes = useCallback(async () => {
    if (clientMachine || (selectedClientMachine?.length > 0)) {
      const result = await StorageService.getFileSystemConnectionTypes(clientMachine || selectedClientMachine);
      setConnectionTypes(() => result);

      const selectedConnectionType = result?.find((type: any) => type?.name === editData?.connectionType);
      if (selectedConnectionType?.name) {
        formik.setFieldValue('connectionType', selectedConnectionType);
      }
    }
  }, [clientMachine, selectedClientMachine]);

  useEffect(() => {
    getFileSystemConnectionTypes();

    return () => {
      setConnectionTypes(() => []);
    };
  }, [clientMachine, selectedClientMachine]);

  useEffect(() => {
    if (!editData?.connectionType) {
      const { basePath, params, defaultFilter = 'NONE', defaultExcludeList, defaultIncludeList } = formik.values.connectionType;
      formik.setFieldValue('basePath', basePath);
      formik.setFieldValue('shareList', ['EXCLUDE', 'INCLUDE'].includes(defaultFilter) ? SdUtils.strToArrOfObjSingleKey((defaultFilter === 'EXCLUDE' ? defaultExcludeList : defaultIncludeList), ',', 'name') : []);
      formik.setFieldValue('paramsList', SdUtils.strToArrObj(params, ['name', 'value']) || []);
      formik.setFieldValue('sharesFilter', defaultFilter || 'NONE');
    }
  }, [formik.values.connectionType]);

  const handleAddSharesDialogClose = (res?: any) => {
    setIsOpenAddSharesDialog(() => false);
    if (res?.length > 0) {
      formik.setFieldValue('shareList', Array.isArray(formik?.values?.shareList) ? [...formik.values.shareList, ...res] : [...res]);
    }
  };

  const handlerRemoveShares = () => {
    const shareList = [...formik.values.shareList].filter((value: any) => !selectedShares.includes(value?.name));
    formik.setFieldValue('shareList', shareList);
    setSelectedShares(() => []);
  };

  const handlerDeleteShares = () => {
    formik.setFieldValue('shareList', []);
  };

  const handleAddParametersDialogClose = (res?: any) => {
    setIsOpenAddParametersDialog(() => false);
    if (res?.name) {
      formik.setFieldValue('paramsList', [...formik.values.paramsList, res]);
    }
  };

  const handlerRemoveParameters = () => {
    const paramsList = [...formik.values.paramsList].filter((value: any) => !selectedParameters.includes(value?.name));
    formik.setFieldValue('paramsList', paramsList);
    setSelectedParameters(() => []);
  };

  const handlerDeleteParameters = () => {
    formik.setFieldValue('paramsList', []);
  };

  const getClientMachine = useCallback(async () => {
    const result = await StorageService.getClientMachine();
    setClientMachines(() => result);
    setSelectedClientMachine(() => result?.[0]?.clientguid);
  }, []);

  useEffect(() => {
    if (parentComponent === 'welcomeScreen') {
      getClientMachine();
    }
    return () => {
      setClientMachines(() => []);
    };
  }, []);

  useEffect(() => {
    (async () => {
      if (parentComponent === 'welcomeScreen') {
        const response = await StorageService.getFileSystems(selectedClientMachine);
        if (response) {
          setCmFileNames(response?.map((item) => item?.name?.toLowerCase()));
        }
      }
    })();
  }, [selectedClientMachine]);

  const checkReadonlyStatus = (prop) => {
    if (!editData?.configName) return true;
    if (editData?.readOnly === formik.values.isReadOnly) return true;
    return false;
  };

  const steps = StepsForFileSystemGuide(connectionTypes, formik?.values?.connectionType?.name, setResetSteps);

  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target) && !event.target.closest('.MuiPopover-root') && !isGuideOpen && !isOpenAddSharesDialog && !isOpenAddParametersDialog && !handleOpenReadOnly && !showJsonPyload) {
        handleClose(); setIsGuideOpen(false); localStorage.removeItem('guideSize'); handleToastClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [wrapperRef, isGuideOpen, isOpenAddSharesDialog, isOpenAddParametersDialog, handleOpenReadOnly, showJsonPyload]);

  const getPayload = () => {
    const reqBody = { ...formik?.values } as any;
    delete reqBody.isReload;
    delete reqBody.submit;
    reqBody.connectionType = reqBody?.connectionType?.name || '';
    reqBody.portNo = reqBody.portNo.toString();
    reqBody.paramsList = SdUtils.arrObjToStr(reqBody?.paramsList ? reqBody?.paramsList : []) || '';
    reqBody.shareList = SdUtils.arrObjToStr(reqBody?.shareList ? reqBody?.shareList : []) || '';

    // reqBody.paramsList === '' && delete reqBody.paramsList;
    reqBody.shareList === '' && delete reqBody.shareList;
    // reqBody.clientMachine = selectedClientMachine;
    if (reqBody?.connectionType !== 'Avid Nexis') {
      delete reqBody.adminUsername;
      delete reqBody.adminPassword;
    }
    if (editData?.configName && (editData?.readOnly !== reqBody.isReadOnly)) reqBody.disableConfig = true;
    return reqBody;
  };

  return (
    <>
      <Dialog
        PaperProps={{
          style: {
            // width: '1200px',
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
          } }} maxWidth="xl" open={isOpen} onClose={() => { if (isGuideOpen) { setIsGuideOpen(false); handleToastClose(); } else { handleClose(); } }}
      >

        <Box component={DraggableBrowser} sx={{ backgroundColor: '#000000', border: '1px solid #65676E', borderRadius: '6px', maxWidth: '1200px', height: 'fit-content', maxHeight: 'calc(100vh - 64px)', overflowY: 'auto' }}>
        <Box ref={wrapperRef} sx={{ height: '100%', width: '100%' }}>
        <Box sx={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: 'black' }}>
          <Box ref={modelRef} id="draggableDialog" style={{ cursor: 'move', height: '30px' }}>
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
          <Box marginBottom="10px" sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography
              sx={{
                fontWeight: '600',
                fontSize: '24px',
                lineHeight: '150%',
                marginLeft: '25px',
              }}
            >
              File System Configuration & Settings
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'end', marginRight: '100px' }}>
              <Button variant="text" onClick={() => setIsGuideOpen(true)} startIcon={<LiveHelpIcon color="primary" />} sx={{ padding: '0px' }}>
                Setup Guide
              </Button>
            </Box>
          </Box>
        </Box>
        <DialogContent>
          <form id="add-edit-file-system-form" onSubmit={formik.handleSubmit}>
            {
              formik.errors.submit && (
                <FormHelperText error>
                  {formik.errors.submit}
                </FormHelperText>
              )
            }
            <Grid container spacing={2}>
              <Grid item xs={8} md={8}>
                {
                  parentComponent === 'welcomeScreen' && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'start', marginBottom: '10px' }}>
                      <Typography variant="subtitle2" sx={{ minWidth: '100px', fontWeight: '300', p: '0px 0px 6px 0px', lineHeight: 'normal' }} noWrap>Data Manager</Typography>
                      <Select size="small" displayEmpty value={selectedClientMachine} onChange={(event) => setSelectedClientMachine(() => event?.target?.value)} sx={{ width: '250px' }}>
                        {
                          clientMachines.map((machine) => <MenuItem key={machine?.clientguid} value={machine?.clientguid}>{machine?.clientdesc}</MenuItem>)
                        }
                      </Select>
                    </Box>
                  )
                }

                <SdInput
                  label="Config Name"
                  placeholder="Enter desired name of the configuration to create"
                  id="configName"
                  data-testid="fsConfigName"
                  name="configName"
                  variant="outlined"
                  error={Boolean(formik.touched.configName && formik.errors.configName)}
                  helperText={formik.touched.configName && formik.errors.configName}
                  onChange={formik.handleChange}
                  value={formik.values.configName}
                  disabled={Boolean(editData?.configName)}
                />
              </Grid>

              <Grid item xs={4} md={4} sx={{ display: 'flex', alignItems: 'end' }}>
                <FormControlLabel
                  label="Base mount includes configuration name"
                  control={(<Checkbox data-testid="fsIncludeConfigName" name="includeConfigName" onChange={formik.handleChange} checked={formik.values.includeConfigName} />)}
                  disabled={Boolean(editData?.configName)}
                  sx={{ fontWeight: '300' }}
                />
              </Grid>

              <Grid item xs={4} md={4}>
                <SdSelect
                  label="Connection"
                  id="connectionType"
                  data-testid="fsConnectionType"
                  name="connectionType"
                  variant="outlined"
                  // placeholder="Select connection"
                  error={Boolean(formik.touched.connectionType?.name && (formik.errors.connectionType?.name || !formik.values.connectionType?.name))}
                  helperText={formik.touched.connectionType?.name && (formik.errors.connectionType?.name || (!formik.values.connectionType?.name ? 'This field is required' : ''))}
                  // onChange={(e) => { formik.setFieldValue('connectionType', { ...connectionTypes.find((connection) => connection.name === e.target.value) }); formik.setFieldValue('connectionName', e.target.value); }}
                  onChange={(e) => { formik.setFieldValue('connectionType', { ...connectionTypes.find((connection) => connection.name === e.target.value) }); }}
                  value={formik.values.connectionType?.name !== '' ? formik.values.connectionType.name : '{}'}
                  disabled={Boolean(editData?.configName)}
                >
                  <MenuItem disabled value="{}">Select Connection</MenuItem>
                  {
                    connectionTypes.map((connection, index) => {
                      const { name } = connection;
                      return (
<MenuItem data-testid={`fsConnectionType${index}`} key={`connection-${name}-${index.toString()}-key`} value={name}>
  <Box display="flex" alignItems="center" gap={2}>
{connectionIcons[connection?.name]}
{name}
  </Box>
</MenuItem>
                      );
                    })
                  }
                </SdSelect>
              </Grid>

              <Grid item xs={4} md={4}>
                <SdInput
                  label="Port No."
                  placeholder="Enter port number of the server to connect to"
                  id="portNo"
                  data-testid="fsPortNo"
                  name="portNo"
                  // type="number"
                  variant="outlined"
                  error={Boolean(formik.touched.portNo && formik.errors.portNo)}
                  helperText={formik.touched.portNo && formik.errors.portNo}
                  onChange={formik.handleChange}
                  value={formik.values.portNo}
                />
              </Grid>

              <Grid item xs={4} md={4}>
                <SdInput
                  label="Username"
                  placeholder="Enter username required to connect to the server."
                  id="username"
                  data-testid="fsUsername"
                  name="username"
                  variant="outlined"
                  error={Boolean(formik.touched.username && formik.errors.username)}
                  helperText={formik.touched.username && formik.errors.username}
                  onChange={formik.handleChange}
                  value={formik.values.username}
                />
              </Grid>

              <Grid item xs={4} md={4}>

                <SdInput
                  label="Base Mount"
                  placeholder="Enter base path"
                  id="basePath"
                  data-testid="fsBasePath"
                  name="basePath"
                  variant="outlined"
                  error={Boolean(formik.touched.basePath && formik.errors.basePath)}
                  helperText={formik.touched.basePath && formik.errors.basePath}
                  onChange={formik.handleChange}
                  value={formik.values.basePath}
                  disabled={Boolean(editData?.configName)}
                />
              </Grid>

              <Grid item xs={4} md={4}>

                <SdInput
                  label="Hostname"
                  placeholder="Enter hostname or IP address"
                  id="hostName"
                  data-testid="fsHostName"
                  name="hostName"
                  variant="outlined"
                  error={Boolean(formik.touched.hostName && formik.errors.hostName)}
                  helperText={formik.touched.hostName && formik.errors.hostName}
                  onChange={formik.handleChange}
                  value={formik.values.hostName}
                />
              </Grid>

              <Grid item xs={4} md={4}>
                <SdInput
                  type={!passwordVisible ? 'password' : 'text'}
                  label="Password"
                  placeholder="Set a password required to connect to the server"
                  id="password"
                  data-testid="fsPassword"
                  name="password"
                  variant="outlined"
                  error={Boolean(formik.touched.password && formik.errors.password)}
                  helperText={formik.touched.password && formik.errors.password}
                  onChange={formik.handleChange}
                  value={formik.values.password}
                  InputProps={{
                    endAdornment:
                      <InputAdornment position="end">
                        <IconButton data-testid="fsPwdVisibility" onClick={() => setPasswordVisible(!passwordVisible)}>
                          {
                            passwordVisible ? <VisibilityIcon color="disabled" /> : <VisibilityOffIcon color="disabled" />
                          }
                        </IconButton>
                      </InputAdornment>
                  }}
                />
              </Grid>
              {
                formik.values.connectionType.name === 'Avid Nexis' && (
                  <>
                    <Grid item xs={4} md={4}>
                      <SdInput
                        label="Admin Username"
                        placeholder="Enter username required to connect to the server."
                        id="adminUsername"
                        data-testid="fsAdminUsername"
                        name="adminUsername"
                        variant="outlined"
                        error={Boolean(formik.touched.adminUsername && formik.errors.adminUsername)}
                        helperText={formik.touched.adminUsername && formik.errors.adminUsername}
                        onChange={formik.handleChange}
                        value={formik.values.adminUsername}
                      />
                    </Grid>
                    <Grid item xs={4} md={4}>
                      <SdInput
                        type={!adminPasswordVisible ? 'password' : 'text'}
                        label="Admin Password"
                        placeholder="Set a password required to connect to the server"
                        id="adminPassword"
                        data-testid="fsAdminPassword"
                        name="adminPassword"
                        variant="outlined"
                        error={Boolean(formik.touched.adminPassword && formik.errors.adminPassword)}
                        helperText={formik.touched.adminPassword && formik.errors.adminPassword}
                        onChange={formik.handleChange}
                        value={formik.values.adminPassword}
                        InputProps={{
                          endAdornment:
                            <InputAdornment position="end">
                              <IconButton data-testid="fsAdminPwdVisibility" onClick={() => setAdminPasswordVisible(!adminPasswordVisible)}>
                                {
                                  adminPasswordVisible ? <VisibilityIcon color="disabled" /> : <VisibilityOffIcon color="disabled" />
                                }
                              </IconButton>
                            </InputAdornment>
                        }}
                      />
                    </Grid>
                  </>
                )
              }

            </Grid>

            <Divider sx={{ width: '100%', pt: '24px', mb: '20px' }} />

            {/* {
              formik.values?.connectionType?.allowDirect && (
                <>
                  <RadioGroup
                    name="type"
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    value={formik.values.type}
                  >
                    <Grid container spacing={0}>
                      <Grid item xs={12} md={12}>
                        <FormControlLabel label="Mount Available Volumes" sx={{ fontWeight: '300' }} value="Volume" control={(<Radio data-testid="fsMountVolumes" />)} />
                      </Grid>
                      <Grid item xs={12} md={12}>
                        <FormControlLabel label="Mount Remote Path" sx={{ fontWeight: '300' }} value="Direct" control={(<Radio data-testid="fsMountPath" />)} />
                      </Grid>
                    </Grid>
                  </RadioGroup>

                  {
                    (formik.values.type === 'Direct') && (
                      <Grid container spacing={3} sx={{ pt: '12px' }}>
                        <Grid item xs={9} md={9}>
                          <SdInput
                            placeholder="Enter the remote path here"
                            id="directPath"
                            data-testid="fsDirectPath"
                            name="directPath"
                            variant="outlined"
                            error={Boolean(formik.touched.directPath && formik.errors.directPath)}
                            helperText={formik.touched.directPath && formik.errors.directPath}
                            onChange={formik.handleChange}
                            value={formik.values.directPath}
                          />
                        </Grid>
                        <Grid item xs={3} md={3}>
                          <FormControlLabel
                            label="Mount subdirectories" sx={{ fontWeight: '300' }} control={(
                              <Checkbox
                                data-testid="fsAllowDirect"
                                name="allowDirect"
                                onChange={formik.handleChange}
                                checked={formik.values.allowDirect}
                              />
                            )}
                          />
                        </Grid>
                      </Grid>
                    )
                  }

                  <Divider sx={{ width: '100%', pt: '22px', mb: '20px' }} />
                </>
              )
            } */}
             <Grid container spacing={0}>
              <Grid item xs={8} md={8}>
                <FormControlLabel
                  label="Set access mode of configuration to READ-ONLY mode" sx={{ fontWeight: '300' }}
                  control={(<Checkbox data-testid="fsIsReadOnly" name="isReadOnly" onChange={formik.handleChange} checked={formik.values.isReadOnly} />)}
                />
              </Grid>

              <Grid item xs={4} md={4} sx={{ display: 'flex', justifyContent: 'end' }}>
                <FormControlLabel label="Reload every:" sx={{ fontWeight: '300' }} control={(<Checkbox data-testid="fsIsReload" name="isReload" onChange={formik.handleChange} checked={formik.values.isReload} />)} />

                <SdSelect
                  id="refreshRate"
                  data-testid="fsRefreshRate"
                  name="refreshRate"
                  variant="outlined"
                  size="small"
                  error={Boolean(formik.touched.refreshRate && formik.errors.refreshRate)}
                  helperText={formik.touched.refreshRate && formik.errors.refreshRate}
                  onChange={formik.handleChange}
                  value={formik.values.refreshRate}
                  disabled={!formik.values.isReload}
                  sx={{ width: '140px' }}
                >
                  <MenuItem disabled value={0}>Refresh Rate</MenuItem>
                  <MenuItem data-testid="5m" value={300}>5 minutes</MenuItem>
                  <MenuItem data-testid="10m" value={600}>10 minutes</MenuItem>
                  <MenuItem data-testid="15m" value={900}>15 minutes</MenuItem>
                  <MenuItem data-testid="30m" value={1800}>30 minutes</MenuItem>
                  <MenuItem data-testid="45m" value={2700}>45 minutes</MenuItem>
                  <MenuItem data-testid="1h" value={3600}>1 hour</MenuItem>
                  <MenuItem data-testid="2h" value={7200}>2 hours</MenuItem>
                  <MenuItem data-testid="3h" value={10800}>3 hours</MenuItem>
                  <MenuItem data-testid="4h" value={14400}>4 hours</MenuItem>
                </SdSelect>
              </Grid>
             </Grid>

             <Divider sx={{ width: '100%', pt: '20px', mb: '20px' }} />

            <Grid container spacing={3}>
              <Grid item xs={6} md={6}>
                <Card sx={{ width: '100%' }}>
                  <CardHeader
                    sx={{ backgroundColor: darkPrimary.dark, color: 'white' }}
                    action={(
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Tooltip title="Add" arrow>
                          <IconButton data-testid="fsAddShares" size="small" onClick={() => setIsOpenAddSharesDialog(() => true)} disabled={formik.values.sharesFilter === 'NONE'}>
                            <AddCircleOutline />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Remove" arrow>
                          <Box>
                            <IconButton data-testid="fsRemoveShares" size="small" disabled={selectedShares?.length === 0} onClick={() => handlerRemoveShares()}>
                              <RemoveCircleOutline />
                            </IconButton>
                          </Box>
                        </Tooltip>

                        <Tooltip title="Delete" arrow>
                          <Box>
                            <IconButton data-testid="fsDeleteShares" size="small" disabled={!formik.values.shareList || formik.values.shareList?.length === 0} onClick={() => handlerDeleteShares()}>
                              <DeleteOutline />
                            </IconButton>
                          </Box>
                        </Tooltip>
                      </Box>
                    )}
                    title="Shares"
                  />
                  <CardContent sx={{ height: '100%', p: 0, '&:last-child': { p: 0 } }}>
                    <Box sx={{ p: '8px 16px', width: '100%', flexBasis: '100%' }}>
                      <SdSelect
                        id="sharesFilter"
                        data-testid="fsSharesFilter"
                        name="sharesFilter"
                        variant="outlined"
                        size="small"
                        error={Boolean(formik.touched.sharesFilter && formik.errors.sharesFilter)}
                        helperText={formik.touched.sharesFilter && formik.errors.sharesFilter}
                        onChange={formik.handleChange}
                        value={formik.values.sharesFilter}
                      >
                        <MenuItem data-testid="none" value="NONE">No Filter</MenuItem>
                        <MenuItem data-testid="include" value="INCLUDE">Include only those selected below</MenuItem>
                        {
                          (formik.values?.connectionType?.includeOnly === false) && (
                            <MenuItem data-testid="exclude" value="EXCLUDE">Include all EXCEPT the ones selected below</MenuItem>
                          )
                        }
                      </SdSelect>
                    </Box>

                    <Box sx={{ height: '200px', maxHeight: '200px' }}>
                      <SdTable
                        dataTestId="fsSharesTable"
                        columns={fsSharesColumns}
                        columnVisibilityModel={{
                          __check__: false
                        }}
                        rows={formik.values.sharesFilter !== 'NONE' ? formik.values.shareList : []}
                        rowUniqFieldName="name"
                        density="compact"
                        hideFooter
                        pagination={false}
                        borderRadius="0px"
                        autoHeight={false}
                        rowSelectionModel={selectedShares}
                        onRowSelectionModelChange={(selected) => {
                          setSelectedShares(() => selected);
                        }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} md={6}>
                <Card sx={{ width: '100%' }}>
                  <CardHeader
                    sx={{ backgroundColor: darkPrimary.dark, color: 'white' }}
                    action={(
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Tooltip title="Add" arrow>
                          <IconButton data-testid="fsAddParams" size="small" onClick={() => setIsOpenAddParametersDialog(() => true)}>
                            <AddCircleOutline />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Remove" arrow>
                          <Box>
                            <IconButton data-testid="fsRemoveParams" size="small" disabled={selectedParameters?.length === 0} onClick={() => handlerRemoveParameters()}>
                              <RemoveCircleOutline />
                            </IconButton>
                          </Box>
                        </Tooltip>

                        <Tooltip title="Delete" arrow>
                          <Box>
                            <IconButton data-testid="fsDeleteParams" size="small" disabled={formik.values.paramsList?.length === 0} onClick={() => handlerDeleteParameters()}>
                              <DeleteOutline />
                            </IconButton>
                          </Box>
                        </Tooltip>
                      </Box>
                    )}
                    title="Parameters"
                  />
                  <CardContent sx={{ height: '100%', p: 0, '&:last-child': { p: 0 } }}>
                    <Box sx={{ height: '254px', maxHeight: '254px' }}>
                      <SdTable
                        dataTestId="fsParamsTable"
                        columns={fsParametersColumns}
                        columnVisibilityModel={{
                          __check__: false
                        }}
                        rows={formik.values.paramsList}
                        rowUniqFieldName="name"
                        density="compact"
                        hideFooter
                        pagination={false}
                        borderRadius="0px"
                        autoHeight={false}
                        rowSelectionModel={selectedParameters}
                        onRowSelectionModelChange={(selected) => {
                          setSelectedParameters(() => selected);
                        }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </form>
        </DialogContent>

        <DialogActions sx={{ position: 'sticky', bottom: 0, zIndex: 4, backgroundColor: 'black' }}>
          <Button data-testid="fsConfigCancel" size="small" variant="text" onClick={() => { handleClose(); setIsGuideOpen(false); localStorage.removeItem('guideSize'); handleToastClose(); }}>Cancel</Button>
          {/* <Button
            data-testid="fsConfigConfirm"
            size="small"
            type={checkReadonlyStatus('type') ? 'submit' : null}
            form={checkReadonlyStatus('form') ? 'add-edit-file-system-form' : null}
            onClick={checkReadonlyStatus('onClick') ? null : handleConfirmReadOnly}
            disabled={formik.isSubmitting}
          >
            {editData?.configName ? 'Update ' : 'Add '}
            Config
          </Button> */}

          <SdButtonGroup
            variant="contained"
            data-testid="fsConfigConfirm"
            size="small"
            type={checkReadonlyStatus('type') ? 'submit' : null}
            form={checkReadonlyStatus('form') ? 'add-edit-file-system-form' : null}
            onClick={checkReadonlyStatus('onClick') ? null : handleConfirmReadOnly}
            disabled={formik.isSubmitting}
            label={editData?.configName ? 'Update Config' : 'Add Config'}
            handleJsonClick={() => setShowJsonPayload(true)}
            sx={{ ml: 1 }}
          />
        </DialogActions>
        </Box>
        </Box>
        <Draggable handle="#draggableGuide" cancel={'[class*="MuiDialogContent-root"]'}>

          <Box sx={{ zIndex: 4, position: 'absolute', top: '20%' }}>
           {steps?.length && isGuideOpen
              && (
                  <SdPopper
                    open={steps?.length && isGuideOpen}
                    steps={steps || []}
                    placement="right-start"
                    target={modelRef?.current}
                    handleClose={() => { setIsGuideOpen(false); }}
                    showSteps
                    resetSteps={resetSteps}
                    isDraggable
                    handleToastOpen={handleToastOpen}
                    handleToastClose={handleToastClose}
                    parent="fileSystem"
                  />
              )}
          </Box>
        </Draggable>
      </Dialog>

      <ConfirmationDialog
        title="Warning"
        variant="warning"
        message="Changing the read-only option will disable your share until you re-enable it from the main panel. Do you want to continue?"
        open={handleOpenReadOnly} onCancel={handleCloseReadOnly} onConfirm={handleConfirmReadOnly}
        cancelText="No"
        confirmText="Yes"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
      />
      {
        isOpenAddSharesDialog && (
          <AddSharesDialog isOpen={isOpenAddSharesDialog} list={formik.values.shareList} handleClose={handleAddSharesDialogClose} />
        )
      }

      {
        isOpenAddParametersDialog && (
          <AddParametersDialog isOpen={isOpenAddParametersDialog} list={formik.values.paramsList} handleClose={handleAddParametersDialogClose} />
        )
      }

      {showJsonPyload && (
        <SdShowJsonDialog
          open={showJsonPyload}
          handleClose={() => setShowJsonPayload(false)}
          data={[{ jsonData: getPayload(),
            url: '/wildfly/autoMount/config',
            swaggerLink: '/wildfly/postWildflyAutomountConfig'
          }]}
          handleToastOpen={handleToastOpen}
        />
      )}

    </>

  );
};
