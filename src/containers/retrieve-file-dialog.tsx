/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
import { useContext, useEffect, useMemo, useState } from 'react';
import type { FC } from 'react';
import PropTypes from 'prop-types';
import {
  Backdrop,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormGroup,
  IconButton,
  InputAdornment,
  Modal,
  OutlinedInput,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from '@material-ui/core';
import moment from 'moment';
import EventIcon from '@mui/icons-material/Event';
import WestIcon from '@mui/icons-material/West';
import DesktopMacOutlinedIcon from '@mui/icons-material/DesktopMacOutlined';
import { useNavigate, useParams } from 'react-router-dom';
import { projectApi } from 'src/api/project';
import { FolderSelectSingle } from 'src/components/misc/folder-select-single';
import useToast from 'src/hooks/use-toast';
import { ProjectContext } from 'src/contexts/project-context';
import { useAuth } from 'src/hooks/use-auth';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { StaticDateTimePicker } from '@mui/x-date-pickers/StaticDateTimePicker';
import { SdInput } from 'src/shared/components/sd-input';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import { hideOptions } from 'src/shared/utils/hide-options';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';

interface ProjectDialogProps {
  open: boolean;
  onClose: () => void;
  data?: any;
  path?: string;
  searchedData?: Array<{}>;
  checkedValue?: any;
  parent?: string
}

const modalStyle = {
  position: 'absolute' as 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 800,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

// const typeOptions = ['ARCHIVE', 'SOMETHINGELSE'];

export const RetrieveFileDialog: FC<ProjectDialogProps> = (props) => {
  const { open, onClose, data, path, searchedData, checkedValue, parent } = props;
  const { logout } = useAuth();
  const { jobGuid } = useParams();
  const navigate = useNavigate();
  const persistedRetrieveData: any = JSON.parse(localStorage.getItem('persistedRetrieveData')) || {};
  const { project, setProject } = useContext(ProjectContext);
  const [isOpenBrowse, setIsOpenBrowse] = useState(false);
  const [selectedBrowsePath, setSelectedBrowsePath] = useState(persistedRetrieveData?.path || '');
  const [fileLocation, setFileLocation] = useState(persistedRetrieveData?.fileLocation || 'CustomRetrieve');
  const [fileCopy, setFileCopy] = useState('');
  const [ticketName, setTicketName] = useState(
    parent === 'searchClips' ? `Clip-${moment().format('YYYY-MM-DD-HH-mm-ss')}` : `Restore-${moment().format('YYYY-MM-DD-HH-mm-ss')}`
  );
  const [isTicketName, setIsTicketName] = useState(false);
  const [options, setOptions] = useState<any>([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [isPickerOpen, setPickerOpen] = useState(false);
  const [isCopyVisible, setIsCopyVisible] = useState(false);
  const [isCheckedFolderExist, setIsCheckedFolderExist] = useState(false);
  const [timeStamp, setTimeStamp] = useState(null);
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [indexSourceRetrieveOpen, handleOpenIndexSourceRetrieve, handleCloseIndexSourceRetrieve] = useDialog();

  const checkIsDir = (dir) => {
    if ((parent === 'browseSearch' && dir === 'true') || (parent === 'browseSearchAdvance' && dir === true)) {
      return true;
    }
    if ((parent === 'browseSearch' && dir === 'false') || (parent === 'browseSearchAdvance' && dir === false)) {
      return false;
    }
  };

  // api
  const getOptions = async () => {
    try {
      let activeOptions;
      const result = await projectApi.getOptions(jobGuid); // TODO: include job guid or something
      if (['Remote Source Index', 'Remote Target to FS', 'FS to Remote Target', 'Remote Source to Remote Target'].includes(project?.projectFlowDescription)) {
        activeOptions = hideOptions(result, project?.projectFlowDescription, project?.projectFlowDescription === 'FS to Remote Target' ? project?.targetObjectProvider : project?.sourceObjectProvider);
      } else {
        activeOptions = result;
      }
      setOptions(result);
      return result;
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) {
        await logout();
      }
      return null;
    }
  };

  // lifecycle hooks
  useEffect(() => {
    getOptions();
  }, []);

  const dateTimeToTimestamp = (dateTimeString) => {
    const momentObj = moment(dateTimeString, 'YYYY-MM-DD HH:mm:ss');
    const timestamp = momentObj.unix();

    return timestamp;
  };

  useEffect(() => {
    const timestamp = dateTimeToTimestamp(selectedDate);
    setTimeStamp(timestamp);
  }, [selectedDate]);

  useMemo(() => {
    const isCheckedFolder = checkedValue.map((item) => checkIsDir(item?.isDir));
    if (isCheckedFolder?.includes(true)) {
      setIsCheckedFolderExist(true);
    } else {
      setIsCheckedFolderExist(false);
    }
  }, [checkedValue]);

  useMemo(() => {
    if (options?.length) {
      options?.filter((item) => {
        if (item?.name === 'Snaps, Links & Stubs' && item?.visible === 'true') {
          item?.subOptions?.filter((items) => {
            if (items?.key === 'target-snapshots' && items?.display === 'Full File Snapshots') {
              if (items?.visible === 'true' && items?.value === 'true') {
                return setIsCopyVisible(true);
              }
            }
          });
        }
      });
    }
  }, [options]);

  const getUpdatedSourcePath = (actualPath, fileName) => {
    const temp = actualPath?.split('/');
    let requirePath = '';
    if (temp[temp?.length - 1] === fileName) {
      temp?.pop();
      requirePath = temp?.join('/');
    } else {
      requirePath = temp?.join('/');
    }
    return requirePath;
  };

  const handleAddRestoreClip = async () => {
    if ([10, 14]?.includes(project?.projectTypeId) && fileLocation === 'SourceRetrieve') {
      handleOpenIndexSourceRetrieve();
    // } else if (ticketName && ticketName?.length && ticketName.match(/^[a-zA-Z0-9_-]*$/) && ticketName?.length <= 30) {
    } else if (ticketName && ticketName?.length && ticketName.match(/^[a-zA-Z0-9_-]*$/)) {
      setIsTicketName(false);

      const payload = {
        archiveName: project?.repoName,
        portalId: project?.repoGuid,
        partial: false,
        jobGuid: project?.jobGuid,
        targetPath: fileLocation === 'SourceRetrieve' ? '' : selectedBrowsePath,
        files: data?.map((e) => e?.clipName)?.filter((e) => e),
        ticketName
      };

      try {
        const res = await projectApi.getRestoreClips(payload);
        if (res?.success !== '0') {
          if (project?.jobType !== 'ARCHIVERESTORE') {
            setProject({ ...project, jobType: 'ARCHIVERESTORE' });
            setTimeout(() => {
              navigate(`/dashboard/projects/${project?.restoreJobGuid}/tickets`, {
                state: { state: { type: 'store' } },
                replace: true,
              });
            }, 1000);
          } else {
            setTimeout(() => {
              if (project?.jobType === 'ARCHIVERESTORE') { navigate(`/dashboard/projects/${jobGuid}/tickets`); }
            }, 1000);
          }
        }
        handleToastOpen({
          status: res?.success === '1',
          message: res?.message,
        });
      } catch (error) {
        console.error(error);
        handleToastOpen({
          status: false,
          message: error?.response?.data?.message,
        });
        onClose();
      }
    } else {
      setIsTicketName(true);
    }
  };

  const handleAddTicket = async () => {
    if ([10, 14]?.includes(project?.projectTypeId) && fileLocation === 'SourceRetrieve') {
      handleOpenIndexSourceRetrieve();
    // } else if (ticketName && ticketName?.length && ticketName.match(/^[a-zA-Z0-9_-]*$/) && ticketName?.length <= 30) {
    } else if (ticketName && ticketName?.length && ticketName.match(/^[a-zA-Z0-9_-]*$/)) {
      setIsTicketName(false);

      const ticketData = data?.map((item) => {
        const responseObj = {
          sourcePath: searchedData?.length ? (checkIsDir(item?.isDir) ? getUpdatedSourcePath(parent === 'browseSearchAdvance' ? item?.fullPath : item?.sourcePath, item?.file) : item?.sourcePath) : path,
          absTargetPath: item?.abstargetpath ?? '',
          runFolder: (isCopyVisible && isCheckedFolderExist) ? timeStamp.toString() : item?.runid !== null ? item?.runid : '',
          isDeleted: item?.isdeleted === 'true',
          version: Number(item?.version),
          fileName: item?.file,
          primary: item?.primary === 'true',
          type: checkIsDir(item?.isDir) ? 'folder' : 'file',
        };

        if (checkIsDir(item?.isDir)) {
          delete responseObj?.absTargetPath;
        }

        return responseObj;
      });

      const repoGuid = project?.repoGuid;

      const payload = {
        repoGuid,
        archiveName: project?.repoName,
        jobType: 'ARCHIVERESTORE',
        jobGuid: project?.restoreJobGuid,
        ticketName,
        targetPath: fileLocation === 'SourceRetrieve' ? '' : selectedBrowsePath,
        ticketData,
      };

      try {
        const res = await projectApi.getRetrieveFiles(payload);
        if (project?.jobType !== 'ARCHIVERESTORE') {
          setProject({ ...project, jobType: 'ARCHIVERESTORE' });
          setTimeout(() => {
            navigate(`/dashboard/projects/${project?.restoreJobGuid}/tickets`, {
              state: { state: { type: 'store' } },
              replace: true,
            });
          }, 1000);
        } else {
          setTimeout(() => {
            if (project?.jobType === 'ARCHIVERESTORE') { navigate(`/dashboard/projects/${jobGuid}/tickets`); }
          }, 1000);
        }
        handleToastOpen({
          status: true,
          message: res?.message,
        });
      } catch (error) {
        console.error(error);
        handleToastOpen({
          status: false,
          message: error?.response?.data?.message,
        });
        onClose();
      }
    } else {
      setIsTicketName(true);
    }
  };

  const handleDateChange = (value) => {
    setSelectedDate(value?.$d);
  };

  const handlePickerOpen = () => {
    setPickerOpen((prev) => !prev);
  };

  const handleCancel = () => {
    setPickerOpen(false);
  };

  const handleOk = (value) => {
    setPickerOpen(false);
  };

  const getPathParts = (persistedRetrieveData?.path && persistedRetrieveData?.path?.length > 0) ? persistedRetrieveData?.path?.split('/')?.filter((e) => e) : [];

  return (
    <>
      <Toast />
      <Dialog onClose={onClose} open={open} PaperProps={{ sx: { width: '1050px', ...isPickerOpen && ({ height: '825px' }) }, }} maxWidth="xl">
        <Backdrop
          sx={{
            zIndex: 1,
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: isPickerOpen ? 'rgba(0, 0, 0, 0.5)' : 'transparent', // Adjust the background color and opacity
            pointerEvents: isPickerOpen ? 'auto' : 'none', // Enable/disable clicks when the picker is open/closed
          }}
          open={isPickerOpen}
          onClick={handleCancel}
        />

        <DialogTitle>Provide ticket name and retrieve location</DialogTitle>
        <DialogContent>
          <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '6px' }}>
            {parent !== 'searchClips' && (
            <Box display="flex" justifyContent="flex-end" width="100%">
              <Typography fontSize="13px" variant="caption" sx={{ mr: '-11px' }}>
                {`${data?.filter((item) => checkIsDir(item?.isDir))?.length > 0 ? `${data?.filter((item) => checkIsDir(item?.isDir))?.length} Folder(s)` : ''} 
                  ${data?.filter((item) => !checkIsDir(item?.isDir))?.length > 0 ? `${data?.filter((item) => checkIsDir(item?.isDir))?.length > 0 ? 'and' : ''}
                  ${data?.filter((item) => !checkIsDir(item?.isDir))?.length} File(s)` : ''} Selected`}
              </Typography>
            </Box>
            )}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
              }}
            >
              <Box>
                <FormControlLabel
                  label="Data Manager"
                  labelPlacement="start"
                  sx={{ ml: 0 }}
                  control={(
                    <FormControl sx={{ width: '300px', ml: '10px' }} variant="outlined">
                      <OutlinedInput
                        spellCheck={false}
                        size="small"
                        value={project?.clientMachine}
                        startAdornment={(
                          <InputAdornment position="start">
                            <DesktopMacOutlinedIcon sx={{ color: 'text.secondary' }} />
                          </InputAdornment>
                        )}
                        inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
                        id="dnaserver"
                      />
                    </FormControl>
                  )}
                />
              </Box>

              <Box>
                <FormControlLabel
                  label="Ticket Name"
                  labelPlacement="start"
                  sx={{ ml: 0 }}
                  control={(
                    <FormControl sx={{ width: '388px', ml: '10px' }} variant="outlined">
                      <TextField
                        size="small"
                        placeholder="Enter a desired ticket name"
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
                        helperText={(isTicketName && !ticketName?.length) ? 'Ticket name is required' : ticketName?.length && (!ticketName.match(/^[a-zA-Z0-9_-]*$/)) ? 'Ticket name accepts only alphabet, number, hyphen and underscore' : ''}
                        error={(isTicketName || (ticketName?.length && (!ticketName.match(/^[a-zA-Z0-9_-]*$/))))}
                        FormHelperTextProps={{ style: { width: '390px', margin: 0, display: 'flex', justifyContent: 'end' } }}
                      />
                    </FormControl>
                  )}
                />
              </Box>
            </Box>
            {/* {
              ticketName?.length && (!ticketName.match(/^[a-zA-Z0-9_-]*$/) || !(ticketName?.length <= 30)) ? (
                <Box display="flex" justifyContent="flex-end" width="100%">
                  <Typography fontSize="12px" fontWeight="500" variant="caption" sx={{ pt: '15px', color: 'rgba(126, 127, 134, 0.85)' }}>
                    Ticket name accepts only alphabet, number, hyphen and underscore.
                    <br />
                    Character limit: 30.
                  </Typography>
                </Box>
              ) : ''
            } */}
          </FormGroup>

          {isCopyVisible && isCheckedFolderExist && (
            <FormGroup sx={{ mt: '30px' }}>
              <Box fontSize={14} fontWeight={500} lineHeight="24.5px" mb="15px">
                Choose which copy you would like to retrieve:
              </Box>
              <FormControl>
                <RadioGroup
                  aria-labelledby="demo-row-radio-buttons-group-label"
                  name="Latest Copy - Retrieve the latest copy of the files requested"
                  defaultValue="latestCopy"
                  onChange={(event) => setFileCopy(event.target.value)}
                >
                  <FormControlLabel
                    value="latestCopy"
                    control={<Radio />}
                    onClick={() => setPickerOpen(false)}
                    label="Latest Copy - Retrieve the latest copy of the files requested"
                  />
                  <Box display="flex" alignItems="start">
                    <FormControlLabel
                      value="previousCopy"
                      control={<Radio />}
                      onClick={() => setSelectedDate(null)}
                      label="Previous Copy - Retrieve the most recent copy of the files no later than"
                    />
                    {
                      fileCopy === 'previousCopy' ? (
                        <Box position="relative">
                          <SdInput
                            variant="outlined"
                            value={selectedDate !== null ? moment(selectedDate).format('YYYY-MM-DD HH:mm:ss') : ''} // You can format the date as you desire
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton onClick={handlePickerOpen} sx={{ cursor: 'pointer', p: '0px' }}>
                                    <EventIcon />
                                  </IconButton>
                                </InputAdornment>
                              ),
                            }}
                            size="medium"
                          />
                          {isPickerOpen && (
                            <Box position="absolute" zIndex={1}>
                              <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <StaticDateTimePicker
                                  orientation="landscape"
                                // open={isPickerOpen}
                                // onOpen={() => {}} // Ensure that onOpen is defined; otherwise, console warning will occur
                                // value={selectedDate}
                                  onChange={handleDateChange}
                                  onClose={handleCancel}
                                  onAccept={handleOk}
                                />
                              </LocalizationProvider>
                            </Box>
                          )}
                        </Box>
                      ) : ''
                    }
                  </Box>
                </RadioGroup>
              </FormControl>
            </FormGroup>
          )}

          <FormGroup sx={{ mt: '30px' }}>
            <Box fontSize={14} fontWeight={500} lineHeight="24.5px" mb="15px">
              Location to retrieve to:
            </Box>
            <FormControl>
              <RadioGroup
                aria-labelledby="demo-row-radio-buttons-group-label"
                name="Custom Retrieve - Retrieve all selected files to a specified directory"
                defaultValue={persistedRetrieveData?.fileLocation || fileLocation}
                value={fileLocation}
                onChange={(event) => {
                  const temp = { ...persistedRetrieveData, fileLocation: event.target.value };
                  localStorage.setItem('persistedRetrieveData', JSON.stringify(temp));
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
            <FormControl fullWidth variant="outlined" disabled={fileLocation !== 'CustomRetrieve'}>
              <SdInput
                variant="outlined"
                spellCheck={false}
                size="small"
                id="path"
                disabled={fileLocation !== 'CustomRetrieve'}
                value={selectedBrowsePath.trim()}
                onChange={(event) => {
                  const temp = { ...persistedRetrieveData, path: event.target.value.trim() };
                  setSelectedBrowsePath(event.target.value.trim());
                  localStorage.setItem('persistedRetrieveData', JSON.stringify(temp));
                }}
                error={!selectedBrowsePath?.length && fileLocation === 'CustomRetrieve'}
                helperText={!selectedBrowsePath?.length && fileLocation === 'CustomRetrieve' && 'Please select a path'}
              />
            </FormControl>

            <Button
              variant="outlined"
              onClick={() => {
                // setSelectedBrowsePath('');
                setIsOpenBrowse(true);
              }}
              disabled={fileLocation !== 'CustomRetrieve'}
            >
              Browse
            </Button>
          </Box>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'flex-start' }}>
          <Button onClick={onClose} variant="text" startIcon={<WestIcon />}>
            Back to Browse
          </Button>
          {/*
          <Button
            color="primary" onClick={() => {
              if (parent === 'searchClips') {
                handleAddRestoreClip();
              } else {
                handleAddTicket();
              }
            }} variant="contained" disabled={(fileLocation === 'CustomRetrieve' && !selectedBrowsePath?.length)}
          >
            Add Ticket
          </Button>
           */}
          <SdButtonGroup
            color="primary" onClick={() => {
              if (parent === 'searchClips') {
                handleAddRestoreClip();
              } else {
                handleAddTicket();
              }
            }} variant="contained" disabled={(fileLocation === 'CustomRetrieve' && !selectedBrowsePath?.length)}
            label="Add Ticket"
            handleJsonClick={() => setShowJsonPayload(true)}
          />
        </DialogActions>
      </Dialog>

      {/* <Modal open={isOpenBrowse} onClose={() => setIsOpenBrowse(false)}>
        <Box sx={modalStyle}> */}
      {isOpenBrowse && (
      <FolderSelectSingle
        targetValue={selectedBrowsePath.trim()}
        pathParts={getPathParts || []}
        clientMachine={project?.clientmachineId}
        onSubmit={(newFolders) => {
          const temp = { ...persistedRetrieveData, path: newFolders };
          localStorage.setItem('persistedRetrieveData', JSON.stringify(temp));
          setIsOpenBrowse(false);
          setSelectedBrowsePath(newFolders);
        }}
        parent="retriveTicket"
        open={isOpenBrowse} onClose={() => setIsOpenBrowse(false)}
      />
      )}
      {/* </Box>
      </Modal> */}

      <ConfirmationDialog
        message="You cannot run a source retrieve for an index only job."
        onCancel={handleCloseIndexSourceRetrieve}
        onConfirm={handleCloseIndexSourceRetrieve}
        open={indexSourceRetrieveOpen}
        cancelText=""
        confirmText="Ok"
        cancelBtnColor=""
        cancelVariant=""
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{ jsonData: parent === 'searchClips' ? {
          archiveName: project?.repoName,
          portalId: project?.repoGuid,
          partial: false,
          jobGuid: project?.jobGuid,
          targetPath: fileLocation === 'SourceRetrieve' ? '' : selectedBrowsePath,
          files: data?.map((e) => e?.clipName)?.filter((e) => e),
          ticketName
        } : {
          repoGuid: project?.repoGuid,
          archiveName: project?.repoName,
          jobType: 'ARCHIVERESTORE',
          jobGuid: project?.restoreJobGuid,
          ticketName,
          targetPath: fileLocation === 'SourceRetrieve' ? '' : selectedBrowsePath,
          ticketData: data?.map((item) => {
            const responseObj = {
              sourcePath: searchedData?.length ? (checkIsDir(item?.isDir) ? getUpdatedSourcePath(parent === 'browseSearchAdvance' ? item?.fullPath : item?.sourcePath, item?.file) : item?.sourcePath) : path,
              absTargetPath: item?.abstargetpath ?? '',
              runFolder: (isCopyVisible && isCheckedFolderExist) ? timeStamp.toString() : item?.runid !== null ? item?.runid : '',
              isDeleted: item?.isdeleted === 'true',
              version: Number(item?.version),
              fileName: item?.file,
              primary: item?.primary === 'true',
              type: checkIsDir(item?.isDir) ? 'folder' : 'file',
            };

            if (checkIsDir(item?.isDir)) {
              delete responseObj?.absTargetPath;
            }

            return responseObj;
          }),
        },
        jsonHeader: 'Requested API Query Params',
        url: parent === 'searchClips' ? '/wildfly/restoreClips' : '/wildfly/ticket/restoreFiles',
        swaggerLink: parent !== 'searchClips'
        && '/wildfly/postWildflyTicketRestorefiles'
        }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};

RetrieveFileDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  data: PropTypes.object,
  path: PropTypes.string,
  searchedData: PropTypes.array,
  checkedValue: PropTypes.array,
  parent: PropTypes.string
};
