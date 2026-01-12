/* eslint-disable consistent-return */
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
  Tooltip,
  Typography,
  styled,
} from '@material-ui/core';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import PersonIcon from '@mui/icons-material/Person';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdInput } from 'src/shared/components/sd-input';
import { darkPrimary } from 'src/colors';
import { projectApi } from 'src/api/project';
import { useAuth } from 'src/hooks/use-auth';
import { SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { useDialog } from 'src/hooks/use-dialog';
import useToast from 'src/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { GetJsonIcon } from 'src/icons/get-json';
import { ConfirmationDialog } from '../confirmation-dialog';
import { GroupsList } from './groupsList';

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
      <Tooltip title="User" arrow>
        <PersonIcon sx={{ minWidth: 'auto' }} />
      </Tooltip>
    ),
  },
  {
    field: 'username',
    headerName: 'Username',
    flex: 1,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const { username } = row;

      return (
        <Tooltip title={username || ''} arrow>
          <Typography variant="subtitle2" fontWeight={300} noWrap>
            {username}
          </Typography>
        </Tooltip>
      );
    },
  },
  {
    field: 'firstname',
    headerName: 'Full Name',
    flex: 1,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const { firstname, lastname } = row;

      return (
        <Tooltip title={`${firstname}, ${lastname}` || ''} arrow>
          <Typography variant="subtitle2" fontWeight={300} noWrap>
            {`${firstname}, ${lastname}`}
          </Typography>
        </Tooltip>
      );
    },
  },
];

