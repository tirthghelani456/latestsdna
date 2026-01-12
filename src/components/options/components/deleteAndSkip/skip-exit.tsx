import React, { useState, useEffect } from 'react';
import { Box, styled, Switch, Typography } from '@material-ui/core';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const SkipExit = ({ data, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked, getData }: any) => {
  const [isChecked, setIsChecked] = useState(data?.value === 'true');
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, }]);
    }
  };

  useEffect(() => {
    if (isChecked !== (data?.value === 'true')) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isChecked]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        skipExists: `${isChecked}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">Skip, if Exists on Target</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Skips the file if it already exists on the target</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch checked={isChecked} data-testid="skipExistsEnable" onChange={(e) => setIsChecked(e.target.checked)} color="success" />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will cause existing files to be skipped</Typography>
        </Box>
      </Box>
    </SectionDiv>
  );
};

export default SkipExit;
