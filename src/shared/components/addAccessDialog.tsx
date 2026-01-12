/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from 'react';
import {
  Box,
  FormControl,
  FormControlLabel,
  FormGroup,
  Zoom,
  Typography,
  MenuItem,
  ListSubheader,
  Card,
  CardHeader,
  IconButton,
  Tooltip,
  Dialog,
  DialogContent,
  CardContent,
  List,
  ListItem,
  ListItemButton,
  DialogTitle,
  DialogActions,
  Button,
  CircularProgress,
  TextField,
} from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Grid, ListItemIcon, ListItemText, Radio, RadioGroup, Select } from '@mui/material';
import { projectApi } from 'src/api/project';
import moment from 'moment';
import { StorageService } from 'src/api/storage-service';
import PersonIcon from '@mui/icons-material/Person';
import GroupsIcon from '@mui/icons-material/Groups';
import { AddCircleOutline, DeleteOutline, Folder, Refresh, RemoveCircleOutline } from '@material-ui/icons';
import { FolderSelect } from 'src/components/misc/folder-select';
import { ResourceUnavailable } from 'src/components/resource-unavailable';
import { darkPrimary } from 'src/colors';
import { Resizable } from 're-resizable';
import CloseIcon from '@mui/icons-material/Close';
import { DateField } from 'src/components/date-field';
import { StatusBadge } from 'src/components/status-badge';
import { AddAccessIcon } from 'src/icons/addAccessIcon';
import { EditAccessIcon } from 'src/icons/editAccessIcon';
import { AutocompleteField } from 'src/components/autocomplete-field';
import DraggableBrowser from '../utils/dragabbleBrowser';
import { CustomYup } from '../utils/custom-yup';
import { SdSelect } from './sd-select';

function TransitionZoom(props) {
  return <Zoom timeout="1" {...props} />;
}

