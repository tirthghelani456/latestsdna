/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
import { FC, useEffect, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  ButtonGroup,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@material-ui/core';
import { darkPrimary } from 'src/colors';
import { useDialog } from 'src/hooks/use-dialog';
import { projectApi } from 'src/api/project';
import { SdInput } from 'src/shared/components/sd-input';
import { Search } from '@material-ui/icons';
import { UnlockedCollection } from 'src/icons/unlocked-collection';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useMounted } from 'src/hooks/use-mounted';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import CloseIcon from '@mui/icons-material/Close';
import { SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { GetJsonIcon } from 'src/icons/get-json';
import { AutocompleteField } from '../autocomplete-field';
import { ConfirmationDialog } from '../confirmation-dialog';

export const ProcessMonitoringGroupingDialog = ({ open, handleClose, handleToastOpen }) => {
  const mounted = useMounted();
  const [defaultLeftTableData, setDefaultLeftTableData] = useState([]);
  const [defaultRightTableData, setDefaultRightTableData] = useState([]);
  const [rightSelected, setRightSelected] = useState([]);
  const [leftSelected, setLeftSelected] = useState([]);
  const [projectCollection, setProjectCollection] = useState([]);
  const [isSaveClicked, setIsSaveClicked] = useState(false);
  const [selectProjectCollection, setSelectProjectCollection] = useState<any>('');
  const [selectProjectCollectionID, setSelectedProjectCollectionId] = useState<any>('');
  const [addOpen, handleOpenAdd, handleCloseAdd] = useDialog();
  const [deleteCollectionOpen, handleCollectionDeleteAdd, handleCollectionCloseDelete] = useDialog();
  const [projectGroup, setProjectGroup] = useState('');
  const [leftTableSearchedData, setLeftTableSearchedData] = useState('');
  const [rightTableSearchedData, setRightTableSearchedData] = useState('');
  const [leftTableData, setLeftTableData] = useState([]);
  const [rightTableData, setRightTableData] = useState([]);
  // const [previousProjectName, setPreviousProjectName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const regex = /^[a-zA-Z0-9][a-zA-Z0-9_\s-]*$/;
  const [processData, setProcessData] = useState([]);
  const [selectedGroupDetails, setSelectedGroupDetails] = useState<any>({});
  const [savedData, setSavedData] = useState(false);

  const AccessList: GridColDef[] = [
    {
      field: 'processName',
      headerName: 'Processes',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { processName } = row;

        return (
          <Tooltip title={processName || ''} arrow>
            <Typography variant="subtitle2" fontWeight={300} noWrap>
              {processName}
            </Typography>
          </Tooltip>
        );
      },
    },
    // {
    //   field: 'Process',
    //   headerName: 'moduleGuid',
    //   flex: 1,
    //   renderCell: (params: GridValueGetterParams) => {
    //     const { row } = params;
    //     const { moduleGuid } = row;

    //     return (
    //       <Tooltip title={moduleGuid || ''} arrow>
    //         <Typography variant="subtitle2" fontWeight={300} noWrap>
    //           {moduleGuid}
    //         </Typography>
    //       </Tooltip>
    //     );
    //   },
    // },
  ];

  const persistedCollection = JSON.parse(localStorage.getItem('collection'));

  const getProjectCollection = async () => {
    try {
      const payload = {
        sortField: 'createdAt',
        sortOrder: -1
      };
      const resp = await projectApi.groupList(payload);
      if (mounted.current) {
        const respWithoutNogroup = resp?.data?.filter((item) => item?.name !== 1);
        respWithoutNogroup?.sort((a, b) => a?.name - b?.name);
        const finalResp = [...respWithoutNogroup];
        setProjectCollection(finalResp);
      }
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message,
      });
    }
  };

  const getprocessRuns = async () => {
    try {
      setIsLoading(true);
      const resp = await projectApi.getProcessRuns();
      if (mounted.current) {
        setProcessData([...resp?.result]);
        setDefaultLeftTableData(resp?.result);
      }
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSortData = (data) => {
    data.sort((a, b) => {
      const temp1 = a?.projectName?.toLowerCase();
      const temp2 = b?.projectName?.toLowerCase();

      if (temp1 < temp2) {
        return -1;
      } if (temp1 > temp2) {
        return 1;
      }
      return 0;
    });
  };

  useEffect(() => {
    getProjectCollection();
    getprocessRuns();
  }, []);

  useEffect(() => {
    if (leftTableSearchedData?.length) {
      const leftSideData = defaultLeftTableData?.filter((item) => item?.processName?.toLowerCase()?.includes(leftTableSearchedData?.toLowerCase()));
      setLeftTableData(leftSideData);
    } else if (defaultLeftTableData?.length) {
      setLeftTableData(defaultLeftTableData);
    } else {
      setLeftTableData([]);
    }
  }, [leftTableSearchedData, defaultLeftTableData]);

  useEffect(() => {
    if (rightTableSearchedData?.length) {
      const rightSideData = defaultRightTableData?.filter((item) => item?.processName?.toLowerCase()?.includes(rightTableSearchedData?.toLowerCase()));
      setRightTableData(rightSideData);
    } else {
      setRightTableData(defaultRightTableData);
    }
  }, [rightTableSearchedData, defaultRightTableData]);

  const handleMoveToRight = () => {
    setLeftSelected([]);
    setRightTableSearchedData('');
    const data = defaultLeftTableData?.filter((e) => leftSelected?.includes(e?.processGuid));
    setDefaultRightTableData([...defaultRightTableData, ...data]);
    setDefaultLeftTableData(defaultLeftTableData?.filter((e) => !leftSelected?.includes(e?.processGuid)));
  };

  const handleMoveToLeft = () => {
    setRightSelected([]);
    setLeftTableSearchedData('');
    const data = defaultRightTableData?.filter((e) => rightSelected?.includes(e?.processGuid));
    setDefaultLeftTableData([...defaultLeftTableData, ...data]);
    setDefaultRightTableData(defaultRightTableData?.filter((e) => !rightSelected?.includes(e?.processGuid)));
  };

  const handleCloseDialog = () => {
    setProcessData([]);
    handleClose();
  };

  const handleCheck = async (value, position) => {
    if (value?.length) {
      if (position === 'left') {
        setLeftSelected([...value?.map((item) => item?.processGuid)]);
        // setPreviousProjectName(value?.groupName);
        // setLeftSelected([...leftSelected, value?.moduleGuid]);
        // const isAvailableData = leftSelected.find((item) => value?.moduleGuid === item);
        // const isAvailableInRightTable = defaultRightTableData?.includes(value) && selectProjectCollection !== value?.groupName;
        // if (isAvailableData) {
        //   setLeftSelected(leftSelected.filter((item) => value.moduleGuid !== item));
        // } else if (value?.groupName !== '-' && selectProjectCollection !== value?.groupName) {
        // setValueToConfirm(value); // temporary comment
        // setLeftSelected([...leftSelected, value?.moduleGuid]); // temporary add

        // setIsWarningDialogOpen(true);
        // } else {
        //   setLeftSelected([...leftSelected, value?.moduleGuid]);
        // }
      } else {
        setRightSelected([...value?.map((item) => item?.processGuid)]);
      // setRightSelected([...rightSelected, value?.moduleGuid]);
        // const isAvailableData = rightSelected.find((item) => value?.moduleGuid === item);
        // if (isAvailableData) {
        //   setRightSelected(rightSelected.filter((item) => value?.moduleGuid !== item));
        // } else {
        //   setRightSelected([...rightSelected, value?.moduleGuid]);
        // }
      }
    } else if (position === 'left') {
      setLeftSelected([]);
    } else {
      setRightSelected([]);
    }
  };

  const handleUpdate = async () => {
    setSavedData(true);
    if (selectedGroupDetails?._id?.length) {
      const transformed = {
        ordering: defaultRightTableData?.map((item, index) => ({
          processGuid: item.processGuid,
          order: index + 1, // order starts from 1
        }))
      };
      try {
        // setIsLoading(true);
        const resp = await projectApi.updateGroup(selectedGroupDetails?._id, transformed);
        if (mounted.current) {
          // await getCollectionProject();
          // setIsLoading(false);
          handleToastOpen({
            status: true,
            message: resp.message,
          });
          handleCloseDialog();
          // setIsUpdateCollection(true);
          setRightTableSearchedData('');
        }
      } catch (error) {
        handleToastOpen({
          status: false,
          message: error?.response?.data?.message,
        });
      }
    }
  };

  const handleAddCollection = async () => {
    const payload = {
      name: projectGroup,
    };
    try {
      const resp = await projectApi.createGroup(payload);
      if (mounted.current) {
        await getProjectCollection();
        handleToastOpen({
          status: true,
          message: resp?.message,
        });
      }
      // setIsUpdateCollection(true);
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message,
      });
    }
    setProjectGroup('');
    setIsSaveClicked(false);
    handleCloseAdd();
  };

  const handleDeleteCollection = async () => {
    try {
      const resp = await projectApi.deleteGroup(selectProjectCollectionID);
      if (mounted.current) {
        handleCollectionCloseDelete();
        setSelectProjectCollection('');
        setSelectedProjectCollectionId('');
        await getProjectCollection();
        setTimeout(() => {
          handleToastOpen({
            status: true,
            message: resp?.message,
          });
        }, 500);
        await getProjectCollection();
      }
    } catch (error) {
      handleCollectionCloseDelete();
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message,
      });
    }
  };

  const handleChangeGroup = async (newValue) => {
    try {
      const response = await projectApi.getProcessGroup(newValue?._id);
      // response?.data?.ordering
      const matchedData = processData.filter((item) => response?.data?.ordering?.some((order) => order?.processGuid === item?.processGuid));
      const newRightSideData = processData?.filter((item) => item?.processGuid === newValue?.processGuid);
      const newLeftSideData = processData?.filter((item) => item?.processGuid !== newValue?.processGuid);
    } catch (error) {
      console.error(error);
    }
  };

  const customList = (items: any, isLeft: boolean) => (
    <Box sx={{ width: '515', height: '420px' }}>
      <SdTable
        loading={isLoading}
        columns={AccessList}
        rows={items}
        headerColor={darkPrimary.dark}
        rowUniqFieldName="_id"
        checkboxSelection
        autoHeight={false}
        density="compact"
        hideFooter
        rowReordering={!isLeft}
        pagination={false}
        onRowOrderChange={({ row, oldIndex, targetIndex }) => {
          const updatedRows = [...items];
          const [movedRow] = updatedRows.splice(oldIndex, 1);
          updatedRows.splice(targetIndex, 0, movedRow);
          setDefaultRightTableData([...updatedRows]);
        }}
        onRowSelectionModelChange={(ids) => {
          const dataVal = processData.filter((item) => ids.includes(item?._id));
          const filteredData = processData.find((item) => item?._id === ids[ids?.length - 1]);
          if (isLeft) {
            handleCheck(dataVal?.length ? dataVal : [], 'left');
            // dataVal?.map((item) => handleCheck(item, 'left'));
          } else {
            handleCheck(dataVal?.length ? dataVal : [], 'right');
            // dataVal?.map((item) => handleCheck(item, 'left'));
            // handleCheck(filteredData, 'right');
          }
        }}
      />
    </Box>
  );

  return (
    <Dialog
      onClose={() => handleCloseDialog()}
      open={open}
      PaperProps={{
        sx: {
          width: '100%',
          maxWidth: '1200px',
          boxShadow: '0px 0px 0px 1px #65676E',
          padding: '30px 30px 0px 30px'
        }
      }}
    >
      <Box>
        <IconButton
          aria-label="close"
          onClick={() => handleCloseDialog()}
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
      <DialogTitle style={{ padding: '30px 30px 0px 30px' }}>Manage Group</DialogTitle>
      <DialogContent
        sx={{
          p: '0px 30px 30px 30px !important',
          maxWidth: '1255px',
          borderRadius: '6px',
          '&::-webkit-scrollbar': {
            width: 0,
          },
        }}
      >
        <Box sx={{ m: '20px 0px 15px 0px' }}>
          <Typography variant="h6" fontWeight="light">
            Select a Group to modify below or click the buttons to add a Group:
          </Typography>
        </Box>
        <Box display="flex" columnGap="18px">
          <Box width="780px">
            <AutocompleteField
                // displayEmpty={false}
              placeholder="Please select Group"
                // defaultValue={selectProjectCollection}
              options={projectCollection || []}
              getOptionLabel={(option: any) => (option?.name ? option?.name : option)}
              value={selectProjectCollection}
              error={savedData && !selectedGroupDetails?._id}
              onChange={(e, newValue: any) => {
                setSelectedGroupDetails(newValue === null ? {} : newValue);
                handleChangeGroup(newValue);
                const orderingMap: Map<string, number> = new Map(newValue?.ordering?.map(({ processGuid, order }) => [processGuid, order]) || []);
                const newRightSideDataUnsorted = processData?.filter((item) => orderingMap?.has(item?.processGuid));
                const newRightSideData = newRightSideDataUnsorted?.sort((a, b) => {
                  const orderA = orderingMap?.get(a?.processGuid) ?? 0;
                  const orderB = orderingMap?.get(b?.processGuid) ?? 0;
                  return orderA - orderB;
                });
                const orderingModuleGuids = newValue?.ordering?.map((item) => item?.processGuid) || [];
                const newLeftSideData = processData?.filter((item) => !orderingModuleGuids.includes(item?.processGuid));
                setLeftTableData(newLeftSideData);
                setDefaultLeftTableData(newLeftSideData);
                setDefaultRightTableData(newRightSideData);
                setRightTableData(newRightSideData);
                const temp = projectCollection?.find((ele) => ele?.name === newValue?.name)?.name;
                const tempId = projectCollection?.find((ele) => ele?.name === newValue?.name)?._id;

                setSelectProjectCollection(temp?.length ? temp : '');
                setSelectedProjectCollectionId(tempId?.length ? tempId : '');
                // localStorage.setItem('selectProjectCollection', temp?.length ? temp : selectProjectCollection);
              }}
              MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
              style={{
                width: '100%',
                height: 24,
                maxHeight: 24
              }}
              renderOption={(props, option: any) => (
                <MenuItem key={option?._id} value={option?._id} {...props}>
                  <Box display="flex" alignItems="flex-start">
                    <UnlockedCollection />
                      &nbsp;&nbsp;
                    {option?.name}
                  </Box>
                </MenuItem>
              )}
            />
            {(savedData && !selectedGroupDetails?._id) && (<Typography sx={{ marginTop: '15px', fontWeight: 200, fontSize: '13px', color: '#F44336' }}>Please select Group</Typography>)}
          </Box>
          <Tooltip title="Add">
            <Button
              variant="outlined"
              onClick={() => {
                setProjectGroup('');
                handleOpenAdd();
              }}
              sx={{ height: 'fit-content' }}
            >
              <AddIcon color="primary" sx={{ fontSize: '1.05rem' }} />
              <UnlockedCollection
                sx={{
                  'svg path': {
                    fill: darkPrimary.main,
                    fillOpacity: '1'
                  },
                }}
              />
            </Button>
          </Tooltip>

          <ButtonGroup sx={{ height: 'fit-content' }}>
            <Tooltip title="Delete">
              <Button
                variant="outlined"
                onClick={handleCollectionDeleteAdd}
                disabled={selectProjectCollection === ''}
              >
                <DeleteIcon color={selectProjectCollection === '' ? 'disabled' : 'primary'} />
              </Button>
            </Tooltip>
            <Tooltip title="Show JSON">
              <Button
                variant="contained"
                onClick={() => setShowJsonPayload('delete')}
                disabled={selectProjectCollection === ''}
              >
                <GetJsonIcon sx={{ 'svg path': { fill: selectProjectCollection === '' ? 'grey' : 'white' } }} />
              </Button>
            </Tooltip>
          </ButtonGroup>
        </Box>
        <Grid
          container
          justifyContent="space-between"
          alignItems="center"
          sx={{ m: '10px 0px 20px 0px' }}
        >
          <Grid
            item
            xs={5}
            sx={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
            }}
          >
            <Typography paddingLeft="5px">All Process:</Typography>
            <SdInput
              variant="outlined"
              autoFocus={false}
              value={leftTableSearchedData || ''}
              onChange={(e) => setLeftTableSearchedData(e?.target?.value)}
              size="small"
              sx={{
                marginTop: '21px',
              }}
              InputProps={{
                sx: {
                  height: '36px',
                  '& input::placeholder': {
                    fontSize: '16px',
                    fontWeight: '400',
                  },
                  paddingRight: '0px',
                },
                endAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid
            item
            style={{
              padding: '0px',
            }}
            xs={2}
          >
            {' '}
          </Grid>
          <Grid
            item
            xs={5}
            sx={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
            }}
          >
            <Typography paddingLeft="5px">Assigned Process:</Typography>
            <SdInput
              variant="outlined"
              autoFocus={false}
              value={rightTableSearchedData || ''}
              onChange={(e) => setRightTableSearchedData(e?.target?.value)}
              size="small"
              sx={{
                marginTop: '21px',
              }}
              InputProps={{
                sx: {
                  height: '36px',
                  '& input::placeholder': {
                    fontSize: '16px',
                    fontWeight: '400',
                  },
                  paddingRight: '0px',
                },
                endAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
        </Grid>
        <Grid container justifyContent="space-between" alignItems="center">
          <Grid
            item
            xs={5}
            sx={{
              width: '100%',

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
            {customList(leftTableData, true)}
          </Grid>
          <Grid
            item
            style={{
              padding: '0px',
            }}
            xs={2}
          >
            <Grid container direction="column" alignItems="center">
              <Button
                disabled={!leftSelected?.length}
                sx={{ my: 0.5, minWidth: '14px', border: !leftSelected?.length ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: !leftSelected?.length ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                variant="outlined"
                size="small"
                onClick={handleMoveToRight}
                aria-label="move all right"
              >
                <KeyboardArrowRightIcon sx={{ color: !leftSelected?.length ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
              </Button>
              <Button
                disabled={!rightSelected?.length}
                sx={{ my: 0.5, minWidth: '14px', border: !rightSelected?.length ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: !rightSelected?.length ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                variant="outlined"
                size="small"
                onClick={handleMoveToLeft}
                aria-label="move all left"
              >
                <KeyboardArrowLeftIcon sx={{ color: !rightSelected?.length ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
              </Button>
            </Grid>
          </Grid>
          <Grid
            item
            xs={5}
            sx={{
              width: '100%',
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
            {customList(rightTableData, false)}
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions
        sx={{
          padding: '0px 30px 30px 30px !important',
        }}
      >
        <Box display="flex" columnGap={2} mt="20px" flexDirection="row-reverse">
          {/*
            <Button
              variant="contained"
              onClick={handleUpdate}
              disabled={!defaultRightTableData?.length || isLoading}
              startIcon={isLoading && <CircularProgress size="1rem" />}
            >
              {isLoading ? 'Updating' : 'Update'}
            </Button>
             */}
          <SdButtonGroup
            variant="contained"
            onClick={handleUpdate}
            disabled={!defaultRightTableData?.length || isLoading}
            startIcon={isLoading && <CircularProgress size="1rem" />}
            handleJsonClick={() => setShowJsonPayload('update')}
            label={isLoading ? 'Updating' : 'Update'}
          />
          <Button variant="text" onClick={() => handleCloseDialog()}>
            Cancel
          </Button>
        </Box>
      </DialogActions>
      <ConfirmationDialog
        message={`Are you sure you want to delete the group - ${selectProjectCollection} ?`}
        onCancel={handleCollectionCloseDelete}
        onConfirm={handleDeleteCollection}
        open={deleteCollectionOpen}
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
        message="Please enter the name of the new Group:"
        onCancel={() => {
          setIsSaveClicked(false);
          setProjectGroup('');
          handleCloseAdd();
        }}
        onConfirm={() => {
          setIsSaveClicked(true);
          if (projectGroup?.length > 0 && regex.test(projectGroup) && !(projectCollection?.some((e) => e?.groupName === projectGroup))) {
            handleAddCollection();
          }
        }}
        open={addOpen}
        cancelText="Cancel"
        confirmText="Save"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        additionalBtnText="Json"
        handleAdditionalBtn={() => setShowJsonPayload('Add')}
        title=" "
        extensionField={(
          <FormControl fullWidth variant="outlined" sx={{ mt: 2.5 }}>
            <TextField
              spellCheck={false}
              size="small"
              id="days"
              onChange={(e) => {
                setProjectGroup(e.target.value);
              }}
              value={projectGroup}
              error={isSaveClicked && (!projectGroup?.length || !regex.test(projectGroup) || projectCollection?.some((e) => e?.groupName === projectGroup))}
              helperText={isSaveClicked && ((!projectGroup?.length && 'please enter Group name')
                    || (!regex.test(projectGroup) && 'Group names must start with alphanumeric characters and contain the following: (alphanumeric, spaces, hyphen or underscore)')
                    || (projectCollection?.some((e) => e?.groupName === projectGroup) && 'This name is already exist'))}
              FormHelperTextProps={{
                style: { position: 'unset', display: 'flex', flexDirection: 'row-reverse', fontSize: '0.8rem', paddingTop: '5px' },
              }}
            />
          </FormControl>
          )}
      />

      {showJsonPyload?.length > 0 && (
        <SdShowJsonDialog
          open={showJsonPyload?.length > 0}
          handleClose={() => setShowJsonPayload('')}
          data={[
            ...(['Add'].includes(showJsonPyload) ? [{
              jsonData: { name: projectGroup },
              url: '/groups/create',
              swaggerLink: ''
            }] : []),
            ...(['update'].includes(showJsonPyload) ? [{
              jsonData: {
                assignedArchives: { ordering: defaultRightTableData?.map((item, index) => ({ processGuid: item.processGuid, order: index + 1, })) } },
              url: `/groups/${selectedGroupDetails?._id}`,
              swaggerLink: ''
            }] : []),
            ...(['delete'].includes(showJsonPyload) ? [{
              url: `/groups/${selectProjectCollectionID}`,
              swaggerLink: ''
            }] : []),
          ]}
          handleToastOpen={handleToastOpen}
        />
      )}
    </Dialog>
  );
};
