/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useRef, useState } from 'react';
import { Box, FormControl, FormControlLabel, FormGroup, IconButton, styled, Switch, Typography } from '@material-ui/core';
import { InfoOutlined } from '@material-ui/icons';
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

const StorNextIntelliscan = ({ data, input, isNewChangesGet, setIsNewChangesGet, isSaveChangesClicked, getData }: any) => {
  const [storNextIntelliscanInfoOpen, handleOpenStorNextIntelliscanInfo, handleCloseStorNextIntelliscanInfo] = useDialog();
  const [storNextOpen, handleOpenStorNext, handleCloseStorNext] = useDialog();
  const [isChecked, setIsChecked] = useState(data?.value === 'true');

  const {
    aPIToken,
    clusterIP,
    clusterPort,
    relativePath
  } = input;

  const [apiTokenInput, setApiTokenInput] = useState(aPIToken?.value);
  const [clusterIPInput, setClusterIPInput] = useState(clusterIP?.value);
  const [clusterPortInput, setClusterPortInput] = useState(clusterPort?.value);
  const [relativePathInput, setRelativePathInput] = useState(relativePath?.value);

  const isSaveChangeDisableOrNot = !!(isChecked ? !!(apiTokenInput && relativePathInput && clusterPortInput && clusterIPInput) : true);

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data.display ? { name: data.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };
  // const isChecked = checked.find((i) => i.name === data?.display)?.value;

  const isInitialChangedValue = ((apiTokenInput !== aPIToken?.value) || (clusterIPInput !== clusterIP?.value) || (clusterPortInput !== clusterPort?.value) || (relativePathInput !== relativePath?.value));

  useEffect(() => {
    if (isChecked
      && (apiTokenInput)
      && (relativePathInput)
      && (clusterPortInput)
      && (clusterIPInput) && isInitialChangedValue) {
      handleChangeData(false);
    } else if (((data?.value === 'true') !== isChecked) && isChecked === false) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [clusterIPInput, clusterPortInput, apiTokenInput, relativePathInput, isChecked]);

  const handleChange = (value) => {
    if (value === true) {
      handleOpenStorNext();
    }
    setIsChecked(value);
  };

  // const clearAllData = () => {
  //   setClusterIPInput(clusterIP?.value);
  //   setClusterPortInput(clusterPort?.value);
  //   setRelativePathInput(relativePath?.value);
  // };
  // const isInitial = useRef(false);

  // const handleChangeSwitch = (event) => {
  //   handleCheck(event.target.checked, data, clearAllData);
  //   if (event.target.checked) {
  //     handleOpenStorNext();
  //   }
  //   clearAllData();
  // };
  // useEffect(() => {
  //   handleCheck(data.value === 'true', data, clearAllData);
  // }, []);

  // useEffect(() => {
  //   if (!isChecked && isInitial.current) {
  //     clearAllData();
  //   }
  //   isInitial.current = true;
  // }, [isChecked, checked]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        vendorSourceName: 'STORNEXT',
        vendorSourceEnabled: `${isChecked}`,
        vendorSourcePath: `${relativePathInput}`,
        vendorSourcePort: `${clusterPortInput}`,
        vendorSourceIphostname: `${clusterIPInput}`,
        vendorSourceKeyfiletoken: `${apiTokenInput}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          StorNext Intelliscan

          <IconButton onClick={handleOpenStorNextIntelliscanInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Performs an intelligent scan via the StorNext FS API</Typography>
      </Box>

      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success" checked={isChecked} data-testid="storeNext" onChange={(e) => handleChange(e.target.checked)}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will result in an intelligent scan</Typography>
        </Box>
        {!!isChecked && (
          <Box>
            <Box>
              <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px', rowGap: '10px' }}>
                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', width: '100%' }}>
                  <FormControlLabel
                    label="StorNext API Token: "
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
                      <FormControl sx={{ flexGrow: 1, ml: '28px' }} variant="outlined" disabled={!isChecked}>
                        <SdInput
                          error={!apiTokenInput}
                          variant="outlined"
                          helperText={!apiTokenInput ? 'StorNext API Token is required' : ''}
                          value={apiTokenInput} onChange={(e) => setApiTokenInput(e.target.value)} spellCheck={false} size="small" inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="Enter the API token of the StorNext Cluster" id="apiToken"
                        />
                      </FormControl>
                    )}
                  />
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px', width: '100%' }}>
                  <FormControlLabel
                    label="StorNext IP/Hostname: "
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
                      <FormControl sx={{ flexGrow: 1, ml: '10px' }} variant="outlined" disabled={!isChecked}>
                        <SdInput
                          error={!clusterIPInput}
                          variant="outlined"
                          helperText={!clusterIPInput ? 'StorNext IP/Hostname is required' : ''}
                          spellCheck={false} value={clusterIPInput} onChange={(e) => setClusterIPInput(e.target.value)} size="small" inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="Enter the IP/Hostname address of the StorNext cluster" id="ip/host1"
                        />
                      </FormControl>
                    )}
                  />
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px', width: '100%' }}>
                  <FormControlLabel
                    label="StorNext cluster Port: "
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
                      <FormControl sx={{ flexGrow: 1, ml: '18px' }} variant="outlined" disabled={!isChecked}>
                        <SdInput
                          error={!clusterPortInput}
                          variant="outlined"
                          helperText={!clusterPortInput ? 'StorNext cluster Port is required' : ''}
                          spellCheck={false} value={clusterPortInput} onChange={(e) => {
                            if (e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
                              setClusterPortInput(e.target.value);
                            } else if (!e.target.value) {
                              setClusterPortInput(e.target.value);
                            }
                          }} size="small" inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="Enter the port to connect to the StorNext cluster" id="clusterPort"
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
                      helperText={!relativePathInput ? 'Location path is required' : ''}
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
        message="This option allows for a faster scan of a source StorNext file-system. Rather than perform a complete file-system scan, the changes on the source StorNext file-system are determined via the StorNext API."
        open={storNextIntelliscanInfoOpen}
        onCancel={handleCloseStorNextIntelliscanInfo}
      />
      <ConfirmationDialog
        message="This option requires extra setup. Contact your admin or StorageDNA support."
        onCancel={handleCloseStorNext}
        open={storNextOpen}
        title="Info"
        variant="info"
      />
    </SectionDiv>
  );
};

export default StorNextIntelliscan;
