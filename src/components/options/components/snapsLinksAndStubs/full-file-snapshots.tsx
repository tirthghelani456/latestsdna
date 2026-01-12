import { useState, useEffect } from 'react';
import { Box, FormControl, FormControlLabel, FormGroup, IconButton, MenuItem, Select, styled, Switch, Typography } from '@material-ui/core';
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

const snapshotsValue = ['2', '3', '4', '5', '6', '7', '8', '9', '10'];

const FullFileSnapshots = ({ data, input, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked, isMirrorDeleteEnable,
  getData, optionsMenus }: any) => {
  const [isFullFileSnapshots, setIsFullFileSnapshots] = useState(data?.value === 'true');
  const [counts, setCounts] = useState(input?.value);
  const [preventDisableOpen, handleOpenPreventDisable, handleClosePreventDisable] = useDialog();
  const [fullFileSnapshotsInfoOpen, handleOpenFullFileSnapshotsInfo, handleCloseFullFileSnapshotsInfo] = useDialog();
  const [fullFileSnapshotsOpen, handleOpenFullFileSnapshots, handleCloseFullFileSnapshots] = useDialog();
  const [fullFileSnapshotsEnableOpen, handleOpenFullFileSnapshotsEnable, handleCloseFullFileSnapshotsEnable] = useDialog();
  const isAiLinkEnabled = optionsMenus?.find((item) => (item?.name === 'AI Linking' || item?.name === 'AI & Proxy'))?.subOptions?.find((option) => option?.key === 'ai-link-enabled')?.value === 'true';
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };

  useEffect(() => {
    if (isFullFileSnapshots !== (data?.value === 'true')) {
      handleChangeData(false);
    } else if (counts !== (input?.value)) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isFullFileSnapshots, counts]);

  const handleConfirmFullFileSnapshots = () => {
    setIsFullFileSnapshots(!isFullFileSnapshots);
    if (!isFullFileSnapshots) {
      setCounts(input?.value);
    }
    handleCloseFullFileSnapshots();
  };

  useEffect(() => {
    if (counts === '0') {
      if (isFullFileSnapshots !== (data?.value === 'true')) {
        setCounts('2');
      }
    }
  }, [isFullFileSnapshots]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        targetSnapshots: `${isFullFileSnapshots}`,
        targetSnapshotsTokeep: `${counts}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          Full File Snapshots

          <IconButton onClick={handleOpenFullFileSnapshotsInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Enables full file snapshots on the target</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success"
            checked={isFullFileSnapshots}
            disabled={isAiLinkEnabled}
            data-testid="fullfileSnapshotsEnable"
            onChange={(e) => {
              if (isMirrorDeleteEnable) {
                if (e.target.checked) {
                  handleOpenFullFileSnapshotsEnable();
                  setIsFullFileSnapshots(false);
                } else {
                  setIsFullFileSnapshots(e.target.checked);
                }
              } else if (e.target.checked) {
                handleOpenFullFileSnapshots();
              } else {
                handleOpenPreventDisable();
                setIsFullFileSnapshots(true);
              }
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will cause snapshots to be created</Typography>
        </Box>

        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
            <FormControlLabel
              label="Choose count: "
              labelPlacement="start"
              sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
              control={(
                <FormControl sx={{ width: '220px', ml: '10px' }} disabled={!isFullFileSnapshots}>
                  <Select size="small" data-testid="snapshotsCount" value={(isFullFileSnapshots && counts === '0') ? '2' : counts} onChange={(e) => setCounts(e.target.value)}>
                    <MenuItem disabled value="">Select a count</MenuItem>
                    {
                      snapshotsValue.map((item) => (
                        <MenuItem value={item} key={item} data-testid={`snapshots-count-${item}`}>{item}</MenuItem>
                      ))
                    }
                  </Select>
                </FormControl>
              )}
            />
          </Box>
        </FormGroup>
      </Box>
      <ConfirmationDialog
        message="Full file snapshots are full copies of files preserved on the target. If a change is detected on the source file, a copy of the target file is preserved as a full file snapshot before the source file is copied to the target. Multiple versions can be preserved and snapshots are rolled automatically based on the number of versions selected."
        open={fullFileSnapshotsInfoOpen}
        onCancel={handleCloseFullFileSnapshotsInfo}
      />
      <ConfirmationDialog
        message="Once enabled, snapshots cannot be disabled for object targets.
      Are you sure?"
        onCancel={handleCloseFullFileSnapshots}
        onConfirm={handleConfirmFullFileSnapshots}
        open={fullFileSnapshotsOpen}
        cancelText="No"
        confirmText="Yes"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
      <ConfirmationDialog
        message="You cannot disable this snapshot."
        onCancel={handleClosePreventDisable}
        onConfirm={handleClosePreventDisable}
        open={preventDisableOpen}
        cancelText=""
        confirmText="Ok"
        cancelBtnColor=""
        cancelVariant=""
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
      <ConfirmationDialog
        message="Snapshots cannot be turned on if mirror deletes have been enabled."
        onCancel={handleCloseFullFileSnapshotsEnable}
        onConfirm={handleCloseFullFileSnapshotsEnable}
        open={fullFileSnapshotsEnableOpen}
        cancelText=""
        confirmText="Ok"
        cancelBtnColor=""
        cancelVariant=""
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
    </SectionDiv>
  );
};

export default FullFileSnapshots;
