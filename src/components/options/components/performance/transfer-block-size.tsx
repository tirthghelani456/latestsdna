import { Box, FormControl, FormControlLabel, FormGroup, InputAdornment, styled, Switch, Typography } from '@material-ui/core';
import { useEffect, useState } from 'react';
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
const TransferBlockSize = ({ data, input, isNewChangesGet, setIsNewChangesGet, isSaveChangesClicked, getData }: any) => {
  const [isBufferSize, setIsBufferSize] = useState(data?.value === 'true');
  const [inputValue, setInputValue] = useState(input?.value);
  const [transferBlockSizeInfoOpen, handleOpenTransferBlockSizeInfo, handleCloseTransferBlockSizeInfo] = useDialog();
  const isSaveChangeDisableOrNot = !!(isBufferSize ? !!inputValue : true);
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if ((inputValue !== input?.value) && inputValue) {
      handleChangeData(false);
    } else if (isBufferSize !== (data?.value === 'true') && inputValue) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [inputValue, isBufferSize]);

  useEffect(() => {
    if (isSaveChangesClicked && inputValue) {
      const optionData = {
        copyBufferSizeInKb: `${inputValue}`,
        copyBufferSizeEnabled: `${isBufferSize}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id="copy-buffer-size-enabled">
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">{data?.display}</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Set a block size to utilize for transfers</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success" checked={isBufferSize} data-testid="transferBlockSizeEnable" onChange={(event) => {
              if (event.target.checked) {
                setInputValue(input?.value);
                handleOpenTransferBlockSizeInfo();
              } else {
                setInputValue('0');
              }
              setIsBufferSize(() => event.target.checked);
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Set a custom buffer size</Typography>
        </Box>
        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
            <FormControlLabel
              label="Set transfer block size to:"
              labelPlacement="start"
              sx={{ ml: 0 }}
              control={(
                <FormControl sx={{ width: '226px', ml: '10px' }} variant="outlined" disabled={!isBufferSize}>
                  <SdInput
                    variant="outlined"
                    disabled={!isBufferSize}
                    data-testid="transferBlockSize"
                    spellCheck={false} size="small" value={inputValue}
                    error={isBufferSize && !inputValue}
                    helperText={isBufferSize && (!inputValue ? 'transfer block size is Required' : '')}
                    onChange={(e) => {
                      if (e.target.value === '0') {
                        setIsBufferSize(false);
                      }
                      if (e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
                        setInputValue(e.target.value);
                      } else if (!e.target.value) {
                        setInputValue(e.target.value);
                      }
                    }}
                    InputProps={{
                      endAdornment: <InputAdornment position="end" sx={{ '& p': { fontSize: '14px' } }}>KB</InputAdornment>
                    }}
                    placeholder="Enter a size in Kbytes" id="size"
                  />
                </FormControl>
              )}
            />
          </Box>
        </FormGroup>
      </Box>
      <ConfirmationDialog
        message="Refer to the target storage type and guide to select an optimal buffer size."
        onCancel={handleCloseTransferBlockSizeInfo}
        open={transferBlockSizeInfoOpen}
        title="Info"
        variant="info"
      />
    </SectionDiv>
  );
};
export default TransferBlockSize;
