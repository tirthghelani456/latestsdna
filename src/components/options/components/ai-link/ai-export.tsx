/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Box, FormGroup, styled, Switch, Typography } from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C',
    width: '100%'
  }))
);

const AIExport = ({ data, input, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const [isAIExportEnabled, setAIExportEnabled] = useState(data?.value === 'true');
  const [ipHostname, setIpHostname] = useState(input?.aiExportStoreUrl?.value);
  const [error, setError] = useState<any>(false);

  const urlRegex = /^(https?:\/\/)(([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}|(\d{1,3}\.){3}\d{1,3})(:\d+)?(\/.*)?$/;

  const isSaveChangeDisableOrNot = !!(isAIExportEnabled ? !!(ipHostname?.match(urlRegex) && !error) : true);

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if ((isAIExportEnabled !== (data?.value === 'true')) && (isAIExportEnabled === true ? ipHostname?.match(urlRegex) : true)) {
      handleChangeData(false);
    } else if (isAIExportEnabled && ((ipHostname !== (input?.aiExportStoreUrl?.value))) && ipHostname?.match(urlRegex)) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isAIExportEnabled, ipHostname]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        aiExportEnabled: `${isAIExportEnabled}`,
        // ...(isAIExportEnabled && {
        aiExportStoreUrl: isAIExportEnabled ? (ipHostname || input?.aiExportStoreUrl?.default) : input?.aiExportStoreUrl?.default,
        // })
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <>
      <SectionDiv id={data?.key}>
        <Box sx={{ width: '80%', display: 'flex', flexDirection: 'row' }}>
          {/* <Box sx={{ width: '28%', pl: '60px', display: 'flex', flexDirection: 'column', pr: '16px' }}>
            <Typography variant="h6" fontWeight="500">AI Export</Typography>
          </Box> */}
          <Box sx={{ width: '72%', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex' }}>
              <Switch
                checked={isAIExportEnabled}
                color="success" data-testid="loggingEnable"
                onChange={(event) => {
                  if (!event.target.checked) {
                    setError(false);
                  }
                  setAIExportEnabled(event.target.checked);
                }}
              />
              <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option activates AI Export capabilities</Typography>
            </Box>
            <FormGroup sx={{ display: 'flex', flexDirection: 'column', mt: '18px' }}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  mt: '10px',
                  ml: '44px',
                  width: '100%',
                  gap: '8px',
                }}
              >

                <Typography
                  variant="subtitle2"
                  ml="18px"
                  fontWeight="light"
                  sx={{
                    mb: 'auto',
                    mt: '5px',
                    whiteSpace: 'nowrap',
                    width: { xs: '100%', sm: '160px' },
                  }}
                >
                  Export Store URL:
                </Typography>

                <Box sx={{ flexGrow: 1, maxWidth: '486px', width: '100%' }}>
                  <SdInput
                    autoFocus={false}
                    disabled={!isAIExportEnabled}
                    variant="outlined"
                    size="small"
                    value={ipHostname}
                    onChange={(e) => setIpHostname(e.target.value)}
                    error={
                      isAIExportEnabled
                      && (!ipHostname?.length || !ipHostname?.match(urlRegex))
                    }
                    placeholder="Example: https://example.com"
                    fullWidth
                  />

                  <Typography
                    sx={{
                      fontSize: '13px',
                      fontWeight: 200,
                      color: '#F44336',
                      mt: '5px',
                      width: '100%',
                      whiteSpace: 'normal',
                      wordBreak: 'break-word',
                    }}
                  >
                    {isAIExportEnabled
                    && (!ipHostname?.length
                      ? 'Please enter a valid URL'
                      : !ipHostname?.match(urlRegex)
                        ? 'The URL format is invalid. Please enter a valid URL.'
                        : '')}
                  </Typography>
                </Box>
              </Box>
            </FormGroup>

          </Box>
        </Box>
      </SectionDiv>
    </>
  );
};

export default AIExport;
