import React, { useEffect, useState } from 'react';
import { Box, FormControl, FormControlLabel, FormGroup, IconButton, InputAdornment, styled, Switch, Typography } from '@material-ui/core';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import { InfoOutlined } from '@material-ui/icons';
import { SdInput } from 'src/shared/components/sd-input';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const BandWithLimit = ({ data, input, isNewChangesGet, setIsNewChangesGet, isSaveChangesClicked, getData }: any) => {
  const [isLimitBandwidth, setIsLimitBandwidth] = useState(data?.value === 'true');
  const [bandwidthLimitInfoOpen, handleOpenBandwidthLimitInfo, handleCloseBandwidthLimitInfo] = useDialog();
  const [inputValue, setInputValue] = useState((+input?.value * 8)?.toString());
  const isSaveChangeDisableOrNot = !!(isLimitBandwidth ? !!inputValue : true);
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if ((input?.value !== `${(+inputValue / 8)}`) && inputValue) {
      handleChangeData(false);
    } else if ((isLimitBandwidth !== (data?.value === 'true')) && inputValue) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [inputValue, isLimitBandwidth]);

  useEffect(() => {
    if (isSaveChangesClicked && inputValue) {
      const optionData = {
        jobOptionBandwidth: `${+inputValue / 8}`,
        jobOptionBandwidthEnabled: `${isLimitBandwidth}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id="job-option-bandwidth-enabled">
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          {data?.display}
          <IconButton onClick={handleOpenBandwidthLimitInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Set a bandwidth limit for this job</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success" data-testid="bandwidthEnable" checked={isLimitBandwidth} onChange={(event) => {
              setIsLimitBandwidth(() => event.target.checked);
              if (event.target.checked) {
                setInputValue('1');
              } else {
                setInputValue('0');
              }
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will limit the bandwidth</Typography>
        </Box>

        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>

            <FormControlLabel
              label="Limit bandwidth to:"
              labelPlacement="start"
              sx={{ ml: 0 }}
              control={(
                <FormControl sx={{ width: '235px', ml: '10px' }} variant="outlined" disabled={!isLimitBandwidth}>
                  <SdInput
                    variant="outlined"
                    helperText={isLimitBandwidth && (inputValue ? '' : 'Limit bandwidth is Required')}
                    error={isLimitBandwidth && !inputValue}
                    spellCheck={false} size="small"
                    disabled={!isLimitBandwidth}
                    value={inputValue}
                    data-testid="bandwidthLimit"
                    onChange={(e) => {
                      if (e.target.value === '0') {
                        setIsLimitBandwidth(false);
                      }
                      if (e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
                        setInputValue(e.target.value);
                      } else if (!e.target.value) {
                        setInputValue(e.target.value);
                      }
                    }}
                    InputProps={{
                      endAdornment: <InputAdornment position="end" sx={{ '& p': { fontSize: '14px' } }}>Kbits/s</InputAdornment>
                    }}
                    placeholder="Data rate" id="data-rate"
                  />
                </FormControl>
              )}
            />
          </Box>
        </FormGroup>
      </Box>
      <ConfirmationDialog
        message="Bandwdith limits allow for a specific bandwidth to be set that cannot be exceeded for the job. This applies to data transfers only. Additionally, if multiple streams are setup, the bandwidth limit specified is divided by the number of streams and that value is set per stream. E.g. If a bandwidth limit of 100 Mb/s is specified and 5 streams are selected, then each stream will be limited to 20 Mb/s."
        open={bandwidthLimitInfoOpen}
        onCancel={handleCloseBandwidthLimitInfo}
      />
    </SectionDiv>
  );
};

export default BandWithLimit;
