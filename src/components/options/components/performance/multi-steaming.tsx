/* eslint-disable no-nested-ternary */
import { Box, FormControl, FormControlLabel, FormGroup, IconButton, styled, Switch, Typography } from '@material-ui/core';
import { InfoOutlined } from '@material-ui/icons';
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

const MultiSteaming = ({ data, input, isNewChangesGet, setIsNewChangesGet, isSaveChangesClicked, getData }: any) => {
  const [isMultipleStream, setIsMultipleStream] = useState(data?.value === 'true');
  const [multiStreamingInfoOpen, handleOpenMultiStreamingInfo, handleCloseMultiStreamingInfo] = useDialog();
  const [inputValue, setInputValue] = useState(input?.value);
  const isSaveChangeDisableOrNot = !!(isMultipleStream ? !!(inputValue && (+inputValue > 1)) : true);
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if ((inputValue !== input?.value) && inputValue && (+inputValue > 1)) {
      handleChangeData(false);
    } else if (isMultipleStream !== (data?.value === 'true')) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [inputValue, isMultipleStream]);

  useEffect(() => {
    if (isSaveChangesClicked && inputValue) {
      const optionData = {
        multiStream: `${inputValue}`,
        multiStreamEnabled: `${isMultipleStream}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id="multi-stream-enabled">
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          {data?.display}

          <IconButton onClick={handleOpenMultiStreamingInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Set the number of streams that will be used to process files in parallel</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success" data-testid="multistreamEnable" checked={isMultipleStream} onChange={(event) => {
              setIsMultipleStream(() => event.target.checked);
              if (!event.target.checked) {
                setInputValue('1');
              } else {
                setInputValue(input?.value);
              }
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will result in multiple streams to be utilized</Typography>
        </Box>

        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
            <FormControlLabel
              label="Set the number of streams to:"
              labelPlacement="start"
              disabled={!isMultipleStream}
              sx={{ ml: 0, alignItems: 'baseline' }}
              control={(
                <FormControl sx={{ width: '188px', ml: '10px' }} variant="outlined" disabled={!isMultipleStream}>
                  <SdInput
                    variant="outlined"
                    data-testid="numberOfStream"
                    disabled={!isMultipleStream}
                    error={(isMultipleStream && !inputValue) || (+inputValue <= 1)}
                    helperText={isMultipleStream && (!inputValue ? 'Streams is Required' : +inputValue <= 1 ? 'Streams must be greater than 1' : '')}
                    spellCheck={false}
                    size="small" inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="Enter a count" id="count" value={inputValue}
                    onChange={(e) => {
                      if (e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
                        setInputValue(e.target.value);
                      } else if (!e.target.value) {
                        setInputValue(e.target.value);
                      }
                    }}
                    FormHelperTextProps={{ style: { position: 'unset', width: '200px' } }}
                  />
                </FormControl>
              )}
            />
          </Box>
        </FormGroup>
      </Box>
      <ConfirmationDialog
        message="Multiple parallel streams can be setup so files can be processed in parallel. Multi-streams results in more than one worker or stream of data processing to be setup. After the file list is created, multiple workers or streams pick up a file and process them based on the job type.\nMulti-streaming can accelerate transfers (especially when small files are involved), indexing jobs, checksum/verfication jobs and other job types including duplicate analysis jobs."
        open={multiStreamingInfoOpen}
        onCancel={handleCloseMultiStreamingInfo}
      />
    </SectionDiv>
  );
};

export default MultiSteaming;
