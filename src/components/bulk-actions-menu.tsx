/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { FC, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Box, Button, FormControl, IconButton, Menu, MenuItem, Select, Tooltip } from '@material-ui/core';
import type { ButtonProps } from '@material-ui/core';
import { projectApi } from 'src/api/project';
import { useAuth } from 'src/hooks/use-auth';
import { useDialog } from 'src/hooks/use-dialog';
import { LockedCollection } from 'src/icons/locked-collection';
import { UnlockedCollection } from 'src/icons/unlocked-collection';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined';
import DoNotDisturbIcon from '@mui/icons-material/DoNotDisturb';
import { useMounted } from 'src/hooks/use-mounted';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { GetJsonIcon } from 'src/icons/get-json';
import { darkPrimary } from 'src/colors';
import { usePopover } from '../hooks/use-popover';
import { ChevronDown as ChevronDownIcon } from '../icons/chevron-down';
import { ConfirmationDialog } from './confirmation-dialog';
import { ProjectImportExportDialog } from './dashboard/project-import-export-dialog';

interface BulkActionsMenuProps extends ButtonProps {
  disabled: boolean;
  onArchive: () => void;
  onDelete: () => void;
  selectedCount: number;
  selectedDataArray?: Object[];
  statusView?: string;
  projectSelectionForCollection?: number[]
  setRowSelected?: (id: boolean) => void;
  setIsJobStatusUpdated?: (id: boolean) => void;
  handleToastOpen?: (result?: any) => void;
  handleToastClose?: () => void
  tagList?: any[];
  setRowSelectionModel?: React.Dispatch<React.SetStateAction<string[]>>;
  exportSelection?: string[];
  handleRefreshFolder?: () => void,
  setExportSelection?: React.Dispatch<React.SetStateAction<string[]>>;
  selectedRecords?: any[];
  setSelectedRecords?: React.Dispatch<React.SetStateAction<any[]>>;
}

