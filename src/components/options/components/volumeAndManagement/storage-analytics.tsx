import { useState, useEffect } from 'react';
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

const StorageAnalytics = ({ data, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const [isStorageAnalytics, setIsStorageAnalytics] = useState(data?.value === 'true');
  const [storageAnalyticsOpen, handleOpenStorageAnalytics, handleCloseStorageAnalytics] = useDialog();

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };

  useEffect(() => {
    if (isStorageAnalytics !== (data?.value === 'true')) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isStorageAnalytics]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        storageAnalyticsEnabled: `${isStorageAnalytics}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">Storage Analytics</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success"
            data-testid="storageAnalytics"
            checked={isStorageAnalytics}
            onChange={(event) => {
              if (event.target.checked) {
                handleOpenStorageAnalytics();
                setIsStorageAnalytics(true);
              } else {
                setIsStorageAnalytics(false);
              }
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will generate file level statistics</Typography>
        </Box>
      </Box>
      <ConfirmationDialog
        message="Indexing process could take longer. Do you want to proceed?"
        onCancel={() => {
          handleCloseStorageAnalytics();
          setIsStorageAnalytics(false);
        }}
        onConfirm={handleCloseStorageAnalytics}
        open={storageAnalyticsOpen}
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

export default StorageAnalytics;
