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

const ReadBackVerificationPercentage = ({ data, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const [verificationInfoOpen, handleOpenVerificationInfo, handleCloseVerificationInfo] = useDialog();
  const [verificationPercentageInput, setVerificationPercentageInput] = useState(data?.value);

  const isSaveChangeDisableOrNot = !!(verificationPercentageInput);

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if ((verificationPercentageInput !== data?.value) && verificationPercentageInput) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [verificationPercentageInput]);

  useEffect(() => {
    if (isSaveChangesClicked && verificationPercentageInput) {
      const optionData = {
        targetVerificationFilesPercentage: `${verificationPercentageInput}`,
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          Read Back Verification Percentage

          <IconButton onClick={handleOpenVerificationInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Limit the number of files read back for verification</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
            <Typography variant="subtitle2" mr="10px" fontWeight="light">Set % of files to be read back verified to: </Typography>
            <FormControl sx={{ width: '150px' }} variant="outlined">
              <SdInput
                variant="outlined"
                size="small"
                value={verificationPercentageInput}
                data-testid="verificationPercentage"
                onChange={(e) => {
                  if (e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
                    setVerificationPercentageInput(e.target.value);
                  } else if (!e.target.value) {
                    setVerificationPercentageInput(e.target.value);
                  }
                }}
                error={!verificationPercentageInput}
                helperText={!verificationPercentageInput ? 'This field is required' : ''}
                placeholder="Enter a value"
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>
                }}
              />
            </FormControl>
          </Box>
        </FormGroup>
      </Box>
      <ConfirmationDialog
        message="Files are randomly picked to be read back. The read back verification percentage is limited to the specified amount. Each file is read back and its original checksum is compared against the read back checksum."
        open={verificationInfoOpen}
        onCancel={handleCloseVerificationInfo}
      />
    </SectionDiv>
  );
};

export default ReadBackVerificationPercentage;
