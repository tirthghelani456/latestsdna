/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
/* eslint-disable no-nested-ternary */
import { useState, useEffect, useContext } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  FormGroup,
  Grid,
  IconButton,
  InputAdornment,
  Tooltip,
  Typography,
  styled,
} from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { darkPrimary } from 'src/colors';
import { projectApi } from 'src/api/project';
import { useMounted } from 'src/hooks/use-mounted';
import { ClientMachineInfoContext } from 'src/contexts/clients-machine-info-context';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DesktopMacRoundedIcon from '@mui/icons-material/DesktopMacRounded';
import PersonIcon from '@mui/icons-material/Person';
import GroupsIcon from '@mui/icons-material/Groups';
import { SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import useToast from 'src/hooks/use-toast';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { GetJsonIcon } from 'src/icons/get-json';

const Divider = styled('div')(() => ({
  marginTop: '20px',
  borderBottom: '1px solid #2A2F3C',
}));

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

export const GeneralInfo = () => {
  const { selectedClientInfo, setIsMachineUpdated } = useContext(ClientMachineInfoContext);
  const [isSavechanges, setIsSavechanges] = useState(false);
  const [isValidEmail, setIsValidEmail] = useState(false);

  const [userGroupData, setUserGroupData] = useState({
    users: [],
    groups: [],
  });
  const leftSideData = [];
  const rightSideData = [];
  const mounted = useMounted();
  const { Toast, handleOpen: handleToastOpen } = useToast();

  const [leftSideListData, setLeftSideListData] = useState(null);
  const [rightSideListData, setRightSideListData] = useState(null);
  const [initialRightSideListData, setInitialRightSideListData] = useState(null);
  const [leftSelectedData, setLeftSelectedData] = useState([]);
  const [rightSelectedData, setRightSelectedData] = useState([]);
  const [emailNotification, setEmailNotification] = useState('');
  const [runAsUSer, setRunAsUser] = useState('');
  const [allData, setAllData] = useState([]);
  const [showJsonPyload, setShowJsonPayload] = useState('');

  useEffect(() => {
    if (selectedClientInfo?.defaultuser !== runAsUSer) {
      if (emailNotification?.length && isValidEmail) {
        setIsSavechanges(false);
      } else {
        setIsSavechanges(true);
      }
    } else if ((selectedClientInfo?.emailnotification !== emailNotification)) {
      if (emailNotification?.length && isValidEmail) {
        setIsSavechanges(false);
      } else {
        setIsSavechanges(true);
      }
    } else if ((JSON.stringify(initialRightSideListData) !== JSON.stringify(rightSideListData))) {
      if (emailNotification?.length && isValidEmail) {
        setIsSavechanges(false);
      } else {
        setIsSavechanges(true);
      }
    } else {
      setIsSavechanges(false);
    }
  }, [runAsUSer, emailNotification, selectedClientInfo?.defaultuser, selectedClientInfo?.emailnotification, initialRightSideListData, rightSideListData]);

  useEffect(() => {
    const result = selectedClientInfo?.emailnotification;
    setEmailNotification(result);
  }, [selectedClientInfo]);

  const removedDuplicate = () => {
    if (rightSideListData?.length) {
      const testright = rightSideListData?.map((e) => e?.userName);
      const uniqueRecord = allData?.filter((e) => !testright?.includes(e?.userName));
      setLeftSideListData(uniqueRecord);
    } else {
      setLeftSideListData(allData);
    }
  };

  useEffect(() => {
    removedDuplicate();
  }, [rightSideListData]);

  const updatedData = () => {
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

    selectedClientInfo?.users?.forEach((item, index) => rightSideData.push({
      userName: item?.split('|')?.[0],
      fullName: item?.split('|')?.[1] !== 'null' ? item?.split('|')?.[1] : `${item?.split('|')?.[0]} group`,
      type: item?.split('|')?.[1] !== 'null' ? 'selectedClient' : 'groups',
      id: `selectedClient${index}`,
    }));

    setAllData(leftSideData);
    setLeftSideListData(leftSideData);
    setRightSideListData(rightSideData);
    setInitialRightSideListData(rightSideData);
  };

  useEffect(() => {
    updatedData();
  }, [userGroupData, selectedClientInfo]);

  // api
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

  useEffect(() => {
    getUserGroups().catch(console.error);
    setRunAsUser(selectedClientInfo);
  }, []);

  useEffect(() => {
    setRunAsUser(selectedClientInfo?.defaultuser);
  }, [selectedClientInfo]);

  const customList = (title: React.ReactNode, items, isLeft: boolean) => (
    <Box sx={{ width: '515', height: '420px' }}>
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

  // eslint-disable-next-line consistent-return
  const handleEmailNotification = (value) => {
    setEmailNotification(value);
    if (!(value?.match(/^(?=.*@)(?=.*\.).+$/))) {
      setIsValidEmail(true);
    } else {
      setIsValidEmail(false);
    }
  };

  const handleSaveChanges = async () => {
    // api
    const payload = {
      clientName: selectedClientInfo?.clientdesc,
      clientOS: selectedClientInfo?.ostype,
      defaultUser: runAsUSer,
      clientUsers: rightSideListData?.map((item) => item.userName),
      clientEnabled: selectedClientInfo?.isenabled,
      clientIPMapping: '',
      defaultPortalFolder: '',
      notifyEmailAddress: emailNotification?.length ? emailNotification : ''
    };

    try {
      const resp = await projectApi.updateClient(selectedClientInfo?.clientguid, payload);
      setIsMachineUpdated(true);
      handleToastOpen({
        status: true,
        message: resp.message
      });
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message
      });
    }
    setIsSavechanges(false);
    setIsMachineUpdated(false);
  };

  return (
    <>
      <Toast />
      <Box display="flex" justifyContent="space-between" sx={{ position: 'sticky', top: 0, background: 'black', zIndex: '1', p: '24px 24px 15px 24px' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Typography
            variant="h4"
            fontWeight="600"
          >
            General Information
          </Typography>
          <IconButton sx={{ p: 0 }} onClick={() => setShowJsonPayload('get')}>
            <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
          </IconButton>
        </Box>

        <Box display="flex" gap="44px">
          {/*
          <Button
            size="small"
            disabled={!isSavechanges}
            onClick={handleSaveChanges}
          >
            Save changes
          </Button>
          */}
          <SdButtonGroup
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
          <Box width="50%">
            <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '20px', rowGap: '20px' }}>
              <Box
                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', width: '100%' }}
              >
                <FormControlLabel
                  label="Name: "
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
                      sx={{ flexGrow: 1, ml: '117px' }}
                      variant="outlined"
                    >
                      <SdInput
                        disabled
                        variant="outlined"
                        value={selectedClientInfo?.clientdesc || ''}
                        size="small"
                      />
                    </FormControl>
                  )}
                />
              </Box>
              <Box
                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', width: '100%' }}
              >
                <FormControlLabel
                  label="GUID: "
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
                      sx={{ flexGrow: 1, ml: '121px' }}
                      variant="outlined"
                    >
                      <SdInput
                        variant="outlined"
                        disabled
                        value={selectedClientInfo?.clientguid || ''}
                        spellCheck={false}
                        size="small"
                      />
                    </FormControl>
                  )}
                />
              </Box>

              <Box
                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', width: '100%' }}
              >
                <FormControlLabel
                  label="Operating System: "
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
                      sx={{ flexGrow: 1, ml: '35px' }}
                      variant="outlined"
                    >
                      <SdInput
                        variant="outlined"
                        disabled
                        value={selectedClientInfo?.opersystem || ''}
                        size="small"
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start" sx={{ color: '#7E7F86D9' }}>
                              <DesktopMacRoundedIcon />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </FormControl>
                  )}
                />
              </Box>
              <Box
                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', width: '100%' }}
              >
                <FormControlLabel
                  label="Connection Status: "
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
                      sx={{ flexGrow: 1, ml: '31px' }}
                      variant="outlined"
                    >
                      <SdInput
                        variant="outlined"
                        sx={{
                          '& .MuiOutlinedInput-input': {
                            color: (selectedClientInfo?.isenabled === 'true' && selectedClientInfo?.connected === 'true') ? 'success.main' : (selectedClientInfo?.isenabled === 'true' && selectedClientInfo?.connected === 'false') ? 'error.main' : (selectedClientInfo?.isenabled === 'false' && selectedClientInfo?.connected === 'false') ? '#7E7F86' : '#7E7F86'
                          }
                        }}
                        value={(selectedClientInfo?.isenabled === 'true' && selectedClientInfo?.connected === 'true') ? 'Connected' : (selectedClientInfo?.isenabled === 'true' && selectedClientInfo?.connected === 'false') ? 'Disconnected' : (selectedClientInfo?.isenabled === 'false' && selectedClientInfo?.connected === 'false') ? 'Disabled' : ''}
                        size="small"
                      />
                    </FormControl>
                  )}
                />
              </Box>
            </FormGroup>
          </Box>
          <Box width="50%">
            <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '20px', rowGap: '20px' }}>
              <Box
                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', width: '100%' }}
              >
                <FormControlLabel
                  label="Agent Version: "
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
                      sx={{ flexGrow: 1, ml: '61px' }}
                      variant="outlined"
                    >
                      <SdInput
                        variant="outlined"
                        disabled
                        value={selectedClientInfo?.version || ''}
                        size="small"
                      />
                    </FormControl>
                  )}
                />
              </Box>
              <Box
                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', width: '100%' }}
              >
                <FormControlLabel
                  label="Default Run as User: "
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
                      sx={{ flexGrow: 1, ml: '23px' }}
                      variant="outlined"
                    >
                      <SdInput
                        variant="outlined"
                        value={runAsUSer || ''}
                        onChange={(e) => setRunAsUser(e.target.value)}
                        size="small"
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <EditRoundedIcon />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </FormControl>
                  )}
                />
              </Box>
              <Box
                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', width: '100%' }}
              >
                <FormControlLabel
                  label="Email Notification: "
                  labelPlacement="start"
                  sx={{
                    ml: 0,
                    whiteSpace: 'nowrap',
                    width: '100%',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexDirection: 'row-reverse',
                    gap: '40px',
                  }}
                  control={(
                    <FormControl
                      sx={{ flexGrow: 1 }}
                      variant="outlined"
                    >
                      <SdInput
                        variant="outlined"
                        value={emailNotification}
                        onChange={(event) => handleEmailNotification(event.target.value)}
                        size="small"
                        error={emailNotification?.length && isValidEmail}
                        helperText={
                          emailNotification?.length && isValidEmail
                            ? 'Not a valid Email Address'
                            : ''
                        }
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
            User/Group Access List
          </Typography>

          <Box>
            <Grid container>
              <Grid item xs={7}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mt="15px">
                  <Typography variant="subtitle2" fontWeight="light">
                    Available users/groups:
                    {' '}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={5}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mt="15px">
                  <Typography variant="subtitle2" fontWeight="light">
                    Authorized users for selected data manager:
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
                  {customList('Choices', leftSideListData, true)}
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
                  {customList('Chosen', rightSideListData, false)}
                </Grid>
              </Grid>
            </Box>
          </Box>
        </Box>
      </Box>

      {showJsonPyload?.length > 0 && (
      <SdShowJsonDialog
        open={showJsonPyload?.length > 0}
        handleClose={() => setShowJsonPayload('')}
        data={[{
          ...(showJsonPyload === 'save' ? { jsonData: {
            clientName: selectedClientInfo?.clientdesc,
            clientOS: selectedClientInfo?.ostype,
            defaultUser: runAsUSer,
            clientUsers: rightSideListData?.map((item) => item.userName),
            clientEnabled: selectedClientInfo?.isenabled,
            clientIPMapping: '',
            defaultPortalFolder: '',
            notifyEmailAddress: emailNotification?.length ? emailNotification : ''
          } } : {}),
          ...(showJsonPyload === 'save' ? { queryParams: {
            clientMachine: selectedClientInfo?.clientguid
          } } : {}),
          url: '/wildfly/clients',
          swaggerLink: showJsonPyload === 'get' ? '/wildfly/getWildflyClients' : '/wildfly/putWildflyClientsClientmachine'
        }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
