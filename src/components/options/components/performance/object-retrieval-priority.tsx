import { Box, FormControl, FormControlLabel, FormGroup, MenuItem, Select, styled, Switch, Typography } from '@material-ui/core';
import { useContext, useEffect, useState } from 'react';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { ProjectContext } from 'src/contexts/project-context';
import { useDialog } from 'src/hooks/use-dialog';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const ObjectRetrievalPriority = ({ data, input, isNewChangesGet, setIsNewChangesGet, isSaveChangesClicked, getData }: any) => {
  const [retrievalPrioritiesOpen, handleOpenRetrievalPriorities, handleCloseRetrievalPriorities] = useDialog();
  const [isRetrievalPriorities, setIsRetrievalPriorities] = useState(data?.value === 'true');
  const [retrieveType, setRetrieveType] = useState(input?.value || input?.constraints.slice(1).split(',')?.[0]);
  const { project } = useContext(ProjectContext);
  const handleConfirmRetrievalPriorities = () => {
    setIsRetrievalPriorities(!isRetrievalPriorities);
    if (!isRetrievalPriorities) {
      setRetrieveType(input?.value);
    } else {
      setRetrieveType('');
    }
    handleCloseRetrievalPriorities();
  };
  const isSaveChangeDisableOrNot = !!(isRetrievalPriorities ? !!retrieveType : true);
  const [targetObjectProviderOpen, handleOpenTargetObjectProvider, handleCloseTargetObjectProvider] = useDialog();

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  const awsCombo = ['Standard', 'Expedited', 'Bulk'];
  const azureCombo = ['Standard', 'High'];

  useEffect(() => {
    if ((retrieveType !== (input?.value || input?.constraints.slice(1).split(',')?.[0])) && retrieveType) {
      handleChangeData(false);
    } else if (isRetrievalPriorities !== (data?.value === 'true')) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [retrieveType, isRetrievalPriorities]);

  useEffect(() => {
    if (isSaveChangesClicked && retrieveType) {
      const optionData = {
        objRetrievePriorityValue: `${retrieveType}`,
        objRetrievePriorityEnabled: `${isRetrievalPriorities}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id="obj-retrieve-priority-enabled">
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">{data?.display}</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Set the retrieval speed when an object provider support different retrieval types</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success" checked={isRetrievalPriorities} data-testid="objectRetrievePriorityEnable" onChange={(e) => {
              setRetrieveType(input?.value);
              if (e.target.checked) {
                if ((!project?.sourceObjectProvider?.length || !['AWS', 'AZURE', 'azure_video_indexer', 'AZUREVI']?.includes(project?.sourceObjectProvider)) && (!project?.targetObjectProvider?.length || !['AWS', 'AZURE', 'azure_video_indexer', 'AZUREVI']?.includes(project?.targetObjectProvider))) {
                  setIsRetrievalPriorities(false);
                  handleOpenTargetObjectProvider();
                } else {
                  handleOpenRetrievalPriorities();
                }
              } else {
                setIsRetrievalPriorities(false);
              }
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this options allows for different retrieval priorities to be set</Typography>
        </Box>
        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
            <FormControlLabel
              label="Use retrieval type:"
              labelPlacement="start"
              sx={{ ml: 0 }}
              control={(
                <FormControl sx={{ width: '203px', ml: '10px' }} disabled={!isRetrievalPriorities}>
                  <Select size="small" data-testid="retrievaltype" value={retrieveType} onChange={(e) => setRetrieveType(e.target.value)}>
                    <MenuItem disabled value="">Select retrieval speed</MenuItem>
                    {
                      (project?.sourceObjectProvider === 'AWS' || project?.targetObjectProvider === 'AWS') && awsCombo.map((item) => (
                        <MenuItem value={item} key={item} data-testid={`aws-type-${item}`}>{item}</MenuItem>
                      ))
                    }
                    {
                      (['AZURE', 'azure_video_indexer'].includes(project?.sourceObjectProvider) || ['AZURE', 'azure_video_indexer', 'AZUREVI'].includes(project?.targetObjectProvider)) && azureCombo.map((item) => (
                        <MenuItem value={item} key={item} data-testid={`azure-type-${item}`}>{item}</MenuItem>
                      ))
                    }
                    {/* {
                      project?.projectFlowDescription === 'Remote Source Index' && project?.sourceObjectProvider === 'AWS' && awsCombo.map((item) => (
                        <MenuItem value={item} key={item}>{item}</MenuItem>
                      ))
                    }
                    {
                     project?.projectFlowDescription === 'Remote Source Index' && project?.sourceObjectProvider === 'AZURE' && azureCombo.map((item) => (
                       <MenuItem value={item} key={item}>{item}</MenuItem>
                     ))
                    }
                    {
                      project?.projectFlowDescription === 'FS to Remote Target' && project?.targetObjectProvider === 'AWS' && awsCombo.map((item) => (
                        <MenuItem value={item} key={item}>{item}</MenuItem>
                      ))
                    }
                    {
                     project?.projectFlowDescription === 'FS to Remote Target' && project?.targetObjectProvider === 'AZURE' && azureCombo.map((item) => (
                       <MenuItem value={item} key={item}>{item}</MenuItem>
                     ))
                    } */}
                  </Select>
                </FormControl>
              )}
            />
          </Box>
        </FormGroup>
      </Box>
      <ConfirmationDialog
        message="Enabling a faster retrieval option can result in higher costs.
            Are you sure?"
        onCancel={handleCloseRetrievalPriorities}
        onConfirm={handleConfirmRetrievalPriorities}
        open={retrievalPrioritiesOpen}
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
        message="You can't enable this object retrieval priority as you don't have any aws or azure provider."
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

export default ObjectRetrievalPriority;
