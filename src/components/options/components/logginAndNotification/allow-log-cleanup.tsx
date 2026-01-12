import { Box, styled, Switch, Typography } from '@material-ui/core';
import React, { useState, useEffect } from 'react';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const AllowLogCleanup = ({ data, isNewChangesGet, setIsNewChangesGet, isSaveChangesClicked, getData
}: any) => {
  const [allowLogCleanupOpen, handleOpenAllowLogCleanup, handleCloseAllowLogCleanup] = useDialog();
  const [isSelected, setIsSelected] = useState(data?.value === 'true');
  const handleConfirmAllowLogCleanup = () => {
    handleCloseAllowLogCleanup();
    setIsSelected(!isSelected);
  };
  // const isSaveChangeDisableOrNot = !!(isDeletedOnTarget && inputValue);
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };

  useEffect(() => {
    if (isSelected !== (data?.value === 'true')) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isSelected]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        enableClearDetails: `${isSelected}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);
  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">Allow Log Cleanup</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Allows end users to clear run logs</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success" data-testid="allowLogCleanup" checked={isSelected} onChange={(e) => {
              if (e.target.checked) {
                handleOpenAllowLogCleanup();
              } else {
                setIsSelected(e.target.checked);
              }
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will allow users to clear logs</Typography>
        </Box>
      </Box>
      <ConfirmationDialog
        message="Users will be allowed to permanently delete run logs.
      Are you sure?"
        onCancel={handleCloseAllowLogCleanup}
        onConfirm={handleConfirmAllowLogCleanup}
        open={allowLogCleanupOpen}
        cancelText="No"
        confirmText="Yes"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
    </SectionDiv>
  );
};

export default AllowLogCleanup;
