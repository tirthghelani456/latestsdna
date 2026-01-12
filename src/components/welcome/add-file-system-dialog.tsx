import {
  Dialog,
  DialogTitle,
  DialogContent,
  Grid,
  Box,
  Typography,
  TextField,
  FormControlLabel,
  Checkbox,
  Select,
  MenuItem,
  Divider,
  Radio,
  Card,
  CardHeader,
  IconButton,
  CardContent,
  DialogActions,
  Button,
  FormHelperText,
  RadioGroup,
  Tooltip,
  InputAdornment,
} from '@material-ui/core';
import { AddCircleOutline, RemoveCircleOutline, DeleteOutline } from '@material-ui/icons';
import { GridColDef } from '@mui/x-data-grid-pro';
import { useFormik } from 'formik';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StorageService } from 'src/api/storage-service';
import { darkPrimary } from 'src/colors';
import useToast from 'src/hooks/use-toast';
import { SdTable } from 'src/shared/components/sd-table';
import { CustomYup } from 'src/shared/utils/custom-yup';
import { SdUtils } from 'src/shared/utils/sd-utils';
import * as yup from 'yup';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { AddParametersDialog } from '../storage/file-system/add-parameters-dialog';
import { AddSharesDialog } from '../storage/file-system/add-shares-dialog';

const fsSharesColumns: GridColDef[] = [
  {
    field: 'name',
    headerName: 'Share Name',
    flex: 1,
  },
];

const fsParametersColumns: GridColDef[] = [
  {
    field: 'name',
    headerName: 'Name',
    flex: 1,
  },
  {
    field: 'value',
    headerName: 'Value',
    width: 80,
  },
];

interface IAddFileSystemDialog {
  isOpen?: boolean;
  handleClose?: (result?: any) => void;
  reloadData?: (result?: any) => void;
}

