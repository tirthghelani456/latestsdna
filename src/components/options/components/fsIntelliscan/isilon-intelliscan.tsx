import { Box, FormControl, FormControlLabel, FormGroup, IconButton, styled, Switch, Typography } from '@material-ui/core';
import { InfoOutlined } from '@material-ui/icons';

import React, { useEffect, useRef, useState } from 'react';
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
const IsilonIntelliscan = ({ data, input, checked, isNewChangesGet, setIsNewChangesGet, handleCheck, isSaveChangesClicked, getData }: any) => {
  const [isilonIntelliscanInfoOpen, handleOpenIsilonIntelliscanInfo, handleCloseIsilonIntelliscanInfo] = useDialog();
  const [isilonOpen, handleOpenIsilon, handleCloseIsilon] = useDialog();

  const {
    clusterIP,
    clusterPort,
    username,
    password,
    relativePath
  } = input;

  const [clusterIPInput, setClusterIPInput] = useState(clusterIP?.value);
  const [clusterPortInput, setClusterPortInput] = useState(clusterPort?.value);
  const [userNameInput, setUserNameInput] = useState(username?.value);
  const [passwordInput, setPasswordInput] = useState(password?.value);
  const [relativePathInput, setRelativePathInput] = useState(relativePath?.value);

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };
  const isChecked = checked.find((i) => i.name === data?.display)?.value;
  const isInitialChangedValue = ((clusterIPInput !== clusterIP?.value) || (clusterPortInput !== clusterPort?.value) || (userNameInput !== username?.value) || (passwordInput !== password?.value) || (relativePathInput !== relativePath?.value));

  useEffect(() => {
    if (isChecked
      && (relativePathInput)
      && (clusterPortInput)
      && (userNameInput)
      && (passwordInput)
      && (clusterIPInput)
      && isInitialChangedValue
    ) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [clusterIPInput, clusterPortInput, userNameInput, passwordInput, relativePathInput, isChecked]);

  const isInitial = useRef(false);
  const clearAllData = () => {
    setClusterIPInput(clusterIP?.value);
    setClusterPortInput(clusterPort?.value);
    setUserNameInput(username?.value);
    setPasswordInput(password?.value);
    setRelativePathInput(relativePath?.value);
  };

  const handleChangeSwitch = (event) => {
    handleCheck(event.target.checked, data, clearAllData);
    if (event.target.checked) {
      handleOpenIsilon();
    }
    clearAllData();
  };

  useEffect(() => {
    if (!isChecked && isInitial.current) {
      clearAllData();
    }
    isInitial.current = true;
  }, [isChecked, checked]);

  useEffect(() => {
    handleCheck(data?.value === 'true', data, clearAllData);
  }, []);

  useEffect(() => {
    if (isSaveChangesClicked && isChecked
      && relativePathInput
      && clusterPortInput
      && userNameInput
      && passwordInput
      && clusterIPInput) {
      const optionData = {
        vendorSourceName: 'ISILON',
        vendorSourceEnabled: `${isChecked}`,
        vendorSourcePath: `${relativePathInput}`,
        vendorSourcePort: `${clusterPortInput}`,
        vendorSourceUsername: `${userNameInput}`,
        vendorSourcePassword: `${passwordInput}`,
        vendorSourceIphostname: `${clusterIPInput}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          Isilon Intelliscan

          <IconButton onClick={handleOpenIsilonIntelliscanInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Performs an intelligent scan via the Isilon FS API</Typography>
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
                    label="Isilon Cluster IP: "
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
                      <FormControl sx={{ flexGrow: 1, ml: '23px' }} variant="outlined" disabled={!isChecked}>
                        <SdInput
                          error={!clusterIPInput}
                          variant="outlined"
                          helperText={!clusterIPInput ? 'Isilon Cluster IP is required' : ''}
                          value={clusterIPInput} onChange={(e) => setClusterIPInput(e.target.value)} spellCheck={false} size="small" inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="Enter the IP address of the Isilon cluster" id="ip/host"
                        />
                      </FormControl>
                    )}
                  />
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px', width: '100%' }}>
                  <FormControlLabel
                    label="Isilon Cluster Port: "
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
                      <FormControl sx={{ flexGrow: 1, ml: '7px' }} variant="outlined" disabled={!isChecked}>
                        <SdInput
                          error={!clusterPortInput}
                          variant="outlined"
                          helperText={!clusterPortInput ? 'Isilon Cluster Port is required' : ''}
                          value={clusterPortInput} onChange={(e) => {
                            if (e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
                              setClusterPortInput(e.target.value);
                            } else if (!e.target.value) {
                              setClusterPortInput(e.target.value);
                            }
                          }} spellCheck={false} size="small" inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="Enter the port to connect to the Isilon cluster"
                        />
                      </FormControl>
                    )}
                  />
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px', width: '100%' }}>
                  <FormControlLabel
                    label="Isilon Username: "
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
                      <FormControl sx={{ flexGrow: 1, ml: '19px' }} variant="outlined" disabled={!isChecked}>
                        <SdInput
                          error={!userNameInput}
                          variant="outlined"
                          helperText={!userNameInput ? 'Isilon Username is required' : ''}
                          value={userNameInput} onChange={(e) => setUserNameInput(e.target.value)} spellCheck={false} size="small" inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="Enter the Isilon cluster username"
                        />
                      </FormControl>
                    )}
                  />
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px', width: '100%' }}>
                  <FormControlLabel
                    label="Isilon Password: "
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
                      <FormControl sx={{ flexGrow: 1, ml: '22px' }} variant="outlined" disabled={!isChecked}>
                        <SdInput
                          error={!passwordInput}
                          variant="outlined"
                          helperText={!passwordInput ? 'Isilon Password is required' : ''}
                          value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} spellCheck={false} size="small" inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="Enter the Isilon cluster password"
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
                  <FormControl fullWidth variant="outlined" disabled={!isChecked} sx={{ mt: '9px' }}>
                    <SdInput
                      error={!relativePathInput}
                      variant="outlined"
                      helperText={!relativePathInput ? 'location path is required' : ''}
                      value={relativePathInput} onChange={(e) => setRelativePathInput(e.target.value)} spellCheck={false} size="small" placeholder="Enter path" id="path"
                    />
                  </FormControl>
                )}
              />
            </Box>
          </Box>
        )}
      </Box>
      <ConfirmationDialog
        message="This option allows for a faster scan of a source Isilon file-system. Rather than perform a complete file-system scan, the changes on the source Isilon file-system are determined via Isilon snapshot and snap-diff capability."
        open={isilonIntelliscanInfoOpen}
        onCancel={handleCloseIsilonIntelliscanInfo}
      />
      <ConfirmationDialog
        message="This option requires extra setup. Contact your admin or StorageDNA support."
        onCancel={handleCloseIsilon}
        open={isilonOpen}
        title="Info"
        variant="info"
      />
    </SectionDiv>
  );
};

export default IsilonIntelliscan;