export const AddAccessDialog = ({ open = false, setAddDialog, configType = 'File System', addNewAccess, editData, existNames = [], handleToastOpen, updateAccess, userGroups, dataManagers, accessRecords = [], configList = [] }) => {
  // const [configList, setConfigList] = useState([]);
  const [bucketList, setBucketList] = useState([]);
  const [openBrowseDialog, setOpenBrowseDialog] = useState(false);
  // const [paths, setPaths] = useState(editData.paths || []);
  // const [width, setWidth] = useState(1050);
  // const [height, setHeight] = useState(625);
  const [selectedFolders, setSelectedFolders] = useState([]);
  const [foldersPath, setFoldersPath] = useState('');
  const [isSubmitting, setSubmitting] = useState(false);

  const { values, handleChange, touched, handleBlur, handleSubmit, errors, setFieldValue, resetForm } = useFormik({
    initialValues: {
      name: editData?.name || '',
      usersGroups: editData?.usersGroups || userGroups?.users[0]?.name || userGroups?.groups[0]?.name || '',
      dataManager: editData?.dataManager || '',
      remoteConfig: editData?.remoteConfig || '',
      remoteBucket: editData?.remoteBucket || [],
      paths: editData.paths || [],
      expiration: editData?.expiration || '',
    },
    validationSchema: Yup.object().shape({
      name: CustomYup.stringReq,
      dataManager: CustomYup.stringReq,
      paths: configType === 'File System' ? CustomYup.arrayReq.nullable() : CustomYup.array.nullable(),
      remoteConfig: configType === 'Remote' ? CustomYup.stringReq : CustomYup.string,
      remoteBucket: CustomYup.array.nullable()
    }),
    enableReinitialize: true,
    onSubmit: async () => {
      const payload = {
        configType: configType === 'File System' ? 'fileSystem' : 'remote',
        name: values.name,
        usersGroups: values.usersGroups,
        dataManager: values.dataManager,
        expiration: values.expiration,
        paths: values.paths.map((e) => e.name),
        enabled: true,
        ...(configType === 'Remote' && { remoteConfig: values.remoteConfig }),
        ...(configType === 'Remote' && { remoteBucket: values.remoteBucket }),
      };
      !payload.expiration && delete payload.expiration;
      // !payload.remoteBucket && delete payload.remoteBucket;

      const selectedRemoteConfig = configList.find((e) => e.name === values?.remoteConfig);
      const prevRemoteConfig = configList.find((e) => e.name === editData?.remoteConfig);
      setSubmitting(true);
      try {
        if (editData.name) {
          if (configType === 'Remote') {
            if (editData?.remoteConfig === values?.remoteConfig) {
              const result = await StorageService.loadSelectedConfig(values?.remoteConfig, selectedRemoteConfig?.id, '');
              await StorageService.updateConfig('edit', values.remoteConfig, result?.remotConfig, selectedRemoteConfig?.id, selectedRemoteConfig?.userids?.replace(editData?.usersGroups, values.usersGroups));
            } else {
              const prevResult = await StorageService.loadSelectedConfig(editData?.remoteConfig, prevRemoteConfig?.id, '');
              await StorageService.updateConfig('edit', editData.remoteConfig, prevResult?.remotConfig, prevRemoteConfig?.id, prevRemoteConfig?.userids?.replace(`${editData?.usersGroups},`, ''));
              const result = await StorageService.loadSelectedConfig(values?.remoteConfig, selectedRemoteConfig?.id, '');
              await StorageService.updateConfig('edit', values.remoteConfig, result?.remotConfig, selectedRemoteConfig?.id, selectedRemoteConfig?.userids?.includes(editData?.usersGroups) ? selectedRemoteConfig?.userids?.replace(editData?.usersGroups, values.usersGroups) : selectedRemoteConfig?.userids?.concat(values.usersGroups));
            }
          }
          updateAccess(editData._id, payload);
        } else {
          if (configType === 'Remote') {
            const result = await StorageService.loadSelectedConfig(values?.remoteConfig, selectedRemoteConfig?.id, '');
            await StorageService.updateConfig('edit', values.remoteConfig, result?.remotConfig, selectedRemoteConfig?.id, !selectedRemoteConfig?.userids?.includes(values.usersGroups) ? `${selectedRemoteConfig?.userids?.concat(values.usersGroups)},` : selectedRemoteConfig?.userids);
          }
          addNewAccess(payload);
        }
        setAddDialog(false);
      } catch (e) {
        console.error(e);
      } finally {
        setSubmitting(false);
      }
    }
  });

  useEffect(() => {
    // (async () => {
    //   try {
    //     const res = await projectApi.getUserGroups();
    //     const users = res.users.map((e) => ({ name: e.username, type: 'user' }));
    //     const groups = res.groups.map((e) => ({ name: e.groupname, type: 'group' }));
    //     setUserGroups({ groups, users });
    //     setFieldValue('usersGroups', users[0].name || groups[0].name || '');
    //   } catch (err) {
    //     console.log('error : ', err);
    //   }
    // })();

    // (async () => {
    //   try {
    //     const res = await StorageService.getClientMachine();
    //     setDataManagers([...res.map((e) => ({ clientdesc: e.clientdesc, clientguid: e.clientguid, isenabled: e?.isenabled, connected: e?.connected }))]);
    //     editData?.name ?? setFieldValue('dataManager', res[0].clientdesc);
    //   } catch (err) {
    //     handleToastOpen({
    //       status: false,
    //       message: err.data.message
    //     });
    //   }
    // })();
  }, []);

  useEffect(() => {
    if (configList?.length > 0 && values?.remoteConfig && !['avideod', 'filecatalyst', 'frameio', 'wan'].includes(configList?.find((e) => e?.name === values?.remoteConfig)?.provider)) {
      (async () => {
        setBucketList(null);
        try {
          const res = await projectApi.getCloudBuckets(dataManagers.find((e) => e.clientdesc === values.dataManager).clientguid, values.remoteConfig);
          setBucketList(res?.map((e) => e?.name));
        } catch (err) {
          console.error('error : ', err);
          setBucketList([]);
        }
      })();
    }
  }, [values.remoteConfig, values.dataManager, configList]);

  // const handleResize = (e, { size }) => {
  //   setWidth(size.width);
  //   setHeight(size.height);
  // };

  const addFolders = (folders) => {
    const currFolders = folders.map((e, i) => ({ id: i, name: e, isNew: true }));
    setFieldValue('paths', [...values?.paths, ...currFolders]);
    setOpenBrowseDialog(false);
  };

  const handleFolderSelection = (id) => {
    if (selectedFolders?.includes(id)) {
      setSelectedFolders(selectedFolders?.filter((e) => e !== id));
    } else {
      setSelectedFolders([...selectedFolders, id]);
    }
  };

  const handleRemoveSelected = () => {
    setFieldValue('paths', values?.paths?.filter((e) => !selectedFolders?.includes(e?.id)));
    setSelectedFolders([]);
  };

  const handleRemoveAll = () => {
    setFieldValue('paths', []);
    setSelectedFolders([]);
  };

  const handleColor = (item) => {
    let color = '';
    if (item?.connected === 'true') {
      color = 'rgba(39, 171, 110, 0.5)';
    } else if (item?.connected === 'false') {
      color = 'rgba(236, 76, 71, 0.5)';
    }
    return color;
  };

  useEffect(() => {
    if (values?.remoteConfig?.length && configList?.find((e) => e?.name === values?.remoteConfig)?.provider === 'wan') {
      (async () => {
        const configId = configList?.find((e) => e?.name === values?.remoteConfig)?.id;
        try {
          const defaultPath = await StorageService.loadSelectedConfig(values?.remoteConfig, configId, 'default_path');
          const userName = await StorageService.loadSelectedConfig(values?.remoteConfig, configId, 'username');
          const foldersIp = await StorageService.loadSelectedConfig(values?.remoteConfig, configId, 'ip_address');
          const foldersport = await StorageService.loadSelectedConfig(values?.remoteConfig, configId, 'port');
          const path = `${userName?.remotConfig?.username}@${foldersIp?.remotConfig?.ipAddress}:${foldersport?.remotConfig?.port}:${defaultPath?.remotConfig?.defaultPath}`;
          setFoldersPath(path);
        } catch (err) {
          console.error(err);
        }
      })();
    }
  }, [values?.remoteConfig]);

  const disableBrowseButton = () => {
    if (!values?.dataManager?.length) {
      return true;
    } if (configType === 'Remote' && !values?.remoteConfig) {
      return true;
    } if (configType === 'Remote' && values?.remoteConfig?.length && !['avideod', 'filecatalyst', 'frameio', 'wan'].includes(configList?.find((e) => e?.name === values?.remoteConfig)?.provider) && !values?.remoteBucket?.length) {
      return true;
    } if (configType === 'Remote' && values?.remoteConfig?.length && ['wan'].includes(configList?.find((e) => e?.name === values?.remoteConfig)?.provider) && !foldersPath?.length) {
      return true;
    } if (configType === 'Remote' && values?.remoteConfig?.length && ['blackpearl', 'diva', 'archiware'].includes(configList?.find((e) => e?.name === values?.remoteConfig)?.provider)) {
      return true;
    }
    return false;
  };

  useEffect(() => {
    if (values?.remoteConfig?.length && ['blackpearl', 'diva', 'archiware'].includes(configList?.find((e) => e?.name === values?.remoteConfig)?.provider) && values?.remoteBucket?.length) {
      setFieldValue('paths', [{ id: 0, name: `${values?.remoteConfig}:${values?.remoteBucket}/`, isNew: true }]);
    }
  }, [values?.remoteBucket, values?.remoteConfig]);

  return (
    <>
      <Dialog
        TransitionComponent={TransitionZoom}
        open={open} onClose={() => { setAddDialog(false); resetForm({}); }}
        PaperProps={{ sx: { width: '700px', maxWidth: '700px' } }}
      >
        <Box>
          <IconButton
            aria-label="close"
            onClick={() => { setAddDialog(false); resetForm({}); }}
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
        <DialogTitle sx={{ display: 'flex', alignContent: 'center', gap: '15px' }}>
          <Box display="flex" alignItems="center">
            {
              editData?.name ? <EditAccessIcon sx={{ marginTop: '5px', marginRight: '5px' }} /> : <AddAccessIcon sx={{ marginTop: '5px', marginRight: '5px' }} />
            }
            <Typography sx={{ fontSize: '18px' }}>
              {`${editData?.name ? 'Edit access settings' : `Add a ${configType.toLowerCase()} access control`}`}
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ width: '100%' }}>
          <FormGroup
            sx={{ display: 'flex', flexDirection: 'row', mt: '20px', rowGap: '20px' }}
          >
            {/* NAME */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                width: '100%',
              }}
            >
              <FormControlLabel
                label="Name"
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
                  <FormControl sx={{ flexGrow: 1, ml: '110px' }} variant="outlined">
                    <SdInput
                      name="name"
                      value={values.name}
                      placeholder="Enter a label"
                      variant="outlined"
                      onChange={handleChange}
                      size="small"
                      error={touched.name && !!errors.name}
                      helperText={touched.name && errors.name}
                    />
                  </FormControl>
                )}
              />
            </Box>

            {/* User Group */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                width: '100%',
              }}
            >
              <FormControlLabel
                label="User/Group"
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
                  <FormControl sx={{ flexGrow: 1, ml: '72px' }} variant="outlined">
                    <Select
                      size="small"
                      name="usersGroups"
                      value={values.usersGroups}
                      onChange={(e) => {
                        handleChange(e);
                        setFieldValue('remoteConfig', '');
                        setFieldValue('remoteBucket', []);
                        setBucketList([]);
                      }}
                      sx={{ width: '100%' }}
                    >
                      {(userGroups?.users?.length > 0) && (
                        <ListSubheader sx={{ opacity: 1, color: 'rgba(126, 127, 134, 0.85)', lineHeight: '30px' }}>
                          Users
                        </ListSubheader>
                      )}
                      {userGroups?.users?.map(({ name }, index) => (
                        <MenuItem key={name} value={name}>
                          <Box sx={{ fontWeight: 300, display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <PersonIcon />
                            <Typography sx={{ fontSize: '14px' }}>{name}</Typography>
                          </Box>
                        </MenuItem>
                      ))}

                      {(userGroups?.groups?.length > 0) && (
                        <ListSubheader sx={{ opacity: 1, color: 'rgba(126, 127, 134, 0.85)', lineHeight: '30px' }}>
                          Groups
                        </ListSubheader>
                      )}
                      {userGroups?.groups?.map(({ name }, index) => (
                        <MenuItem key={name} value={name}>
                          <Box sx={{ fontWeight: 300, display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <GroupsIcon />
                            <Typography sx={{ fontSize: '14px' }}>{name}</Typography>
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
            </Box>

            {/* Data Manager */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                width: '100%',
              }}
            >
              <FormControlLabel
                label="Data Manager"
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
                  <FormControl sx={{ flexGrow: 1, ml: '56px' }} variant="outlined">
                    <SdSelect
                      size="small"
                      name="dataManager"
                      value={values.dataManager}
                      placeholder="Please select DNAfabric owner"
                      onChange={(e) => {
                        const isConnected = dataManagers?.find((data) => data?.clientdesc === e?.target?.value)?.connected;
                        if (isConnected === 'true' && (configType === 'File System' && !accessRecords.some((item) => item.usersGroups === values.usersGroups && item.dataManager === e.target.value))) {
                          setFieldValue('dataManager', e?.target?.value);
                        }
                        if (isConnected === 'true' && configType === 'Remote') {
                          setFieldValue('dataManager', e?.target?.value);
                          setFieldValue('remoteBucket', []);
                        }
                      }}
                      sx={{ width: '100%', lineHeight: 1.5 }}
                      error={Boolean(touched.dataManager && !values?.dataManager?.length && errors.dataManager)}
                      helperText={touched.dataManager && !values?.dataManager?.length && errors.dataManager}
                    >
                      {dataManagers.map((e) => (
                        <MenuItem
                          key={e?.clientdesc} value={e?.clientdesc}
                          disabled={e?.connected === 'false'
                            || e?.isenabled === 'false'
                            || (configType === 'File System' && accessRecords.some((item) => item.usersGroups === values.usersGroups && item.dataManager === e.clientdesc))}
                        >
                          <Tooltip
                            disableInteractive placement="bottom-start" style={{ pointerEvents: 'auto' }}
                            title={e?.connected === 'false' ? 'Data Manager is not connected.' : configType === 'File System' && accessRecords.some((item) => item.usersGroups === values.usersGroups && item.dataManager === e.clientdesc) ? 'This data manager is already assigned to the selected user/group' : ''}
                          >
                            <Box sx={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                              <StatusBadge
                                color={handleColor(e)}
                                sx={{
                                  mr: 1.5
                                }}
                              />
                              {e?.clientdesc}
                            </Box>
                          </Tooltip>
                        </MenuItem>
                      ))}
                    </SdSelect>
                  </FormControl>
                )}
              />
            </Box>

            {/* Remote Config */}
            {
              configType === 'Remote' && (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    width: '100%',
                  }}
                >
                  <FormControlLabel
                    label="Remote Config"
                    labelPlacement="start"
                    sx={{
                      ml: 0,
                      whiteSpace: 'nowrap',
                      width: '100%',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexDirection: 'row-reverse',
                      color: !values.dataManager && 'gray'
                    }}
                    control={(
                      <FormControl sx={{ flexGrow: 1, ml: '52px' }} variant="outlined">
                        <AutocompleteField
                          placeholder="Select the remote config"
                          options={configList || []}
                          getOptionLabel={(option: any) => (option?.name ? option?.name : option)}
                          disabled={!values.dataManager}
                          isLoading={configList === null}
                          size="small"
                          name="remoteConfig"
                          value={values.remoteConfig}
                          onChange={(e, newValue: any) => {
                            const newName = newValue?.name || '';
                            setFieldValue('remoteConfig', newName);
                            setFieldValue('remoteBucket', []);
                            setBucketList([]);
                          }}
                          getOptionDisabled={(option: any) => accessRecords.some((item) => item.usersGroups === values.usersGroups && item.dataManager === values.dataManager && item.remoteConfig === option?.name)}
                          error={touched.remoteConfig && !values?.remoteConfig?.length && values.dataManager?.length > 0}
                          helperText={(touched.remoteConfig && !values?.remoteConfig?.length && values?.dataManager?.length > 0) ? 'This field is required' : ''}
                        />
                      </FormControl>
                    )}
                  />
                </Box>
              )
            }

            {/* Remote Bucket */}
            {
              configType === 'Remote' && (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    width: '100%',
                  }}
                >
                  <FormControlLabel
                    label="Remote Bucket"
                    labelPlacement="start"
                    sx={{
                      ml: 0,
                      whiteSpace: 'nowrap',
                      width: '100%',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexDirection: 'row-reverse',
                      color: !editData?.name && (!values.remoteConfig || (['avideod', 'filecatalyst', 'frameio', 'wan'].includes(configList.find((e) => e.name === values.remoteConfig).provider))) && 'gray'
                    }}
                    control={(
                      <FormControl sx={{ flexGrow: 1, ml: '52px' }} variant="outlined">
                        <AutocompleteField
                          multiple
                          renderTags={() => null}
                          placeholder="Select the remote bucket"
                          options={bucketList || []}
                          getOptionLabel={(option: any) => (option)}
                          disabled={!editData?.name && (!values.remoteConfig || (['avideod', 'filecatalyst', 'frameio', 'wan'].includes(configList.find((e) => e.name === values.remoteConfig).provider)))}
                          isLoading={bucketList === null}
                          size="small"
                          name="remoteBucket"
                          value={values.remoteBucket}
                          onChange={(e, newValue: any) => {
                            setFieldValue('remoteBucket', newValue);
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              variant="outlined"
                              InputProps={{
                                ...params.InputProps,
                                startAdornment: (
                                  <Typography sx={{ fontSize: '14px', fontWeight: 300, padding: '2.5px 4px 2.5px 6px' }}>
                                    {values?.remoteBucket?.length > 0 ? values?.remoteBucket?.join(', ') : ''}
                                  </Typography>
                                ),
                              }}
                            />
                          )}
                          // error={touched.remoteBucket && !values?.remoteBucket?.length && values.remoteConfig?.length > 0 && !['avideod', 'filecatalyst', 'frameio', 'wan'].includes(configList.find((e) => e.name === values.remoteConfig)?.provider)}
                          // helperText={(touched.remoteBucket && !values?.remoteBucket?.length && values.remoteConfig?.length > 0 && !['avideod', 'filecatalyst', 'frameio', 'wan'].includes(configList.find((e) => e.name === values.remoteConfig)?.provider)) ? 'This field is required' : ''}
                        />
                      </FormControl>
                    )}
                  />
                </Box>
              )
            }

            {/* Add Folders */}
            {configType === 'File System'
            && (
            <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  width: '100%',
                }}
              >
                <Box sx={{ width: '200px' }}>
                  <Typography fontSize="14px">Authorized Path(s)</Typography>
                </Box>
                <Card sx={{ border: '1px solid #43434B', height: '200px', width: '100%' }}>
                  <CardHeader
                    title="Selected Path"
                    sx={{ backgroundColor: darkPrimary.dark, color: 'white', position: 'sticky', top: 0, zIndex: 1 }}
                    action={(
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Tooltip title="Add" arrow>
                          <IconButton size="small" onClick={() => setOpenBrowseDialog(true)} disabled={disableBrowseButton()}>
                            <AddCircleOutline />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Remove" arrow>
                          <Box>
                            <IconButton size="small" onClick={() => handleRemoveSelected()}>
                              <RemoveCircleOutline />
                            </IconButton>
                          </Box>
                        </Tooltip>

                        <Tooltip title="Delete" arrow>
                          <Box>
                            <IconButton size="small" onClick={() => handleRemoveAll()}>
                              <DeleteOutline />
                            </IconButton>
                          </Box>
                        </Tooltip>
                      </Box>
                  )}
                  />
                  <CardContent sx={{ p: '0px', height: '100%', overflow: 'auto' }}>
                    {values?.paths?.length ? (
                      <List sx={{ padding: '0px' }}>
                        {values?.paths?.map((folder) => (
                          <ListItem disablePadding key={folder?.id} sx={{ backgroundColor: selectedFolders?.includes(folder?.id) && '#323669' }}>
                            <ListItemButton sx={{ py: 0 }} onClick={() => handleFolderSelection(folder?.id)}>
                              <ListItemIcon sx={{ minWidth: 'auto', mr: 1.5 }}>
                                <Folder fontSize="small" style={{ color: '#658FFE' }} />
                              </ListItemIcon>

                              <Typography variant="body2" sx={{ mb: '4px', mt: '4px' }}>{folder?.name}</Typography>
                            </ListItemButton>
                          </ListItem>
                        ))}
                      </List>
                    ) : (
                      <Box sx={{ height: 'calc(100% - 30px)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '14px', fontWeight: 400 }}>
                        No Folders Selected
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Box>
              {(touched?.paths && errors?.paths && !values?.paths?.length) && <Typography sx={{ fontSize: '12px', fontWeight: 400, lineHeight: 1.6, color: '#F44336', display: 'flex', justifyContent: 'flex-end' }}>{errors?.paths}</Typography>}
            </Box>
            )}

            {/* Expiration */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                width: '100%',
              }}
            >
              <FormControlLabel
                label="Expiration"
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
                  <FormControl sx={{ flexGrow: 1, ml: '84px' }} variant="outlined">
                    <DateField
                      mask="____-__-__"
                      fullWidth
                      format="yyyy-MM-dd"
                      onChange={(date) => setFieldValue('expiration', date.toISOString())}
                      value={values?.expiration}
                      disablePast
                    />
                  </FormControl>
                )}
              />
            </Box>

            {/* Access Type */}
            {/* <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                width: '100%',
              }}
            >
              <FormControlLabel
                label="Access Type"
                labelPlacement="start"
                sx={{
                  ml: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  alignItems: 'center',
                  flexDirection: 'row-reverse',
                }}
                control={(
                  <FormControl sx={{ flexGrow: 1, ml: '65px' }} variant="outlined">
                    <RadioGroup
                      name="accessType"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.accessType}
                    >
                      <Grid container direction="row" spacing={0}>
                        <Grid item xs={6} md={6}>
                          <FormControlLabel
                            label="Read Only" value="Read Only" sx={{ fontWeight: '300' }}
                            control={(<Radio />)}
                          />
                          <FormControlLabel
                            label="Read & Write" value="Read & Write" sx={{ fontWeight: '300' }}
                            control={(<Radio />)}
                          />
                        </Grid>
                      </Grid>
                    </RadioGroup>
                  </FormControl>
                )}
              />
            </Box> */}
          </FormGroup>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setAddDialog(false);
              resetForm({});
            }}
            variant="text"
          >
            Cancel
          </Button>
          <Button disabled={isSubmitting} startIcon={isSubmitting && <CircularProgress style={{ color: 'grey', height: '16px', width: '16px' }} />} onClick={() => handleSubmit()}>{`${editData?.name ? 'Update' : 'Add'} Access`}</Button>
        </DialogActions>
      </Dialog>
      {openBrowseDialog && (
      <FolderSelect
        open={openBrowseDialog}
        onClose={() => setOpenBrowseDialog(false)}
        onSubmit={(newFolders: string[]) => addFolders(newFolders)}
        jobOwner={values.usersGroups}
        sourceBrowse="source"
        clientMachine={dataManagers?.find((e) => e?.clientdesc === values.dataManager)?.clientguid}
        sourceConfig={configType === 'Remote' ? values.remoteConfig : ''}
        sourceBucket={configType === 'Remote' ? values.remoteBucket : ''}
        pathParts={[]}
        initialPathParts={[]}
        existingJobs={values?.paths?.map((e) => e?.name)?.filter((e) => e)}
        parent="access"
        configType={configList?.find((e) => e?.name === values?.remoteConfig)?.provider || ''}
        foldersPath={foldersPath}
      />
      )}
    </>
  );
};
