/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from 'react';
import { Box, Checkbox, FormControlLabel, FormGroup, InputAdornment, styled, Switch, Typography } from '@material-ui/core';
import { useDialog } from 'src/hooks/use-dialog';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { SdInput } from 'src/shared/components/sd-input';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const DeletesSource = ({ data, input, isNewChangesGet, setIsNewChangesGet, isSaveChangesClicked,
  getData, isDeleteTransferEnable }: any) => {
  const [deleteSourceOpen, handleOpenDeleteSource, handleCloseDeleteSource] = useDialog();
  const [htmlStubLinkOpen, handleOpenHtmlstubLink, handleCloseHtmlstubLink] = useDialog();
  const [isChecked, setIsChecked] = useState(data?.value === 'true');
  const [isRetentionChecked, setIsRetentionChecked] = useState(input?.sourceRetentionEnabled?.value === 'true');
  const [isRetentionDays, setIsRetentionDays] = useState(input?.sourceRetentionDays?.value);
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };

  useEffect(() => {
    if (isChecked !== (data?.value === 'true')) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isChecked]);

  // useEffect(() => {
  //   if (isChecked !== (data?.value === 'true')) {
  //     handleChangeData(false);
  //   } else if (isChecked && (isRetentionChecked !== (input?.sourceRetentionEnabled?.value === 'true'))) {
  //     handleChangeData(false);
  //   } else {
  //     handleChangeData(true);
  //   }
  // }, [isChecked]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        deleteAfterTransferEnabled: `${isChecked}`,
        sourceDeleteAfterRetentionEnabled: `${isRetentionDays > 0 ? true : isRetentionChecked}`,
        sourceDeleteAfterRetentionDays: `${isRetentionDays || 0}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">{data?.display}</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Deletes each source file after it has transferred successfully</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            checked={isChecked}
            color="success"
            data-testid="deleteSourceEnable"
            onChange={(e) => {
              if (isDeleteTransferEnable) {
                if (e.target.checked) {
                  handleOpenHtmlstubLink();
                  setIsChecked(false);
                } else {
                  setIsChecked(e.target.checked);
                }
              } else if (e.target.checked) {
                handleOpenDeleteSource();
              } else {
                setIsChecked(e.target.checked);
                setIsRetentionChecked(false);
                setIsRetentionDays('0');
              }
              // if (e.target.checked) {
              //   handleOpenDeleteSource();
              // } else {
              //   setIsChecked(e.target.checked);
              // }
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will cause source files to be deleted</Typography>
        </Box>

        {/* <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <FormControlLabel
            label="Retain deleted files on source" control={(
              <Checkbox
                disabled={!isChecked}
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
            disabled={(!isChecked || (isChecked && !isRetentionChecked))}
            variant="outlined"
            value={isRetentionDays}
            data-testid="retainDeletesInput"
            error={(!isRetentionDays && isChecked && isRetentionChecked) || (isRetentionChecked && +isRetentionDays <= 0)}
            helperText={(!isRetentionDays && isRetentionChecked && (isChecked ? 'This Field is required' : '')) || (isChecked && isRetentionChecked && +isRetentionDays === 0 ? 'Must be greater than 0' : '')}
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
        </FormGroup> */}
      </Box>
      <ConfirmationDialog
        message="Enabling Delete Source will delete files on the source permanently. Are you sure?"
        onCancel={handleCloseDeleteSource}
        onConfirm={() => {
          setIsChecked(!isChecked);
          handleCloseDeleteSource();
        }}
        open={deleteSourceOpen}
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
        message="To enable delete source you must disable the 'HTML stub link' option."
        onCancel={handleCloseHtmlstubLink}
        onConfirm={handleCloseHtmlstubLink}
        open={htmlStubLinkOpen}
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

export default DeletesSource;
