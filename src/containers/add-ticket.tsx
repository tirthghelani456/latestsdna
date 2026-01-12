/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
import { useContext, useEffect, useMemo, useState } from 'react';
import type { FC } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormGroup,
  IconButton,
  InputAdornment,
  ListItem,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Radio,
  RadioGroup,
  Select,
  Tooltip,
  Typography,
} from '@material-ui/core';
import WestIcon from '@mui/icons-material/West';
import DesktopMacOutlinedIcon from '@mui/icons-material/DesktopMacOutlined';
import { projectApi } from 'src/api/project';
import { ProjectContext } from 'src/contexts/project-context';
import { SdInput } from 'src/shared/components/sd-input';
import debounce from 'src/shared/utils/debounce';
import useToast from 'src/hooks/use-toast';
import { FolderSelectSingle } from 'src/components/misc/folder-select-single';
import { useAuth } from 'src/hooks/use-auth';
import { ArrowDropDown } from '@material-ui/icons';
import { darkPrimary } from 'src/colors';
import { SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import { FolderSelect } from 'src/components/misc/folder-select';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';

interface ProjectDialogProps {
  open: boolean;
  onClose: () => void;
  setIsALETicketAdded: (id: object) => void;
  setIsALEStart: (id: boolean) => void;
}

interface DataManager {
  ClientGuid: string;
  ClientOs: string;
  Description: string;
  Id: string;
}

export const AddTicketDialog: FC<ProjectDialogProps> = (props) => {
  const { open, onClose, setIsALETicketAdded, setIsALEStart } = props;
  const { project } = useContext(ProjectContext);
  const [deleteMachineOpen, handleOpenDeleteMachine, handleCloseDeleteMachine] = useDialog();

  const [dataManager, setDataManager] = useState<DataManager>({ ClientGuid: '', ClientOs: '', Description: '', Id: '' });
  const [configuration, setConfiguration] = useState<any>([]);
  const [selectedConfiguration, setSelectedConfiguration] = useState('');
  const [selectedConfigurationName, setSelectedConfigurationName] = useState('');
  const [selectedConfigDesc, setSelectedConfigDesc] = useState('');
  const [ticketLocation, setTicketLocation] = useState('');
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [aleFileInfo, setAleFileInfo] = useState<any>([]);
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [sourceName, setSourceName] = useState('');
  const [sourcePath, setSourcePath] = useState('');
  const [sourceNameSample, setSourceNameSample] = useState('');
  const [sourcePathSample, setSourcePathSample] = useState('');
  const [ticketLocationBrowse, setTicketLocationBrowse] = useState<boolean>(false);
  const [fileBrowse, setFileBrowse] = useState<boolean>(false);
  const [mediaBrowse, setMediaBrowse] = useState<boolean>(false);
  const [fileLocation, setFileLocation] = useState('');
  const [selectedBrowseFilePath, setSelectedBrowseFilePath] = useState('');
  const [selectedMediaBrowsePath, setSelectedMediaBrowsePath] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { logout } = useAuth();

  const getArchiveClient = async () => {
    try {
      const resp = await projectApi.getArchiveClient(project?.repoGuid);
      setDataManager(resp);
    } catch (error) {
      console.log(error);
    }
  };

  const getMediaPathList = async () => {
    try {
      const res = await projectApi.getMediaPathList(project?.clientmachineId, 1, 0);
      setSelectedMediaBrowsePath([...res]);
    } catch (error) {
      console.log(error);
    }
  };

  const deleteMediaPath = async (path) => {
    const payload = {
      repoGuid: project?.repoGuid,
      clientMachineId: project?.clientmachineId,
      selectedPaths: path,
      amaSet: 1,
      nativeSet: 0
    };

    try {
      const res = await projectApi.deleteMediaPath(payload);
      handleToastOpen({
        status: res?.success !== '0',
        message: res?.message
      });
    } catch (error) {
      console.log(error);
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message
      });
    }
  };

  const addVerifyMediaPath = async (path) => {
    const payload = {
      repoGuid: project?.repoGuid,
      clientMachineId: project?.clientmachineId,
      pathNames: path,
      amaSet: 1,
      nativeSet: 0
    };

    try {
      const res = await projectApi.verifyMediaPath(payload);
      handleToastOpen({
        status: res?.success !== '0',
        message: res?.message
      });
    } catch (error) {
      console.log(error);
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message
      });
    }
  };

  // const getTickets = async (isItemLocked) => {
  //   try {
  //     const result = await projectApi.getAllTickets(project?.jobGuid, project?.repoGuid, project?.jobType);
  //     // if (mounted.current) {
  //     // setTicketsRecords(result?.tickets);
  //     if (isItemLocked === 'false') {
  //       setIsLoading(false);
  //     }
  //     // }
  //   } catch (err) {
  //     console.error(err);
  //     setIsLoading(false);
  //     if (err?.response?.status === 401) { await logout(); }
  //   }
  // };

  const getTicketConfiguration = async () => {
    try {
      const resp = await projectApi.getTicketConfiguration(project?.repoGuid, project?.jobGuid, project?.jobType);
      if (resp?.length) {
        setConfiguration(resp);
        setSelectedConfiguration(resp[0]?.Filename);
        setSelectedConfigurationName(resp[0]?.Name.toLowerCase());
        setSelectedConfigDesc(resp[0]?.Description);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const getAleFileInfo = async () => {
    try {
      const resp = await projectApi.getAleFileInfo(dataManager?.ClientGuid, ticketLocation);
      if (resp?.length) {
        setAleFileInfo(resp);
      } else if (resp?.success === '0') {
        setAleFileInfo([]);
        setSourceName('');
        setSourcePath('');
        setSourcePathSample('');
        setSourceNameSample('');
        handleToastOpen({
          status: false,
          message: 'ALE filename not found'
        });
      }
      setIsLoading(false);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getArchiveClient();
    getTicketConfiguration();
    getMediaPathList();
  }, []);

  useEffect(() => {
    if (project?.jobType !== 'ARCHIVETICKET') {
      if (Object.keys(dataManager)?.length && ticketLocation?.length && selectedConfiguration?.includes('ALE')) {
        debounce(() => {
          setIsLoading(true);
          getAleFileInfo();
        }, 2000);
      }
    }
  }, [ticketLocation]);

  useEffect(() => {
    setFileLocation('CustomRetrieve');
  }, [open]);

  useMemo(() => {
    configuration?.map((i) => {
      if (i?.Filename === selectedConfiguration) {
        setSelectedConfigDesc(i?.Description);
      }
    });
  }, [selectedConfiguration]);

  const handleTicketLocation = (e) => {
    setTicketLocation(e.target.value.trim());
  };

  useMemo(() => {
    if (aleFileInfo?.length && sourcePath?.length) {
      aleFileInfo?.map((item) => {
        if (item?.id === sourcePath) {
          setSourcePathSample(item?.sample);
        }
      });
    }
  }, [aleFileInfo, sourcePath]);

  useMemo(() => {
    if (aleFileInfo?.length && sourceName?.length) {
      aleFileInfo?.map((item) => {
        if (item?.id === sourceName) {
          setSourceNameSample(item?.sample);
        }
      });
    }
  }, [aleFileInfo, sourceName]);

  // const postCheckTicketLock = async (result) => {
  //   const checkTicketLockPayload = {
  //     repoGuid: project?.repoGuid,
  //     jobGuid: project?.jobGuid,
  //     jobType: project?.jobType,
  //     processId: result?.processId,
  //     ticketType: 'other',
  //     ticketId: ticketLocation
  //   };

  //   try {
  //     const res = await projectApi.postCheckTicketLock(checkTicketLockPayload);
  //     await getTickets(res?.itemLocked);
  //     if (res?.itemLocked === 'true') {
  //       setIsALETicketAdded(result);
  //       setIsALEStart(true);
  //     }
  //   } catch (err) {
  //     handleToastOpen({
  //       status: false,
  //       message: err?.response?.data?.message
  //     });
  //     if (err?.response?.status === 401) { await logout(); }
  //   }
  // };

  const convertTickets = async () => {
    const payload = {
      repoGuid: project?.repoGuid,
      configData: '',
      jobType: 'ARCHIVETICKET',
      jobGuid: project?.jobGuid,
      ticketType: 'other',
      ticketId: selectedConfigurationName?.includes('interplay') ? `interplay:/${ticketLocation}` : ticketLocation,
      targetType: '',
      targetPath: '',
      configFile: selectedConfiguration,
      linkBase: false
    };

    try {
      const result = await projectApi.convertTickets(payload);
      if (result?.success === '1' && result?.processId) {
        setIsALETicketAdded(result);
        setIsALEStart(true);
      }
      handleToastOpen({
        status: result?.success !== '0',
        message: result?.message
      });
    } catch (error) {
      console.log(error);
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message
      });
    }
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  const handleAddTicket = (): void => {
    // api
    const payload = {
      repoGuid: project?.repoGuid,
      configData: (sourceName?.length || sourcePath?.length) ? `${sourceName},${sourcePath}` : '',
      jobType: project?.jobType,
      jobGuid: project?.jobGuid,
      ticketType: 'other',
      ticketId: selectedConfigurationName?.includes('interplay') ? `interplay:/${ticketLocation}` : ticketLocation,
      targetType: 'DIRECTORY',
      targetPath: selectedBrowseFilePath || '',
      configFile: selectedConfiguration,
      linkBase: false
    };

    const postConvertTicktes = async () => {
      try {
        const result = await projectApi.postConvertTickets(payload);
        handleToastOpen({
          status: true,
          message: `${result?.message}`
        });
        // await postCheckTicketLock(result);
        if (result?.success === '1' && result?.processId) {
          setIsALETicketAdded(result);
          setIsALEStart(true);
        }
      } catch (err) {
        handleToastOpen({
          status: false,
          message: `${err.data.message}`
        });
        if (err?.response?.status === 401) { await logout(); }
      }
    };
    postConvertTicktes();
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  const handleRemoveMediaFolder = async () => {
    // const removedItem = [];
    // selectedMediaBrowsePath?.filter((e) => {
    //   if (!rowSelectionModel?.includes(e)) {
    //     return removedItem?.push(e);
    //   }
    // });
    // setSelectedMediaBrowsePath([...removedItem]);
    await deleteMediaPath(rowSelectionModel);
    await getMediaPathList();
    handleCloseDeleteMachine();
  };

  const columns: GridColDef[] = [
    {
      field: 'path',
      flex: 6,
      sortable: true,
      disableColumnMenu: true,
      headerAlign: 'left',
      resizable: false,
      renderHeader: () => (
        <Box>
          <Typography variant="body2">Paths</Typography>
        </Box>
      ),
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;

        return (
          <Tooltip title={row} arrow>
            <Typography
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {row}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'icon',
      flex: 1,
      sortable: false,
      disableColumnMenu: true,
      headerAlign: 'right',
      resizable: false,
      renderHeader: () => (
        <Box display="flex" gap={2}>
          <IconButton sx={{ p: 0 }} onClick={() => { setMediaBrowse(true); }}>
            <AddCircleOutlineIcon />
          </IconButton>
          <IconButton sx={{ p: 0 }} onClick={() => handleOpenDeleteMachine()} disabled={rowSelectionModel?.length < 1}>
            <RemoveCircleOutlineIcon />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <>
      <Toast />
      <Dialog onClose={onClose} open={open} PaperProps={{ sx: { width: '1050px' } }} maxWidth="xl">
        <DialogTitle>Please select a folder where your tickets are located</DialogTitle>
        <DialogContent>
          <FormGroup sx={{ display: 'flex', flexDirection: 'row' }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: '20px',
                width: '100%',
              }}
            >
              <Box width="30%">
                <Typography variant="subtitle2" color="textPrimary">Data Manager</Typography>
                <FormControl sx={{ width: '300px' }} variant="outlined">
                  <OutlinedInput
                    spellCheck={false}
                    size="small"
                    sx={{ mt: '5px' }}
                    startAdornment={(
                      <InputAdornment position="start">
                        <DesktopMacOutlinedIcon sx={{ color: 'text.disabled' }} />
                      </InputAdornment>
                        )}
                    value={dataManager?.Description}
                    inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
                    id="dnaserver"
                  />
                </FormControl>
              </Box>

              <Box width="70%">
                <Typography variant="subtitle2" color="textPrimary">Configuration</Typography>
                <FormControl sx={{ width: '100%' }} variant="outlined">
                  <Select
                    size="small"
                    data-testid="path"
                    defaultValue="contains"
                    sx={{ mt: '5px', fontSize: '12px' }}
                    value={selectedConfiguration}
                    onChange={(e) => {
                      configuration?.map((data) => {
                        if (data?.Filename === e.target.value) {
                          setSelectedConfigurationName(data?.Name?.toLowerCase());
                        }
                      });
                      setSelectedConfiguration(e.target.value);
                    }}
                  >
                    {
            configuration?.map((item) => (
              <MenuItem selected value={item?.Filename}>{item?.Name}</MenuItem>
            ))
          }
                  </Select>
                </FormControl>
              </Box>
            </Box>
          </FormGroup>

          <Box mt="21px">
            <Typography variant="subtitle2" color="textPrimary">Ticket Location</Typography>
            <Box display="flex" columnGap={2} alignItems="end">
              <FormControl
                fullWidth variant="outlined"
              >
                <SdInput
                  variant="outlined"
                  spellCheck={false}
                  size="small"
                  id="path"
                  value={ticketLocation.trim()}
                  onChange={(e) => handleTicketLocation(e)}
                  sx={{ mt: '5px' }}
                  error={!(ticketLocation?.trim()?.length)}
                  helperText={!(ticketLocation?.trim()?.length) ? 'This field is required' : ''}
                  InputProps={selectedConfigurationName?.includes('interplay') && {
                    startAdornment: (
                      <Typography variant="body2">interplay:/</Typography>
                    ),
                  }}
                />
              </FormControl>
              <Button
                variant="outlined"
                onClick={() => setTicketLocationBrowse(true)}
              >
                Browse
              </Button>
            </Box>
          </Box>

          <Box mt="21px">
            <Typography variant="subtitle2" color="textPrimary">Configuration Description</Typography>
            <Box sx={{ mt: '5px', backgroundColor: '#1E212A', height: '100px', overflow: 'auto', borderRadius: '6px', border: '1px solid rgba(124, 133, 162, 0.5)' }}>
              <ListItem>
                <ListItemText primary={selectedConfigDesc} />
              </ListItem>
            </Box>
          </Box>
          {
    selectedConfiguration?.includes('ALE') ? (
      <Box mt="21px">
        <FormControlLabel
          label="ALE Conform Fields:"
          labelPlacement="start"
          sx={{ ml: 0, alignItems: 'baseline' }}
          control={(
            <Box display="flex" gap={2} ml={2}>
              <Box>
                <Typography variant="body2">Search File Name:</Typography>
                <Select
                  size="small"
                  data-testid="path"
                  defaultValue="Source Name Column"
                  sx={{ mt: '5px', width: '300px', fontSize: '12px' }}
                  value={sourceName}
                  onChange={(e) => setSourceName(e.target.value)}
                  IconComponent={(iconProps) => (
                    isLoading ? (
                      <CircularProgress
                        size={20}
                        color="primary"
                        {...iconProps}
                      />
                    ) : (
                      <ArrowDropDown {...iconProps} />
                    )
                  )}
                >
                  <MenuItem disabled value="Source Name Column">Source Name Column</MenuItem>
                  {
           aleFileInfo?.length > 0 && aleFileInfo.map((item) => (
             <MenuItem value={item?.id}>{item?.name}</MenuItem>
           ))
          }
                </Select>
                <Typography variant="subtitle2" color="textSecondary">
                  {sourceNameSample}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2">Search File Path:</Typography>
                <Select
                  size="small"
                  data-testid="path"
                  defaultValue="Source Path Column"
                  sx={{ mt: '5px', width: '300px', fontSize: '12px' }}
                  value={sourcePath}
                  onChange={(e) => setSourcePath(e.target.value)}
                  IconComponent={(iconProps) => (
                    isLoading ? (
                      <CircularProgress
                        size={20}
                        color="primary"
                        {...iconProps}
                      />
                    ) : (
                      <ArrowDropDown {...iconProps} />
                    )
                  )}
                >
                  <MenuItem disabled value="Source Path Column">Source Path Column</MenuItem>
                  {
                 aleFileInfo?.length > 0 && aleFileInfo.map((item) => (
                   <MenuItem value={item?.id}>{item?.name}</MenuItem>
                 ))
          }
                </Select>
                <Typography variant="subtitle2" color="textSecondary">
                  {sourcePathSample}
                </Typography>
              </Box>
            </Box>
                  )}
        />
      </Box>
    ) : ''
}

          {
  (project?.jobType === 'ARCHIVETICKET' && !selectedConfigurationName?.includes('avid interplay')) && (
    <>
      <Box fontSize={14} fontWeight={500} lineHeight="24.5px" mb="5px" mt="21px">
        Media Folders
      </Box>
      <Box sx={{ height: '200px', width: '100%' }}>
        <SdTable
          // loading={projectHistoryState?.isLoading === true}
          columns={columns}
          rows={selectedMediaBrowsePath}
          checkboxSelection
          headerColor={darkPrimary.dark}
          autoHeight={false}
          density="compact"
          getRowId={(params) => params}
          hideFooter
          pagination={false}
          rowSelectionModel={rowSelectionModel}
          onRowSelectionModelChange={(ids) => setRowSelectionModel(ids)}
        />
      </Box>
    </>
  )
}

          {
  project?.jobType !== 'ARCHIVETICKET' && (
    <>
      <FormGroup sx={{ mt: '21px' }}>
        <Box fontSize={14} fontWeight={500} lineHeight="24.5px" mb="15px">
          Location to retrieve to:
        </Box>
        <FormControl>
          <RadioGroup
            aria-labelledby="demo-row-radio-buttons-group-label"
            name="Custom Retrieve - Retrieve all selected files to a specified directory"
            defaultValue="CustomRetrieve"
            onChange={(event) => {
              if (fileLocation !== 'SourceRetrieve') {
                setSelectedBrowseFilePath('');
              }
              setFileLocation(event.target.value);
            }}
          >
            <FormControlLabel
              value="SourceRetrieve"
              control={<Radio />}
              label="Source Retrieve - Retrieve all selected files to their original location"
            />
            <FormControlLabel
              value="CustomRetrieve"
              control={<Radio />}
              label="Custom Retrieve - Retrieve all selected files to a specified directory"
            />
          </RadioGroup>
        </FormControl>
      </FormGroup>

      <Box display="flex" columnGap={2} mt="21px">
        <FormControl
          fullWidth variant="outlined"
          disabled={fileLocation !== 'CustomRetrieve'}
        >
          <SdInput
            variant="outlined"
            spellCheck={false}
            size="small"
            id="path"
            disabled={fileLocation !== 'CustomRetrieve'}
            value={selectedBrowseFilePath.trim()}
            onChange={(event) => setSelectedBrowseFilePath(event.target.value.trim())}
            error={!selectedBrowseFilePath?.length && fileLocation === 'CustomRetrieve'}
            helperText={!selectedBrowseFilePath?.length && fileLocation === 'CustomRetrieve' && 'Please select a path'}
          />
        </FormControl>

        <Button
          variant="outlined"
          onClick={() => {
            setFileBrowse(true);
          }}
          disabled={(fileLocation !== 'CustomRetrieve')}
        >
          Browse
        </Button>
      </Box>
    </>
  )
}

        </DialogContent>

        <DialogActions sx={{ justifyContent: 'flex-start' }}>
          <Button onClick={onClose} variant="text" startIcon={<WestIcon />}>
            Back to Browse
          </Button>
          <Button
            color="primary"
            onClick={project?.jobType === 'ARCHIVETICKET' ? convertTickets : handleAddTicket}
            disabled={!(ticketLocation?.trim()?.length) || (project?.jobType !== 'ARCHIVETICKET' && (fileLocation === 'CustomRetrieve' && !selectedBrowseFilePath?.length)) || (selectedConfiguration?.includes('ALE') && !sourceName?.length)}
            variant="contained"
          >
            Add Ticket
          </Button>
        </DialogActions>
      </Dialog>

      {ticketLocationBrowse && (
      <FolderSelectSingle
        targetValue=""
        ticketInterplayPath={selectedConfigurationName?.includes('interplay')}
        onSubmit={(newFolder: string) => {
          if (newFolder) {
            setTicketLocation(newFolder);
          }
          setTicketLocationBrowse(false);
        }}
        pathParts={[]}
        clientMachine={project?.clientmachineId}
        open={ticketLocationBrowse}
        onClose={() => setTicketLocationBrowse(() => false)}
      />
      )}

      {fileBrowse && (
      <FolderSelectSingle
        targetValue=""
        onSubmit={(newFolder: string) => {
          if (newFolder) {
            setSelectedBrowseFilePath(newFolder);
          }
          setFileBrowse(false);
        }}
        pathParts={[]}
        clientMachine={project?.clientmachineId}
        open={fileBrowse} onClose={() => setFileBrowse(() => false)}
      />
      )}

      {mediaBrowse && (
      <FolderSelect
        open={mediaBrowse}
        onClose={() => setMediaBrowse(() => false)}
        onSubmit={async (newFolders: string[]) => {
          if (newFolders?.length) {
            // setSelectedMediaBrowsePath([...selectedMediaBrowsePath, ...newFolders]);

            await addVerifyMediaPath(newFolders);
            await getMediaPathList();
          }
          setMediaBrowse(false);
        }}
        pathParts={[]}
        existingJobs={selectedMediaBrowsePath || []}
        clientMachine={project?.clientmachineId}
      />
      )}
      {/* <FolderSelectSingle
              targetValue=""
              onSubmit={(newFolder: string) => {
                if (newFolder) {
                  setSelectedMediaBrowsePath([...selectedMediaBrowsePath, newFolder]);
                }
                setMediaBrowse(false);
              }}
              pathParts={[]}
              clientMachine={project?.clientmachineId}
            /> */}

      <ConfirmationDialog
        title="Warning"
        message="Are you sure you want to delete selected media path ?"
        open={deleteMachineOpen}
        onCancel={handleCloseDeleteMachine}
        onConfirm={handleRemoveMediaFolder}
        confirmBtncolor="success"
        cancelBtnColor="error"
        confirmText="Yes"
        cancelText="No"
        variant="warning"
      />

    </>
  );
};

AddTicketDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  setIsALETicketAdded: PropTypes.func,
  setIsALEStart: PropTypes.func
};
