/* eslint-disable no-useless-escape */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable array-callback-return */
import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  FormGroup,
  Grid,
  IconButton,
  InputAdornment,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Select,
  Tooltip,
  Typography,
  styled,
} from '@material-ui/core';
import GroupsIcon from '@mui/icons-material/Groups';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdInput } from 'src/shared/components/sd-input';
import { darkPrimary } from 'src/colors';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { Key } from 'src/icons/key';
import { projectApi } from 'src/api/project';
import { useAuth } from 'src/hooks/use-auth';
import { SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { useDialog } from 'src/hooks/use-dialog';
import useToast from 'src/hooks/use-toast';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import CopyToClipBoard from 'src/containers/copy-to-clipboard';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useNavigate } from 'react-router-dom';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { GetJsonIcon } from 'src/icons/get-json';
import { AddUser } from './add-user';
import { UserList } from './userList';

const Divider = styled('div')(() => ({
  marginTop: '20px',
  borderBottom: '1px solid #2A2F3C',
}));

const AccessList: GridColDef[] = [
  {
    field: 'icon',
    headerName: '',
    width: 10,
    renderCell: () => (
      <Tooltip title="Groups" arrow>
        <GroupsIcon sx={{ minWidth: 'auto' }} />
      </Tooltip>
    ),
  },
  {
    field: 'groupname',
    headerName: 'Group Name',
    flex: 1,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const { groupname } = row;

      return (
        <Tooltip title={groupname || ''} arrow>
          <Typography variant="subtitle2" fontWeight={300} noWrap>
            {groupname}
          </Typography>
        </Tooltip>
      );
    },
  },
  {
    field: 'groupdesc',
    headerName: 'Description',
    flex: 1,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const { groupdesc } = row;

      return (
        <Tooltip title={groupdesc || ''} arrow>
          <Typography variant="subtitle2" fontWeight={300} noWrap>
            {groupdesc}
          </Typography>
        </Tooltip>
      );
    },
  },
];