export const AddFileSystemDialog = (props: IAddFileSystemDialog) => {
  const { isOpen, handleClose, reloadData } = props;
  const [connectionTypes, setConnectionTypes] = useState([]);
  const [selectedClientMachine, setSelectedClientMachine] = useState('');
  const [isOpenAddSharesDialog, setIsOpenAddSharesDialog] = useState(false);
  const [isOpenAddParametersDialog, setIsOpenAddParametersDialog] = useState(false);
  const [fileNames, setFileNames] = useState([]);
  const [passwordVisible, setPasswordVisible] = useState(false);

  const [selectedShares, setSelectedShares] = useState([]);
  const [selectedParameters, setSelectedParameters] = useState([]);
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [clientMachines, setClientMachines] = useState([]);

  const navigate = useNavigate();
  const formik = useFormik({
    initialValues: {
      configName: '',
      includeConfigName: false,
      connectionType: {
        name: '',
        allowDirect: false,
        basePath: '',
        params: '',
        defaultExcludeList: '',
        defaultIncludeList: '',
        defaultFilter: '',
      },
      basePath: '',
      hostName: '',
      portNo: '',
      username: '',
      password: '',
      allowDirect: false,
      directPath: '',
      isReadOnly: true,
      isReload: false,
      refreshRate: 0,
      sharesFilter: 'NONE',
      shareList: [],
      paramsList: [],
      type: 'Volume',
      medium: 'DISK',
      submit: null,
    },
    validationSchema: yup.object().shape({
      configName: CustomYup.stringReq.lowercase().notOneOf([...fileNames], 'Name already exist.'),
      includeConfigName: CustomYup.boolean,
      connectionType: CustomYup.objectReq,
      basePath: CustomYup.stringReq,
      hostName: CustomYup.stringReq,
      portNo: CustomYup.string,
      username: CustomYup.stringReq,
      password: CustomYup.stringReq,
      allowDirect: CustomYup.boolean,
      directPath: CustomYup.string,
      isReadOnly: CustomYup.boolean,
      isReload: CustomYup.boolean,
      refreshRate: CustomYup.number,
      sharesFilter: CustomYup.string,
      shareList: CustomYup.array,
      paramsList: CustomYup.array,
      type: CustomYup.string,
      medium: CustomYup.string,
    }),
    enableReinitialize: true,
    onSubmit: async (values, helpers) => {
      try {
        const reqBody = { ...values } as any;
        delete reqBody.isReload;
        delete reqBody.submit;
        reqBody.connectionType = reqBody?.connectionType?.name || '';
        reqBody.portNo = reqBody.portNo.toString();
        reqBody.paramsList = SdUtils.arrObjToStr(reqBody?.paramsList) || '';
        reqBody.shareList = SdUtils.arrObjToStr(reqBody?.shareList) || '';

        reqBody.clientMachine = selectedClientMachine;

        const resBody = await StorageService.addFileSystemConfig(reqBody);
        reloadData();
        if (resBody.statusCode === 400) {
          handleToastOpen({
            status: false,
            message: resBody?.message,
          });
        } else {
          formik.resetForm();
          helpers.setStatus({ success: true });
          helpers.setSubmitting(false);
          // handleClose(resBody);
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
    },
  });

  useEffect(() => {
    (async () => {
      try {
        const result = await StorageService.getFileSystems(selectedClientMachine);
        setFileNames(result.map((itm) => itm.name.toLowerCase()));
      } catch (err) {
        console.error(err);
      }
    })();
  }, [selectedClientMachine]);

  const getFileSystemConnectionTypes = useCallback(async () => {
    if (selectedClientMachine) {
      const result = await StorageService.getFileSystemConnectionTypes(selectedClientMachine);
      setConnectionTypes(() => result);
    }
  }, [selectedClientMachine]);

  useEffect(() => {
    getFileSystemConnectionTypes();

    return () => {
      setConnectionTypes(() => []);
    };
  }, [selectedClientMachine]);

  useEffect(() => {
    const {
      basePath,
      params,
      defaultFilter = 'NONE',
      defaultExcludeList,
      defaultIncludeList,
    } = formik.values.connectionType;
    formik.setFieldValue('basePath', basePath);
    formik.setFieldValue(
      'shareList',
      ['EXCLUDE', 'INCLUDE'].includes(defaultFilter)
        ? SdUtils.strToArrOfObjSingleKey(
          defaultFilter === 'EXCLUDE' ? defaultExcludeList : defaultIncludeList,
          ',',
          'name'
        )
        : []
    );
    formik.setFieldValue('paramsList', SdUtils.strToArrObj(params, ['name', 'value']) || []);
    formik.setFieldValue('sharesFilter', defaultFilter || 'NONE');
  }, [formik.values.connectionType]);

  const handleAddSharesDialogClose = (res?: any) => {
    setIsOpenAddSharesDialog(() => false);
    if (res?.length > 0) {
      formik.setFieldValue('shareList', [...formik.values.shareList, ...res]);
    }
  };

  const handlerRemoveShares = () => {
    const shareList = [...formik.values.shareList].filter(
      (value: any) => !selectedShares.includes(value?.name)
    );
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
    const paramsList = [...formik.values.paramsList].filter(
      (value: any) => !selectedParameters.includes(value?.name)
    );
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
    getClientMachine();

    return () => {
      setClientMachines(() => []);
    };
  }, []);

  return (
    <>
      <Toast />
      <Dialog
        PaperProps={{ sx: { width: '1200px' } }}
        maxWidth="xl"
        open={isOpen}
        onClose={handleClose}
      >
        <DialogTitle>Network Mount Configuration Settings</DialogTitle>
        <DialogContent>
          <form id="add-edit-file-system-form" onSubmit={formik.handleSubmit}>
            {formik.errors.submit && <FormHelperText error>{formik.errors.submit}</FormHelperText>}
            <Grid container spacing={2}>
              <Grid item xs={8} md={8}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'start',
                    marginBottom: '10px',
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{
                      minWidth: '100px',
                      fontWeight: '300',
                      p: '0px 0px 6px 0px',
                      lineHeight: 'normal',
                    }}
                    noWrap
                  >
                    Data Manager
                  </Typography>
                  <Select
                    size="small"
                    displayEmpty
                    value={selectedClientMachine}
                    onChange={(event) => setSelectedClientMachine(() => event?.target?.value)}
                    sx={{ width: '250px' }}
                  >
                    {clientMachines.map((machine) => (
                      <MenuItem key={machine?.clientguid} value={machine?.clientguid}>
                        {machine?.clientdesc}
                      </MenuItem>
                    ))}
                  </Select>
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'start' }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      minWidth: '100px',
                      fontWeight: '300',
                      p: '0px 0px 6px 0px',
                      lineHeight: 'normal',
                    }}
                    noWrap
                  >
                    Config Name
                  </Typography>
                  <TextField
                    autoFocus
                    fullWidth
                    type="text"
                    name="configName"
                    placeholder="Enter desired name of the configuration to create"
                    error={Boolean(formik.touched.configName && formik.errors.configName)}
                    helperText={formik.touched.configName && formik.errors.configName}
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    value={formik.values.configName}
                    // disabled={Boolean(editData?.configName)}
                  />
                </Box>
              </Grid>
              <Grid item xs={4} md={4} sx={{ display: 'flex', alignItems: 'end' }}>
                <FormControlLabel
                  label="Base mount includes configuration name"
                  control={(
                    <Checkbox
                      name="includeConfigName"
                      onChange={formik.handleChange}
                      checked={formik.values.includeConfigName}
                    />
                  )}
                  // disabled={Boolean(editData?.configName)}
                  sx={{ fontWeight: '300' }}
                />
              </Grid>

              <Grid item xs={4} md={4}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'start' }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      minWidth: '100px',
                      fontWeight: '300',
                      p: '0px 0px 6px 0px',
                      lineHeight: 'normal',
                    }}
                    noWrap
                  >
                    Connection
                  </Typography>
                  <TextField
                    select
                    fullWidth
                    name="connectionType"
                    placeholder="Select Connection"
                    error={Boolean(
                      formik.touched.connectionType
                        && (formik.errors.connectionType || !formik.values.connectionType?.name)
                    )}
                    helperText={
                      formik.touched.connectionType
                      && (formik.errors.connectionType
                        || (!formik.values.connectionType?.name ? 'This field is required' : ''))
                    }
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    value={
                      formik.values.connectionType?.name !== ''
                        ? formik.values.connectionType
                        : '{}'
                    }
                    // disabled={Boolean(editData?.configName)}
                  >
                    <MenuItem disabled value="{}">
                      Select Connection
                    </MenuItem>
                    {connectionTypes?.length > 0
                      && connectionTypes?.map((connection, index) => {
                        const { name } = connection;
                        return (
                          <MenuItem
                            key={`connection-${name}-${index.toString()}-key`}
                            value={connection}
                          >
                            {name}
                          </MenuItem>
                        );
                      })}
                  </TextField>
                </Box>
              </Grid>

              <Grid item xs={4} md={4}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'start' }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      minWidth: '100px',
                      fontWeight: '300',
                      p: '0px 0px 6px 0px',
                      lineHeight: 'normal',
                    }}
                    noWrap
                  >
                    Base Mount
                  </Typography>
                  <TextField
                    fullWidth
                    type="text"
                    name="basePath"
                    placeholder="Enter base path"
                    error={Boolean(formik.touched.basePath && formik.errors.basePath)}
                    helperText={formik.touched.basePath && formik.errors.basePath}
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    value={formik.values.basePath}
                    // disabled={Boolean(editData?.configName)}
                  />
                </Box>
              </Grid>

              <Grid item xs={4} md={4}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'start' }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      minWidth: '100px',
                      fontWeight: '300',
                      p: '0px 0px 6px 0px',
                      lineHeight: 'normal',
                    }}
                    noWrap
                  >
                    Hostname
                  </Typography>
                  <TextField
                    fullWidth
                    type="text"
                    name="hostName"
                    placeholder="Enter hostname or IP address"
                    error={Boolean(formik.touched.hostName && formik.errors.hostName)}
                    helperText={formik.touched.hostName && formik.errors.hostName}
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    value={formik.values.hostName}
                  />
                </Box>
              </Grid>
              <Grid item xs={4} md={4}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'start' }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      minWidth: '100px',
                      fontWeight: '300',
                      p: '0px 0px 6px 0px',
                      lineHeight: 'normal',
                    }}
                    noWrap
                  >
                    Port No. 1
                  </Typography>
                  <TextField
                    fullWidth
                    type="number"
                    name="portNo"
                    placeholder="Enter port number of the server to connect to"
                    error={Boolean(formik.touched.portNo && formik.errors.portNo)}
                    helperText={formik.touched.portNo && formik.errors.portNo}
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    value={formik.values.portNo}
                  />
                </Box>
              </Grid>

              <Grid item xs={4} md={4}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'start' }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      minWidth: '100px',
                      fontWeight: '300',
                      p: '0px 0px 6px 0px',
                      lineHeight: 'normal',
                    }}
                    noWrap
                  >
                    Username
                  </Typography>
                  <TextField
                    fullWidth
                    type="text"
                    name="username"
                    placeholder="Enter username required to connect to the server."
                    error={Boolean(formik.touched.username && formik.errors.username)}
                    helperText={formik.touched.username && formik.errors.username}
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    value={formik.values.username}
                  />
                </Box>
              </Grid>
              <Grid item xs={4} md={4}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'start' }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      minWidth: '100px',
                      fontWeight: '300',
                      p: '0px 0px 6px 0px',
                      lineHeight: 'normal',
                    }}
                    noWrap
                  >
                    Password
                  </Typography>
                  <TextField
                    fullWidth
                    type="password"
                    name="password"
                    placeholder="Set a password required to connect to the server"
                    error={Boolean(formik.touched.password && formik.errors.password)}
                    helperText={formik.touched.password && formik.errors.password}
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    value={formik.values.password}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setPasswordVisible(!passwordVisible)}>
                            {passwordVisible ? (
                              <VisibilityIcon color="disabled" />
                            ) : (
                              <VisibilityOffIcon color="disabled" />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>
              </Grid>
            </Grid>

            <Divider sx={{ width: '100%', pt: '24px', mb: '20px' }} />

            {formik.values?.connectionType?.allowDirect && (
              <>
                <RadioGroup
                  name="type"
                  onBlur={formik.handleBlur}
                  onChange={formik.handleChange}
                  value={formik.values.type}
                >
                  <Grid container spacing={0}>
                    <Grid item xs={12} md={12}>
                      <FormControlLabel
                        label="Mount Available Volumes"
                        sx={{ fontWeight: '300' }}
                        value="Volume"
                        control={<Radio />}
                      />
                    </Grid>
                    <Grid item xs={12} md={12}>
                      <FormControlLabel
                        label="Mount Remote Path"
                        sx={{ fontWeight: '300' }}
                        value="Direct"
                        control={<Radio />}
                      />
                    </Grid>
                  </Grid>
                </RadioGroup>

                {formik.values.type === 'Direct' && (
                  <Grid container spacing={3} sx={{ pt: '12px' }}>
                    <Grid item xs={9} md={9}>
                      <TextField
                        fullWidth
                        type="text"
                        name="directPath"
                        placeholder="Enter the remote path here"
                        error={Boolean(formik.touched.directPath && formik.errors.directPath)}
                        helperText={formik.touched.directPath && formik.errors.directPath}
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.directPath}
                      />
                    </Grid>
                    <Grid item xs={3} md={3}>
                      <FormControlLabel
                        label="Mount subdirectories"
                        sx={{ fontWeight: '300' }}
                        control={(
                          <Checkbox
                            name="allowDirect"
                            onChange={formik.handleChange}
                            checked={formik.values.allowDirect}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                )}

                <Divider sx={{ width: '100%', pt: '22px', mb: '20px' }} />
              </>
            )}

            <Grid container spacing={0}>
              <Grid item xs={8} md={8}>
                <FormControlLabel
                  label="Set access mode of configuration to READ-ONLY mode"
                  sx={{ fontWeight: '300' }}
                  control={(
                    <Checkbox
                      name="isReadOnly"
                      onChange={formik.handleChange}
                      checked={formik.values.isReadOnly}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={4} md={4} sx={{ display: 'flex', justifyContent: 'end' }}>
                <FormControlLabel
                  label="Reload every:"
                  sx={{ fontWeight: '300' }}
                  control={(
                    <Checkbox
                      name="isReload"
                      onChange={formik.handleChange}
                      checked={formik.values.isReload}
                    />
                  )}
                />
                <Select
                  size="small"
                  displayEmpty
                  fullWidth
                  name="refreshRate"
                  disabled={!formik.values.isReload}
                  error={Boolean(formik.touched.refreshRate && formik.errors.refreshRate)}
                  onBlur={formik.handleBlur}
                  onChange={formik.handleChange}
                  value={formik.values.refreshRate}
                  sx={{ width: '140px' }}
                >
                  <MenuItem disabled value={0}>
                    Refresh Rate
                  </MenuItem>
                  <MenuItem value={300}>5 minutes</MenuItem>
                  <MenuItem value={600}>10 minutes</MenuItem>
                  <MenuItem value={900}>15 minutes</MenuItem>
                  <MenuItem value={1800}>30 minutes</MenuItem>
                  <MenuItem value={2700}>45 minutes</MenuItem>
                  <MenuItem value={3600}>1 hour</MenuItem>
                  <MenuItem value={7200}>2 hours</MenuItem>
                  <MenuItem value={10800}>3 hours</MenuItem>
                  <MenuItem value={14400}>4 hours</MenuItem>
                </Select>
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
                          <IconButton
                            size="small"
                            onClick={() => setIsOpenAddSharesDialog(() => true)}
                          >
                            <AddCircleOutline />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Remove" arrow>
                          <Box>
                            <IconButton
                              size="small"
                              disabled={selectedShares?.length === 0}
                              onClick={() => handlerRemoveShares()}
                            >
                              <RemoveCircleOutline />
                            </IconButton>
                          </Box>
                        </Tooltip>

                        <Tooltip title="Delete" arrow>
                          <Box>
                            <IconButton
                              size="small"
                              disabled={formik.values.shareList?.length === 0}
                              onClick={() => handlerDeleteShares()}
                            >
                              <DeleteOutline />
                            </IconButton>
                          </Box>
                        </Tooltip>
                      </Box>
                    )}
                    title="Shares"
                  />
                  <CardContent sx={{ height: '100%', p: 0, '&:last-child': { p: 0 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', p: '8px 16px' }}>
                      <Select
                        size="small"
                        displayEmpty
                        fullWidth
                        name="sharesFilter"
                        error={Boolean(formik.touched.sharesFilter && formik.errors.sharesFilter)}
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.sharesFilter}
                      >
                        <MenuItem value="NONE">No Filter</MenuItem>
                        <MenuItem value="INCLUDE">Include only those selected below</MenuItem>
                        <MenuItem value="EXCLUDE">
                          Include all EXCEPT the ones selected below
                        </MenuItem>
                      </Select>
                    </Box>

                    <Box sx={{ height: '200px', maxHeight: '200px' }}>
                      <SdTable
                        columns={fsSharesColumns}
                        columnVisibilityModel={{
                          __check__: false,
                        }}
                        rows={formik.values.shareList}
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
                          <IconButton
                            size="small"
                            onClick={() => setIsOpenAddParametersDialog(() => true)}
                          >
                            <AddCircleOutline />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Remove" arrow>
                          <Box>
                            <IconButton
                              size="small"
                              disabled={selectedParameters?.length === 0}
                              onClick={() => handlerRemoveParameters()}
                            >
                              <RemoveCircleOutline />
                            </IconButton>
                          </Box>
                        </Tooltip>

                        <Tooltip title="Delete" arrow>
                          <Box>
                            <IconButton
                              size="small"
                              disabled={formik.values.paramsList?.length === 0}
                              onClick={() => handlerDeleteParameters()}
                            >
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
                        columns={fsParametersColumns}
                        columnVisibilityModel={{
                          __check__: false,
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

        <DialogActions>
          <Button size="small" variant="text" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            size="small"
            type="submit"
            form="add-edit-file-system-form"
            disabled={formik.isSubmitting}
          >
            Add Config
          </Button>
        </DialogActions>
      </Dialog>

      {isOpenAddSharesDialog && (
        <AddSharesDialog
          isOpen={isOpenAddSharesDialog}
          list={formik.values.shareList}
          handleClose={handleAddSharesDialogClose}
        />
      )}

      {isOpenAddParametersDialog && (
        <AddParametersDialog
          isOpen={isOpenAddParametersDialog}
          list={formik?.values?.paramsList}
          handleClose={handleAddParametersDialogClose}
        />
      )}
    </>
  );
};