export const BulkActionsMenu: FC<BulkActionsMenuProps> = (props) => {
  const mounted = useMounted();
  const { disabled, onArchive, onDelete, selectedCount, selectedDataArray, tagList, statusView, projectSelectionForCollection, setRowSelected, setIsJobStatusUpdated, handleToastOpen, handleToastClose, exportSelection, setRowSelectionModel, handleRefreshFolder, setExportSelection, selectedRecords, setSelectedRecords, ...other } = props;

  const { logout } = useAuth();
  const [anchorRef, open, handleOpen, handleClose] = usePopover();
  const [deleteOpen, handleDeleteAdd, handleCloseDelete] = useDialog();
  const [selectedTag, setSelectedTag] = useState('Tag');
  const [isJobsStart, setJobsStart] = useState(false);
  const [jobDetails, setJobDetails] = useState<any>([]);
  const [optionType, setOptionType] = useState('');
  const [selectProjectCollection, setSelectProjectCollection] = useState('Collections');
  const [projectCollection, setProjectCollection] = useState([]);
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const [prevTaggedResults, setPrevTaggedResults] = useState([]);
  const [openImportExportDialog, setOpenImportExportDialog] = useState('');
  const [type, setType] = useState('');
  const [isImportExportOngoing, setIsImportExportOngoing] = useState(false);

  const getProjectCollection = async () => {
    try {
      const resp = await projectApi.getProjectCollection();
      if (mounted.current) {
        const nogroup = resp?.find((item) => item?.groupId === 1);
        const respWithoutNogroup = resp?.filter((item) => item?.groupId !== 1);
        const allCollectionOptions = [nogroup, ...respWithoutNogroup];
        setProjectCollection(allCollectionOptions);
      }
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message
      });
    }
  };

  // const getTagsList = async () => {
  //   try {
  //     const res = await projectApi.getTagList();
  //     setListData(res);
  //   } catch (err) {
  //     handleToastOpen({
  //       status: false,
  //       message: err.data.message
  //     });
  //   }
  // };

  useEffect(() => {
    // setIsCollectionDialogOpen(true);
    if (optionType === 'Collection') getProjectCollection();
    // if (optionType === 'Tag') getTagsList();
  }, [optionType]);

  const handleStart = (): void => {
    // api
    const payload = {
      jobGuids: selectedDataArray
    };

    const postStartProjects = async () => {
      try {
        const result = await projectApi.postStartProjects(payload);
        if (mounted.current) {
          setJobDetails(result);
          setJobsStart(true);
          setRowSelected(false);
        }
      } catch (err) {
        console.error(err);
        if (err?.response?.status === 401) { await logout(); }
      }
    };

    if (selectedDataArray.length) {
      postStartProjects().catch(console.error);
    }

    handleClose();
  };

  const handleStop = (): void => {
    // api
    const payload = {
      jobGuids: selectedDataArray
    };

    const postStopProjects = async () => {
      try {
        await projectApi.postStopProjects(payload);
        if (mounted.current) {
          handleToastOpen({
            status: true,
            message: 'Job(s) has been stopped.'
          });
          setRowSelected(false);
        }
      } catch (err) {
        console.error(err);
        if (err?.response?.status === 401) { await logout(); }
      }
    };

    if (selectedDataArray.length) {
      postStopProjects().catch(console.error);
    }

    handleClose();
  };

  const handleEnable = (): void => {
    // api
    const payload = {
      jobGuids: selectedDataArray,
      actionName: 'enablejob'
    };

    const postEnableProjects = async () => {
      try {
        await projectApi.postEnableDisableProjects(payload);
        if (mounted.current) {
          setRowSelected(false);
          setIsJobStatusUpdated(true);
        }
      } catch (err) {
        console.error(err);
        if (err?.response?.status === 401) { await logout(); }
      }
    };

    if (selectedDataArray.length) {
      postEnableProjects().catch(console.error);
    }
    setIsJobStatusUpdated(false);

    handleClose();
  };

  const handleDisable = (): void => {
    // api
    const payload = {
      jobGuids: selectedDataArray,
      actionName: 'disablejob'
    };

    const postDisableProjects = async () => {
      try {
        await projectApi.postEnableDisableProjects(payload);
        if (mounted.current) {
          setRowSelected(false);
          setIsJobStatusUpdated(true);
        }
      } catch (err) {
        console.error(err);
        if (err?.response?.status === 401) { await logout(); }
      }
    };

    if (selectedDataArray.length) {
      postDisableProjects().catch(console.error);
    }
    setIsJobStatusUpdated(false);

    handleClose();
  };

  const handleCloseDialog = () => {
    // setIsCollectionDialogOpen(false);
    setOptionType('');
  };

  const handleDeleteJob = async () => {
    try {
      const res = await projectApi.deleteJob(selectedDataArray[0]);
      if (mounted.current) {
        handleToastOpen({
          status: res?.success === 1,
          message: res?.message
        });
      }
      setRowSelected(false);
      setIsJobStatusUpdated(true);
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message
      });
    }
    handleCloseDelete();
    handleClose();
    setIsJobStatusUpdated(false);
  };

  const parkUnparkJob = async (val) => {
    const payload = {
      repoGuid: selectedRecords[0]?.archiveGuid,
      mode: val
    };
    try {
      const res = await projectApi.parkUnparkJobs(payload);
      handleClose();
      handleToastOpen({
        status: true,
        message: res?.message
      });
      handleRefreshFolder();
    } catch (err) {
      console.error(err);
    }
  };

  const getSelectedTagResults = async (tag) => {
    const payload = {
      tagIds: [tag]
    };
    setSelectedTag(tag);
    try {
      const res = await projectApi.getTaggedProjects(payload);
      setPrevTaggedResults(res);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdate = async () => {
    try {
      let res;
      if (optionType === 'Collection') {
        const prevIds = projectCollection?.find((e) => e?.groupName === selectProjectCollection)?.archiveIds || [];
        res = await projectApi.updateCollection(selectProjectCollection, { assignedArchives: [...new Set([...prevIds, ...projectSelectionForCollection])] });
      }
      if (optionType === 'Tag') {
        res = await projectApi.applyTag({ tagIds: [selectedTag], jobGuids: [...new Set([...prevTaggedResults, ...selectedDataArray])] });
      }
      if (mounted.current) {
        handleToastOpen({
          status: optionType === 'Collection' ? res?.success === 1 : true,
          message: res.message
        });
        setIsJobStatusUpdated(true);
        handleCloseDialog();
      }
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.response?.data?.message
      });
    }
    handleClose();
    setIsJobStatusUpdated(false);
  };

  useEffect(() => {
    if (isJobsStart) {
      if (jobDetails?.every((e) => e?.success === '1')) {
        handleToastOpen({
          status: true,
          message: 'Job(s) has been started.'
        });
      } else if (jobDetails?.every((e) => e?.success === '0')) {
        handleToastOpen({
          status: true,
          message: 'Job(s) are already running.'
        });
      } else {
        handleToastOpen({
          status: true,
          message: 'Some of the jobs are already running, other jobs have been started.'
        });
      }
    }
    setTimeout(() => {
      handleToastClose();
      setJobsStart(false);
    }, 3000);
  }, [isJobsStart, jobDetails]);

  return (
    <>
      <Tooltip title="JOB BULK ACTIONS">
        <Button
          color="primary"
          // disabled={disabled || selectedDataArray.length === 0}
          onClick={handleOpen}
          ref={anchorRef}
          size="large"
          endIcon={<ChevronDownIcon />}
          variant="outlined"
          {...other}
          sx={{
            backgroundColor: () => (statusView === 'failure' ? 'rgba(236, 76, 71, 0.5)' : 'rgba(86, 100, 210, 0.5)'),
            borderRadius: '4px',
            border: 'none',
            // minWidth: 189,
            '&:hover': {
              backgroundColor: () => (statusView === 'failure' ? 'rgba(236, 76, 71, 0.5)' : 'rgba(86, 100, 210, 0.5)'),
              border: 'none'
            },
            padding: '8px 10px',
            color: '#FFFFFF',
            display: 'flex',
            justifyContent: 'center',
            boxShadow: statusView === 'failure' ? '0px 3px 1px -2px rgba(0, 0, 0, 0.2), 0px 2px 2px rgba(0, 0, 0, 0.14), 0px 1px 5px rgba(0, 0, 0, 0.12)' : '0px 3px 1px -2px rgb(0 0 0 / 20%), 0px 2px 2px rgb(0 0 0 / 14%), 0px 1px 5px rgb(0 0 0 / 12%)'
          }}
        >
          ACTIONS
        </Button>
      </Tooltip>
      <Menu
        anchorEl={anchorRef.current}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        open={open}
        onClose={handleClose}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
      >
        <MenuItem onClick={handleStart} disabled={disabled || selectedDataArray.length === 0} sx={{ width: '185px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Start
          <Tooltip title="Show JSON">
            <span>
              <IconButton size="medium" onClick={(event) => { event?.stopPropagation(); setShowJsonPayload('start'); }} sx={{ padding: 0 }}>
                <GetJsonIcon sx={{ 'svg path': { fill: (disabled || selectedDataArray.length === 0) ? 'grey' : darkPrimary.main } }} />
              </IconButton>
            </span>
          </Tooltip>
        </MenuItem>
        <MenuItem onClick={handleStop} disabled={disabled || selectedDataArray.length === 0} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Stop
          <Tooltip title="Show JSON">
            <span>
              <IconButton size="medium" onClick={(event) => { event?.stopPropagation(); setShowJsonPayload('stop'); }} sx={{ padding: 0 }}>
                <GetJsonIcon sx={{ 'svg path': { fill: (disabled || selectedDataArray.length === 0) ? 'grey' : darkPrimary.main } }} />
              </IconButton>
            </span>
          </Tooltip>
        </MenuItem>
        <MenuItem onClick={handleEnable} disabled={disabled || selectedDataArray.length === 0} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Enable
          <Tooltip title="Show JSON">
            <span>
              <IconButton size="medium" onClick={(event) => { event?.stopPropagation(); setShowJsonPayload('enable'); }} sx={{ padding: 0 }}>
                <GetJsonIcon sx={{ 'svg path': { fill: (disabled || selectedDataArray.length === 0) ? 'grey' : darkPrimary.main } }} />
              </IconButton>
            </span>
          </Tooltip>
        </MenuItem>
        <MenuItem onClick={handleDisable} disabled={disabled || selectedDataArray.length === 0} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Disable
          <Tooltip title="Show JSON">
            <span>
              <IconButton size="medium" onClick={(event) => { event?.stopPropagation(); setShowJsonPayload('disable'); }} sx={{ padding: 0 }}>
                <GetJsonIcon sx={{ 'svg path': { fill: (disabled || selectedDataArray.length === 0) ? 'grey' : darkPrimary.main } }} />
              </IconButton>
            </span>
          </Tooltip>
        </MenuItem>
        <MenuItem onClick={handleDeleteAdd} disabled={(disabled || selectedDataArray.length !== 1)} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Delete
          <Tooltip title="Show JSON">
            <span>
              <IconButton size="medium" onClick={(event) => { event?.stopPropagation(); setShowJsonPayload('delete'); }} sx={{ padding: 0 }}>
                <GetJsonIcon sx={{ 'svg path': { fill: (disabled || selectedDataArray.length !== 1) ? 'grey' : darkPrimary.main } }} />
              </IconButton>
            </span>
          </Tooltip>
        </MenuItem>
        {/* {statusView === 'allJobs' && ( */}
        <MenuItem onClick={() => setOptionType('Collection')} disabled={disabled || selectedDataArray.length === 0} sx={{ py: 1 }}>
          Add To Collection
        </MenuItem>
        {/* )} */}
        {/* {statusView === 'allJobs' && ( */}
        <MenuItem onClick={() => setOptionType('Tag')} disabled={disabled || selectedDataArray.length === 0} sx={{ py: 1 }}>
          Add To Tag
        </MenuItem>
        <MenuItem onClick={() => { setType('export'); setOpenImportExportDialog('export'); }} disabled={disabled || selectedDataArray.length !== 1 || isImportExportOngoing} sx={{ py: 1 }}>
          Export Project
        </MenuItem>
        <MenuItem onClick={() => { setType('import'); setOpenImportExportDialog('import'); }} disabled={disabled || isImportExportOngoing} sx={{ py: 1 }}>
          Import Project
        </MenuItem>
        <MenuItem onClick={(event) => { event?.stopPropagation(); parkUnparkJob('park'); }} disabled={disabled || selectedDataArray.length !== 1} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Park Project
          <Tooltip title="Show JSON">
            <span>
              <IconButton size="medium" onClick={(event) => { event?.stopPropagation(); setShowJsonPayload('park'); }} sx={{ padding: 0 }}>
                <GetJsonIcon sx={{ 'svg path': { fill: (disabled || selectedDataArray.length !== 1) ? 'grey' : darkPrimary.main } }} />
              </IconButton>
            </span>
          </Tooltip>
        </MenuItem>
        <MenuItem onClick={(event) => { event?.stopPropagation(); parkUnparkJob('unpark'); }} disabled={disabled || selectedDataArray.length !== 1} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Unpark Project
          <Tooltip title="Show JSON">
            <span>
              <IconButton size="medium" onClick={(event) => { event?.stopPropagation(); setShowJsonPayload('unpark'); }} sx={{ padding: 0 }}>
                <GetJsonIcon sx={{ 'svg path': { fill: (disabled || selectedDataArray.length !== 1) ? 'grey' : darkPrimary.main } }} />
              </IconButton>
            </span>
          </Tooltip>
        </MenuItem>
        {/* )} */}
      </Menu>

      <ConfirmationDialog
        message="Select the Collection from the list below"
        onCancel={() => {
          handleCloseDialog();
        }}
        onConfirm={handleUpdate}
        open={optionType === 'Collection'}
        cancelText="Cancel"
        confirmText="Confirm"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        additionalBtnText="Json"
        disabled={selectProjectCollection === 'Collections'}
        handleAdditionalBtn={() => setShowJsonPayload('collection')}
        title="Add selected jobs to Collection below"
        extensionField={(
          <FormControl fullWidth variant="outlined" sx={{ mt: 2.5 }}>
            <Select
              size="medium"
              displayEmpty={false}
              defaultValue=""
              sx={{ width: '100%', padding: '8px 20px 8px 10px !important', '.MuiOutlinedInput-input': { padding: '0px', height: '22px !important', minHeight: '22px !important' } }}
              value={selectProjectCollection}
              onChange={(e) => {
                setSelectProjectCollection(e.target.value);
              }}
              MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
            >
              <MenuItem value="Collections" selected={selectProjectCollection === 'Collections'} disabled>Collections</MenuItem>
              {
                projectCollection?.map((menu) => (
                  <MenuItem value={menu.groupName} key={menu.groupName} selected={selectProjectCollection === menu.groupName}>
                    <Box sx={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      {menu?.groupName !== 'Collections' ? (menu?.groupName !== 'No Group' ? (menu?.singleMode ? <LockedCollection /> : <UnlockedCollection />)
                        : <DoNotDisturbIcon color="disabled" sx={{ margin: '0px 2px 3px 1px', fontSize: '1.20rem' }} />) : ''}
                      {menu.groupName}
                    </Box>
                  </MenuItem>
                ))
              }
            </Select>
          </FormControl>
        )}
      />

      <ConfirmationDialog
        message="Select the tag from the list below"
        onCancel={() => {
          handleCloseDialog();
        }}
        onConfirm={handleUpdate}
        open={optionType === 'Tag'}
        cancelText="Cancel"
        confirmText="Confirm"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        additionalBtnText="Json"
        disabled={selectedTag === 'Tag'}
        handleAdditionalBtn={() => setShowJsonPayload('tag')}
        title="Add selected jobs to tag below"
        extensionField={(
          <FormControl fullWidth variant="outlined" sx={{ mt: 2.5 }}>
            <Select
              size="medium"
              displayEmpty={false}
              defaultValue=""
              sx={{ width: '100%', padding: '8px 20px 8px 10px !important', '.MuiOutlinedInput-input': { padding: '0px', height: '22px !important', minHeight: '22px !important' } }}
              value={selectedTag}
              onChange={(e) => {
                getSelectedTagResults(e.target.value);
              }}
              MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
            >
              <MenuItem value="Tag" selected={selectedTag === 'Tag'} disabled>Tag</MenuItem>
              {
                tagList.map(({ _id, tag }) => (
                  <MenuItem value={_id} key={_id} selected={selectedTag === _id}>
                    {tag}
                  </MenuItem>
                ))
              }
            </Select>
          </FormControl>
        )}
      />
      <ConfirmationDialog
        message="This will delete all jobs and projects associated with this job. Are you sure you want to continue?"
        onCancel={handleCloseDelete}
        onConfirm={handleDeleteJob}
        open={deleteOpen}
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
          ...(['start', 'stop'].includes(showJsonPyload) ? [{
            jsonData: { jobGuids: selectedDataArray },
            url: showJsonPyload === 'start' ? '/wildfly/startProjects' : '/wildfly/stopProjects',
            swaggerLink: showJsonPyload === 'start'
              ? '/wildfly/postWildflyStartprojects'
              : '/wildfly/postWildflyStopprojects'
          }] : []),
          ...(['enable', 'disable'].includes(showJsonPyload) ? [{
            jsonData: { jobGuids: selectedDataArray, actionName: showJsonPyload === 'enable' ? 'enablejob' : 'disablejob' },
            url: '/wildfly/enableDisableProjects',
            swaggerLink: ''
          }] : []),
          ...(['delete'].includes(showJsonPyload) ? [{
            url: `/wildfly/deleteJob/${selectedDataArray[0]}`,
            swaggerLink: ''
          }] : []),
          ...(['collection'].includes(showJsonPyload) ? [{
            jsonData: { assignedArchives: [...new Set([...(projectCollection?.find((e) => e?.groupName === selectProjectCollection)?.archiveIds || []), ...projectSelectionForCollection])] },
            url: `/wildfly/collections/${selectProjectCollection}`,
            swaggerLink: ''
          }] : []),
          ...(['tag'].includes(showJsonPyload) ? [{
            jsonData: { tagIds: [selectedTag], jobGuids: [...new Set([...prevTaggedResults, ...selectedDataArray])] },
            url: '/jobTags/apply',
            swaggerLink: ''
          }] : []),
          ...(['park', 'unpark'].includes(showJsonPyload) ? [{
            jsonData: { repoGuid: selectedRecords[0]?.archiveGuid, mode: showJsonPyload },
            url: '/park-unpark',
            swaggerLink: ''
          }] : []),
        ]}
        handleToastOpen={handleToastOpen}
      />
      )}
      <ProjectImportExportDialog
        open={openImportExportDialog?.length > 0}
        handleClose={() => { setOpenImportExportDialog(''); setRowSelectionModel([]); setExportSelection([]); setSelectedRecords([]); handleClose(); }}
        handleOpen={() => setOpenImportExportDialog('import')}
        type={type}
        browseData={type === 'import' ? [] : exportSelection}
        handleRefreshFolder={handleRefreshFolder}
        setDialogType={setType}
        setIsUploadDownloadOngoing={setIsImportExportOngoing}
        handleToastOpen={handleToastOpen}
      />
    </>
  );
};

BulkActionsMenu.propTypes = {
  disabled: PropTypes.bool,
  onArchive: PropTypes.func,
  onDelete: PropTypes.func,
  selectedCount: PropTypes.number,
  selectedDataArray: PropTypes.array,
  tagList: PropTypes.array,
  statusView: PropTypes.string,
  projectSelectionForCollection: PropTypes.array,
  setRowSelected: PropTypes.func,
  setIsJobStatusUpdated: PropTypes.func,
  handleToastOpen: PropTypes.func,
  handleToastClose: PropTypes.func,
  setRowSelectionModel: PropTypes.func,
  exportSelection: PropTypes.array,
  handleRefreshFolder: PropTypes.func,
  setExportSelection: PropTypes.func,
  selectedRecords: PropTypes.any,
  setSelectedRecords: PropTypes.func,
};
