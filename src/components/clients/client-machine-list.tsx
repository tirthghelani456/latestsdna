/* eslint-disable no-nested-ternary */
import { useState, useEffect, useContext } from 'react';
import {
  AppBar,
  Box,
  IconButton,
  List,
  ListItemButton,
  TextField,
  Tooltip,
  Typography,
  styled,
} from '@material-ui/core';
import { darkBackground, darkPrimary } from 'src/colors';
import { Close } from '@material-ui/icons';
import SearchIcon from '@mui/icons-material/Search';
import debounce from 'src/shared/utils/debounce';
import { ClientMachineInfoContext } from 'src/contexts/clients-machine-info-context';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import CachedIcon from '@mui/icons-material/Cached';
import { projectApi } from 'src/api/project';
import useToast from 'src/hooks/use-toast';
import { useAuth } from 'src/hooks/use-auth';
import { useDialog } from 'src/hooks/use-dialog';
import InsertLinkIcon from '@mui/icons-material/InsertLink';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import { FabricDataManagerIcon } from 'src/icons/fabric-data-manager-icon';
import { EvoDataManagerIcon } from 'src/icons/evo-data-manager-icon';
import { ResourceUnavailable } from '../resource-unavailable';
import { StatusBadge } from '../status-badge';
import { ConfirmationDialog } from '../confirmation-dialog';

interface IClientMachineList {
  clientMachine?: any;
  setSelectedClientMachineDesc?: (clientMachineDesc: string) => void;
  isLoading?: boolean;
  parentComponent?: string;
  getClientMachine?: () => void;
  selectedClientMachineDesc?: string
}

const HiddenScrollDiv = styled('div')(() => ({
  overflow: 'auto',
  '&::-webkit-scrollbar': {
    width: 0,
  },
}));

