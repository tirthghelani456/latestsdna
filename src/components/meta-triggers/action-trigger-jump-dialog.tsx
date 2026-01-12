/* eslint-disable react/prop-types */
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Typography } from '@material-ui/core';
import { ArrowDropDown } from '@material-ui/icons';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectApi } from 'src/api/project';
import { SdSelect } from 'src/shared/components/sd-select';

export const ActionTriggerJumpDialog = (props) => {
  const { open, handleClose, setTab, getActionId } = props;
  const [projectList, setProjectList] = useState(null);
  const [selectProject, setSelectProject] = useState<string>('');
  const [isShowProject, setIsShowProject] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      setProjectList(null);
      try {
        let projects = await projectApi.getCollectionProject('false');
        projects = projects.sort((a: any, b: any) => (a.projectName < b.projectName ? -1 : 1));
        setProjectList([...projects]);
      } catch (err) {
        setProjectList([]);
        console.error(err);
      }
    })();
  }, []);

  return (
    <Dialog
      open={open}
      onClose={() => {
        handleClose();
        setSelectProject('');
        setIsShowProject(false);
      }}
      PaperProps={{ sx: { maxWidth: '950px', width: '750px' } }}
    >
      <DialogTitle style={{ padding: '32px 16px 0px 36px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        Next Steps
      </DialogTitle>
      <DialogContent
        id="alert-dialog-slide-description"
        sx={{ mb: '0px', pt: '24px !important' }}
      >
        <Typography key="customized-message-title" color="textPrimary" variant="body1" sx={{ mt: 0 }}>
          You can apply this action to a project or create an automation.
        </Typography>
        {isShowProject && (
        <Box sx={{ width: '100%', padding: '20px 0px' }}>
          <SdSelect
            id="source"
            name="source"
            placeholder="Select a project from the list"
            IconComponent={(iconProps) => (
              projectList === null ? (
                <CircularProgress
                  size={20}
                  color="primary"
                  {...iconProps}
                />
              ) : (
                <ArrowDropDown {...iconProps} />
              )
            )}
            value={selectProject}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setSelectProject(e?.target?.value);
              localStorage.removeItem('displayedPath');
              navigate(`/dashboard/projects/${e?.target?.value}/browse&searchMetadata?path=&filename=`, { state: { actionId: getActionId } });
            }}
            MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
          >
            { projectList?.map((item) => (<MenuItem key={item?.storeJobGuid} value={item?.storeJobGuid}>{item?.projectName}</MenuItem>))}
          </SdSelect>
        </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Box sx={{ display: 'flex' }}>
          <Button variant="text" onClick={() => handleClose()}>
            Skip
          </Button>
          <Box sx={{ display: 'flex', gap: '30px' }}>
            <Button variant="outlined" onClick={() => setIsShowProject(true)}>
              Apply Action to a Project
            </Button>
            <Button variant="outlined" onClick={() => setTab('automation')}>
              Add to Automation
            </Button>
          </Box>
        </Box>
      </DialogActions>
    </Dialog>
  );
};
