/* eslint-disable no-nested-ternary */
import { Box, Checkbox, FormControlLabel, FormGroup, InputAdornment, styled, Switch, Typography } from '@material-ui/core';
import { useEffect, useState } from 'react';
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
const MirrorDelete = ({ data, input, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked, getData, isSnapshotEnable }: any) => {
  const [mirrorDeletesOpen, handleOpenMirrorDeletes, handleCloseMirrorDeletes] = useDialog();
  const [mirrorDeleteEnableOpen, handleOpenMirrorDeleteEnable, handleCloseMirrorDeleteEnable] = useDialog();
  const [isDeletedOnTarget, setIsDeletedOnTarget] = useState(data?.value === 'true');
  const [inputValue, setInputValue] = useState(input?.mirrorDelete?.value);
  const [isChecked, setIsChecked] = useState(input?.mirrorDelete?.value !== '0');
  const [isRetentionChecked, setIsRetentionChecked] = useState(input?.retentionEnabled?.value === 'true');
  const [isRetentionDays, setIsRetentionDays] = useState(input?.retentionDays?.value);

  const isSaveChangeDisableOrNot = !!(isDeletedOnTarget ? isChecked ? !!inputValue : true : true);

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if ((input?.mirrorDelete?.value !== inputValue) && !(isDeletedOnTarget && isChecked && +inputValue === 0) && !(isDeletedOnTarget && isRetentionChecked && +isRetentionDays === 0)) {
      handleChangeData(false);
    } else if ((isDeletedOnTarget !== (data?.value === 'true')) && (isChecked ? inputValue > 0 : inputValue) && (isRetentionChecked ? isRetentionDays > 0 : isRetentionDays)) {
      handleChangeData(false);
    } else if ((isDeletedOnTarget) && ((input?.retentionEnabled?.value === 'true') !== (isRetentionChecked)) && (isChecked ? inputValue > 0 : inputValue) && !(isDeletedOnTarget && isRetentionChecked && +isRetentionDays === 0)) {
      handleChangeData(false);
    } else if ((isDeletedOnTarget) && ((input?.retentionDays?.value) !== (isRetentionDays)) && (isChecked ? inputValue > 0 : inputValue) && (isRetentionChecked ? isRetentionDays > 0 : isRetentionDays)) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [inputValue, isDeletedOnTarget, isChecked, isRetentionDays, isRetentionChecked]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        mirrorDeleteEnabled: `${isDeletedOnTarget}`,
        mirrorDeleteFileThreshold: `${inputValue || 0}`,
        mirrorDeleteRetentionEnabled: `${isRetentionDays > 0 ? true : isRetentionChecked}`,
        mirrorDeleteRetentionDays: `${isRetentionDays || 0}`
      };

      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">Mirror Deletes</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Deletes files on target if deleted on source</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success"
            checked={isDeletedOnTarget}
            data-testid="mirrorDeletesEnable"
            onChange={(e) => {
              if (isSnapshotEnable) {
                if (e.target.checked) {
                  handleOpenMirrorDeleteEnable();
                  setIsDeletedOnTarget(false);
                } else {
                  setIsDeletedOnTarget(e.target.checked);
                }
              } else if (e.target.checked) {
                handleOpenMirrorDeletes();
                setInputValue(input?.mirrorDelete?.value);
              } else {
                setIsDeletedOnTarget(e.target.checked);
                setIsChecked(false);
                setInputValue('0');
                setIsRetentionChecked(false);
                setIsRetentionDays('0');
              }
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will cause files to be deleted on target</Typography>
        </Box>

        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <FormControlLabel
            label="Skip deletes if total delete count exceeds"
            control={(
              <Checkbox
                defaultChecked
                disabled={!isDeletedOnTarget}
                checked={isChecked}
                data-testid="skipDeletes"
                onChange={(e) => {
                  setIsChecked(e.target.checked);
                  if (!e.target.checked) {
                    setInputValue('0');
                  }
                }}
              />
            )}
          />
          <SdInput
            disabled={(!isDeletedOnTarget || (isDeletedOnTarget && !isChecked))}
            variant="outlined"
            value={inputValue}
            data-testid="skipDeletesInput"
            error={(!inputValue && isDeletedOnTarget && isChecked) || (isChecked && +inputValue <= 0)}
            helperText={(!inputValue && isChecked && (isDeletedOnTarget ? 'This Field is required' : '')) || (isDeletedOnTarget && isChecked && +inputValue === 0 ? 'Must be greater than 0' : '')}
            onChange={(e) => {
              if (e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
                setInputValue(e.target.value);
              } else if (!e.target.value) {
                setInputValue(e.target.value);
              }
            }}
            InputProps={{
              endAdornment: <InputAdornment position="end" sx={{ '& p': { fontSize: '14px' } }}>file(s)</InputAdornment>
            }}
          />
        </FormGroup>

        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <FormControlLabel
            label="Retain deleted files on target" control={(
              <Checkbox
                disabled={!isDeletedOnTarget}
                checked={isRetentionChecked}
                data-testid="retainDeletes"
                onChange={(e) => {
                  setIsRetentionChecked(e.target.checked);
                  if (!e.target.checked) {
                    setIsRetentionDays('0');
                  }
                }}
              />
            )}
          />
          <SdInput
            disabled={(!isDeletedOnTarget || (isDeletedOnTarget && !isRetentionChecked))}
            variant="outlined"
            value={isRetentionDays}
            data-testid="retainDeletesInput"
            error={(!isRetentionDays && isDeletedOnTarget && isRetentionChecked) || (isRetentionChecked && +isRetentionDays <= 0)}
            helperText={(!isRetentionDays && isRetentionChecked && (isDeletedOnTarget ? 'This Field is required' : '')) || (isDeletedOnTarget && isRetentionChecked && +isRetentionDays === 0 ? 'Must be greater than 0' : '')}
            onChange={(e) => {
              if (e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
                setIsRetentionDays(e.target.value);
              } else if (!e.target.value) {
                setIsRetentionDays(e.target.value);
              }
            }}
            InputProps={{
              endAdornment: <InputAdornment position="end" sx={{ '& p': { fontSize: '14px' } }}>day(s)</InputAdornment>
            }}
          />
        </FormGroup>
      </Box>
      <ConfirmationDialog
        message="Enabling Mirror Deletes will delete files on the target permanently. Are you sure?"
        onCancel={handleCloseMirrorDeletes}
        onConfirm={() => {
          setIsDeletedOnTarget(!isDeletedOnTarget);
          handleCloseMirrorDeletes();
        }}
        open={mirrorDeletesOpen}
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
        message="The mirror delete option cannot be enabled if snapshots are turned on."
        onCancel={handleCloseMirrorDeleteEnable}
        onConfirm={handleCloseMirrorDeleteEnable}
        open={mirrorDeleteEnableOpen}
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

export default MirrorDelete;
