import { Box, FormControl, FormControlLabel, FormGroup, IconButton, styled, Switch, Typography } from '@material-ui/core';
import { InfoOutlined } from '@material-ui/icons';
import { useEffect, useRef, useState } from 'react';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import { SdInput } from 'src/shared/components/sd-input';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);
const ZFSIntelliscan = ({ data, input, checked, handleCheck, isNewChangesGet, setIsNewChangesGet, isSaveChangesClicked, getData }: any) => {
  const [ZFSIntelliscanInfoOpen, handleOpenZFSIntelliscanInfo, handleCloseZFSIntelliscanInfo] = useDialog();
  const [zfsOpen, handleOpenZFS, handleCloseZFS] = useDialog();

  const { hostName, username, keyFile, relativePath } = input;

  const [hostNameInput, setHostName] = useState(hostName?.value);
  const [userNameInput, setUserNameInput] = useState(username?.value);
  const [keyFileInput, setKeyFileInput] = useState(keyFile?.value);
  const [relativeInput, setRelativeInput] = useState(relativePath?.value);
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };
  const isChecked = checked.find((i) => i.name === data?.display)?.value;
  const isInitialChangedValue = ((hostNameInput !== hostName?.value) || (userNameInput !== username?.value) || (keyFileInput !== keyFile?.value) || (relativeInput !== relativePath?.value));
  useEffect(() => {
    if (isChecked
      && (relativeInput)
      && (userNameInput)
      && (hostNameInput)
      && (keyFileInput) && isInitialChangedValue) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [hostNameInput, userNameInput, keyFileInput, relativeInput, isChecked]);

  const clearAllData = () => {
    setHostName(hostName?.value);
    setUserNameInput(username?.value);
    setKeyFileInput(keyFile?.value);
    setRelativeInput(relativePath?.value);
  };
  const isInitial = useRef(false);

  const handleChangeSwitch = (event) => {
    handleCheck(event.target.checked, data, clearAllData);
    if (event.target.checked) {
      handleOpenZFS();
    }
    clearAllData();
  };
  useEffect(() => {
    handleCheck(data?.value === 'true', data);
  }, []);

  useEffect(() => {
    if (!isChecked && isInitial.current) {
      clearAllData();
    }
    isInitial.current = true;
  }, [isChecked, checked]);

  useEffect(() => {
    if (isSaveChangesClicked && isChecked
      && relativeInput
      && userNameInput
      && hostNameInput
      && keyFileInput) {
      const optionData = {
        vendorSourceName: 'ZFS',
        vendorSourceEnabled: `${isChecked}`,
        vendorSourcePath: `${relativeInput}`,
        vendorSourceUsername: `${userNameInput}`,
        vendorSourceIphostname: `${hostNameInput}`,
        vendorSourceKeyfiletoken: `${keyFileInput}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          ZFS Intelliscan

          <IconButton onClick={handleOpenZFSIntelliscanInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Performs an intelligent scan via the ZFS FS API</Typography>
      </Box>

      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success" checked={!!isChecked} onChange={handleChangeSwitch}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will result in an intelligent scan</Typography>
        </Box>
        {isChecked && (
          <Box>
            <Box>
              <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px', rowGap: '10px' }}>
                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', width: '100%' }}>
                  <FormControlLabel
                    label="ZFS IP/Hostname: "
                    labelPlacement="start"
                    sx={{
                      ml: 0,
                      whiteSpace: 'nowrap',
                      width: '100%',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexDirection: 'row-reverse'
                    }}
                    control={(
                      <FormControl sx={{ ml: '10px', flexGrow: 1 }} variant="outlined">
                        <SdInput
                          spellCheck={false} size="small"
                          value={hostNameInput}
                          onChange={(e) => setHostName(e.target.value)}
                          inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="Enter the IP/Hostname of the ZFS server" id="ip/host"
                          error={!hostNameInput}
                          variant="outlined"
                          helperText={!hostNameInput ? 'ZFS IP/Hostname is required' : ''}
                        />
                      </FormControl>
                    )}
                  />
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px', width: '100%' }}>
                  <FormControlLabel
                    label="ZFS Username: "
                    labelPlacement="start"
                    sx={{
                      ml: 0,
                      whiteSpace: 'nowrap',
                      width: '100%',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexDirection: 'row-reverse'
                    }}
                    control={(
                      <FormControl sx={{ ml: '28px', flexGrow: 1 }} variant="outlined">
                        <SdInput
                          value={userNameInput}
                          onChange={(e) => setUserNameInput(e.target.value)}
                          error={!userNameInput}
                          variant="outlined"
                          helperText={!userNameInput ? 'ZFS Username is required' : ''}
                          spellCheck={false} size="small" inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="Enter the ZFS cluster username" id="count"
                        />
                      </FormControl>
                    )}
                  />
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px', width: '100%' }}>
                  <FormControlLabel
                    label="ZFS SSH Keyfile: "
                    labelPlacement="start"
                    sx={{
                      ml: 0,
                      whiteSpace: 'nowrap',
                      width: '100%',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexDirection: 'row-reverse'
                    }}
                    control={(
                      <FormControl sx={{ ml: '20px', flexGrow: 1 }} variant="outlined">
                        <SdInput
                          value={keyFileInput}
                          error={!keyFileInput}
                          variant="outlined"
                          helperText={!keyFileInput ? 'ZFS SSH Keyfile is required' : ''}
                          onChange={(e) => setKeyFileInput(e.target.value)}
                          spellCheck={false} size="small" inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="Provide the SSH keyfile needed to execute ZFS cli commands" id="count"
                        />
                      </FormControl>
                    )}
                  />
                </Box>
              </FormGroup>
            </Box>

            <Box sx={{ mt: '20px' }}>
              <FormControlLabel
                label="Enter path on server that maps to pool location path above: "
                labelPlacement="top"
                sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%', alignItems: 'flex-start' }}
                control={(
                  <FormControl fullWidth variant="outlined" sx={{ mt: '9px' }}>
                    <SdInput
                      value={relativeInput}
                      error={!relativeInput}
                      variant="outlined"
                      helperText={!relativeInput ? 'Location path is required' : ''}
                      onChange={(e) => setRelativeInput(e.target.value)}
                      spellCheck={false} size="small" placeholder="Enter path" id="path"
                    />
                  </FormControl>
                )}
              />
            </Box>
          </Box>
        )}
      </Box>
      <ConfirmationDialog
        message="This option allows for a faster scan of a source ZFS file-system. Rather than perform a complete file-system scan, the changes on the source ZFS file-system are determined via ZFS snapshot and snap-diff capability."
        open={ZFSIntelliscanInfoOpen}
        onCancel={handleCloseZFSIntelliscanInfo}
      />
      <ConfirmationDialog
        message="This option requires extra setup. Contact your admin or StorageDNA support."
        onCancel={handleCloseZFS}
        open={zfsOpen}
        title="Info"
        variant="info"
      />
    </SectionDiv>
  );
};

export default ZFSIntelliscan;
