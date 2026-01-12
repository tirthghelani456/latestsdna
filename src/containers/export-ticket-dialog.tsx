/* eslint-disable no-nested-ternary */
/* eslint-disable react/prop-types */
import { Autocomplete, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormControlLabel, FormGroup, MenuItem, Radio, RadioGroup, TextField, Typography } from '@material-ui/core';
import { useState, FC, useEffect, useContext } from 'react';
import WestIcon from '@mui/icons-material/West';
import { SdInput } from 'src/shared/components/sd-input';
import moment from 'moment';
import { projectApi } from 'src/api/project';
import { FolderSelectSingle } from 'src/components/misc/folder-select-single';
import { ProjectContext } from 'src/contexts/project-context';
import { useNavigate } from 'react-router-dom';
import useToast from 'src/hooks/use-toast';
import { darkError, darkNeutral } from 'src/colors';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';

interface ProjectDialogProps {
  open: boolean;
  onClose: () => void;
  exportType: string;
  displayedPath: string;
  totalFlaggedRecord?: number;
  setRowSelectionModel?:any;
  setOpenExportRestore?: (id: boolean) => void;
}

export const ExportTicketDialogs: FC<ProjectDialogProps> = (props) => {
  const { open, onClose, exportType, displayedPath, totalFlaggedRecord, setRowSelectionModel, setOpenExportRestore } = props;
  const navigate = useNavigate();
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [fileLocation, setFileLocation] = useState('');
  const { project } = useContext(ProjectContext);
  const [selectedBrowsePath, setSelectedBrowsePath] = useState('');
  const [isTicketName, setIsTicketName] = useState(false);
  const [sourceProjectsState, setSourceProjectsState] = useState([]);
  const [selectedProject, setSelectedProject] = useState<any>({});
  const [openFolders, setOpenFolders] = useState(false);
  const [ticketName, setTicketName] = useState(
    `${exportType === 'Store' ? 'Store' : 'Restore'}-${moment().format('YYYY-MM-DD-HH-mm-ss')}`
  );
  const [isStoredProject, handleOpenStoredProjectDialog, handleCloseStoredProjectDialog] = useDialog();

  const getSourceProjects = async () => {
    try {
      const res = await projectApi.getCollectionProject('true');
      const availableProjectName = res?.filter((e) => e?.projectName?.length);
      const noProjectName = res?.filter((e) => !e?.projectName);
      const totalProjects = [...availableProjectName, ...noProjectName];
      const jobs = totalProjects?.filter((item) => [2, 8, 11, 13]?.includes(item?.projectTypeId));
      if (!jobs?.length) {
        handleOpenStoredProjectDialog();
        setSourceProjectsState([]);
      } else {
        setSourceProjectsState(jobs);
      }
    } catch (err) {
      console.error('Error : ', err);
    }
  };

  const AddStoreTickets = async () => {
    const payload = {
      ticketType: 'Store',
      sourceProjectName: project?.repoName,
      targetProjectName: selectedProject?.repoName,
      targetPath: selectedBrowsePath,
      ticketLabel: ticketName,
      flowType: project?.projectFlowDescription,
      catalogPath: displayedPath
    };

    try {
      const res = await projectApi.postCatalogTickets(payload);
      handleToastOpen({
        status: true,
        message: res?.message
      });
      setTimeout(() => {
        navigate(`/dashboard/projects/${selectedProject?.storeJobGuid}/tickets`, { state: { state: { type: 'store' } }, replace: true });
      }, 3000);
    } catch (error) {
      console.error(error);
    }

    setTimeout(() => {
      onClose();
    }, 3000);
  };

  const AddRestoreTickets = async () => {
    const payload = {
      ticketType: 'Restore',
      sourceProjectName: project?.repoName,
      flowType: project?.projectFlowDescription,
      targetPath: selectedBrowsePath,
      ticketLabel: ticketName,
      catalogPath: displayedPath
    };

    try {
      const res: any = await projectApi.postCatalogTickets(payload);
      handleToastOpen({
        status: true,
        message: res?.message
      });
      setTimeout(() => {
        navigate(`/dashboard/projects/${project?.jobGuid}/tickets`);
      }, 3000);
    } catch (error) {
      console.error(error);
    }

    setTimeout(() => {
      onClose();
    }, 3000);
  };

  const handleAddTicket = () => {
    if (exportType === 'Store') {
      AddStoreTickets();
    } else {
      AddRestoreTickets();
    }
    setRowSelectionModel([]);
  };

  useEffect(() => {
    if (exportType === 'Store') getSourceProjects();
  }, [exportType]);

  useEffect(() => {
    setFileLocation('CustomRetrieve');
  }, [open]);

  return (
    <>
      <Toast />
      <Dialog
        onClose={onClose} open={open} PaperProps={{ sx: { width: '1050px' }, }} maxWidth="xl"
      >
        <DialogTitle>
          <Typography variant="h4">{`${exportType} flagged files/folders`}</Typography>
          <Typography variant="subtitle1" color={darkNeutral[700]}>{`Total ${totalFlaggedRecord} flagged files/folders`}</Typography>
        </DialogTitle>
        <DialogContent>
          {
            exportType === 'Retrieve' ? (
              <Box display="flex" marginTop="20px">
                <Typography variant="subtitle2" alignSelf="center">Ticket Name</Typography>
                <FormControl variant="outlined">
                  <TextField
                    size="small"
                    placeholder="Enter a desired ticket name"
                    sx={{ ml: '10px', width: '360px' }}
                    id="filled-error-helper-text"
                    value={ticketName}
                    onChange={(event) => {
                      setTicketName(event.target.value);
                      if (event.target.value) {
                        setIsTicketName(false);
                      } else {
                        setIsTicketName(true);
                      }
                    }}
                    helperText={(isTicketName && !ticketName?.length) ? 'Ticket name is required' : ticketName?.length && (!ticketName.match(/^[a-zA-Z0-9_-]*$/) || !(ticketName?.length <= 30)) ? 'Invalid ticket name format' : ''}
                    error={(isTicketName || (ticketName?.length && (!ticketName.match(/^[a-zA-Z0-9_-]*$/) || !(ticketName?.length <= 30))))}
                  />
                </FormControl>
                {
                  ticketName?.length && (!ticketName.match(/^[a-zA-Z0-9_-]*$/) || !(ticketName?.length <= 30)) ? (
                    <Box display="flex" justifyContent="space-around" width="100%">
                      <Typography fontSize="12px" fontWeight="500" variant="caption" sx={{ pt: '15px', color: 'rgba(126, 127, 134, 0.85)' }}>
                        Ticket name accepts only alphabet, number, hyphen and underscore.
                        <br />
                        Character limit: 30.
                      </Typography>
                    </Box>
                  ) : ''
            }
              </Box>
            ) : (
              <>
                <Box display="flex" justifyContent="space-between" marginTop="20px">
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="subtitle2" alignSelf="center">Ticket Name</Typography>
                    <FormControl variant="outlined">
                      <TextField
                        size="small"
                        placeholder="Enter a desired ticket name"
                        sx={{ ml: '10px', width: '360px' }}
                        id="filled-error-helper-text"
                        value={ticketName}
                        onChange={(event) => {
                          setTicketName(event.target.value);
                          if (event.target.value) {
                            setIsTicketName(false);
                          } else {
                            setIsTicketName(true);
                          }
                        }}
                        helperText={(isTicketName && !ticketName?.length) ? 'Ticket name is required' : ticketName?.length && (!ticketName.match(/^[a-zA-Z0-9_-]*$/) || !(ticketName?.length <= 30)) ? 'Invalid ticket name format' : ''}
                        error={(isTicketName || (ticketName?.length && (!ticketName.match(/^[a-zA-Z0-9_-]*$/) || !(ticketName?.length <= 30))))}
                      />
                    </FormControl>
                  </Box>
                  {
              ticketName?.length && (!ticketName.match(/^[a-zA-Z0-9_-]*$/) || !(ticketName?.length <= 30)) ? (
                <Box display="flex" justifyContent="end" width="100%">
                  <Typography fontSize="12px" fontWeight="500" variant="caption" sx={{ pt: '15px', color: 'rgba(126, 127, 134, 0.85)' }}>
                    Ticket name accepts only alphabet, number, hyphen and underscore.
                    <br />
                    Character limit: 30.
                  </Typography>
                </Box>
              ) : ''
            }
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="subtitle2" alignSelf="center">Project</Typography>
                    <Box>
                      <Autocomplete
                        options={sourceProjectsState}
                        getOptionLabel={(option: any) => (option?.projectName ? option?.projectName : option)}
                        isOptionEqualToValue={(option: any, value) => option?.projectName === value}
                        value={selectedProject?.projectName || null}
                        onChange={(e, newValue: any) => {
                          setSelectedProject(newValue);
                        }}
                        renderOption={(prop, option: any) => (
                          <MenuItem key={option?.projectName} value={option?.projectName} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }} {...prop}>
                            {option?.projectName}
                          </MenuItem>
                        )}
                        sx={{
                          ml: '10px',
                          width: '360px',
                          '& .MuiAutocomplete-inputRoot': {
                            paddingRight: '20px !important'
                          },
                          '& .MuiInputBase-root .MuiOutlinedInput-input': {
                            height: '24px !important',
                            minHeight: '24px !important'
                          },
                        }}
                        ListboxProps={
                            {
                              style: {
                                maxHeight: '200px',
                              }
                            }
                          }
                        renderInput={(params) => (
                          <SdInput
                            {...params}
                            name="projectName"
                            variant="outlined"
                            placeholder="Select Project"
                          />
                        )}
                      />
                    </Box>
                  </Box>
                </Box>
                {
                  !selectedProject?.projectName?.length ? (
                    <Typography display="flex" justifyContent="flex-end" variant="subtitle2" fontSize={12} color={darkError.light}>Please select a project</Typography>
                  ) : ''
                }
              </>
            )
          }

          <FormGroup sx={{ mt: '30px' }}>
            <Box fontSize={14} fontWeight={500} lineHeight="24.5px" mb="15px">
              {exportType === 'Store' ? 'Target folder:' : 'Location to retrieve to:'}
            </Box>
            {
  exportType !== 'Store' ? (
    <FormControl>
      <RadioGroup
        aria-labelledby="demo-row-radio-buttons-group-label"
        name="Custom Retrieve - Retrieve all selected files to a specified directory"
        defaultValue="CustomRetrieve"
        onChange={(event) => setFileLocation(event.target.value)}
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
  )
    : ''
}
          </FormGroup>

          <Box display="flex" columnGap={2} mt={exportType !== 'Store' ? '21px' : ''}>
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
                value={selectedBrowsePath.trim()}
                onChange={(event) => setSelectedBrowsePath(event.target.value.trim())}
                error={!selectedBrowsePath?.length && fileLocation === 'CustomRetrieve'}
                helperText={!selectedBrowsePath?.length && fileLocation === 'CustomRetrieve' && 'Please select a path'}
              />
            </FormControl>

            <Button
              variant="outlined"
              onClick={() => {
                setSelectedBrowsePath('');
                setOpenFolders(true);
              }}
              disabled={fileLocation !== 'CustomRetrieve'}
            >
              Browse
            </Button>
          </Box>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'flex-start' }}>
          <Button
            onClick={onClose}
            variant="text"
            startIcon={<WestIcon />}
          >
            Back to Browse
          </Button>
          <Button
            color="primary"
            onClick={handleAddTicket}
            variant="contained"
            disabled={((fileLocation === 'CustomRetrieve' && !selectedBrowsePath?.length) || !ticketName?.length || (ticketName?.length && (!ticketName.match(/^[a-zA-Z0-9_-]*$/) || !(ticketName?.length <= 30))) || (exportType === 'Store' ? !selectedProject?.projectName?.length : false))}
          >
            Add Ticket
          </Button>
        </DialogActions>

        {openFolders && (
        <FolderSelectSingle
          targetValue=""
          onSubmit={(newFolder: string) => {
            if (newFolder) {
              setSelectedBrowsePath(newFolder);
            }
            setOpenFolders(false);
          }}
          pathParts={[]}
          clientMachine={project?.clientmachineId}
          open={openFolders}
          onClose={() => setOpenFolders(false)}
        />
        )}

      </Dialog>

      <ConfirmationDialog
        message="There are currently no ticketed store projects available for storing flagged files or folders."
        onConfirm={() => {
          handleCloseStoredProjectDialog();
          setOpenExportRestore(false);
        }}
        onCancel={() => {
          handleCloseStoredProjectDialog();
          setOpenExportRestore(false);
        }}
        open={isStoredProject}
        confirmText="Ok"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
    </>
  );
};
