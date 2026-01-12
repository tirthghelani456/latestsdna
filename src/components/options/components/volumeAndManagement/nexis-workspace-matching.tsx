import { useState, useEffect } from 'react';
import { Box, Checkbox, FormControl, FormControlLabel, FormGroup, styled, Switch, Typography } from '@material-ui/core';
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

const NexisWorkspaceMatching = ({ data, input, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const [isNexisWorkspaces, setIsNexisWorkspaces] = useState(data?.value === 'true');
  const [nexisWorkspacesInput, setNexisWorkspacesInput] = useState(input?.infoInput?.value);
  const [isNexisWorkspacesChecked, setIsNexisWorkspaceschecked] = useState(input?.createCheckbox.value === 'true');
  const [nexisWorkspaceInfoOpen, handleOpenNexisWorkspaceInfo, handleCloseNexisWorkspaceInfo] = useDialog();

  const isSaveChangeDisableOrNot = !!(isNexisWorkspaces ? !!(nexisWorkspacesInput && nexisWorkspacesInput !== '0') : true);

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if (isNexisWorkspaces !== (data?.value === 'true') && nexisWorkspacesInput && nexisWorkspacesInput !== '0') {
      handleChangeData(false);
    } else if (isNexisWorkspaces !== (data?.value === 'true') && !isNexisWorkspaces) {
      handleChangeData(false);
    } else if ((nexisWorkspacesInput !== input?.infoInput?.value) && nexisWorkspacesInput && nexisWorkspacesInput !== '0') {
      handleChangeData(false);
    } else if (isNexisWorkspacesChecked !== (input?.createCheckbox.value === 'true') && nexisWorkspacesInput && nexisWorkspacesInput !== '0') {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isNexisWorkspaces, nexisWorkspacesInput, isNexisWorkspacesChecked]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        nexisMatchingEnabled: `${isNexisWorkspaces}`,
        nexisConnectionInfo: `${isNexisWorkspaces ? nexisWorkspacesInput : 0}`,
        nexisCreateWorkspaceEnabled: `${isNexisWorkspacesChecked}`,
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">Nexis Workspace Matching</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Ensure Nexis workspaces exist on both source and target Nexis</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success"
            defaultChecked={isNexisWorkspaces}
            data-testid="nexisEnable"
            onChange={(e) => {
              if (e.target.checked) {
                handleOpenNexisWorkspaceInfo();
                setNexisWorkspacesInput(input?.infoInput?.value);
                setIsNexisWorkspaceschecked(input?.createCheckbox.value === 'true');
              } else {
                setIsNexisWorkspaces(false);
              }
              if (!isNexisWorkspaces) {
                setIsNexisWorkspaces(e.target.checked);
              }
              if (!e.target.checked) {
                setNexisWorkspacesInput('');
                setIsNexisWorkspaceschecked(false);
              }
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will result in Nexis workspaces to be matched</Typography>
        </Box>

        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <FormControl fullWidth variant="outlined">
            <SdInput
              disabled={!isNexisWorkspaces}
              variant="outlined"
              size="small"
              data-testid="nexis"
              value={nexisWorkspacesInput === '0' ? '' : nexisWorkspacesInput}
              onChange={(event) => setNexisWorkspacesInput(() => event.target.value)}
              error={(isNexisWorkspaces && nexisWorkspacesInput === '0') || (isNexisWorkspaces && !nexisWorkspacesInput)}
              helperText={(isNexisWorkspaces && nexisWorkspacesInput === '0') || (isNexisWorkspaces && !nexisWorkspacesInput) ? 'This field is required' : ''}
              placeholder="nexis-machine:hostname:port:/pathto/workspaces"
            />
          </FormControl>

          <Box sx={{ display: 'flex', mt: '16px', gap: '8px' }}>
            <FormControlLabel label="Create Nexis workspace on target" control={(<Checkbox disabled={!isNexisWorkspaces} data-testid="nexisOnTarget" checked={isNexisWorkspacesChecked} onChange={(event) => setIsNexisWorkspaceschecked(() => event.target.checked)} />)} />
          </Box>
        </FormGroup>
      </Box>
      <ConfirmationDialog
        message="This option needs special setup. Please contact your admin or StorageDNA support."
        onCancel={handleCloseNexisWorkspaceInfo}
        open={nexisWorkspaceInfoOpen}
        title="Info"
        variant="info"
      />
    </SectionDiv>
  );
};

export default NexisWorkspaceMatching;
