import { useState, useEffect } from 'react';
import { Box, IconButton, styled, Switch, Typography } from '@material-ui/core';
import { InfoOutlined } from '@material-ui/icons';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const IsilonSnapshots = ({ data, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const [isIsilonSnapshots, setIsIsilonSnapshots] = useState(data?.value === 'true');
  const [isilonSnapshotsInfoOpen, handleOpenIsilonSnapshotsInfo, handleCloseIsilonSnapshotsInfo] = useDialog();

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };

  useEffect(() => {
    if (isIsilonSnapshots !== (data?.value === 'true')) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isIsilonSnapshots]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        isilonTargetSnapshots: `${isIsilonSnapshots}`,
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          Isilon Snapshots

          <IconButton onClick={handleOpenIsilonSnapshotsInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Enables browse and retrieval from Isilon enabled snapshots</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch color="success" data-testid="isilonSnapshotsEnable" checked={isIsilonSnapshots} onChange={(event) => setIsIsilonSnapshots(() => event.target.checked)} />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will allow for retrieve from Isilon snapshots</Typography>
        </Box>
      </Box>
      <ConfirmationDialog
        message="Isilon file-systems have advanced snapshoting capability. When using Isilon as a target for transfers, its built in snapshot ability can be used to browse previous versions of files and restore them.\nOnce an administrator has enabled snapshots on the target Isilon volume, this feature can be enabled. Once enabled, when browsing the web-based restore tool, you will be able to pick the latest file version and the previous snapshots created by the target Isilon file-system. This allows a restore of a previous version of the file. Users can also select previous versions of directories or entire volumes."
        open={isilonSnapshotsInfoOpen}
        onCancel={handleCloseIsilonSnapshotsInfo}
      />
    </SectionDiv>
  );
};

export default IsilonSnapshots;