export const Users = () => {
  const { logout } = useAuth();
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [usersList, setUsersList] = useState([]);
  const [groupList, setGroupList] = useState([]);
  const [allData, setAllData] = useState([]);
  const [leftSelectedData, setLeftSelectedData] = useState([]);
  const [rightSelectedData, setRightSelectedData] = useState([]);
  const [rightSideData, setRightSideData] = useState([]);
  const [initialRightSideData, setInitialRightSideData] = useState([]);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generateApiKeyOpen, handleOpenGenerateApiKey, handleCloseGenerateApiKey] = useDialog();
  const [resetPasswordOpen, handleOpenResetPassword, handleCloseResetPassword] = useDialog();
  const [addUserOpen, handleOpenAddUser, handleCloseAddUser] = useDialog();
  const [deleteUserOpen, handleOpenDeleteUser, handleCloseDeleteUser] = useDialog();
  const [adminUserWarningOpen, handleAdminUserWarningOpen, handleAdminUserWarningClose] = useDialog();
  const [reassignUserOpen, handleOpenReassignUser, handleCloseReassignUser] = useDialog();
  const [confirmChangeOpen, handleOpenConfirmChange, handleCloseConfirmChange] = useDialog();
  const [selectedUserDetails, setSelectedUserDetails] = useState({
    username: '',
    firstname: '',
    lastname: '',
    apikey: '',
    email: '',
    roles: '',
    groups: '',
  });
  const [initialSelectedUserDetails, setInitialSelectedUserDetails] = useState({
    username: '',
    firstname: '',
    lastname: '',
    apikey: '',
    email: '',
    roles: '',
    groups: '',
  });
  const [selectedUserFromList, setSelectedUserFromList] = useState('');
  const [confirmFlag, setConfirmFlag] = useState(false);
  const [isSavechanges, setIsSavechanges] = useState(false);
  const [isNewPassword, setIsNewPassword] = useState(false);
  const [isConfirmPassword, setIsConfirmPassword] = useState(false);
  const [isAddUser, setIsAddUser] = useState(false);
  const [isToken, setIsToken] = useState(true);
  const [infoDialogOpen, setInfoDialogOpen] = useState(false);
  const [isDiscardChanges, setIsDiscardChanges] = useState(false);
  const navigate = useNavigate();
  const [showJsonPyload, setShowJsonPayload] = useState('');

  const userRole = [
    {
      value: 'SDNA_NormalUser',
      text: 'Normal User',
    },
    {
      value: 'SDNA_AdminUser',
      text: 'Administrator',
    },
  ];

  useEffect(() => {
    if (initialSelectedUserDetails?.firstname !== selectedUserDetails?.firstname) {
      setIsSavechanges(true);
    } else if (initialSelectedUserDetails?.lastname !== selectedUserDetails?.lastname) {
      setIsSavechanges(true);
    } else if (initialSelectedUserDetails?.roles !== selectedUserDetails?.roles) {
      setIsSavechanges(true);
    } else if (JSON.stringify(initialRightSideData) !== JSON.stringify(rightSideData)) {
      setIsSavechanges(true);
    } else {
      setIsSavechanges(false);
    }
  }, [initialSelectedUserDetails?.firstname, initialSelectedUserDetails?.lastname, selectedUserDetails?.firstname, selectedUserDetails?.lastname, initialSelectedUserDetails?.roles, selectedUserDetails?.roles, initialRightSideData, rightSideData]);

  // api
  const getUserList = async () => {
    setIsLoading(true);
    try {
      const result = await projectApi.getUserList();
      setUsersList(result);
      setIsLoading(false);
      setSelectedUserFromList(localStorage.getItem('Users'));
    } catch (err) {
      if (err?.response?.status === 401) {
        await logout();
      }
    }
  };

  const removedDuplicate = () => {
    if (rightSideData?.length) {
      const testright = rightSideData?.map((e) => e?.groupname);
      const uniqueRecord = allData?.filter((e) => !testright?.includes(e?.groupname));
      setGroupList(uniqueRecord);
    } else {
      setGroupList(allData);
    }
  };

  useEffect(() => {
    removedDuplicate();
  }, [rightSideData, allData]);

  // api
  const getGroupList = async () => {
    try {
      const result = await projectApi.getGroupList();
      setAllData(result);
      setGroupList(result);
      removedDuplicate();
    } catch (err) {
      if (err?.response?.status === 401) {
        await logout();
      }
    }
  };

  // api
  const getUserDetails = async () => {
    try {
      const result = await projectApi.getUserDetails(selectedUserFromList);
      setSelectedUserDetails({
        username: result?.username,
        firstname: result?.firstname,
        lastname: result?.lastname,
        apikey: result?.apikey,
        email: result?.email,
        roles: result?.roles,
        groups: result?.groups,
      });
      setInitialSelectedUserDetails({
        username: result?.username,
        firstname: result?.firstname,
        lastname: result?.lastname,
        apikey: result?.apikey,
        email: result?.email,
        roles: result?.roles,
        groups: result?.groups,
      });
    } catch (err) {
      if (err?.response?.status === 401) {
        await logout();
      }
    }
  };

  useEffect(() => {
    if (allData?.length && selectedUserDetails?.groups) {
      const res = [];

      allData?.filter((item) => {
        selectedUserDetails?.groups?.split(';')?.find((data) => {
          if (item?.groupname === data) {
            res.push({
              groupname: item?.groupname,
              groupdesc: item?.groupdesc,
            });
          }
        });

        setRightSideData(res);
        setInitialRightSideData(res);
      });
    } else {
      setRightSideData([]);
      setInitialRightSideData([]);
    }
  }, [selectedUserDetails?.groups, allData]);

  const handleDeleteUser = (): void => {
    // api
    const payload = {
      user: `${selectedUserDetails?.username}`,
      firstname: `${selectedUserDetails?.firstname}`,
      lastname: `${selectedUserDetails?.lastname}`,
      authCode: '',
      email: `${selectedUserDetails?.email}`,
      roles: `${selectedUserDetails?.roles}`,
      groups: `${selectedUserDetails?.groups}`,
      prevRoles: 'SDNA_NormalUser',
    };

    const deleteUserDetails = async () => {
      try {
        const result = await projectApi.deleteUserDetails(payload);
        localStorage.removeItem('Users');
        getUserList();
        setTimeout(() => {
          handleToastOpen({
            status: result?.success !== '0',
            message: `${result?.message}`,
          });
        }, 2000);
        if (result?.success === '0' && result?.message?.includes('This user currently owns repositories/archives, they must either be purged or the owner should be changed before deleting user.')) handleOpenReassignUser();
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
    deleteUserDetails();
    handleCloseDeleteUser();
  };

  useEffect(() => {
    getUserList();
    getGroupList();
    const data = localStorage.getItem('Users');
    setSelectedUserFromList(data);
  }, []);

  useEffect(() => {
    if (selectedUserFromList?.length) {
      getUserDetails();
    }
  }, [selectedUserFromList]);

  useEffect(() => {
    const storedData = localStorage.getItem('Users');
    if (usersList?.length) { localStorage.setItem('Users', storedData?.length ? storedData : usersList[0]?.username); }
  }, [usersList]);

  const handleRefreshAPIKey = (): void => {
    // api
    const payload = {
      itemId: `${localStorage.getItem('Users')}`,
      user: `${localStorage.getItem('Users')}`,
    };

    const postRefreshAPIKey = async () => {
      try {
        const result = await projectApi.refreshUserToken(payload);
        if (isToken) {
          getUserDetails();
        }
        // setTimeout(() => {
        //   handleToastOpen({
        //     status: true,
        //     message: `${result?.message}`,
        //   });
        // }, 1000);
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
    postRefreshAPIKey();
    handleCloseGenerateApiKey();
  };

  const handleResetPassword = (): void => {
    // api
    const payload = {
      username: `${selectedUserDetails?.username}`,
      newPassword: confirmPassword,
    };

    const postResetPassword = async () => {
      try {
        const result = await projectApi.userResetPassword(payload);
        getUserDetails();
        handleToastOpen({
          status: true,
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
    postResetPassword();
    handleCloseResetPassword();
    setNewPassword('');
    setConfirmPassword('');
    setIsNewPassword(false);
    setIsConfirmPassword(false);
  };

  const handleSaveChanges = (): void => {
    // api
    const payload = {
      user: selectedUserDetails?.email,
      firstname: selectedUserDetails?.firstname,
      lastname: selectedUserDetails?.lastname,
      authCode: '',
      email: selectedUserDetails?.email,
      roles: selectedUserDetails?.roles,
      groups: rightSideData?.map((item) => item?.groupname).join(';'),
      prevRoles: 'SDNA_NormalUser'
    };

    const putUserDetails = async () => {
      try {
        const result = await projectApi.updateUserDetails(payload);
        handleToastOpen({
          status: true,
          message: result.message
        });
      } catch (err) {
        handleToastOpen({
          status: false,
          message: err?.message
        });
        if (err?.response?.status === 401) { await logout(); }
      }
    };

    putUserDetails();
    setIsSavechanges(false);
    handleCloseConfirmChange();
  };

  const customList = (title: React.ReactNode, items, isLeft: boolean) => (
    <Box sx={{ width: '515', height: '420px' }}>
      <SdTable
        // loading={loading}
        columns={AccessList}
        rows={items}
        headerColor={darkPrimary.dark}
        rowUniqFieldName="groupname"
        checkboxSelection
        autoHeight={false}
        density="compact"
        hideFooter
        pagination={false}
        onRowSelectionModelChange={(ids) => {
          const selectedIDs = new Set(ids);
          if (isLeft) {
            const selectedLeftRows = groupList.filter((row) => selectedIDs.has(row.groupname));
            setLeftSelectedData(selectedLeftRows);
            setRightSelectedData([]);
          } else {
            const selectedRightRows = rightSideData.filter((row) => selectedIDs.has(row.groupname));
            setRightSelectedData(selectedRightRows);
            setLeftSelectedData([]);
          }
        }}
      />
    </Box>
  );

  const handleRefreshUser = () => {
    getUserList();
  };

  const handleAllRight = () => {
    const result = groupList
      .map((i) => {
        if (rightSideData.find((item) => item.groupname === i.groupname)) {
          return null;
        }
        return i;
      })
      .filter((i) => i);

    setRightSideData([...rightSideData, ...result]);
    setGroupList([]);
    setLeftSelectedData([]);
  };

  const handleAllLeft = () => {
    const result = rightSideData
      .map((i) => {
        if (groupList.find((item) => item.groupname === i.groupname)) {
          return null;
        }
        return i;
      })
      .filter((i) => i);

    setGroupList([...groupList, ...result]);
    setRightSideData([]);
    setRightSelectedData([]);
  };

  const handleCheckedRight = () => {
    const result = leftSelectedData
      .map((i) => {
        if (rightSideData.find((item) => item.groupname === i.groupname)) {
          return null;
        }
        return i;
      })
      .filter((i) => i);

    const removeCheckedItem = groupList.filter((i) => {
      if (leftSelectedData.find((item) => item.groupname === i.groupname)) {
        return false;
      }
      return true;
    });

    setRightSideData([...rightSideData, ...result]);
    setGroupList(removeCheckedItem);
    setLeftSelectedData([]);
  };

  const handleCheckedLeft = () => {
    const result = rightSelectedData
      .map((i) => {
        if (groupList.find((item) => item.groupname === i.groupname)) {
          return null;
        }
        return i;
      })
      .filter((i) => i);

    const removeCheckedItem = rightSideData.filter((i) => {
      if (rightSelectedData.find((item) => item.groupname === i.groupname)) {
        return false;
      }
      return true;
    });

    setGroupList([...groupList, ...result]);
    setRightSideData(removeCheckedItem);
    setRightSelectedData([]);
  };

  const onUserDelete = () => {
    if (selectedUserDetails?.username === 'admin') {
      handleAdminUserWarningOpen();
    } else {
      handleOpenDeleteUser();
    }
  };

  return (
    <>
      <Toast />
      <SdPageHeader
        header="Users"
        subHeader="This section will allow you to add, update and delete DNAfabric users and group assignments."
        subHeaderAction={(
          <>
            <Button
              variant="contained"
              size="small"
              onClick={() => {
                handleOpenAddUser();
                setIsAddUser(true);
              }}
            >
              Add Users
            </Button>
          </>
        )}
      />
      <SdPageContainer
        sx={{
          display: 'flex',
          flexDirection: 'row',
          padding: '0px',
          maxHeight: 'calc(100vh - 160px)',
          height: 'calc(100vh - 160px)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            overflow: 'auto',
          }}
        >
          <Box
            display="flex"
            justifyContent="space-between"
            sx={{
              position: 'sticky',
              top: 0,
              background: 'black',
              zIndex: '1',
              p: '24px 24px 15px 24px',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Typography variant="h4">User Information</Typography>
              <IconButton sx={{ p: 0 }} onClick={() => setShowJsonPayload('get')}>
                <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
              </IconButton>
            </Box>

            <Box display="flex" gap="30px">
              <Button variant="outlined" size="small" onClick={handleOpenResetPassword}>
                Reset Password
              </Button>
              {/* <Button size="small" disabled={!isSavechanges} onClick={handleSaveChanges}>Save changes</Button> */}
              <SdButtonGroup
                size="small" disabled={!isSavechanges} onClick={handleSaveChanges}
                label="Save changes"
                handleJsonClick={() => setShowJsonPayload('save')}
              />
            </Box>
          </Box>

          <Box sx={{ p: '0px 24px 24px 24px' }}>
            <Box display="flex" justifyContent="space-between" gap="40px">
              <Box sx={{ width: '50%' }}>
                <FormGroup
                  sx={{ display: 'flex', flexDirection: 'row', mt: '20px', rowGap: '20px' }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      width: '100%',
                    }}
                  >
                    <FormControlLabel
                      label="Username: "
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
                        <FormControl sx={{ flexGrow: 1, ml: '46px' }} variant="outlined">
                          <SdInput
                            disabled
                            variant="outlined"
                            value={selectedUserDetails?.username || ''}
                            size="small"
                          />
                        </FormControl>
                      )}
                    />
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      width: '100%',
                    }}
                  >
                    <FormControlLabel
                      label="User Role: "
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
                        <FormControl variant="outlined" sx={{ flexGrow: 1, ml: '51px' }}>
                          <Select
                            size="small"
                            value={selectedUserDetails?.roles}
                            onChange={(e) => setSelectedUserDetails({
                              ...selectedUserDetails,
                              roles: e.target.value
                            })}
                          >
                            {userRole.map((item) => (
                              <MenuItem value={item?.value} key={item?.value}>
                                <ListItemIcon sx={{ minWidth: '35px' }}>
                                  {
                                    item?.value === 'SDNA_NormalUser' ? (
                                      <AccountCircleIcon sx={{ color: '#7E7F86D9' }} />
                                    ) : (
                                      <AdminPanelSettingsIcon sx={{ color: '#7E7F86D9' }} />
                                    )
                                  }
                                </ListItemIcon>
                                <ListItemText primary={item?.text} />
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      )}
                    />
                  </Box>
                </FormGroup>
              </Box>
              <Box sx={{ width: '50%' }}>
                <FormGroup
                  sx={{ display: 'flex', flexDirection: 'row', mt: '20px', rowGap: '20px' }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      width: '100%',
                    }}
                  >
                    <FormControlLabel
                      label="First Name: "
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
                        <FormControl sx={{ flexGrow: 1, ml: '43px' }} variant="outlined">
                          <SdInput
                            variant="outlined"
                            value={selectedUserDetails?.firstname}
                            onChange={(e) => setSelectedUserDetails({
                              ...selectedUserDetails,
                              firstname: e.target.value
                            })}
                            size="small"
                          />
                        </FormControl>
                      )}
                    />
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      width: '100%',
                    }}
                  >
                    <FormControlLabel
                      label="Last Name: "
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
                        <FormControl sx={{ flexGrow: 1, ml: '44px' }} variant="outlined">
                          <SdInput
                            variant="outlined"
                            value={selectedUserDetails?.lastname}
                            onChange={(e) => setSelectedUserDetails({
                              ...selectedUserDetails,
                              lastname: e.target.value
                            })}
                            size="small"
                          />
                        </FormControl>
                      )}
                    />
                  </Box>
                </FormGroup>
              </Box>
            </Box>
            <Box
              sx={{
                flexDirection: 'row',
                alignItems: 'center',
                width: '60%',
                mt: '20px',
              }}
            >
              <FormControlLabel
                label="API Key: "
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
                  <FormControl sx={{ flexGrow: 1, ml: '65px' }} variant="outlined">
                    <SdInput
                      variant="outlined"
                      value={selectedUserDetails.apikey || ''}
                      size="small"
                      id="api-key"
                      placeholder="Enter/Paste API Key here"
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              sx={{
                                cursor: 'pointer',
                              }}
                              disabled={!selectedUserDetails.apikey}
                            >
                              <CopyToClipBoard
                                text={selectedUserDetails.apikey}
                                content={(
                                  <Tooltip title="Click here to copy API key." arrow>
                                    <FileCopyIcon sx={{ color: '#506176' }} />
                                  </Tooltip>
                                )}
                                onCopy={() => {
                                  handleToastOpen({
                                    status: true,
                                    message: 'Copied the api key to clipboard!',
                                  });
                                }}
                              />
                            </IconButton>
                            <IconButton
                              sx={{
                                cursor: 'pointer',
                              }}
                              onClick={handleOpenGenerateApiKey}
                            >
                              <Tooltip title="Click here to generate new API key." arrow>
                                <Key />
                              </Tooltip>
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </FormControl>
                )}
              />
            </Box>

            <Divider />

            <Box sx={{ width: '100%', py: '20px' }}>
              <Typography variant="h4" fontWeight="600">
                Group Assignment
              </Typography>

              <Box>
                <Grid container>
                  <Grid item xs={7}>
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                      mt="15px"
                    >
                      <Typography variant="subtitle2" fontWeight="light">
                        Available Groups:
                        {' '}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={5}>
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                      mt="15px"
                    >
                      <Typography variant="subtitle2" fontWeight="light">
                        Assigned groups for user:
                        {' '}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                <Box sx={{ mt: '15px' }}>
                  <Grid container>
                    <Grid
                      item
                      xs={5}
                      md={5}
                      lg={5}
                      sx={{
                        width: '100%',
                        maxWidth: '502px',
                        height: '420px',
                        bgcolor: 'background.paper',
                        '&::-webkit-scrollbar': {
                          width: 0,
                        },
                        overflow: 'auto',
                        borderRadius: '4px',
                        boxShadow: '0px 0px 0px 1px rgba(255, 255, 255, 0.12)',
                      }}
                    >
                      {customList('Choices', groupList, true)}
                    </Grid>
                    <Grid
                      item
                      style={{
                        padding: '0px',
                        display: 'flex',
                      }}
                      xs={2}
                      md={2}
                      lg={2}
                      direction="row"
                      alignItems="center"
                    >
                      <Grid container direction="column" alignItems="center">
                        <Button
                          sx={{ my: 0.5, minWidth: '14px', border: usersList?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: usersList?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                          variant="outlined"
                          size="small"
                          aria-label="move all right"
                          disabled={usersList?.length === 0}
                          onClick={handleAllRight}
                        >
                          <KeyboardDoubleArrowRightIcon sx={{ color: usersList?.length === 0 ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                        </Button>
                        <Button
                          sx={{ my: 0.5, minWidth: '14px', border: leftSelectedData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: leftSelectedData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                          variant="outlined"
                          size="small"
                          aria-label="move selected right"
                          disabled={leftSelectedData?.length === 0}
                          onClick={handleCheckedRight}
                        >
                          <KeyboardArrowRightIcon sx={{ color: leftSelectedData?.length === 0 ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                        </Button>
                        <Button
                          sx={{ my: 0.5, minWidth: '14px', border: rightSelectedData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: rightSelectedData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                          variant="outlined"
                          size="small"
                          aria-label="move selected left"
                          disabled={rightSelectedData?.length === 0}
                          onClick={handleCheckedLeft}
                        >
                          <KeyboardArrowLeftIcon sx={{ color: rightSelectedData?.length === 0 ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                        </Button>
                        <Button
                          sx={{ my: 0.5, minWidth: '14px', border: rightSideData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: rightSideData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                          variant="outlined"
                          size="small"
                          aria-label="move all left"
                          disabled={rightSideData?.length === 0}
                          onClick={handleAllLeft}
                        >
                          <KeyboardDoubleArrowLeftIcon sx={{ color: rightSideData?.length === 0 ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                        </Button>
                      </Grid>
                    </Grid>
                    <Grid
                      item
                      xs={5}
                      md={5}
                      lg={5}
                      sx={{
                        width: '100%',
                        maxWidth: '502px',
                        height: '420px',
                        bgcolor: 'background.paper',
                        '&::-webkit-scrollbar': {
                          width: 0,
                        },
                        overflow: 'auto',
                        borderRadius: '4px',
                        boxShadow: '0px 0px 0px 1px rgba(255, 255, 255, 0.12)',
                      }}
                    >
                      {customList('Choices', rightSideData, false)}
                    </Grid>
                  </Grid>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
        <UserList
          usersList={usersList}
          isLoading={isLoading}
          setSelectedUserFromList={setSelectedUserFromList}
          handleOpenAddUser={handleOpenAddUser}
          handleOpenDeleteUser={onUserDelete}
          handleRefreshUser={handleRefreshUser}
          setIsAddUser={setIsAddUser}
          handleOpenConfirmChange={handleOpenConfirmChange}
          isSaveChanges={isSavechanges}
          isDiscardChanges={isDiscardChanges}
          setIsDiscardChanges={setIsDiscardChanges}
        />
        <ConfirmationDialog
          message={`Generating a new API Key could impact the current deployment.
          Please contact your admin or StorageDNA support.
          Are you sure you want to generate new API Key?`}
          multiLineMessage
          onCancel={handleCloseGenerateApiKey}
          onConfirm={handleRefreshAPIKey}
          open={generateApiKeyOpen}
          cancelText="No"
          confirmText="Yes"
          cancelBtnColor="error"
          cancelVariant="contained"
          confirmBtncolor="success"
          confirmVariant="contained"
          title="Warning"
          variant="warning"
        />
        <ConfirmationDialog
          title="Reset Password Form"
          message=""
          disabled={
            (confirmFlag && newPassword !== confirmPassword)
            || !newPassword?.length
            || !confirmPassword?.length
          }
          onCancel={() => {
            setNewPassword('');
            setConfirmPassword('');
            handleCloseResetPassword();
            setIsNewPassword(false);
            setIsConfirmPassword(false);
          }}
          onConfirm={() => handleResetPassword()}
          open={resetPasswordOpen}
          cancelText="Cancel"
          confirmText="Confirm"
          cancelBtnColor="primary"
          cancelVariant="text"
          confirmBtncolor="primary"
          confirmVariant="contained"
          extensionField={(
            <Box
              sx={{
                display: 'flex',
                gap: '20px',
                flexDirection: 'column',
                alignItems: 'center',
                width: '100%',
              }}
            >
              <FormControlLabel
                label="Username: "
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
                  <FormControl sx={{ flexGrow: 1, ml: '67px' }} variant="outlined">
                    <SdInput
                      disabled
                      variant="outlined"
                      value={selectedUserDetails?.username || ''}
                      size="small"
                      autoComplete="new-password"
                    />
                  </FormControl>
                )}
              />
              <FormControlLabel
                label="New Password: "
                labelPlacement="start"
                sx={{
                  ml: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <FormControl sx={{ flexGrow: 1, ml: '36px' }} variant="outlined">
                    <SdInput
                      error={
                        newPassword?.length
                        && !newPassword.match(
                          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/
                        )
                      }
                      variant="outlined"
                      value={newPassword}
                      size="small"
                      onChange={(event) => setNewPassword(event.target.value)}
                      helperText={
                        newPassword?.length
                          ? !newPassword.match(
                            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/
                          ) && 'Password is weak.'
                          : ''
                      }
                      placeholder="Enter your password"
                      type={!isNewPassword && 'password'}
                      autoComplete="new-password"
                      InputProps={{
                        endAdornment:
  <InputAdornment position="end">
    <IconButton onClick={() => setIsNewPassword(!isNewPassword)}>
      {
                                isNewPassword ? <VisibilityIcon color="disabled" /> : <VisibilityOffIcon color="disabled" />
                              }
    </IconButton>
  </InputAdornment>
                      }}
                    />
                    {newPassword?.length
                      && !newPassword.match(
                        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/
                      ) ? (
                        <Box mt={2.5}>
                          <Typography
                            variant="subtitle2"
                            sx={{
                              whiteSpace: 'break-spaces',
                              fontSize: '12px',
                              lineHeight: '1.2',
                              color: '#7E7F86',
                            }}
                          >
                            Password must be at least 8 characters long and should contain uppercase,
                            lowercase, number and special character.
                          </Typography>
                        </Box>
                      ) : (
                        ''
                      )}
                  </FormControl>
                )}
              />
              <FormControlLabel
                label="Confirm Password: "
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
                  <FormControl sx={{ flexGrow: 1, ml: '13px' }} variant="outlined">
                    <SdInput
                      error={confirmFlag && newPassword !== confirmPassword}
                      variant="outlined"
                      value={confirmPassword}
                      size="small"
                      onChange={(event) => {
                        setConfirmFlag(true);
                        setConfirmPassword(event.target.value);
                      }}
                      helperText={
                        confirmPassword?.length
                          ? confirmFlag
                          && newPassword !== confirmPassword
                          && "Password doesn't match."
                          : ''
                      }
                      placeholder="Enter confirm password"
                      type={!isConfirmPassword && 'password'}
                      autoComplete="new-password"
                      InputProps={{
                        endAdornment:
  <InputAdornment position="end">
    <IconButton onClick={() => setIsConfirmPassword(!isConfirmPassword)}>
      {
                                isConfirmPassword ? <VisibilityIcon color="disabled" /> : <VisibilityOffIcon color="disabled" />
                              }
    </IconButton>
  </InputAdornment>
                      }}
                    />
                  </FormControl>
                )}
              />
            </Box>
          )}
        />
        {
          isAddUser && (
            <AddUser
              addUserOpen={addUserOpen}
              handleCloseAddUser={handleCloseAddUser}
              handleRefreshAPIKey={handleRefreshAPIKey}
              setSelectedUserFromList={setSelectedUserFromList}
              setIsToken={setIsToken}
              getUserList={getUserList}
              getUserDetails={getUserDetails}
              setInfoDialogOpen={setInfoDialogOpen}
            />
          )
        }
        <ConfirmationDialog
          message="Are you sure you want to delete selected user from user list?"
          onCancel={handleCloseDeleteUser}
          onConfirm={handleDeleteUser}
          open={deleteUserOpen}
          cancelText="Cancel"
          confirmText="Ok"
          cancelBtnColor="error"
          cancelVariant="contained"
          confirmBtncolor="success"
          confirmVariant="contained"
          title="Warning"
          variant="warning"
        />

        <ConfirmationDialog
          message="This user currently owns repositories/archives. Please reassign job to another user before deleting user."
          onCancel={handleCloseReassignUser}
          onConfirm={handleCloseReassignUser}
          open={reassignUserOpen}
          cancelText=""
          confirmText="Ok"
          cancelBtnColor=""
          cancelVariant=""
          confirmBtncolor="info"
          confirmVariant="contained"
          title="Info"
          variant="info"
        />

        <ConfirmationDialog
          message="There are some unsaved changes. Are you sure want to leave?"
          onCancel={() => {
            setIsDiscardChanges(false);
            handleCloseConfirmChange();
          }}
          onConfirm={() => {
            setIsSavechanges(false);
            setIsDiscardChanges(true);
            handleCloseConfirmChange();
          }}
          open={confirmChangeOpen}
          cancelText="No"
          confirmText="Yes"
          cancelBtnColor="error"
          cancelVariant="contained"
          confirmBtncolor="success"
          confirmVariant="contained"
          title="Warning"
          variant="warning"
        />
        <ConfirmationDialog
          message="You will not be able to run any jobs until this new user is assigned to one or more data managers."
          onCancel={() => setInfoDialogOpen(false)}
          onConfirm={() => {
            setInfoDialogOpen(false);
            navigate('/dashboard/dataManager/general-info');
          }}
          open={infoDialogOpen}
          cancelText="Ok"
          confirmText="Jump to Data Managers"
          cancelBtnColor="primary"
          cancelVariant="contained"
          confirmBtncolor="primary"
          confirmVariant="contained"
          title="Info"
          variant="info"
        />
        <ConfirmationDialog
          message={'The user "admin" cannot be deleted.'}
          onCancel={handleAdminUserWarningClose}
          onConfirm={handleAdminUserWarningClose}
          open={adminUserWarningOpen}
          cancelText=""
          confirmText="Ok"
          cancelBtnColor=""
          cancelVariant=""
          confirmBtncolor="info"
          confirmVariant="contained"
          title="Info"
          variant="info"
        />
      </SdPageContainer>

      {showJsonPyload?.length > 0 && (
      <SdShowJsonDialog
        open={showJsonPyload?.length > 0}
        handleClose={() => setShowJsonPayload('')}
        data={[{
          ...(showJsonPyload === 'save' ? { jsonData: {
            user: selectedUserDetails?.email,
            firstname: selectedUserDetails?.firstname,
            lastname: selectedUserDetails?.lastname,
            authCode: '',
            email: selectedUserDetails?.email,
            roles: selectedUserDetails?.roles,
            groups: rightSideData?.map((item) => item?.groupname).join(';'),
            prevRoles: 'SDNA_NormalUser'
          } } : {}),
          url: showJsonPyload === 'get' ? '/wildfly/users/list' : '/wildfly/users/detail',
          swaggerLink: showJsonPyload === 'get' ? '/wildfly/getWildflyUsersList' : '/wildfly/putWildflyUsersDetail'
        }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
