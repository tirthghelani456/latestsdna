import { useState, useEffect, useContext } from 'react';
import { Box, FormControl, FormControlLabel, FormGroup, MenuItem, Select, styled, Switch, Typography } from '@material-ui/core';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import { ProjectContext } from 'src/contexts/project-context';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const awsCombo = [
  'Standard',
  'Standard_IA',
  'Intelligent_Tiering',
  'Reduced_Redundancy',
  'Onezone_IA',
  'Glacier',
  'Deep_Archive',
  'Glacier_IR',
];
const azureCombo = ['Hot', 'Cool', 'Archive'];

const SetObjectTier = ({ data, input, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const { project } = useContext(ProjectContext);
  const [isAllowForSetting, setIsAllowForSetting] = useState(project?.targetObjectProvider?.length ? data?.value === 'true' : false);
  const [selectTier, setSelectTier] = useState(input?.value);
  const [objectTierInfoOpen, handleOpenObjectTierInfo, handleCloseObjectTierInfo] = useDialog();
  const [targetObjectProviderOpen, handleOpenTargetObjectProvider, handleCloseTargetObjectProvider] = useDialog();

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };

  useEffect(() => {
    if (isAllowForSetting !== (data?.value === 'true')) {
      handleChangeData(false);
    } else if (selectTier !== input?.value) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isAllowForSetting, selectTier]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        setTierEnabled: `${isAllowForSetting}`,
        setTierValue: `${selectTier}`,
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">Set Object Tier</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Set the object tier for object providers with multiple tiers (e.g. AWS, Azure)</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success"
            checked={isAllowForSetting}
            data-testid="objectTierEnable"
            onChange={(e) => {
              if (e.target.checked) {
                if (!project?.targetObjectProvider?.length || !['AWS', 'AZURE', 'azure_video_indexer', 'AZUREVI']?.includes(project?.targetObjectProvider)) {
                  handleOpenTargetObjectProvider();
                  setIsAllowForSetting(false);
                } else {
                  handleOpenObjectTierInfo();
                  setSelectTier(input?.value);
                }
              } else {
                setIsAllowForSetting(false);
              }
              if (!isAllowForSetting && project?.targetObjectProvider?.length && ['AWS', 'AZURE', 'azure_video_indexer', 'AZUREVI']?.includes(project?.targetObjectProvider)) {
                setIsAllowForSetting(e.target.checked);
              }
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will allow for setting the tier</Typography>
        </Box>

        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <FormControlLabel
            label="Select tier:"
            labelPlacement="start"
            sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
            control={(
              <FormControl disabled={!isAllowForSetting} sx={{ ml: '12px', width: '100%' }}>
                <Select fullWidth size="small" data-testid="selectObjectTier" value={selectTier} onChange={(e) => setSelectTier(e.target.value)}>
                  <MenuItem disabled value="">Select tier</MenuItem>
                  {
                    project?.targetObjectProvider === 'AWS' && awsCombo.map((item) => (
                      <MenuItem value={item} key={item} data-testid={`aws-${item}`}>{item}</MenuItem>
                    ))
                  }
                  {
                    ['AZURE', 'azure_video_indexer', 'AZUREVI'].includes(project?.targetObjectProvider) && azureCombo.map((item) => (
                      <MenuItem value={item} key={item} data-testid={`azure-${item}`}>{item}</MenuItem>
                    ))
                  }
                </Select>
              </FormControl>
            )}
          />
        </FormGroup>
      </Box>
      <ConfirmationDialog
        message="Refer to the cloud provider's instructions before picking a tier."
        onCancel={handleCloseObjectTierInfo}
        open={objectTierInfoOpen}
        title="Info"
        variant="info"
      />
      <ConfirmationDialog
        message="You can't enable this tier as you don't have any AWS or Azure target object provider."
        onCancel={handleCloseTargetObjectProvider}
        onConfirm={handleCloseTargetObjectProvider}
        open={targetObjectProviderOpen}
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

export default SetObjectTier;
