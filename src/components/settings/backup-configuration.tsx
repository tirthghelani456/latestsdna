/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Dialog, IconButton, Link } from '@material-ui/core';
import { Box, CircularProgress, FormControlLabel, List, ListItem, MenuItem, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { projectApi } from 'src/api/project';
import { darkPrimary, lightNeutral } from 'src/colors';
import useToast from 'src/hooks/use-toast';
import { ErrorIcon } from 'src/icons/errorIcon';
import { HelpIcon } from 'src/icons/helpIcon';
import { SdInput } from 'src/shared/components/sd-input';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import { SdPopper } from 'src/shared/components/sd-popper';
import { SdSelect } from 'src/shared/components/sd-select';

export const BackupConfigurationSettings = () => {
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [folderLocation, setFolderLocation] = useState('');
  const [locationInterval, setLocationInterval] = useState('');
  const [selectedBackupTime, setSelectedBackupTime] = useState('');
  const [backupFoldersList, setBackupFoldersList] = useState([]);
  const [backupFiles, setBackupFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const getBackupFilesList = async () => {
    try {
      setLoading(true);
      const result = await projectApi.getBackupFiles(selectedBackupTime);
      setBackupFiles(result?.files || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const result = await projectApi.getBackupConfig();
        setFolderLocation(result?.backupLocation);
        setLocationInterval(result?.schedule);
      } catch (error) {
        console.error(error);
      }
    })();

    (async () => {
      try {
        const result = await projectApi.getBackupFolders();
        setBackupFoldersList(result || []);
      } catch (error) {
        console.error(error);
      }
    })();
  }, []);

  useEffect(() => {
    getBackupFilesList();
  }, [selectedBackupTime]);
  const steps = [
    {
      step: 1,
      title: 'DNAfabric Database Backup Config Steps',
      content: (
        <Box>
          <Typography sx={{ fontSize: '14px', fontWeight: 700 }}>
            Step 1:
          </Typography>
          <Typography sx={{ fontSize: '14px', fontWeight: 400, whiteSpace: 'pre-line', mt: 1 }}>
            {`Login to the DNAfabric server via Terminal app on macOS or Powershell on Windows machine.

              ssh <username>@<ip address>

              Example:
              ssh sdna@192.168.3.44
            `}
          </Typography>
        </Box>
      ),
      imgPath: '/static/backup-config-step-1.png',
    },
    {
      step: 2,
      title: 'DNAfabric Database Backup Config Steps',
      content: (
        <Box>
          <Typography sx={{ fontSize: '14px', fontWeight: 700 }}>
            Step 2:
          </Typography>
          <Typography sx={{ fontSize: '14px', fontWeight: 400, whiteSpace: 'pre-line', mt: 1 }}>
            Run the command below to open the config file.
            {' '}
            sudo vi /sdna_fs/xfs_bkp_config.json
          </Typography>
        </Box>
      ),
      imgPath: '/static/backup-config-step-2.png',
    },
    {
      step: 3,
      title: 'DNAfabric Database Backup Config Steps',
      content: (
        <Box>
          <Typography sx={{ fontSize: '14px', fontWeight: 700 }}>
            Step 3:
          </Typography>
          <Typography sx={{ fontSize: '14px', fontWeight: 400, whiteSpace: 'pre-line', mt: 1 }}>
            {`Press "i" to enable insert mode.

            Enter the backup folder path location as show below in the screenshot`}
          </Typography>
        </Box>
      ),
      imgPath: '/static/backup-config-step-3.png',
    },
    {
      step: 4,
      title: 'DNAfabric Database Backup Config Steps',
      content: (
        <Box>
          <Typography sx={{ fontSize: '14px', fontWeight: 700 }}>
            Step 4:
          </Typography>
          <Typography sx={{ fontSize: '14px', fontWeight: 400, whiteSpace: 'pre-line', mt: 1 }}>
            Press  EscShift:wq to save the changes.
          </Typography>
        </Box>
      ),
      imgPath: '/static/backup-config-step-4.png',
    },
  ];
  return (
    <>
      <Toast />
      <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center', paddingTop: '26px' }}>
        <SdPageHeader
          header="DNAfabric Database Backup Configuration"
          subHeader="This section shows the configuration and list of backup files"
          padding="0px"
        />
      </Box>
      <SdPageContainer sx={{ marginTop: '25px', height: 'calc(100vh - 190px)', maxHeight: 'calc(100vh - 190px)' }}>
        <Box sx={{ width: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: '20px', width: '100%' }}>
            <FormControlLabel
              label="Backup folder location"
              labelPlacement="start"
              style={{
                margin: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                justifyContent: 'space-between',
              }}
              control={(
                <Box sx={{ width: '100%', pl: '12px', display: 'flex', alignItems: 'center' }}>
                  <IconButton onClick={() => setIsGuideOpen(true)}>
                    <HelpIcon />
                  </IconButton>
                  <SdInput
                    variant="outlined"
                    placeholder="Enter folder location"
                    value={folderLocation}
                    // onChange={(e) => setFolderLocation(e?.target?.value)}
                    autoFocus={false}
                    width="100%"
                    sx={{
                      pl: '8px',
                      '& .MuiOutlinedInput-notchedOutline': {
                        border: 'none !important'
                      }
                    }}
                  />
                </Box>
            )}
            />
            <FormControlLabel
              label="Backup daily at"
              labelPlacement="start"
              style={{
                margin: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                justifyContent: 'space-between',
              }}
              control={(
                <Box sx={{ width: '100%', pl: '10px' }}>
                  <SdInput
                    variant="outlined"
                    placeholder="Enter interval"
                    value={locationInterval}
                    autoFocus={false}
                    sx={{
                      '& .MuiOutlinedInput-notchedOutline': {
                        border: 'none !important'
                      }
                    }}
                  />
                </Box>
            )}
            />
          </Box>
          <Typography variant="subtitle2" sx={{ my: '30px' }}>
            <span style={{ color: '#F4A800' }}>Note</span>
            <span style={{ color: '#FFFFFFB2' }}>
              : DNAfabric automatically creates a full backup once a week and a daily incremental backup.
              <br />
              Backups are retained for 8 weeks—oldest entries are auto-deleted thereafter.
            </span>
          </Typography>
          {!backupFiles?.length
          && (
          <Box
            borderRadius="5px" display="flex" padding="10px" height="50px" maxWidth="770px" width="100%" mb="10px"
            style={{
              background: 'linear-gradient(0deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.9)), #EC4C47'
            }}
          >
            <Box
              marginRight="8px"
            >
              <ErrorIcon />
            </Box>
            <Typography variant="subtitle2" color="black">
              Currently there are no backups running. Set a backup location to start backups.
            </Typography>
            &nbsp;
            <Link
              component="button"
              variant="body2"
              color="inherit"
              underline="none"
              onClick={() => setIsGuideOpen(true)}
              sx={{ fontWeight: 600, fontSize: '16px', textDecoration: 'underline', color: 'black', ':hover': { borderBottom: 'none' } }}
            >
              Here&apos;s how
            </Link>
          </Box>
          )}
          <Box sx={{ width: '100%', height: '300px' }}>
            <List sx={{ border: '1px solid rgba(124, 133, 162, 0.5)', backgroundColor: '#1E212A', borderRadius: '6px', display: 'flex', flexDirection: 'column', gap: '4px', pt: 0, pb: 0, height: '100%', width: '100%' }}>
              <ListItem sx={{ fontSize: '14px', fontWeight: 300, p: '6px 16px', backgroundColor: darkPrimary.dark, top: 0, position: 'sticky', zIndex: 1, display: 'flex', justifyContent: 'space-between' }}>
                List of backups
                <SdSelect
                  value={selectedBackupTime}
                  onChange={(e: any) => setSelectedBackupTime(e?.target?.value)}
                  width="300px"
                >
                  <MenuItem value="" key="all">All</MenuItem>
                  {backupFoldersList?.map((e) => <MenuItem value={e} key={e}>{e}</MenuItem>)}
                </SdSelect>
              </ListItem>
              <Box sx={{ height: '100%', width: '100%', overflowY: 'auto' }}>
                {loading
                  ? (
                    <Box sx={{ height: '100%', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <CircularProgress />
                    </Box>
                  ) : !backupFiles?.length ? (
                    <Box sx={{ height: '100%', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      No backup found
                    </Box>
                  ) : backupFiles?.map((ele) => <ListItem sx={{ fontSize: '14px', fontWeight: 400, p: '6px 16px', borderBottom: `1px solid ${lightNeutral[800]}` }}>{ele}</ListItem>)}
              </Box>
            </List>
          </Box>
        </Box>
      </SdPageContainer>
      <Dialog
        maxWidth="md"
        onClose={() => {
          setIsGuideOpen(false);
        }}
        open={isGuideOpen}
      >
        {steps?.length && isGuideOpen && (
        <SdPopper
          open={steps?.length && isGuideOpen}
          steps={steps || []}
          isImageUp
          placement="right-start"
          handleClose={() => { setIsGuideOpen(false); }}
          showSteps
          defaultHeight={500}
          parent="object"
          parentWidth="100%"
          parentHeight="100%"
        />
        )}
      </Dialog>
    </>
  );
};
