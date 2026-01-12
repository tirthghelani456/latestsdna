import React, { useState, useEffect } from 'react';
import { Box, styled, Switch, Typography } from '@material-ui/core';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

export const ChecksumValues = [{ value: '1', display: 'QuickHash' }, { value: '2', display: 'XXHash' },
  { value: '3', display: 'MD5Hash' },
  // { value: '4', display: 'C4Hash' }
];

const RsyncChecksumVerification = ({ data, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const [isRsyncVerification, setIsRsyncVerification] = useState(!!(data?.value === 'true'));
  const [rsyncOpen, handleOpenRsync, handleCloseRsync] = useDialog();

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };

  useEffect(() => {
    if (isRsyncVerification !== (data?.value === 'true')) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isRsyncVerification]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        sourceTargetVerifyRsyncChecksum: `${isRsyncVerification}`,
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  const handleConfirmRsync = () => {
    setIsRsyncVerification(true);
    handleCloseRsync();
  };

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          Rsync Checksum Verification for File System Comparison
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Verifies checksum differences between source and target using MD5 checksums. Size and timestamp checks are performed by default.</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success"
            checked={isRsyncVerification}
            data-testid="rsyncVerification"
            onChange={(e) => {
              if (e.target.checked) {
                handleOpenRsync();
              } else {
                setIsRsyncVerification(false);
              }
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will verify checksum using MD5 checksums</Typography>
        </Box>
      </Box>
      <ConfirmationDialog
        message="Are you sure want to enable this rsync checksum verification?"
        onCancel={handleCloseRsync}
        onConfirm={handleConfirmRsync}
        open={rsyncOpen}
        cancelText="Cancel"
        confirmText="Ok"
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

export default RsyncChecksumVerification;
