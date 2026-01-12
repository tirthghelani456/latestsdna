/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable array-callback-return */
/* eslint-disable consistent-return */
import {
  AppBar,
  Box,
  Button,
  FormControl,
  FormControlLabel,
  IconButton,
  MenuItem,
  Radio,
  RadioGroup,
  Switch,
  Tooltip,
  Typography,
} from '@material-ui/core';
import { darkError, darkPrimary } from 'src/colors';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdSelect } from 'src/shared/components/sd-select';
import { SdTable } from 'src/shared/components/sd-table';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { useContext, useEffect, useState } from 'react';
import { FolderSelect } from 'src/components/misc/folder-select';
import { ProjectContext } from 'src/contexts/project-context';
import { projectApi } from 'src/api/project';
import useToast from 'src/hooks/use-toast';
import SdTimeField from 'src/components/sd-time-field';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';

export const ProjectAutomationTicketing = () => {
  const { project } = useContext(ProjectContext);
  const [targetBrowse, setTargetBrowse] = useState(false);
  const [isTicketAutomation, setIsTicketAutomation] = useState(false);
  const [scanIntervals, setScanIntervals] = useState(null);
  const [selectedTargetBrowsePath, setSelectedTargetBrowsePath] = useState([]);
  const [configuration, setConfiguration] = useState<any>([]);
  const [selectedConfiguration, setSelectedConfiguration] = useState<any>('');
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [automationDetails, setAutomationDetails] = useState<any>({});
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [isSaveChanges, setIsSaveChanges] = useState(true);
  const [scheduleType, setScheduleType] = useState('Interval');
  const [dailyStartTime, setDailyStartTime] = useState('');
  // const [dailyStopTime, setDailyStopTime] = useState('');
  const [showJsonPayload, setShowJsonPayload] = useState(false);

  const intervalData = [
    { name: '1 min', value: 1 },
    { name: '2 mins', value: 2 },
    { name: '5 mins', value: 5 },
    { name: '30 mins', value: 30 },
    { name: '1 hour', value: 60 },
    { name: '2 hours', value: 120 },
    { name: '4 hours', value: 240 },
    { name: '8 hours', value: 480 },
    { name: '12 hours', value: 720 },
  ];

  const getJobAutomationData = async () => {
    try {
      const res = await projectApi.getJobAutoXmlData(project?.jobGuid);
      setAutomationDetails(res);
      setIsTicketAutomation(res?.enabled);
      setSelectedConfiguration(res?.configFileName);
      setScanIntervals(res?.scanIntervalMins);
      setSelectedTargetBrowsePath(res?.dropTicketFolders);
      setScheduleType(res?.scheduleType || 'Interval');
      setDailyStartTime(res?.startTime);
      // setDailyStopTime(res?.stopTime);
    } catch (error) {
      console.log(error);
    }
  };

  const compareTargetWatchFolder = (prev, curr) => {
    // Step 1: Check lengths
    if (prev?.length !== curr?.length) {
      return false;
    }

    // Check if every element in arr1 exists in arr2
    const allElementsInArr2 = prev?.every((element) => curr?.includes(element));
    return allElementsInArr2;
  };

  useEffect(() => {
    const isTargetWatchFolderUnique = compareTargetWatchFolder(automationDetails?.dropTicketFolders, selectedTargetBrowsePath);

    // if (automationDetails?.enabled === undefined ? isTicketAutomation : (automationDetails?.enabled !== isTicketAutomation)) {
    if (automationDetails?.success === '0' ? (isTicketAutomation) : (automationDetails?.enabled !== isTicketAutomation)) {
      if (isTicketAutomation) {
        if (selectedConfiguration?.length && (scheduleType === 'Interval' ? scanIntervals?.toString().length : (dailyStartTime?.length > 0 && dailyStartTime !== 'Invalid Date')) && selectedTargetBrowsePath?.length) {
          setIsSaveChanges(false);
        } else {
          setIsSaveChanges(true);
        }
      } else {
        setIsSaveChanges(false);
      }
    } else if (isTicketAutomation && (automationDetails?.configFileName !== selectedConfiguration && selectedTargetBrowsePath?.length)) {
      setIsSaveChanges(false);
    } else if (isTicketAutomation && scheduleType === 'Interval' && (automationDetails?.scanIntervalMins !== scanIntervals && selectedTargetBrowsePath?.length)) {
      setIsSaveChanges(false);
    } else if (isTicketAutomation && scheduleType === 'Daily' && dailyStartTime !== 'Invalid Date' && (automationDetails?.startTime !== dailyStartTime && selectedTargetBrowsePath?.length)) {
      setIsSaveChanges(false);
    } else if (isTicketAutomation && (!isTargetWatchFolderUnique && selectedTargetBrowsePath?.length)) {
      setIsSaveChanges(false);
    } else {
      setIsSaveChanges(true);
    }
  }, [automationDetails, isTicketAutomation, selectedConfiguration, scanIntervals, selectedTargetBrowsePath, scheduleType, dailyStartTime]);

  const postSaveAutomation = async () => {
    const payload = {
      jobGuid: project?.jobGuid,
      enable: isTicketAutomation,
      dropFolders: isTicketAutomation ? selectedTargetBrowsePath : [],
      scheduleType,
      intervalMins: isTicketAutomation ? scheduleType === 'Interval' ? scanIntervals : 0 : '',
      ...(scheduleType === 'Daily' && {
        startTime: isTicketAutomation ? dailyStartTime : '',
        // stopTime: isTicketAutomation ? dailyStopTime : ''
      }),
      targetPath: '',
      configName: isTicketAutomation ? selectedConfiguration : ''
    };

    try {
      const res = await projectApi.postSaveAutomation(payload);
      await getJobAutomationData();
      handleToastOpen({
        status: true,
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

  const getTicketConfiguration = async () => {
    try {
      const resp = await projectApi.getTicketConfiguration(
        project?.repoGuid,
        project?.jobGuid,
        project?.jobType
      );
      const temp = [];
      if (Array.isArray(resp)) {
        const data = resp?.filter((item) => !item?.name?.includes('ALE'));
        temp.push(...data);
      }
      setConfiguration(temp);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getTicketConfiguration();
    getJobAutomationData();
  }, []);

  const handleRemoveTargetFolder = () => {
    const removedItem = [];
    selectedTargetBrowsePath?.filter((e) => {
      if (!rowSelectionModel?.includes(e)) {
        return removedItem?.push(e);
      }
    });
    setSelectedTargetBrowsePath([...removedItem]);
  };

  const columnsTargetWatchFolders: GridColDef[] = [
    {
      field: 'targetPath',
      flex: 4,
      sortable: true,
      disableColumnMenu: true,
      // resizable: false,
      renderHeader: () => (
        <Box display="flex" width="100%">
          <Typography variant="body2">Selected Ticket Location</Typography>
        </Box>
      ),
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;

        return (
          <Tooltip title={row || ''} arrow>
            <Typography variant="subtitle2" fontWeight={400} noWrap>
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
          <IconButton
            sx={{ p: 0 }}
            onClick={() => {
              setTargetBrowse(true);
            }}
          >
            <AddCircleOutlineIcon />
          </IconButton>
          <IconButton sx={{ p: 0 }} onClick={() => handleRemoveTargetFolder()} disabled={rowSelectionModel?.length < 1}>
            <RemoveCircleOutlineIcon />
          </IconButton>
          <IconButton sx={{ p: 0 }} onClick={() => setSelectedTargetBrowsePath([])} disabled={selectedTargetBrowsePath?.length < 1}>
            <DeleteOutlineIcon />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <>
      <Toast />
      <SdPageContainer sx={{ padding: '0px' }}>
        <AppBar
          component="nav"
          position="sticky"
          sx={{ backgroundColor: '#000000', padding: '24px 24px 0px 24px' }}
        >
          <Box display="flex" justifyContent="space-between">
            <Typography variant="h4" fontWeight="600" color="primary">
              Ticketing
            </Typography>
            <SdButtonGroup
              size="small"
              disabled={isSaveChanges}
              onClick={() => postSaveAutomation()}
              label="Save Changes"
              handleJsonClick={() => setShowJsonPayload(true)}
            />
            {/*
            <Button size="medium" variant="contained" onClick={() => postSaveAutomation()} disabled={isSaveChanges}>
              Save Changes
            </Button>
             */}
          </Box>
        </AppBar>
        <Box display="flex" padding="30px 24px 24px 24px">
          <Box sx={{ width: '30%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
            <Typography variant="h6" fontWeight="500">
              Ticket Automation
            </Typography>
            <Typography variant="subtitle2" color="text.secondary" fontWeight="light">
              Setup automated ticket processing in this section.
            </Typography>
          </Box>
          <Box sx={{ width: '70%', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex' }}>
              <Switch
                color="success"
                data-testid="automationEnable"
                value={isTicketAutomation}
                checked={isTicketAutomation}
                onChange={(e) => {
                  if (e.target.checked) {
                    setIsTicketAutomation(e.target.checked);
                  } else {
                    setIsTicketAutomation(e.target.checked);
                    // setSelectedConfiguration('');
                    // setScanIntervals(null);
                    // setSelectedTargetBrowsePath([]);
                  }
                }}
              />
              <Typography variant="subtitle2" ml="18px" fontWeight="light">
                Enabling this option will automatically scan for new tickets and process them.
              </Typography>
            </Box>
            {isTicketAutomation && (
              <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                <Box
                  sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '25px' }}
                >
                  <Typography
                    variant="subtitle2"
                    mr="15px"
                    fontWeight="light"
                    sx={{ whiteSpace: 'nowrap' }}
                  >
                    Select configuration:
                    {' '}
                  </Typography>

                  <Box width="420px">
                    <SdSelect
                      size="small"
                      value={selectedConfiguration}
                      onChange={(e) => {
                        setSelectedConfiguration(e.target.value);
                        if (automationDetails?.configFileName === e.target.value) {
                          setSelectedTargetBrowsePath(automationDetails?.dropTicketFolders);
                        } else {
                          setSelectedTargetBrowsePath([]);
                        }
                      }}
                      sx={{ width: '420px' }}
                      placeholder="Select configuration from below list"
                      error={isTicketAutomation && !selectedConfiguration?.length}
                      helperText={(isTicketAutomation && !selectedConfiguration?.length) ? 'This field is required' : ''}
                    >
                      {configuration?.map((item) => (
                        <MenuItem value={item?.Filename} data-testid={item?.Name}>
                          {item?.Name}
                        </MenuItem>
                      ))}
                    </SdSelect>
                  </Box>
                </Box>
                <Box
                  sx={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', mt: '30px' }}
                >
                  <Typography
                    variant="subtitle2"
                    mr="55px"
                    fontWeight="light"
                    sx={{ whiteSpace: 'nowrap' }}
                  >
                    Schedule Scan
                    {' '}
                  </Typography>
                  <RadioGroup
                    value={scheduleType}
                    onChange={(e) => { setScheduleType(e.target.value); }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                      <FormControlLabel
                        control={(
                          <Radio
                            value="Interval"
                            name="Interval"
                          />
                        )}
                        label="Interval"
                      />
                      <Box sx={{ flexGrow: 1, mb: '25px', display: 'block', gap: '10px' }}>
                        <Typography
                          variant="subtitle2"
                          display="flex"
                          gutterBottom
                          sx={{ color: 'text.secondary', whiteSpace: 'nowrap', pt: '3px' }}
                        >
                          Run the scan every:
                        </Typography>
                        <FormControl sx={{ mt: '10px', width: '100%' }}>
                          <SdSelect
                            size="small"
                            value={scanIntervals}
                            onChange={(e) => setScanIntervals(e.target.value)}
                            sx={{ minWidth: '200px', width: '100%' }}
                            error={isTicketAutomation && scheduleType === 'Interval' && !scanIntervals?.toString().length}
                            helperText={(isTicketAutomation && scheduleType === 'Interval' && !scanIntervals?.toString()?.length) ? 'This field is required' : ''}
                            disabled={scheduleType !== 'Interval'}
                            renderValue={(selected : any) => {
                              if (selected?.toString()?.length > 0) {
                                const val = intervalData.find((item) => item.value === selected)?.name?.replace(' ', ' | ');
                                return val;
                              }
                            }}
                          >
                            {intervalData.map((item) => (
                              <MenuItem value={item.value} data-testid={item?.name}>
                                {item.name}
                              </MenuItem>
                            ))}
                          </SdSelect>
                        </FormControl>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                      <FormControlLabel
                        control={(
                          <Radio
                            value="Daily"
                            name="Daily"
                          />
                  )}
                        label="Daily"
                      />
                      <Box sx={{ flexGrow: 1, mb: '10px', ml: 2 }}>
                        <div style={{ display: 'flex', gap: '40px', width: '100%' }}>
                          <div style={{ width: '100%' }}>
                            <Typography
                              variant="subtitle2"
                              display="block"
                              gutterBottom
                              sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}
                            >
                              Run the scan at:
                            </Typography>
                            <div
                              style={{
                                marginTop: '10px',
                              }}
                            >
                              <SdTimeField
                                value={dailyStartTime}
                                onChange={(e) => setDailyStartTime(e)}
                                disabled={scheduleType !== 'Daily'}
                                minutesStep={5}
                                placeholder="Start time"
                                error={isTicketAutomation && scheduleType === 'Daily' && !dailyStartTime?.toString().length}
                                helperText={(isTicketAutomation && scheduleType === 'Daily' && !dailyStartTime?.toString()?.length) ? 'This field is required' : ''}
                              />
                            </div>
                          </div>
                          {/* <div style={{ width: '100%' }}>
                            <Typography
                              variant="subtitle2"
                              display="block"
                              gutterBottom
                              sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}
                            >
                              Set stop time:
                            </Typography>
                            <div
                              style={{
                                marginTop: '10px',
                              }}
                            >
                              <SdTimeField
                                value={dailyStopTime}
                                onChange={(e) => setDailyStopTime(e)}
                                disabled={scheduleType !== 'Daily'}
                                minutesStep={5}
                                placeholder="Stop time"
                              />
                            </div>
                          </div> */}
                        </div>
                      </Box>
                    </Box>
                  </RadioGroup>

                  <Box />
                  {/* <FormControl>
                    <SdSelect
                      size="small"
                      value={scanIntervals}
                      onChange={(e) => setScanIntervals(e.target.value)}
                      sx={{ width: '200px' }}
                      error={isTicketAutomation && !scanIntervals?.toString().length}
                      helperText={(isTicketAutomation && !scanIntervals?.toString()?.length) ? 'This field is required' : ''}
                    >
                      {intervalData.map((item) => (
                        <MenuItem value={item.value} data-testid={item?.name}>
                          {item.name}
                        </MenuItem>
                      ))}
                    </SdSelect>
                  </FormControl> */}
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                  <Typography
                    variant="subtitle2"
                    fontWeight="light"
                    sx={{ whiteSpace: 'nowrap', mb: '10px' }}
                  >
                    Ticket Watch Folder:
                    {' '}
                  </Typography>
                  <Box sx={{ height: '200px', width: 'calc(100% - 100px)' }}>
                    <SdTable
                      // loading={projectHistoryState?.isLoading === true}
                      columns={columnsTargetWatchFolders}
                      rows={selectedTargetBrowsePath}
                      checkboxSelection
                      headerColor={darkPrimary.dark}
                      autoHeight={false}
                      rowSelectionModel={rowSelectionModel}
                      onRowSelectionModelChange={(ids) => setRowSelectionModel(ids)}
                      density="compact"
                      getRowId={(params) => params}
                      hideFooter
                      pagination={false}
                    />
                    {
                      isTicketAutomation && !selectedTargetBrowsePath?.length && (
                        <Typography variant="caption" color={darkError.main} display="flex" justifyContent="end">This field is required</Typography>
                      )
                    }
                  </Box>
                </Box>

                {targetBrowse && (
                <FolderSelect
                  open={targetBrowse}
                  onClose={() => setTargetBrowse(() => false)}
                  ticketInterplayPath={selectedConfiguration?.includes('Interplay')}
                  onSubmit={(newFolders: string[]) => {
                    if (newFolders?.length) {
                      if (selectedTargetBrowsePath?.length) {
                        setSelectedTargetBrowsePath(selectedConfiguration?.includes('Interplay') ? [...selectedTargetBrowsePath, ...(newFolders.map((path) => `interplay:/${path}`))] : [...selectedTargetBrowsePath, ...newFolders]);
                      } else {
                        setSelectedTargetBrowsePath(selectedConfiguration?.includes('Interplay') ? [...(newFolders.map((path) => `interplay:/${path}`))] : [...newFolders]);
                      }
                    }
                    setTargetBrowse(false);
                  }}
                  pathParts={[]}
                  existingJobs={selectedTargetBrowsePath || []}
                  clientMachine={project?.clientmachineId}
                />
                )}
              </Box>
            )}
          </Box>
        </Box>

        {showJsonPayload && (
        <SdShowJsonDialog
          open={showJsonPayload}
          handleClose={() => setShowJsonPayload(false)}
          data={[
            {
              jsonData: {
                jobGuid: project?.jobGuid,
                enable: isTicketAutomation,
                dropFolders: isTicketAutomation ? selectedTargetBrowsePath : [],
                ...(scheduleType === 'Interval' && {
                  intervalMins: isTicketAutomation ? scheduleType === 'Interval' ? scanIntervals : 0 : '',
                }),
                scheduleType,
                ...(scheduleType === 'Daily' && {
                  startTime: isTicketAutomation ? dailyStartTime : '',
                  // stopTime: isTicketAutomation ? dailyStopTime : ''
                }),
                targetPath: '',
                configName: isTicketAutomation ? selectedConfiguration : ''
              },
              url: '/wildfly/saveAutomation',
              swaggerLink: ''
            }
          ]}
          handleToastOpen={handleToastOpen}
        />
        )}
      </SdPageContainer>
    </>
  );
};
