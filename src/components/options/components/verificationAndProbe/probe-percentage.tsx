/* eslint-disable no-nested-ternary */
import { useState, useEffect } from 'react';
import { Box, FormControl, FormGroup, IconButton, InputAdornment, styled, Typography } from '@material-ui/core';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { InfoOutlined } from '@material-ui/icons';
import { useDialog } from 'src/hooks/use-dialog';
import { SdInput } from 'src/shared/components/sd-input';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const ProbePercentage = ({ data, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const [probePercentageInput, setProbePercentageInput] = useState(data?.value);
  const [probePercentageInfoOpen, handleOpenProbePercentageInfo, handleCloseProbePercentageInfo] = useDialog();

  const isSaveChangeDisableOrNot = !!(probePercentageInput);

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if ((probePercentageInput !== data?.value) && probePercentageInput && (+probePercentageInput > 0)) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [probePercentageInput]);

  useEffect(() => {
    if (isSaveChangesClicked && probePercentageInput) {
      const optionData = {
        fileSystemProbePercentage: `${probePercentageInput}`,
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          Probe Percentage

          <IconButton onClick={handleOpenProbePercentageInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Limit the number of files probed</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
            <Typography variant="subtitle2" mr="10px" fontWeight="light">Set % of files to be probed to: </Typography>
            <FormControl sx={{ width: '150px' }} variant="outlined">
              <SdInput
                variant="outlined"
                size="small"
                value={probePercentageInput}
                data-testid="probePercentage"
                onChange={(e) => {
                  if (e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
                    setProbePercentageInput(e.target.value);
                  } else if (!e.target.value) {
                    setProbePercentageInput(e.target.value);
                  }
                }}
                error={(!probePercentageInput) || (+probePercentageInput <= 0)}
                helperText={!probePercentageInput ? 'This field is required' : +probePercentageInput <= 0 ? 'Must be greater than 0' : ''}
                placeholder="Enter a value"
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                }}
              />
            </FormControl>
          </Box>
        </FormGroup>
      </Box>
      <ConfirmationDialog
        message="Files are randomly picked to be probed. The probe percentage is limited to the specified amount. Each file is probed at multiple levels. First, each file is read back two times and a checksum is computed across the first and last 10 MBs of the file. Second the file metadata queried and matched against the extension of the file."
        open={probePercentageInfoOpen}
        onCancel={handleCloseProbePercentageInfo}
      />
    </SectionDiv>
  );
};

export default ProbePercentage;
