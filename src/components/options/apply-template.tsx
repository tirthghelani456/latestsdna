/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
import React, { useState, useMemo, useContext, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  FormControl,
  FormControlLabel,
  FormGroup,
  MenuItem,
  Select,
  Typography,
} from '@material-ui/core';
import { Masonry } from '@mui/lab';
import { useDialog } from 'src/hooks/use-dialog';
import { projectApi } from 'src/api/project';
import { useAuth } from 'src/hooks/use-auth';
import { darkSecondary, darkSuccess } from 'src/colors';
import { ProjectContext } from 'src/contexts/project-context';
import useToast from 'src/hooks/use-toast';
import { ConfirmationDialog } from '../confirmation-dialog';
import { ChecksumValues } from './components/verificationAndProbe/compute-checksum';

export const ApplyTemplate = ({ open, onClose, templateList, setIsTemplateApplied }: any) => {
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [optionsMenu, setOptionsMenu] = useState<any>([]);
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [applyTemplateOpen, handleOpenApplyTemplate, handleCloseApplyTemplate] = useDialog();
  const { logout } = useAuth();
  const { project } = useContext(ProjectContext);

  const templateId = templateList?.map((e) => {
    if (e.templateName === selectedTemplate) {
      return e?._id;
    }
  });

  const tempId = templateId.join('');

  const applyTemplate = async () => {
    try {
      const res = await projectApi.getOptionsTemplatesDetails(tempId);
      setOptionsMenu(res);
    } catch (err) {
      if (err?.response?.status === 401) {
        await logout();
      }
    }
  };

  useMemo(() => {
    if (templateList?.length) setSelectedTemplate(templateList[0]?.templateName);
  }, [templateList]);

  useEffect(() => {
    if (selectedTemplate?.length) applyTemplate();
  }, [selectedTemplate]);

  const handleConfirmApplyTemplate = async () => {
    const templateDetails = {
      jobGuid: project?.jobGuid,
      templateId: tempId,
    };

    try {
      const res = await projectApi.postApplyOptionsTemplate(templateDetails);
      setIsTemplateApplied(true);
      handleToastOpen({
        status: res?.success !== '0',
        message: res?.message
      });
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.error
      });
      if (err?.response?.status === 401) { await logout(); }
    }

    setTimeout(() => {
      handleCloseApplyTemplate();
      onClose();
    }, 2000);
    setIsTemplateApplied(false);
  };

  const displayValue = (subOption, subitem) => {
    const findData = (key) => subitem?.find((i) => i.key === key);
    if (subOption.key === 'duplicate-folders') {
      return subOption?.folder?.length > 0
        ? `${subOption?.folder?.length} folder selected`
        : 'Disabled';
    }
    if (subOption.key === 'job-filters') {
      const str = subOption?.['job-filter'] ? subOption?.['job-filter']?.length : 0;
      if (subOption?.filtersetting === 'NONE') {
        return 'No filter selected';
      }
      if (subOption?.filtersetting === 'INCLUDE') {
        return `${str} extension(s) included`;
      }
      if (subOption?.filtersetting === 'EXCLUDE') {
        return `All extensions are included except ${str} extensions`;
      }
    }
    if (subOption.key === 'job-policies') {
      const str = subOption?.['job-policy'] ? subOption?.['job-policy'].length : 0;
      return str === 0 ? 'No policy rules found' : `${str} policy rules found`;
    }
    if (subOption.key === 'job-option-bandwidth-enabled') {
      return findData('job-option-bandwidth')?.value > 0
        ? `${findData('job-option-bandwidth')?.value} MB/s`
        : 'Disabled';
    }
    if (subOption.key === 'is-job-logging-enabled') {
      return findData('is-job-logging-enabled')?.value === 'true'
        && findData('log-days-retained').value > 0
        ? `${findData('log-days-retained').value} Day(s)`
        : 'Disabled';
    }
    if (subOption.key === 'duplication-type') {
      // return findData('duplication-type')?.value && findData('fuzzy-value').value ? `Based on Fuzzy File Name set at level 6${findData('log-days-retained').value} Day(s)` : 'Disabled';
      if (findData('duplication-type')?.value && findData('fuzzy-value').value) {
        if (findData('duplication-type')?.value === 'fuzzy-file-name') {
          return `Based on Fuzzy File Name set at level ${findData('fuzzy-value').value}`;
        }
        if (findData('duplication-type')?.value === 'fuzzy-clip-name') {
          return `Based on Fuzzy Clip name set at level ${findData('fuzzy-value').value}`;
        }
      } else if (findData('duplication-type')?.value === 'checksum') {
        return 'Based on Checksum';
      }
    }
    if (subOption.key === 'mirror-delete-enabled') {
      return (findData('mirror-delete-enabled')?.value === 'true' && findData('mirror-delete-file-threshold')?.value === '0' && findData('mirror-delete-retention-days')?.value === '0') ? 'Enabled'
        : (findData('mirror-delete-enabled')?.value === 'true' && findData('mirror-delete-file-threshold')?.value > '0' && findData('mirror-delete-retention-days')?.value > '0')
          ? (
            <>
              <Box sx={{ color: darkSuccess?.main }}>Enabled</Box>
              <Box>
                Do not delete files if more than
                {' '}
                {findData('mirror-delete-file-threshold')?.value || 0}
                {' '}
                files are marked for deletion
              </Box>
              <Box>
                {
          `Keep deleted files for ${findData('mirror-delete-retention-days')?.value} days on target.`
            }
              </Box>
            </>
          )
          : findData('mirror-delete-enabled')?.value === 'true' && findData('mirror-delete-file-threshold')?.value > '0' ? (
            <>
              <Box sx={{ color: darkSuccess?.main }}>Enabled</Box>
              <Box>
                Do not delete files if more than
                {' '}
                {findData('mirror-delete-file-threshold')?.value || 0}
                {' '}
                files are marked for deletion
              </Box>
            </>
          ) : findData('mirror-delete-enabled')?.value === 'true' && findData('mirror-delete-retention-days')?.value > '0'
            ? (
              <>
                <Box sx={{ color: darkSuccess?.main }}>Enabled</Box>
                <Box>
                  {
          `Keep deleted files for ${findData('mirror-delete-retention-days')?.value} days on target.`
            }
                </Box>
              </>
            )
            : 'Disabled';
    }
    // if (subOption.key === 'mirror-delete-enabled') {
    //   return (findData('mirror-delete-enabled')?.value === 'true' && findData('mirror-delete-file-threshold')?.value === '0') ? 'Enabled' : findData('mirror-delete-file-threshold')?.value > '0' ? (
    //     <>
    //       <Box sx={{ color: darkSuccess?.main }}>Enabled</Box>
    //       <Box>
    //         Do not delete files if more than
    //         {' '}
    //         {findData('mirror-delete-file-threshold')?.value || 0}
    //         {' '}
    //         files are marked for deletion
    //       </Box>
    //     </>
    //   ) : 'Disabled';
    // }
    if (subOption.key === 'multi-stream-enabled') {
      return findData('multi-stream')?.value > 1
        ? `Enabled with ${findData('multi-stream')?.value} streams`
        : 'Disabled';
    }
    if (subOption.key === 'scripting-folder') {
      return findData('scripting-folder')?.value?.length
        ? `Enabled with ${findData('scripting-folder')?.value}`
        : 'Disabled';
    }
    if (subOption.key === 'job-option-packaging') {
      return findData('job-option-packaging-compression')?.value > 0
        ? `${findData('job-option-packaging-compression')?.value} compression level`
        : 'Disabled';
    }
    if (subOption.key === 'obj-retrieve-priority-enabled') {
      return findData('obj-retrieve-priority-enabled')?.value === 'true'
        && findData('obj-retrieve-priority-value')?.value?.length
        ? `Enabled with ${findData('obj-retrieve-priority-value')?.value}`
        : 'Disabled';
    }
    if (subOption.key === 'copy-buffer-size-enabled') {
      return findData('copy-buffer-size-enabled')?.value === 'true'
        && findData('copy-buffer-size-in-kb')?.value > 0
        ? `${findData('copy-buffer-size-in-kb')?.value} KB`
        : 'Disabled';
    }
    if (subOption.key === 'set-tier-enabled') {
      return findData('set-tier-enabled')?.value === 'true'
        ? `Enabled with ${findData('set-tier-value')?.value}`
        : 'Disabled';
    }
    if (subOption.key === 'create-hyperlink-enabled') {
      return findData('create-hyperlink-enabled')?.value === 'true'
        ? (findData('stub-link-retention-enabled')?.value === 'true' ? (
          <>
            <Box>
              {`Enabled with ${findData('create-hyperlink-ip-port')?.value}`}
            </Box>
            <Box>
              {`Create stubs after ${findData('stub-link-retention-days')?.value} days`}
            </Box>
          </>
        ) : `Enabled with ${findData('create-hyperlink-ip-port')?.value}`) : 'Disabled';
    }
    if (subOption.key === 'compute-checksum-enabled') {
      const checkSumValue = findData('compute-checksum-level')?.value;
      return Number(checkSumValue)
        ? `Enabled with ${ChecksumValues?.find((item) => item?.value === checkSumValue)?.display}`
        : 'Disabled';
    }
    if (subOption.key === 'target-snapshots') {
      return Number(findData('target-snapshots-to-keep')?.value) > 0
        ? `Enabled with ${findData('target-snapshots-to-keep')?.value} copies`
        : 'Disabled';
    }
    if (subOption.key === 'file-system-probe-percentage') {
      return `Set to ${subOption.value}% of files to be probed`;
    }
    if (subOption.key === 'target-verification-files-percentage') {
      return `set ${subOption.value} of files to be read back verified`;
    }
    if (subOption.key === 'job-option-email-notification-enabled') {
      const emailNotificationData = findData('job-option-email-notification-type')
        ?.constraints?.split(',')
        ?.map((item, index) => ({ value: `${index + 1}`, display: `${item} enabled` }));
      const dataArr = [{ value: '0', display: 'Disabled' }, ...emailNotificationData];
      return dataArr?.find(
        (itm) => itm?.value === findData('job-option-email-notification-type')?.value
      )?.display;
    }
    if (subOption.key === 'job-option-link-creation-enabled') {
      const linkData = findData('job-option-link-creation-type')
        ?.constraints?.split(',')
        ?.map((item, index) => ({ value: `${index + 1}`, display: `${item} links enabled` }));
      const dataArr = [{ value: '0', display: 'Disabled' }, ...linkData];
      return dataArr?.find((itm) => itm?.value === findData('job-option-link-creation-type')?.value)
        ?.display;
    }
    if (subOption.key === 'download-frameio-resolution-enabled') {
      return `Selected resolution is ${findData('download-frameio-resolution')?.value}`;
    }
    if (subOption.value) {
      return subOption.value === 'true'
        ? 'Enabled'
        : subOption.value === 'false'
          ? 'Disabled'
          : subOption.value;
    }
    if (subOption.default) {
      return subOption.default === 'true'
        ? 'Enabled'
        : subOption.default === 'false'
          ? 'Disabled'
          : subOption.default;
    }
    return 'Enabled';
  };

  return (
    <>
      <Toast />
      <Dialog
        onClose={onClose}
        open={open}
        PaperProps={{ sx: { width: '1200px' } }}
        maxWidth="lg"
      >
        <DialogContent sx={{ mt: '24px' }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" margin="0px 10px">
            <Typography variant="h5">Apply Template</Typography>
            <FormGroup sx={{ display: 'flex', flexDirection: 'row' }}>
              <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                <FormControlLabel
                  label="Select template:"
                  labelPlacement="start"
                  sx={{ ml: 0 }}
                  control={(
                    <FormControl sx={{ width: '315px', ml: '10px' }}>
                      <Select
                        size="small"
                        displayEmpty={false}
                        defaultValue=""
                        sx={{ width: '100%', fontSize: '12px' }}
                        value={selectedTemplate}
                        onChange={(e) => {
                          setSelectedTemplate(e.target.value);
                        }}
                      >
                        {templateList?.length ? (
                          templateList.map((menu) => (
                            <MenuItem key={menu?.templateName} value={menu?.templateName}>
                              {menu?.templateName}
                            </MenuItem>
                          ))
                        ) : (
                          <MenuItem
                            disabled
                          >
                            {`No ${project?.projectTypeName} Template`}
                          </MenuItem>
                        )}
                      </Select>
                    </FormControl>
                )}
                />
              </Box>
            </FormGroup>
            <Box display="flex">
              <Box>
                <Button variant="text" size="medium" onClick={onClose}>
                  Cancel
                </Button>
              </Box>
              <Box>
                <Button
                  variant="contained"
                  size="medium"
                  onClick={() => {
                    handleOpenApplyTemplate();
                  }}
                  disabled={!templateList?.length}
                >
                  Confirm
                </Button>
              </Box>
            </Box>
          </Box>

          <div style={{ height: 'calc(100vh - 420px)', overflow: 'auto', marginTop: '20px' }}>
            <Masonry columns={2} spacing={2} sx={{ pt: 1 }}>
              {optionsMenu?.jobOptions?.map(
                (option, index) => option.visible === 'true' && (
                <Card
                  key={`card-${option.name}-${index.toString()}-key`}
                  sx={{ backgroundColor: '#1B1B23', border: '1px #65676E solid' }}
                >
                  <CardContent
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      flexWrap: 'wrap',
                      gap: '20px',
                      padding: '14px 24px !important',
                    }}
                  >
                    {option?.subOptions.map((subOption) => {
                      const disable = () => {
                        if (subOption.subdisplay === '1') {
                          return subOption.visible === 'true';
                        }
                        return false;
                      };
                      const caption = subOption?.visible === 'true'
                        ? displayValue(subOption, option?.subOptions)
                        : 'Disabled';
                      const color = [
                        'Disabled',
                        'No policy rules found',
                        'No filter selected',
                      ]?.includes(caption)
                        ? 'warning.main'
                        : 'success.main';
                      const isHide = disable();
                      return (
                        <>
                          {subOption.display && isHide && (
                          <Box
                            key={`${subOption.display}-${index.toString()}-key`}
                            sx={{ width: 'calc(50% - 10px)' }}
                          >
                            <Typography variant="subtitle2" color={darkSecondary?.main}>
                              {subOption.display}
                            </Typography>

                            <Typography variant="caption" color={color}>
                              {caption}
                            </Typography>
                          </Box>
                          )}
                        </>
                      );
                    })}
                  </CardContent>
                </Card>
                )
              )}
            </Masonry>
          </div>

          <ConfirmationDialog
            message={`Are you sure want to apply ${selectedTemplate} template?`}
            onCancel={() => {
              handleCloseApplyTemplate();
            }}
            onConfirm={handleConfirmApplyTemplate}
            open={applyTemplateOpen}
            cancelText="No"
            confirmText="Yes"
            cancelBtnColor="error"
            cancelVariant="contained"
            confirmBtncolor="success"
            confirmVariant="contained"
            title="Warning"
            variant="warning"
          />
        </DialogContent>
      </Dialog>
    </>
  );
};
