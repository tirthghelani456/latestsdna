import { useState, useEffect } from 'react';
import { Box, styled, Switch, Typography } from '@material-ui/core';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const TargetMounted = ({ data, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const [isTargetMounted, setIsTargetMounted] = useState(data?.value === 'true');
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };

  useEffect(() => {
    if (isTargetMounted !== (data?.value === 'true')) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isTargetMounted]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        checkTargetMount: `${isTargetMounted}`,
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">Check Target Mounted</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Ensure the target file system is mounted before transfer</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch color="success" data-testid="targetMountedEnable" checked={isTargetMounted} onChange={(event) => setIsTargetMounted(() => event.target.checked)} />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will test target file-system</Typography>
        </Box>
      </Box>
    </SectionDiv>
  );
};

export default TargetMounted;
