import React, { useState, useEffect, useContext } from 'react';
import { Box, FormControl, OutlinedInput, styled, Typography } from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { ProjectContext } from 'src/contexts/project-context';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const LocalMachineUser = ({ data, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const [inputValue, setInputValue] = useState(data?.value);
  const { project } = useContext(ProjectContext);

  const isSaveChangeDisableOrNot = !!(inputValue);

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if ((data?.value !== inputValue) && inputValue) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [inputValue]);

  useEffect(() => {
    if (isSaveChangesClicked && inputValue) {
      const optionData = {
        runAsUser: `${inputValue}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">Local Machine User</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Specifies the user you would like this job to run under</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '24px' }}>
          <Typography variant="subtitle2" mr="10px" fontWeight="light" sx={{ whiteSpace: 'nowrap', width: '110px' }}>Data Manager: </Typography>

          <FormControl sx={{ width: '220px' }}>
            <OutlinedInput spellCheck={false} size="small" data-testid="localMachineDataManager" placeholder="dnaserver" disabled value={project?.clientMachine} />
          </FormControl>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '24px' }}>
          <Typography variant="subtitle2" mr="10px" fontWeight="light" sx={{ whiteSpace: 'nowrap', width: '110px' }}>Run user: </Typography>

          <FormControl sx={{ width: '220px' }}>
            <SdInput
              variant="outlined"
              value={inputValue}
              error={!inputValue}
              data-testid="localMachineRunUser"
              helperText={inputValue ? '' : 'Run user is required'}
              onChange={(e) => setInputValue(e.target.value)}
            />
          </FormControl>
        </Box>
      </Box>
    </SectionDiv>
  );
};

export default LocalMachineUser;