export const Groups = () => {
  const { logout } = useAuth();
  const [selectCurrentGroup, setSelectCurrentGroup] = useState(localStorage.getItem('Groups') || 'installers');
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [groupList, setGroupList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [leftSelectedData, setLeftSelectedData] = useState([]);
  const [rightSelectedData, setRightSelectedData] = useState([]);
  const [rightSideData, setRightSideData] = useState([]);
  const [initialRightSideData, setInitialRightSideData] = useState([]);
  const [selectedGroupDetails, setSelectedGroupDetails] = useState({
    groupname: '',
    groupdesc: '',
    users: ''
  });
  const [initialSelectedGroupDetails, setInitialSelectedGroupDetails] = useState({
    groupname: '',
    groupdesc: '',
    users: ''
  });
  const [allData, setAllData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedGroupFromList, setSelectedGroupFromList] = useState('');
  const [isSavechanges, setIsSavechanges] = useState(false);
  const [addGroupsOpen, handleOpenAddGroups, handleCloseAddGroups] = useDialog();
  const [deleteGroupsOpen, handleOpenDeleteGroups, handleCloseDeleteGroups] = useDialog();
  const [confirmChangeOpen, handleOpenConfirmChange, handleCloseConfirmChange] = useDialog();
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [infoDialogOpen, setInfoDialogOpen] = useState(false);
  const [isDiscardChanges, setIsDiscardChanges] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    if (initialSelectedGroupDetails?.groupname !== selectedGroupDetails?.groupname) {
      setIsSavechanges(true);
    } else if (initialSelectedGroupDetails?.groupdesc !== selectedGroupDetails?.groupdesc) {
      setIsSavechanges(true);
    } else if (JSON.stringify(initialRightSideData) !== JSON.stringify(rightSideData)) {
      setIsSavechanges(true);
    } else {
      setIsSavechanges(false);
    }
  }, [initialSelectedGroupDetails?.groupname, initialSelectedGroupDetails?.groupdesc, selectedGroupDetails?.groupname, selectedGroupDetails?.groupdesc, initialRightSideData, rightSideData]);

  // api
  const getGroupList = async () => {
    try {
      const result = await projectApi.getGroupList();
      setIsLoading(false);
      setGroupList(result);
      setSelectedGroupFromList(localStorage.getItem('Groups'));
    } catch (err) {
      if (err?.response?.status === 401) { await logout(); }
    }
  };

  // api
  const getGroupDetails = async () => {
    try {
      const result = await projectApi.getGroupDetails(selectedGroupFromList);
      setSelectedGroupDetails({
        groupname: result?.groupname,
        groupdesc: result?.groupdesc,
        users: result?.users
      });
      setInitialSelectedGroupDetails({
        groupname: result?.groupname,
        groupdesc: result?.groupdesc,
        users: result?.users
      });
    } catch (err) {
      if (err?.response?.status === 401) { await logout(); }
    }
  };

  const removedDuplicate = () => {
    if (rightSideData?.length) {
      const testright = rightSideData?.map((e) => e?.username);
      const uniqueRecord = allData?.filter((e) => !testright?.includes(e?.username));
      setUsersList(uniqueRecord);
    } else {
      setUsersList(allData);
    }
  };

  useEffect(() => {
    removedDuplicate();
  }, [rightSideData, allData]);

  // api
  const getUserList = async () => {
    try {
      const result = await projectApi.getUserList();
      setUsersList(result);
      setAllData(result);
      removedDuplicate();
    } catch (err) {
      if (err?.response?.status === 401) { await logout(); }
    }
  };

  const handleAddGroups = (): void => {
    // api
    const payload = {
      groupName,
      description,
      users: ''
    };

    const postAddGroupDetails = async () => {
      try {
        const result = await projectApi.addGroupDetails(payload);
        getGroupList();
        localStorage.setItem('Groups', groupName);
        setTimeout(() => {
          handleToastOpen({
            status: result?.success === '1',
            message: `${result?.message}`
          });
          if (result?.success === '1') { setInfoDialogOpen(true); }
        }, 3000);
      } catch (err) {
        handleToastOpen({
          status: false,
          message: `${err.data.message}`
        });
        if (err?.response?.status === 401) { await logout(); }
      }
    };
    if (groupName && description) postAddGroupDetails();
    setGroupName('');
    setDescription('');
    handleCloseAddGroups();
  };

  const handleDeleteGroup = (): void => {
    // api
    const payload = {
      groupName: `${selectedGroupDetails?.groupname}`,
      description: `${selectedGroupDetails?.groupdesc}`,
      users: `${selectedGroupDetails?.users}`
    };

    const deleteGroupDetails = async () => {
      try {
        const result = await projectApi.deleteGroupDetails(payload);
        localStorage.removeItem('Groups');
        await getGroupList();
        handleToastOpen({
          status: true,
          message: `${result?.message}`
        });
      } catch (err) {
        handleToastOpen({
          status: false,
          message: `${err.data.message}`
        });
        if (err?.response?.status === 401) { await logout(); }
      }
    };
    deleteGroupDetails();
    handleCloseDeleteGroups();
  };

  useEffect(() => {
    getUserList();
    getGroupList();
  }, []);

  useEffect(() => {
    const storedData = localStorage.getItem('Groups');
    if (groupList?.length) {
      localStorage.setItem('Groups', storedData?.length ? storedData : groupList[0]?.groupname);
    }
    setSelectedGroupFromList(localStorage.getItem('Groups'));
  }, [groupList]);

  useEffect(() => {
    if (selectedGroupFromList?.length) getGroupDetails();
  }, [selectedGroupFromList]);

  useEffect(() => {
    if (allData?.length && selectedGroupDetails?.users) {
      const res = [];

      allData?.filter((item) => {
        selectedGroupDetails?.users?.split(';')?.find((data) => {
          if (item?.username === data) {
            res.push({
              apikey: item?.apikey,
              firstname: item?.firstname,
              lastname: item?.lastname,
              username: item?.username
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
  }, [selectedGroupDetails?.users, allData]);

  const handleSaveChanges = (): void => {
    // api
    const payload = {
      groupName: selectedGroupDetails?.groupname,
      description: selectedGroupDetails?.groupdesc,
      users: rightSideData?.map((item) => item?.username).join(';')
    };

    const putGroupDetails = async () => {
      try {
        const result = await projectApi.updateGroupDetails(payload);
        handleToastOpen({
          status: true,
          message: result.message
        });
        setIsSavechanges(false);
      } catch (err) {
        handleToastOpen({
          status: false,
          message: err?.message
        });
        if (err?.response?.status === 401) { await logout(); }
      }
    };

    putGroupDetails();
  };

  const handleAllRight = () => {
    const result = usersList.map((i) => {
      if (rightSideData.find((item) => item.username === i.username)) {
        return null;
      }
      return i;
    }).filter((i) => i);

    setRightSideData([...rightSideData, ...result]);
    setUsersList([]);
    setLeftSelectedData([]);
  };

  const handleAllLeft = () => {
    const result = rightSideData.map((i) => {
      if (usersList.find((item) => item.username === i.username)) {
        return null;
      }
      return i;
    }).filter((i) => i);

    setUsersList([...usersList, ...result]);
    setRightSideData([]);
    setRightSelectedData([]);
  };

  const handleCheckedRight = () => {
    const result = leftSelectedData.map((i) => {
      if (rightSideData.find((item) => item.username === i.username)) {
        return null;
      }
      return i;
    }).filter((i) => i);

    const removeCheckedItem = usersList.filter((i) => {
      if (leftSelectedData.find((item) => item.username === i.username)) {
        return false;
      }
      return true;
    });

    setRightSideData([...rightSideData, ...result]);
    setUsersList(removeCheckedItem);
    setLeftSelectedData([]);
  };

  const handleCheckedLeft = () => {
    const result = rightSelectedData.map((i) => {
      if (usersList.find((item) => item.username === i.username)) {
        return null;
      }
      return i;
    }).filter((i) => i);

    const removeCheckedItem = rightSideData.filter((i) => {
      if (rightSelectedData.find((item) => item.username === i.username)) {
        return false;
      }
      return true;
    });

    setUsersList([...usersList, ...result]);
    setRightSideData(removeCheckedItem);
    setRightSelectedData([]);
  };

  const customList = (title: React.ReactNode, items, isLeft: boolean) => (
    <Box sx={{ width: '515', height: '420px' }}>
      <SdTable
          // loading={loading}
        columns={AccessList}
        rows={items}
        headerColor={darkPrimary.dark}
        rowUniqFieldName="username"
        checkboxSelection
        autoHeight={false}
        density="compact"
        hideFooter
        pagination={false}
        onRowSelectionModelChange={(ids) => {
          const selectedIDs = new Set(ids);
          if (isLeft) {
            const selectedLeftRows = usersList.filter((row) => selectedIDs.has(row.username));
            setLeftSelectedData(selectedLeftRows);
            setRightSelectedData([]);
          } else {
            const selectedRightRows = rightSideData.filter((row) => selectedIDs.has(row.username));
            setRightSelectedData(selectedRightRows);
            setLeftSelectedData([]);
          }
        }}
      />
    </Box>
  );

  useEffect(() => {
    if (!isSavechanges && isDiscardChanges) {
      localStorage.setItem('Groups', selectCurrentGroup);
      setSelectedGroupFromList(localStorage.getItem('Groups'));
      setIsDiscardChanges(false);
    }
  }, [isSavechanges, isDiscardChanges]);

  const handleSelectedMachine = (event) => {
    setSelectCurrentGroup(event.target.textContent);
    if (isSavechanges) {
      handleOpenConfirmChange();
    } else {
      localStorage.setItem('Groups', event.target.textContent);
      const selectedGrp = localStorage.getItem('Groups');
      setSelectedGroupFromList(selectedGrp);
      setUsersList(allData);
    }
  };

  const refreshGroup = () => {
    getGroupList();
  };

  return (
    <>
      <Toast />
      <SdPageHeader
        header="Groups"
        subHeader="This section will allow you to add, update and delete DNAfabric groups and user assignments."
        subHeaderAction={(
          <>
            <Button
              variant="contained"
              size="small"
              onClick={() => handleOpenAddGroups()}
            >
              Add Groups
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
            sx={{ position: 'sticky', top: 0, background: 'black', zIndex: '1', p: '24px 24px 15px 24px' }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Typography variant="h4">Group Information</Typography>
              <IconButton sx={{ p: 0 }} onClick={() => setShowJsonPayload('get')}>
                <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
              </IconButton>
            </Box>

            <Box display="flex" gap="24px">
              {/* <Button
                size="small"
                disabled={!isSavechanges}
                onClick={handleSaveChanges}
              >
                Save changes
              </Button> */}
              <SdButtonGroup
                variant="contained"
                size="small"
                disabled={!isSavechanges}
                onClick={handleSaveChanges}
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
                      label="Group Name: "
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
                        <FormControl
                          sx={{ flexGrow: 1, ml: '32px' }}
                          variant="outlined"
                        >
                          <SdInput
                            disabled
                            variant="outlined"
                            value={selectedGroupDetails?.groupname || ''}
                            size="small"
                          />
                        </FormControl>
                      )}
                    />
                  </Box>
                </FormGroup>
              </Box>
              <Box sx={{ width: '50%' }}>
                <FormGroup
                  sx={{ display: 'flex', flexDirection: 'row', mt: '20px' }}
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
                      label="Description: "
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
                        <FormControl
                          sx={{ flexGrow: 1, ml: '39px' }}
                          variant="outlined"
                        >
                          <SdInput
                            variant="outlined"
                            value={selectedGroupDetails?.groupdesc || ''}
                            onChange={(event) => setSelectedGroupDetails({
                              ...selectedGroupDetails,
                              groupdesc: `${event.target.value}`,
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

            <Divider />

            <Box sx={{ width: '100%', py: '20px' }}>
              <Typography
                variant="h4"
                fontWeight="600"
              >
                Group Membership
              </Typography>

              <Box>
                <Grid container>
                  <Grid item xs={7}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mt="15px">
                      <Typography variant="subtitle2" fontWeight="light">
                        Available Users:
                        {' '}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={5}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mt="15px">
                      <Typography variant="subtitle2" fontWeight="light">
                        Assigned groups members:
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
                      {customList('Choices', usersList, true)}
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
        <GroupsList groupList={groupList} handleOpenAddGroups={handleOpenAddGroups} handleOpenDeleteGroups={handleOpenDeleteGroups} handleSelectedMachine={handleSelectedMachine} refreshGroup={refreshGroup} isLoading={isLoading} />
      </SdPageContainer>
      <ConfirmationDialog
        title="Add Group Information"
        message=""
        disabled={!(groupName.trim() && description.trim())}
        onCancel={() => {
          setGroupName('');
          setDescription('');
          handleCloseAddGroups();
        }}
        onConfirm={handleAddGroups}
        open={addGroupsOpen}
        cancelText="Cancel"
        confirmText="Add"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        additionalBtnText="JSON"
        additionalBtnColor="primary"
        additionalBtnVariant="contained"
        handleAdditionalBtn={() => { setShowJsonPayload('add'); }}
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
              label="Group Name: "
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
                <FormControl
                  sx={{ flexGrow: 1, ml: '32px' }}
                  variant="outlined"
                >
                  <SdInput
                    variant="outlined"
                    onChange={(event) => setGroupName(event.target.value)}
                    value={groupName}
                    size="small"
                  />
                </FormControl>
                      )}
            />
            <FormControlLabel
              label="Description: "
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
                <FormControl
                  sx={{ flexGrow: 1, ml: '40px' }}
                  variant="outlined"
                >
                  <SdInput
                    variant="outlined"
                    onChange={(event) => setDescription(event.target.value)}
                    value={description}
                    size="small"
                    autoFocus={false}
                  />
                </FormControl>
                      )}
            />
          </Box>
        )}
      />
      <ConfirmationDialog
        message="Are you sure you want to delete selected group from group list?"
        onCancel={handleCloseDeleteGroups}
        onConfirm={handleDeleteGroup}
        open={deleteGroupsOpen}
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
        message="There are some unsaved changes. Are you sure want to leave?"
        onCancel={handleCloseConfirmChange}
        onConfirm={() => { setIsSavechanges(false); handleCloseConfirmChange(); setIsDiscardChanges(true); }}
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
        message="You will not be able to run any jobs until this new group is assigned to one or more data managers."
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

      {showJsonPyload?.length > 0 && (
      <SdShowJsonDialog
        open={showJsonPyload?.length > 0}
        handleClose={() => setShowJsonPayload('')}
        data={[{
          ...(showJsonPyload === 'get' ? {} : { jsonData: showJsonPyload === 'add' ? {
            groupName,
            description,
            users: '',
          } : {
            groupName: selectedGroupDetails?.groupname,
            description: selectedGroupDetails?.groupdesc,
            users: rightSideData?.map((item) => item?.username).join(';'),
          } }),
          url: showJsonPyload === 'get' ? '/wildfly/group/list' : '/wildfly/group/detail',
          swaggerLink: showJsonPyload !== 'add' && (showJsonPyload === 'get' ? '/wildfly/getWildflyGroupList' : '/wildfly/putWildflyGroupDetail')
        }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
