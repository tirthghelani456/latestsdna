/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
import { FC, useEffect, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  ButtonGroup,
  CircularProgress,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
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
import InsertDriveFileRoundedIcon from '@mui/icons-material/InsertDriveFileRounded';
import { darkPrimary } from 'src/colors';
import { useDialog } from 'src/hooks/use-dialog';
import { projectApi } from 'src/api/project';
import PropTypes from 'prop-types';
import { SdInput } from 'src/shared/components/sd-input';
import { Search } from '@material-ui/icons';
import { LockedCollection } from 'src/icons/locked-collection';
import { UnlockedCollection } from 'src/icons/unlocked-collection';
import DoNotDisturbIcon from '@mui/icons-material/DoNotDisturb';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import { useMounted } from 'src/hooks/use-mounted';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { AutocompleteField } from '../autocomplete-field';
import { ConfirmationDialog } from '../confirmation-dialog';

interface CollectionDialogProps {
  setIsUpdateCollection?: (collection: boolean) => void;
  onClose: () => void;
  handleToastOpen?: (result?: any) => void;
  analysisType?: string
}

const CollectionDialog: FC<CollectionDialogProps> = ({ onClose, setIsUpdateCollection, handleToastOpen, analysisType }) => {
  const mounted = useMounted();
  const [defaultLeftTableData, setDefaultLeftTableData] = useState([]);
  const [defaultRightTableData, setDefaultRightTableData] = useState([]);
  const [rightSelected, setRightSelected] = useState([]);
  const [leftSelected, setLeftSelected] = useState([]);
  const [projectCollection, setProjectCollection] = useState([]);
  const [allProjects, setAllProjects] = useState([]);
  const [isSaveClicked, setIsSaveClicked] = useState(false);
  const [selectProjectCollection, setSelectProjectCollection] = useState<any>('');
  const [addOpen, handleOpenAdd, handleCloseAdd] = useDialog();
  const [addOneOpen, handleOneOpenAdd, handleCloseOneAdd] = useDialog();
  const [editOpen, handleOpenEdit, handleCloseEdit] = useDialog();
  const [deleteCollectionOpen, handleCollectionDeleteAdd, handleCollectionCloseDelete] = useDialog();
  const [projectGroup, setProjectGroup] = useState('');
  const [leftTableSearchedData, setLeftTableSearchedData] = useState('');
  const [rightTableSearchedData, setRightTableSearchedData] = useState('');
  const [leftTableData, setLeftTableData] = useState([]);
  const [rightTableData, setRightTableData] = useState([]);
  const [isWarningDialogOpen, setIsWarningDialogOpen] = useState(false);
  const [valueToConfirm, setValueToConfirm] = useState<any>({});
  const [previousProjectName, setPreviousProjectName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentProjectCollection, setCurrentProjectCollection] = useState<any>({});
  const [newCollectionName, setNewCollectionName] = useState('');
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const regex = /^[a-zA-Z0-9][a-zA-Z0-9_\s-]*$/;

  const persistedCollection = JSON.parse(localStorage.getItem('collection'));
  const collection = persistedCollection[analysisType];

  const getProjectCollection = async () => {
    try {
      const resp = await projectApi.getProjectCollection();
      if (mounted.current) {
        const nogroup = resp?.find((item) => item?.groupId === 1);
        const respWithoutNogroup = resp?.filter((item) => item?.groupId !== 1);
        respWithoutNogroup?.sort((a, b) => a?.groupName - b?.groupName);
        const finalResp = [nogroup, ...respWithoutNogroup];
        setProjectCollection(finalResp);
        if (collection && collection !== 'Collections') {
          setSelectProjectCollection(collection);
        } else {
          // localStorage.setItem('selectProjectCollection', 'No Group');
          setSelectProjectCollection('No Group');
        }
      }
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message,
      });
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
  const getCollectionProject = async (activeCollectionName = selectProjectCollection?.length > 0 ? selectProjectCollection : collection) => {
    try {
      const resp = await projectApi.getCollectionProject('false');
      const availableProjectName = resp?.filter((e) => e?.projectName?.length);
      const noProjectName = resp?.filter((e) => !e?.projectName);
      const totalProjects = [...availableProjectName, ...noProjectName];
      if (mounted.current) {
        handleSortData(totalProjects);
        setAllProjects(totalProjects);
        const newRightSideData = totalProjects.filter((item) => item.groupName === activeCollectionName);
        const newLeftSideData = totalProjects.filter((item) => item.groupName !== activeCollectionName);
        setDefaultRightTableData(newRightSideData);
        setDefaultLeftTableData(newLeftSideData);
      }
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message,
      });
    }
  };
  useEffect(() => {
    getProjectCollection();
    getCollectionProject();
  }, []);

  useEffect(() => {
    if (leftTableSearchedData?.length) {
      const leftSideData = defaultLeftTableData?.filter((item) => item?.projectName?.toLowerCase()?.includes(leftTableSearchedData?.toLowerCase()));
      setLeftTableData(leftSideData);
    } else {
      setLeftTableData(defaultLeftTableData);
    }
  }, [leftTableSearchedData, defaultLeftTableData]);

  useEffect(() => {
    if (rightTableSearchedData?.length) {
      const rightSideData = defaultRightTableData?.filter((item) => item?.projectName?.toLowerCase()?.includes(rightTableSearchedData?.toLowerCase()));
      setRightTableData(rightSideData);
    } else {
      setRightTableData(defaultRightTableData);
    }
  }, [rightTableSearchedData, defaultRightTableData]);

  useEffect(() => {
    if (collection && collection !== 'Collections') {
      setSelectProjectCollection(collection);
    } else {
      // localStorage.setItem('selectProjectCollection', 'No Group');
      setSelectProjectCollection('No Group');
    }
  }, []);

  useEffect(() => {
    if (collection?.length && collection !== 'Collections') {
      const currentData = projectCollection.filter((obj) => obj?.groupName === collection);
      setCurrentProjectCollection(currentData[0]);
    }
  }, [newCollectionName, selectProjectCollection]);

  useEffect(() => {
    if (collection?.length && collection !== 'Collections') {
      setSelectProjectCollection(collection);
    } else {
      setSelectProjectCollection('No Group');
    }
  }, [collection]);

  const handleMoveToRight = () => {
    setLeftSelected([]);
    setRightTableSearchedData('');
    const data = defaultLeftTableData?.filter((e) => leftSelected?.includes(e?.archiveId));
    setDefaultRightTableData([...defaultRightTableData, ...data]);
    setDefaultLeftTableData(defaultLeftTableData?.filter((e) => !leftSelected?.includes(e?.archiveId)));
  };

  const handleMoveToLeft = () => {
    setRightSelected([]);
    setLeftTableSearchedData('');
    const data = defaultRightTableData?.filter((e) => rightSelected?.includes(e?.archiveId));
    setDefaultLeftTableData([...defaultLeftTableData, ...data]);
    setDefaultRightTableData(defaultRightTableData?.filter((e) => !rightSelected?.includes(e?.archiveId)));
  };

  const handleConfirmationDialog = (value, confirmed) => {
    setIsWarningDialogOpen(false);
    if (confirmed) {
      const rightData = [];
      // if (!defaultRightTableData.find((i) => i.archiveId === value.archiveId)) {
      rightData.push(value);
      // }
      const leftData = defaultLeftTableData?.filter((e) => e?.archiveId !== value?.archiveId);
      setDefaultRightTableData((prev) => [...prev, ...rightData]);
      setDefaultLeftTableData(leftData);
    }
  };

  const handleCheck = async (value, position) => {
    if (position === 'left') {
      const isAvailableData = leftSelected.find((item) => value.archiveId === item);
      // const isAvailableInRightTable = defaultRightTableData?.includes(value) && selectProjectCollection !== value?.groupName;
      setPreviousProjectName(value?.groupName);
      if (isAvailableData) {
        setLeftSelected(leftSelected.filter((item) => value.archiveId !== item));
      } else if (value?.groupName !== '-' && selectProjectCollection !== value?.groupName) {
        setValueToConfirm(value);
        setIsWarningDialogOpen(true);
      } else {
        setLeftSelected([...leftSelected, value?.archiveId]);
      }
    } else {
      const isAvailableData = rightSelected.find((item) => value.archiveId === item);
      if (isAvailableData) {
        setRightSelected(rightSelected.filter((item) => value.archiveId !== item));
      } else {
        setRightSelected([...rightSelected, value?.archiveId]);
      }
    }
  };

  const handleUpdate = async () => {
    try {
      setIsLoading(true);
      const resp = await projectApi.updateCollection(selectProjectCollection, {
        assignedArchives: defaultRightTableData.map((i) => i.archiveId),
      });
      if (mounted.current) {
        await getCollectionProject();
        setIsLoading(false);
        handleToastOpen({
          status: selectProjectCollection !== 'Collection',
          message: resp?.success === 1 ? resp.message : 'Please select Group/Collection',
        });
        setIsUpdateCollection(true);
        setRightTableSearchedData('');
      }
    } catch (error) {
      handleToastOpen({
        status: false,
        message:
          error?.status === 400
            ? 'You must have to add project(s) for this collection'
            : error?.response?.data?.message,
      });
    }
  };
  const handleAddCollection = async (isAdd) => {
    const payload = {
      groupName: projectGroup,
    };
    try {
      if (isAdd) {
        const resp = await projectApi.addProjectCollection(payload);
        if (mounted.current) {
          await getProjectCollection();
          handleToastOpen({
            status: resp?.success === 1,
            message: resp?.message,
          });
        }
      } else {
        const resp = await projectApi.addSingleProjectCollection(payload);
        if (mounted.current) {
          await getProjectCollection();
          handleToastOpen({
            status: true,
            message: resp.message,
          });
        }
      }
      setIsUpdateCollection(true);
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message,
      });
    }
    setProjectGroup('');
    setIsSaveClicked(false);
    handleCloseAdd();
    handleCloseOneAdd();
  };

  const handleDeleteCollection = async () => {
    try {
      const resp = await projectApi.deleteProjectCollection(selectProjectCollection);
      if (mounted.current) {
        handleCollectionCloseDelete();
        await getCollectionProject('No Group');
        setTimeout(() => {
          handleToastOpen({
            status: resp?.success,
            message: resp?.message,
          });
        }, 500);
        await getProjectCollection();
        setIsUpdateCollection(true);
        const temp = Object?.keys(persistedCollection);
        const currCollectionType = temp.reduce((acc, e) => {
          if (persistedCollection[e] === selectProjectCollection) {
            acc[e] = 'Collections';
          } else {
            acc[e] = persistedCollection[e];
          }
          return acc;
        }, {});
        localStorage.setItem('collection', JSON.stringify(currCollectionType));
        setSelectProjectCollection('No Group');
        // localStorage.setItem('selectProjectCollection', 'No Group');
      }
    } catch (error) {
      handleCollectionCloseDelete();
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message,
      });
    }
  };

  const handleEditCollection = async () => {
    const payload = {
      groupId: projectCollection.find((obj) => obj?.groupName === selectProjectCollection)?.groupId,
      newGroupName: newCollectionName,
    };
    try {
      const resp = await projectApi.editProjectCollection(payload);
      await getProjectCollection();
      if (resp?.success === '1') {
        handleToastOpen({
          status: resp?.success === '1',
          message: resp?.message,
        });
        const temp = Object?.keys(persistedCollection);
        const currCollectionType = temp.reduce((acc, e) => {
          if (persistedCollection[e] === selectProjectCollection) {
            acc[e] = newCollectionName;
          } else {
            acc[e] = persistedCollection[e];
          }
          return acc;
        }, {});
        localStorage.setItem('collection', JSON.stringify(currCollectionType));
        // localStorage.setItem('selectProjectCollection', newCollectionName);
        setSelectProjectCollection(newCollectionName);
        setIsUpdateCollection(true);
      } else {
        handleToastOpen({
          status: false,
          message: resp?.message,
        });
      }
      setIsUpdateCollection(true);
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message,
      });
    }
    getCollectionProject(newCollectionName);
    setIsSaveClicked(false);
    setNewCollectionName('');
    handleCloseEdit();
  };

  const customList = (items, position) => (
    <Box>
      <Table size="small">
        <TableHead sx={{ position: 'sticky', top: 0, zIndex: 1 }}>
          <TableRow sx={{ backgroundColor: darkPrimary.dark }}>
            <TableCell sx={{ py: '6px', height: '42px' }}>Project Name</TableCell>
            {position === 'left' && <TableCell>Collection</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody
          sx={{
            bgcolor: 'background.paper',
            overflow: 'auto',
          }}
        >
          {items.map((value) => {
            const isChecked = () => {
              if (position === 'left') {
                return leftSelected.find((item) => value.archiveId === item);
              }
              return rightSelected.find((item) => value.archiveId === item);
            };
            return (
              <TableRow
                hover
                onClick={() => handleCheck(value, position)}
                selected={!!isChecked()}
                sx={{
                  border: '2px solid #1E212A',
                  '&.MuiTableRow-hover:hover': {
                    backgroundColor: position === 'left' ? (leftSelected?.some((e) => e === value?.archiveId) ? '#323669' : 'transparent') : (rightSelected?.some((e) => e === value?.archiveId) ? '#323669' : 'transparent'),
                    border: `2px solid ${darkPrimary.main}`,
                  },
                }}
              >
                <TableCell sx={{ padding: '5px 16px', height: '42px', borderBottom: '1px solid transparent' }}>
                  <ListItemButton sx={{ p: 0 }}>
                    <ListItemIcon sx={{ minWidth: 'auto', mr: 1.5 }}>
                      <InsertDriveFileRoundedIcon sx={{ color: 'text.secondary' }} />
                    </ListItemIcon>
                    <ListItemText>{value.projectName}</ListItemText>
                  </ListItemButton>
                </TableCell>
                {position === 'left' && (
                  <TableCell sx={{ padding: '5px 16px', height: '42px', borderBottom: '1px solid transparent' }}>
                    {value.groupName}
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Box>
  );

  return (
    <Box
      sx={{
        height: 'calc(100% - 150px)',
        maxHeight: 'calc(100% - 150px)',
      }}
    >
      <DialogTitle style={{ padding: 0 }}>Manage Collections</DialogTitle>
      <DialogContent
        sx={{
          p: '0 !important',
          maxWidth: '1255px',
          borderRadius: '6px',
          '&::-webkit-scrollbar': {
            width: 0,
          },
        }}
      >
        <Box sx={{ m: '20px 0px 15px 0px' }}>
          <Typography variant="h6" fontWeight="light">
            Select a collection to modify below or click the buttons to add or remove a collection:
          </Typography>
        </Box>
        <Box display="flex" columnGap="18px">
          <Box width="780px">
            <AutocompleteField
              // displayEmpty={false}
              placeholder="Please select collection"
              // defaultValue={selectProjectCollection}
              options={projectCollection || []}
              getOptionLabel={(option: any) => (option?.groupName ? option?.groupName : option)}
              value={selectProjectCollection}
              onChange={(e, newValue: any) => {
                const newRightSideData = allProjects?.filter((item) => item?.groupName === newValue?.groupName);
                const newLeftSideData = allProjects?.filter((item) => item?.groupName !== newValue?.groupName);
                const temp = projectCollection?.find((ele) => ele?.groupName === newValue?.groupName)?.groupName;
                setDefaultRightTableData(newRightSideData);
                setDefaultLeftTableData(newLeftSideData);
                setSelectProjectCollection(temp?.length ? temp : 'No Group');
                // localStorage.setItem('selectProjectCollection', temp?.length ? temp : selectProjectCollection);
              }}
              MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
              style={{
                width: '100%',
                height: 24,
                maxHeight: 24
              }}
              renderOption={(props, option: any) => (
                <MenuItem key={option?.groupName} value={option?.groupName} {...props}>
                  <Box display="flex" alignItems="flex-start">
                    {option?.groupName !== 'No Group' ? (
                      option?.singleMode ? (
                        <LockedCollection />
                      ) : (
                        <UnlockedCollection />
                      )
                    ) : (
                      <DoNotDisturbIcon
                        fontSize="small"
                        color="disabled"
                        sx={{ margin: '0px 2px 3px 1px' }}
                      />
                    )}
                    &nbsp;&nbsp;
                    {option?.groupName}
                  </Box>
                </MenuItem>
              )}
            />
          </Box>
          <Tooltip title="Add">
            <Button
              variant="outlined"
              onClick={() => {
                setProjectGroup('');
                handleOpenAdd();
              }}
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
          <Tooltip
            // title="Jobs in locked collection will run one at a time in a queue"
            title="Add Locked"
            PopperProps={{
              style: {
                maxWidth: '225px',
              },
            }}
          >
            <Button
              variant="outlined"
              sx={{ whiteSpace: 'nowrap' }}
              onClick={() => {
                setProjectGroup('');
                handleOneOpenAdd();
              }}
            >
              <AddIcon color="primary" sx={{ fontSize: '1.05rem' }} />
              <LockedCollection
                sx={{
                  'svg path': {
                    fill: darkPrimary.main,
                  },
                }}
              />
            </Button>
          </Tooltip>
          <ButtonGroup>
            <Tooltip title="Delete">
              <Button
                variant="outlined"
                onClick={handleCollectionDeleteAdd}
                disabled={selectProjectCollection === 'No Group'}
              >
                <DeleteIcon color={selectProjectCollection === 'No Group' ? 'disabled' : 'primary'} />
              </Button>
            </Tooltip>
            <Tooltip title="Show JSON">
              <Button
                variant="contained"
                onClick={() => setShowJsonPayload('delete')}
                disabled={selectProjectCollection === 'No Group'}
              >
                <GetJsonIcon sx={{ 'svg path': { fill: selectProjectCollection === 'No Group' ? 'grey' : 'white' } }} />
              </Button>
            </Tooltip>
          </ButtonGroup>

          <Tooltip title="Rename">
            <Button
              variant="outlined"
              onClick={handleOpenEdit}
              disabled={selectProjectCollection === 'No Group'}
            >
              <EditIcon color={selectProjectCollection === 'No Group' ? 'disabled' : 'primary'} />
            </Button>
          </Tooltip>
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
            <Typography paddingLeft="5px">All Projects:</Typography>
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
            <Typography paddingLeft="5px">Assigned Projects:</Typography>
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
            {customList(leftTableData, 'left')}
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
            {customList(rightTableData, 'right')}
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions
        sx={{
          padding: '0px !important',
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
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
        </Box>
      </DialogActions>

      <ConfirmationDialog
        message="Please enter the name of the new collection:"
        onCancel={() => {
          setIsSaveClicked(false);
          setProjectGroup('');
          handleCloseAdd();
        }}
        onConfirm={() => {
          setIsSaveClicked(true);
          if (projectGroup?.length > 0 && regex.test(projectGroup) && !(projectCollection?.some((e) => e?.groupName === projectGroup))) {
            handleAddCollection(true);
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
              helperText={isSaveClicked && ((!projectGroup?.length && 'please enter collection name')
                  || (!regex.test(projectGroup) && 'Collection names must start with alphanumeric characters and contain the following: (alphanumeric, spaces, hyphen or underscore)')
                  || (projectCollection?.some((e) => e?.groupName === projectGroup) && 'This name is already exist'))}
              FormHelperTextProps={{
                style: { position: 'unset', display: 'flex', flexDirection: 'row-reverse', fontSize: '0.8rem', paddingTop: '5px' },
              }}
            />
          </FormControl>
        )}
      />

      <ConfirmationDialog
        message="Please enter the name of the new collection:"
        onCancel={() => {
          setIsSaveClicked(false);
          setProjectGroup('');
          handleCloseOneAdd();
        }}
        onConfirm={() => {
          setIsSaveClicked(true);
          if (projectGroup?.length > 0 && regex.test(projectGroup) && !(projectCollection?.some((e) => e?.groupName === projectGroup))) {
            handleAddCollection(false);
          }
        }}
        open={addOneOpen}
        cancelText="Cancel"
        confirmText="Save"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        additionalBtnText="Json"
        handleAdditionalBtn={() => setShowJsonPayload('Add-Locked')}
        title=" "
        extensionField={(
          <FormControl fullWidth variant="outlined" sx={{ mt: 2.5 }}>
            <TextField
              spellCheck={false}
              size="small"
              id="days"
              value={projectGroup}
              onChange={(e) => {
                setProjectGroup(e.target.value);
              }}
              error={isSaveClicked && (!projectGroup?.length || !regex.test(projectGroup) || projectCollection?.some((e) => e?.groupName === projectGroup))}
              helperText={isSaveClicked && ((!projectGroup?.length && 'please enter collection name')
                  || (!regex.test(projectGroup) && 'Collection names must start with alphanumeric characters and contain the following: (alphanumeric, spaces, hyphen or underscore)')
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
            jsonData: { groupName: projectGroup },
            url: '/wildfly/collections/add',
            swaggerLink: ''
          }] : []),
          ...(['Add-Locked'].includes(showJsonPyload) ? [{
            jsonData: { groupName: projectGroup },
            url: '/wildfly/collections/addSingle',
            swaggerLink: ''
          }] : []),
          ...(['edit'].includes(showJsonPyload) ? [{
            jsonData: {
              groupId: projectCollection.find((obj) => obj?.groupName === selectProjectCollection)?.groupId,
              newGroupName: newCollectionName,
            },
            url: '/wildfly/repoGroupName',
            swaggerLink: ''
          }] : []),
          ...(['delete'].includes(showJsonPyload) ? [{
            url: `/wildfly/collections/${selectProjectCollection}`,
            swaggerLink: ''
          }] : []),
          ...(['update'].includes(showJsonPyload) ? [{
            jsonData: {
              assignedArchives: defaultRightTableData.map((i) => i.archiveId),
            },
            url: `/wildfly/collections/${selectProjectCollection}`,
            swaggerLink: ''
          }] : []),
        ]}
        handleToastOpen={handleToastOpen}
      />
      )}
      <ConfirmationDialog
        message={`Are you sure you want to delete the collection - ${selectProjectCollection}?`}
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
        message={`Are you sure you want to change the project collection from "${previousProjectName}" to "${selectProjectCollection}" ?`}
        onCancel={() => handleConfirmationDialog(valueToConfirm, false)}
        onConfirm={() => handleConfirmationDialog(valueToConfirm, true)}
        open={isWarningDialogOpen}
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
        message={`Please enter new name for "${selectProjectCollection}" collection:`}
        onCancel={() => {
          setIsSaveClicked(false);
          setNewCollectionName('');
          handleCloseEdit();
        }}
        onConfirm={() => {
          setIsSaveClicked(true);
          if (newCollectionName?.length > 0 && regex.test(newCollectionName) && !(projectCollection?.filter((e) => e?.groupName !== selectProjectCollection)?.some((e) => e?.groupName === newCollectionName))) {
            handleEditCollection();
          }
        }}
        open={editOpen}
        cancelText="Cancel"
        confirmText="Save"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        additionalBtnText="Json"
        handleAdditionalBtn={() => setShowJsonPayload('edit')}
        title=" "
        extensionField={(
          <FormControl fullWidth variant="outlined" sx={{ mt: 2.5 }}>
            <TextField
              // defaultValue={selectProjectCollection}
              spellCheck={false}
              size="small"
              id="days"
              onChange={(e) => {
                setNewCollectionName(e.target.value);
              }}
              value={newCollectionName}
              error={isSaveClicked && (!newCollectionName?.length || !regex.test(newCollectionName) || projectCollection?.filter((e) => e?.groupName !== selectProjectCollection)?.some((e) => e?.groupName === newCollectionName))}
              helperText={isSaveClicked && ((!newCollectionName?.length && 'please enter collection name')
                  || (!regex.test(newCollectionName) && 'Collection names must start with alphanumeric characters and contain the following: (alphanumeric, spaces, hyphen or underscore)')
                  || (projectCollection?.filter((e) => e?.groupName !== selectProjectCollection)?.some((e) => e?.groupName === newCollectionName) && 'This name is already exist'))}
              FormHelperTextProps={{
                style: { position: 'unset', display: 'flex', flexDirection: 'row-reverse', fontSize: '0.8rem', paddingTop: '5px' },
              }}
            />
          </FormControl>
        )}
      />
    </Box>
  );
};

export default CollectionDialog;

CollectionDialog.propTypes = {
  onClose: PropTypes.func,
  setIsUpdateCollection: PropTypes.func,
  handleToastOpen: PropTypes.func,
  analysisType: PropTypes.string
};
