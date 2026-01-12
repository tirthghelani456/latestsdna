/* eslint-disable no-nested-ternary */
import { Box, FormControl, FormControlLabel, FormGroup, InputAdornment, styled, Switch, Typography } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import { SdInput } from 'src/shared/components/sd-input';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const Logging = ({ data, input, isNewChangesGet, setIsNewChangesGet, isSaveChangesClicked, getData }: any) => {
  const [isLogging, setIsLogging] = useState(data?.value === 'true');
  const [inputValue, setInputValue] = useState(input?.value);
  const isSaveChangeDisableOrNot = !!(isLogging ? !!inputValue : true);
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if ((input?.value !== inputValue) && inputValue && (+inputValue > 0)) {
      handleChangeData(false);
    } else if (!(isLogging === !!(data?.value === 'true')) && inputValue && (+inputValue > 0)) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [inputValue, isLogging]);

  useEffect(() => {
    if (isSaveChangesClicked && inputValue) {
      const optionData = {
        logDaysRetained: `${inputValue}`,
        isJobLoggingEnabled: `${isLogging}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">Logging</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Turn logging on or off for job runs</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success" data-testid="loggingEnable" checked={isLogging} onChange={(event) => {
              if (event.target.checked) {
                setInputValue(input?.value);
              } else {
                setInputValue(input?.value);
              }
              setIsLogging(() => event.target.checked);
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will log job runs</Typography>
        </Box>
        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
            <FormControlLabel
              label="Keep logs for "
              labelPlacement="start"
              disabled={!isLogging}
              sx={{ ml: 0 }}
              control={(
                <FormControl sx={{ width: '150px', ml: '10px' }} variant="outlined" disabled={!isLogging}>
                  <SdInput
                    variant="outlined"
                    data-testid="keepLogs"
                    helperText={isLogging && (inputValue > 0 ? '' : inputValue?.length && +inputValue === 0 ? 'Must be greater than 0' : 'Logs is Required')}
                    FormHelperTextProps={{ style: { whiteSpace: 'nowrap' } }}
                    error={(!inputValue && isLogging) || (isLogging && inputValue <= 0)}
                    disabled={!isLogging}
                    spellCheck={false} value={inputValue} onChange={(e) => {
                      if (e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
                        setInputValue(e.target.value);
                      } else if (!e.target.value) {
                        setInputValue(e.target.value);
                      }
                    }}
                    size="small"
                    InputProps={{
                      endAdornment: <InputAdornment position="end" sx={{ '& p': { fontSize: '14px' } }}>day(s)</InputAdornment>
                    }}
                    id="days"
                  />
                </FormControl>
              )}
            />
          </Box>
        </FormGroup>
      </Box>
    </SectionDiv>
  );
};

export default Logging;