export const ClientMachineList = (props: IClientMachineList) => {
  const {
    clientMachine,
    setSelectedClientMachineDesc,
    isLoading,
    getClientMachine,
    parentComponent = '',
    selectedClientMachineDesc
  } = props;
  const { selectedClientInfo, setIsMachineUpdated } = useContext(ClientMachineInfoContext);
  const [clientMachineList, setClientMachineList] = useState([]);
  const [searchedValue, setSearchedValue] = useState('');
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const { logout } = useAuth();
  const [deleteMachineOpen, handleOpenDeleteMachine, handleCloseDeleteMachine] = useDialog();
  const [enableDisableMachineOpen, handleOpenEnableDisableMachine, handleCloseEnableDisableMachine] = useDialog();
  const [isClientEnable, setIsClientEnable] = useState(selectedClientInfo?.isenabled === 'true');

  useEffect(() => {
    setClientMachineList(clientMachine);
  }, [clientMachine]);

  const handleSelectedMachine = (event) => {
    setSelectedClientMachineDesc(event.target.textContent);
    // console.log('Text Content', event.target.textContent);
    localStorage.setItem('clientMachine', event.target.textContent);
  };

  useEffect(() => {
    setIsClientEnable(selectedClientInfo?.isenabled === 'true');
  }, [selectedClientInfo]);

  const handleSearchedClientMachine = (search) => {
    if (search?.length) {
      setSearchedValue(search);
      debounce(() => {
        const searchedData = clientMachine?.filter((item) => item?.clientdesc?.toLowerCase().includes(search.toLowerCase()));
        setClientMachineList(searchedData);
      }, 1000);
    } else {
      debounce(() => {
        setClientMachineList(clientMachine);
      }, 1000);
      setSearchedValue('');
    }
  };

  const handleColor = (item) => {
    let color = '';
    if (item?.isenabled === 'true' && item?.connected === 'true') {
      color = 'rgba(39, 171, 110, 0.5)';
    } else if (item?.isenabled === 'false') {
      color = '#506176';
    } else if (item?.isenabled === 'true' && item?.connected === 'false') {
      color = 'rgba(236, 76, 71, 0.5)';
    }
    return color;
  };

  const handleDeleteClient = (): void => {
    // api
    const deleteClient = async () => {
      try {
        const result = await projectApi.deleteClient(selectedClientInfo?.clientguid);
        getClientMachine();
        localStorage.removeItem('clientMachine');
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

    if (selectedClientInfo?.clientdesc?.toLowerCase() === 'dnaserver') {
      handleToastOpen({
        status: true,
        message: 'You can not delete dnaserver.',
      });
    } else {
      deleteClient();
    }
    handleCloseDeleteMachine();
  };

  const handleRefreshClientMachine = () => {
    getClientMachine();
  };

  const handleEnableDisableClient = (): void => {
    // api
    const payload = {
      clientMachine: `${selectedClientInfo?.clientguid}`
    };

    const postEnableDisableClient = async () => {
      try {
        const result = await projectApi.enableDisableClient(payload);
        setIsMachineUpdated(true);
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
    postEnableDisableClient();
    setIsMachineUpdated(false);
    handleCloseEnableDisableMachine();
  };

  return (
    <>
      <Toast />
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          minWidth: '276px',
          flexDirection: 'column',
          backgroundColor: darkBackground.paper,
        }}
      >
        <HiddenScrollDiv sx={{ backgroundColor: '#1E212A', height: '100%' }}>
          <AppBar component="nav" position="sticky" sx={{ boxShadow: 'none' }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                lineHeight: 'unset',
                p: '6px 24px',
                backgroundColor: 'rgba(80, 97, 118, 0.5)',
              }}
            >
              <Typography variant="subtitle1">{`${parentComponent === 'tapeDevices' ? 'Tape ' : ''}Data Managers`}</Typography>
              {
                parentComponent === 'dataManager' && (
                  <Box display="flex" gap="10px">
                    <IconButton
                      sx={{
                        cursor: 'pointer',
                        p: 0,
                      }}
                      onClick={() => handleOpenDeleteMachine()}
                    >
                      <Tooltip title="Delete Machine" arrow>
                        <RemoveCircleOutlineIcon />
                      </Tooltip>
                    </IconButton>
                    <IconButton
                      sx={{
                        cursor: 'pointer',
                        p: 0,
                      }}
                      onClick={() => handleRefreshClientMachine()}
                    >
                      <Tooltip title="Refresh Machine" arrow>
                        <CachedIcon />
                      </Tooltip>
                    </IconButton>
                    <IconButton
                      sx={{
                        cursor: 'pointer',
                        p: 0,
                      }}
                      onClick={() => handleOpenEnableDisableMachine()}
                    >
                      <Tooltip title={isClientEnable ? 'Client Enabled' : 'Client Disabled'} arrow>
                        {
                          isClientEnable ? <InsertLinkIcon /> : <LinkOffIcon />
                        }
                      </Tooltip>
                    </IconButton>
                  </Box>
                )
              }
            </Box>

            <TextField
              placeholder="Search..."
              fullWidth
              size="small"
              variant="outlined"
              value={searchedValue}
              onChange={(event) => handleSearchedClientMachine(event.target.value)}
              InputProps={{
                sx: { borderRadius: '0px', height: '32px', fontSize: '14px', fontWeight: '300' },
                startAdornment: (
                  <SearchIcon fontSize="small" sx={{ color: 'text.secondary', mr: 1 }} />
                ),
                endAdornment: searchedValue && (
                  <IconButton
                    sx={{ p: 0 }}
                    onClick={() => {
                      setClientMachineList(clientMachine);
                      setSearchedValue('');
                    }}
                  >
                    <Close fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
                  </IconButton>
                ),
              }}
            />

            {isLoading ? (
              <ResourceUnavailable />
            ) : clientMachineList?.length ? (
              <>
                <Box sx={{ p: '6px 18px' }}>
                  {clientMachineList?.map((item, index) => (
                    <List disablePadding>
                      <ListItemButton
                        data-testid={`cm${index}`}
                        key={`${index.toString()}${item?.clientdesc}key`}
                        sx={{
                          p: '4px',
                          fontSize: '13px',
                          ...(((localStorage.getItem('clientMachine') === item?.clientdesc) || (selectedClientMachineDesc === item?.clientdesc)) && {
                            outline: `2px solid ${darkPrimary.main}`,
                          }),
                        }}
                        onClick={(event) => handleSelectedMachine(event)}
                      >
                        <Box width="100%" display="flex" justifyContent="space-between" alignItems="center">
                          <Box display="flex" alignItems="center" gap="10px">
                            <Tooltip title={item.clienttype === 'FABRIC' ? 'Disk cloud data manager' : 'Evolution data manager'}>
                              <IconButton sx={{ padding: 0 }} size="small">
                                {
                                  item.clienttype === 'FABRIC' ? <FabricDataManagerIcon sx={{ marginTop: '5px' }} /> : <EvoDataManagerIcon />
                                }
                              </IconButton>
                            </Tooltip>
                            {item?.clientdesc}
                          </Box>
                          <Box>
                            <StatusBadge
                              color={handleColor(item)}
                              sx={{
                                mr: 1.5,
                              }}
                            />
                          </Box>
                        </Box>
                      </ListItemButton>
                    </List>
                  ))}
                </Box>
              </>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', p: '6px 24px' }}>
                <Typography variant="subtitle2">No Data Manager</Typography>
              </Box>
            )}
          </AppBar>
        </HiddenScrollDiv>
      </Box>
      <ConfirmationDialog
        message="Are you sure you want to delete selected machine from machine list?"
        onCancel={handleCloseDeleteMachine}
        onConfirm={handleDeleteClient}
        open={deleteMachineOpen}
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
        message={`Are you sure you want to ${isClientEnable ? 'disable' : 'enable'} client from machine list? `}
        onCancel={handleCloseEnableDisableMachine}
        onConfirm={handleEnableDisableClient}
        open={enableDisableMachineOpen}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
    </>
  );
};
