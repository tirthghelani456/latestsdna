/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
import { FC, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Box, Button, ButtonGroup, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, Grid, InputAdornment, MenuItem, Table, TableBody, TableCell, TableHead, TableRow, Tooltip, Typography } from '@material-ui/core';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import { darkDisabled, darkPrimary } from 'src/colors';
import { Search } from '@material-ui/icons';
import { SdInput } from 'src/shared/components/sd-input';
import { TextField } from '@mui/material';
import { projectApi } from 'src/api/project';
import { useMounted } from 'src/hooks/use-mounted';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { ConfirmationDialog } from '../confirmation-dialog';
import { AutocompleteField } from '../autocomplete-field';

interface TagsDialogProps {
  open: boolean
  onClose: () => void;
  handleToastOpen?: (result?: any) => void;
  tags?: any[];
  setTags: (result?: any) => void;
  projectsList?: any;
  setTagsUpdate?: (val?: any) => void
}

const TagsDialog: FC<TagsDialogProps> = ({ open, onClose, handleToastOpen, tags, setTags = () => { }, projectsList, setTagsUpdate }) => {
  const mounted = useMounted();
  const [defaultLeftTableData, setDefaultLeftTableData] = useState([]);
  const [defaultRightTableData, setDefautRightTableData] = useState([]);
  const [leftTableData, setLeftTableData] = useState([]);
  const [rightTableData, setRightTableData] = useState([]);
  const [rightSelected, setRightSelected] = useState([]);
  const [leftSelected, setLeftSelected] = useState([]);
  const [selectedTag, setSelectedTag] = useState('');
  const [leftTableSearchedData, setLeftTableSearchedData] = useState('');
  const [rightTableSearchedData, setRightTableSearchedData] = useState('');
  const [tagDialogOpen, setTagDialogOpen] = useState('');
  const [tagName, setTagName] = useState('');
  const [isTableDataLoading, setTableDataLoading] = useState(false);
  const [isUpdateRunning, setUpdateRunning] = useState(false);
  const [isSaveClicked, setIsSaveClicked] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const regex = /^[a-zA-Z0-9-_]+$/;

  const handleMoveToRight = () => {
    setLeftSelected([]);
    setRightTableSearchedData('');
    const data = defaultLeftTableData?.filter((e) => leftSelected?.includes(e?.jobGuid));
    setDefautRightTableData([...defaultRightTableData, ...data]);
    setDefaultLeftTableData(defaultLeftTableData?.filter((e) => !leftSelected?.includes(e?.jobGuid)));
  };

  const handleMoveToLeft = () => {
    setRightSelected([]);
    setLeftTableSearchedData('');
    const data = defaultRightTableData?.filter((e) => rightSelected?.includes(e?.jobGuid));
    setDefaultLeftTableData([...defaultLeftTableData, ...data]);
    setDefautRightTableData(defaultRightTableData?.filter((e) => !rightSelected?.includes(e?.jobGuid)));
  };

  const handleRowSelection = async (value, position) => {
    if (position === 'left') {
      const isAvailableData = leftSelected.find((item) => value?.jobGuid === item);
      const isAvailableInRightTable = defaultRightTableData?.includes(value) && selectedTag !== value?.name;
      if (isAvailableData || isAvailableInRightTable) {
        setLeftSelected(leftSelected.map((item) => value.jobGuid !== item && value.jobGuid));
      } else {
        setLeftSelected([...leftSelected, value?.jobGuid]);
      }
    } else {
      const isAvailableData = rightSelected.find((item) => value.jobGuid === item);
      if (isAvailableData) {
        setRightSelected(rightSelected.map((item) => value.jobGuid !== item && value.jobGuid));
      } else {
        setRightSelected([...rightSelected, value?.jobGuid]);
      }
    }
  };

  const createJobTag = async () => {
    try {
      const res = await projectApi.createTag(tagName);
      if (mounted.current) {
        if (res?.message) {
          handleToastOpen({
            status: true,
            message: res.message
          });
        }
        setTags([...tags, res?.data]);
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    } finally {
      setTagDialogOpen('');
      setTagName('');
      setIsSaveClicked(false);
    }
  };

  const handleDeleteTag = async () => {
    const id = tags?.find((e) => e?.tag === selectedTag)?._id;
    const payload = {
      ids: [id]
    };
    try {
      const resp = await projectApi.deleteTag(payload);
      if (mounted.current) {
        setTimeout(() => {
          handleToastOpen({
            status: true,
            message: resp?.message,
          });
        }, 500);
        const updateList = tags?.filter((e) => e?._id !== id);
        setTags(updateList);
        setSelectedTag(updateList[0]);
        setTagsUpdate(true);
      }
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message,
      });
    } finally {
      setTagDialogOpen('');
    }
  };

  const handleEditTagName = async () => {
    const id = tags?.find((e) => e?.tag === selectedTag)?._id;
    const payload = {
      tag: tagName
    };

    try {
      const res = await projectApi.updateTag(id, payload);
      if (mounted.current) {
        if (res?.message) {
          handleToastOpen({
            status: true,
            message: res.message
          });
        }
        const updatedData = tags?.map((e) => {
          if (e?._id === id) {
            return { ...e, tag: tagName };
          }
          return e;
        });
        setTags(updatedData);
        setSelectedTag(updatedData[0]?.tag);
        setTagsUpdate(true);
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    } finally {
      setTagDialogOpen('');
      setTagName('');
      setIsSaveClicked(false);
    }
  };

  const getSelectedTagResults = async () => {
    const id = tags?.find((e) => e?.tag === selectedTag)?._id;

    const payload = {
      tagIds: [id]
    };
    try {
      setTableDataLoading(true);
      const res = await projectApi.getTaggedProjects(payload);
      if (mounted.current) {
        const rightSideResult = projectsList?.filter((e) => res?.includes(e?.jobGuid));
        const leftSideResult = projectsList?.filter((e) => !res?.includes(e?.jobGuid));
        setDefautRightTableData(rightSideResult);
        setDefaultLeftTableData(leftSideResult);
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    } finally {
      setTableDataLoading(false);
    }
  };

  const applyTagsToJobs = async () => {
    const id = tags?.find((e) => e?.tag === selectedTag)?._id;

    const payload = {
      tagIds: [id],
      jobGuids: defaultRightTableData?.map((e) => e?.jobGuid)?.filter((e) => e)
    };
    setUpdateRunning(true);
    try {
      const resp: any = await projectApi.applyTag(payload);
      if (mounted.current) {
        handleToastOpen({
          status: true,
          message: resp?.message,
        });
        setTagsUpdate(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdateRunning(false);
    }
  };

  const customList = (items, position) => (
    <Box>
      <Table size="small">
        <TableHead sx={{ position: 'sticky', top: 0, zIndex: 1 }}>
          <TableRow sx={{ backgroundColor: darkPrimary.dark }}>
            <TableCell sx={{ py: '6px', height: '42px' }}>Job Name</TableCell>
            <TableCell sx={{ py: '6px', height: '42px' }}>Flow Description</TableCell>
          </TableRow>
        </TableHead>
        {(position === 'right' && isTableDataLoading) ? <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '320px', width: 'calc(100% + 280px)' }}><CircularProgress color="primary" /></Box> : (
          items?.length ? (
            <TableBody
              sx={{
                bgcolor: 'background.paper',
                overflow: 'auto',
              }}
            >
              {items.map((value) => {
                const isChecked = () => {
                  if (position === 'left') {
                    return leftSelected.find((item) => value.jobGuid === item);
                  }
                  return rightSelected.find((item) => value.jobGuid === item);
                };
                return (
                  <TableRow
                    hover
                    onClick={() => handleRowSelection(value, position)}
                    selected={!!isChecked()}
                    sx={{
                      border: '2px solid #1E212A',
                      '&.MuiTableRow-hover:hover': {
                        backgroundColor: position === 'left' ? (leftSelected?.some((e) => e === value?.jobGuid) ? '#323669' : 'transparent') : (rightSelected?.some((e) => e === value?.jobGuid) ? '#323669' : 'transparent'),
                        border: `2px solid ${darkPrimary.main}`,
                      },
                    }}
                  >
                    <TableCell sx={{ padding: '5px 16px', height: '42px', borderBottom: '1px solid transparent' }}>
                      {value?.jobName}
                    </TableCell>
                    <TableCell sx={{ padding: '5px 16px', height: '42px', borderBottom: '1px solid transparent' }}>
                      {value?.flowDescription}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          ) : (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '320px', width: 'calc(100% + 240px)' }}>
              <Typography variant="body2">{position === 'left' ? 'No Jobs Available' : 'No Jobs Assigned'}</Typography>
            </Box>
          )
        )}
      </Table>
    </Box>
  );

  useEffect(() => {
    setDefaultLeftTableData(projectsList);
    setLeftTableData(projectsList);
  }, [projectsList]);

  useEffect(() => {
    if (leftTableSearchedData?.length) {
      const leftSideData = defaultLeftTableData?.filter((item) => item?.jobName?.toLowerCase()?.includes(leftTableSearchedData?.toLowerCase()));
      setLeftTableData(leftSideData);
    } else {
      setLeftTableData(defaultLeftTableData);
    }
  }, [leftTableSearchedData, defaultLeftTableData]);

  useEffect(() => {
    if (rightTableSearchedData?.length) {
      const rightSideData = defaultRightTableData?.filter((item) => item?.jobName?.toLowerCase()?.includes(rightTableSearchedData?.toLowerCase()));
      setRightTableData(rightSideData);
    } else {
      setRightTableData(defaultRightTableData);
    }
  }, [rightTableSearchedData, defaultRightTableData]);

  useEffect(() => {
    if (tags?.length) {
      setSelectedTag(tags[0]?.tag);
    }
  }, [tags]);

  useEffect(() => {
    if (selectedTag?.length) {
      getSelectedTagResults();
    }
  }, [selectedTag]);

  return (
    <Dialog
      PaperProps={{
        sx: {
          width: '100%',
          maxWidth: '1200px',
          boxShadow: '0px 0px 0px 1px #65676E',
          padding: '10px'
        }
      }} open={open} onClose={onClose}
    >
      <DialogTitle>
        Manage Tags
      </DialogTitle>
      <DialogContent>
        {/* <Box sx={{ m: '20px 0px 15px 0px' }} /> */}
        <Box sx={{ marginBottom: '15px' }}>
          <Typography sx={{ fontSize: '16px', fontWeight: 300 }}>
            Select a tag to modify below or click the buttons to add or remove a tag:
          </Typography>
        </Box>
        <Box display="flex" columnGap="18px">
          <Box width="890px">
            <AutocompleteField
              placeholder="Please select tag"
              options={tags || []}
              getOptionLabel={(option: any) => (option?.tag ? option?.tag : option)}
              value={selectedTag}
              onChange={(e, newValue: any) => { setSelectedTag(newValue?.tag); }}
              MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
              style={{
                width: '100%',
                height: 24,
                maxHeight: 24
              }}
              renderOption={(props, option: any) => (
                <MenuItem key={option?._id} value={option?.tag} {...props}>
                  {option?.tag}
                </MenuItem>
              )}
            />
          </Box>
          <Tooltip title="Add">
            <Button
              variant="outlined"
              onClick={() => setTagDialogOpen('add')}
            >
              <AddIcon color="primary" />
            </Button>
          </Tooltip>
          <ButtonGroup>
            <Tooltip title="Delete">
              <Button
                variant="outlined"
                onClick={() => setTagDialogOpen('delete')}
                disabled={!selectedTag?.length}
              >
                <DeleteIcon sx={{ color: selectedTag?.length ? '#7B61FF' : darkDisabled?.contrast }} />
              </Button>
            </Tooltip>
            <Tooltip title="Show JSON">
              <Button
                variant="contained"
                onClick={() => setShowJsonPayload('delete')}
                disabled={!selectedTag?.length}
              >
                <GetJsonIcon sx={{ 'svg path': { fill: !selectedTag?.length ? 'grey' : 'white' } }} />
              </Button>
            </Tooltip>
          </ButtonGroup>
          <Tooltip title="Rename">
            <Button
              variant="outlined"
              onClick={() => setTagDialogOpen('update')}
              disabled={!selectedTag?.length}
            >
              <EditIcon sx={{ color: selectedTag?.length ? '#7B61FF' : darkDisabled?.contrast }} />
            </Button>
          </Tooltip>
        </Box>
        <Box>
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
              <Typography paddingLeft="5px">Available Jobs:</Typography>
              <SdInput
                variant="outlined"
                autoFocus={false}
                value={leftTableSearchedData}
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
              <Typography paddingLeft="5px">Assigned Jobs:</Typography>
              <SdInput
                variant="outlined"
                autoFocus={false}
                value={rightTableSearchedData}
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
        </Box>
      </DialogContent>
      <DialogActions>
        <Box display="flex" gap={2}>
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
          {/*
          <Button
              variant="contained"
              disabled={!defaultRightTableData?.length || isUpdateRunning || !selectedTag?.length}
              onClick={() => applyTagsToJobs()}
            >
              Update
            </Button>
            */}
          <SdButtonGroup
            variant="contained"
            disabled={!defaultRightTableData?.length || isUpdateRunning || !selectedTag?.length}
            onClick={() => applyTagsToJobs()}
            handleJsonClick={() => setShowJsonPayload('update')}
            label="Update"
          />
        </Box>
      </DialogActions>

      <ConfirmationDialog
        message="Please enter the name of the new tag:"
        onCancel={() => {
          setTagDialogOpen('');
          setIsSaveClicked(false);
          setTagName('');
        }}
        onConfirm={() => { setIsSaveClicked(true); if (tagName?.length && !(tags?.some((e) => e?.tag === tagName)) && regex.test(tagName)) { createJobTag(); } }}
        open={!!(tagDialogOpen === 'add')}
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
              onChange={(e) => setTagName(e.target.value)}
              error={isSaveClicked && (!tagName?.length || (tags?.some((e) => e?.tag === tagName)) || (tagName?.length && !regex.test(tagName)))}
              helperText={isSaveClicked && ((!tagName?.length && 'This field is required')
                || (tags?.some((e) => e?.tag === tagName) && 'This name is already exist.')
                || (tagName?.length && !regex.test(tagName) && 'Tag names must start with alphanumeric characters and contain the following: (alphanumeric, hyphen or underscore)'))}
              FormHelperTextProps={{
                style: { position: 'unset', display: 'flex', flexDirection: 'row-reverse', fontSize: '0.8rem', paddingTop: '5px' },
              }}
            />
          </FormControl>
        )}
      />

      <ConfirmationDialog
        message={`Please enter new name for "${selectedTag}" collection:`}
        onCancel={() => {
          setTagDialogOpen('');
          setIsSaveClicked(false);
          setTagName('');
        }}
        onConfirm={() => { setIsSaveClicked(true); if (tagName?.length && (tags?.filter((e) => e?.tag !== selectedTag)?.some((e) => e?.tag !== tagName)) && (tagName?.length && regex.test(tagName))) { handleEditTagName(); } }}
        open={!!(tagDialogOpen === 'update')}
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
              spellCheck={false}
              size="small"
              id="days"
              onChange={(e) => setTagName(e.target.value)}
              error={isSaveClicked && (!tagName?.length || (tags?.some((e) => e?.tag !== selectedTag && e?.tag === tagName)) || (tagName?.length && !regex.test(tagName)))}
              helperText={isSaveClicked && (((!tagName?.length && 'This field is required')
                || (tags?.some((e) => e?.tag !== selectedTag && e?.tag === tagName) && 'This name is already exist.')
                || (tagName?.length && !regex.test(tagName) && 'Tag names must start with alphanumeric characters and contain the following: (alphanumeric, hyphen or underscore)')))}
              FormHelperTextProps={{
                style: { position: 'unset', display: 'flex', flexDirection: 'row-reverse', fontSize: '0.8rem', paddingTop: '5px' },
              }}
            />
          </FormControl>
        )}
      />

      <ConfirmationDialog
        message={`Are you sure you want to delete the tag - "${selectedTag}" ?`}
        onCancel={() => setTagDialogOpen('')}
        onConfirm={() => handleDeleteTag()}
        open={!!(tagDialogOpen === 'delete')}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
      {showJsonPyload?.length > 0 && (
        <SdShowJsonDialog
          open={showJsonPyload?.length > 0}
          handleClose={() => setShowJsonPayload('')}
          data={[
            ...(['Add'].includes(showJsonPyload) ? [{
              jsonData: { tag: tagName },
              url: '/jobTags',
              swaggerLink: ''
            }] : []),
            ...(['edit'].includes(showJsonPyload) ? [{
              jsonData: { tag: tagName },
              url: `/jobTags/${tags?.find((e) => e?.tag === selectedTag)?._id}`,
              swaggerLink: ''
            }] : []),
            ...(['delete'].includes(showJsonPyload) ? [{
              jsonData: {
                ids: [tags?.find((e) => e?.tag === selectedTag)?._id]
              },
              url: '/jobTags',
              swaggerLink: ''
            }] : []),
            ...(['update'].includes(showJsonPyload) ? [{
              jsonData: {
                tagIds: [tags?.find((e) => e?.tag === selectedTag)?._id],
                jobGuids: defaultRightTableData?.map((e) => e?.jobGuid)?.filter((e) => e)
              },
              url: '/jobTags/apply',
              swaggerLink: ''
            }] : []),
          ]}
          handleToastOpen={handleToastOpen}
        />
      )}
    </Dialog>
  );
};

export default TagsDialog;

TagsDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  handleToastOpen: PropTypes.func,
  tags: PropTypes.array,
  setTags: PropTypes.func,
  projectsList: PropTypes.any,
  setTagsUpdate: PropTypes.func
};
