import { Box, FormControl, FormControlLabel, FormGroup, IconButton, MenuItem, Select, styled, Switch, Typography } from '@material-ui/core';
import { InfoOutlined } from '@material-ui/icons';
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

const ObjectExtents = ({ data, input, isNewChangesGet, setIsNewChangesGet }: any) => {
  const [objectExtentsOpen, handleOpenObjectExtents, handleCloseObjectExtents] = useDialog();
  const [objectExtentsInfoOpen, handleOpenObjectExtentsInfo, handleCloseObjectExtentsInfo] = useDialog();

  const [isObjectExtents, setIsObjectExtents] = useState(data?.value === 'true');
  const { project } = useContext(ProjectContext);
  const [selectCompressionLevel, setSelectCompressionLevel] = useState(input?.value);
  const handleConfirmObjectExtents = () => {
    setIsObjectExtents(!isObjectExtents);
    handleCloseObjectExtents();
  };
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };

  useEffect(() => {
    if (selectCompressionLevel !== input?.value) {
      handleChangeData(false);
    } else if (isObjectExtents !== (data?.value === 'true')) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [selectCompressionLevel, isObjectExtents]);

  return (
    <SectionDiv id="job-option-packaging">
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          {data?.display}
          <IconButton onClick={handleOpenObjectExtentsInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">
          {['Remote Target to FS', 'Remote Source to Remote Target'].includes(project?.projectFlowDescription) ? 'Unpack object extents into multiple files and copy them to the target location' : 'Pack and compress multiple files into an object extent when transfering to the target'}
        </Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch color="success" data-testid="objectExtentsEnable" checked={isObjectExtents} onChange={handleOpenObjectExtents} disabled />
          <Typography variant="subtitle2" style={{ color: '#7e7f86d9' }} ml="18px" fontWeight="light">Enabling this option will turn on object extents</Typography>
        </Box>
        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
            <FormControlLabel
              label="Set the compression level to:"
              labelPlacement="start"
              disabled
              sx={{ ml: 0 }}
              control={(
                <FormControl sx={{ width: '299px', ml: '10px' }} disabled>
                  <Select size="small" disabled value={selectCompressionLevel} data-testid="compressionLevel" onChange={(e) => setSelectCompressionLevel(e.target.value)}>
                    <MenuItem disabled value="">Select compression level</MenuItem>
                    {
                      input?.constraints.split(',').map((item, index) => (
                        <MenuItem value={index} data-testid={`${item}-${index}`} key={item}>{index === 0 ? item : item.replace(' ', '')}</MenuItem>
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
        message="Once enabled, object extents cannot be disabled. Are you sure?"
        onCancel={handleCloseObjectExtents}
        onConfirm={handleConfirmObjectExtents}
        open={objectExtentsOpen}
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
        message="Object extents is a wrapper format designed to store data in object storage. It is however applicable to file-system targets as well.\nIt is designed to accelerate, de-dupe (within an extent) and compress multiple smaller files into a larger extent. This process results in faster bandwidth, lower storage and lower egress costs - especially when writing to public object storage e.g. AWS S3 Glacier, Azure Blob Archive, Google Coldline.\nIt differs from tar in that it is designed to be byte addressable and streamable unlike tar which was designed for tape and lacks these features."
        open={objectExtentsInfoOpen}
        onCancel={handleCloseObjectExtentsInfo}
      />
    </SectionDiv>
  );
};

export default ObjectExtents;
