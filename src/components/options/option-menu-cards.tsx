/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { FC, useContext, useState } from 'react';
import { Typography, Button, Card, CardHeader, Divider, CardContent, AppBar, Box, FormControl, OutlinedInput, Select, MenuItem, Dialog } from '@material-ui/core';
import SaveIcon from '@mui/icons-material/Save';
import PropTypes from 'prop-types';
import Masonry from '@mui/lab/Masonry';
import { useDialog } from 'src/hooks/use-dialog';
import { projectApi } from 'src/api/project';
import { SdInput } from 'src/shared/components/sd-input';
import useToast from 'src/hooks/use-toast';
import { useAuth } from 'src/hooks/use-auth';
import { ProjectContext } from 'src/contexts/project-context';
import { darkSuccess } from 'src/colors';
import TuneIcon from '@mui/icons-material/Tune';
import { ConfirmationDialog } from '../confirmation-dialog';
import { ChecksumValues } from './components/verificationAndProbe/compute-checksum';
import { ApplyTemplate } from './apply-template';

export const OptionMenuCards: FC<any> = (props: any) => {
  const { options, editOption, setIsTemplateApplied } = props;
  const { logout } = useAuth();
  const { project } = useContext(ProjectContext);
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [templateName, setTemplateName] = useState('');
  const [templateList, setTemplateList] = useState([]);
  const [isTemplate, setIsTemplate] = useState(false);

  const [saveTemplateOpen, handleOpenSaveTemplate, handleCloseSaveTemplate] = useDialog();

  const getOptionsTemplates = async () => {
    try {
      const res = await projectApi.getOptionsTemplates(encodeURIComponent(project?.projectTypeName), project?.projectPrefix);
      setTemplateList(res);
    } catch (err) {
      if (err?.response?.status === 401) {
        await logout();
      }
    }
  };

  const handleConfirmSaveTemplate = () => {
    // api
    const payload = {
      templateName,
      projectTypeId: project?.projectTypeId,
      projectTypeName: project?.projectTypeName,
      projectPrefix: project?.projectPrefix,
      jobOptions: options
    };

    const postSaveOptionsTemplate = async () => {
      try {
        const result = await projectApi.saveOptionsTemplate(payload);
        handleToastOpen({
          status: true,
          message: `${result?.message}`
        });
      } catch (err) {
        handleToastOpen({
          status: false,
          message: `${err?.data?.error}`
        });
        if (err?.response?.status === 401) { await logout(); }
      }
    };

    postSaveOptionsTemplate();
    setTemplateName('');

    handleCloseSaveTemplate();
  };

  const displayValue = (subOption, subitem) => {
    const findData = (key) => subitem?.find((i) => i.key === key);
    if (subOption.key === 'duplicate-folders') {
      return subOption?.folder?.length > 0 ? `${subOption?.folder?.length} folder selected` : 'Disabled';
    }
    if (subOption.key === 'job-filters') {
      const str = subOption?.['job-filter'] ? subOption?.['job-filter']?.length : 0;
      if (subOption?.filtersetting === 'NONE') {
        return 'No filter selected';
      } if (subOption?.filtersetting === 'INCLUDE') {
        return `${str} extension(s) included`;
      } if (subOption?.filtersetting === 'EXCLUDE') {
        return `All extensions are included except ${str} extensions`;
      }
    } if (subOption.key === 'job-policies') {
      const str = subOption?.['job-policy'] ? subOption?.['job-policy'].length : 0;
      return str === 0 ? 'No policy rules found' : `${str} policy rules found`;
    }
    if (subOption.key === 'job-option-bandwidth-enabled') {
      return findData('job-option-bandwidth')?.value > 0 ? `${+findData('job-option-bandwidth')?.value * 8} Kbits/s` : 'Disabled';
    }
    if (subOption.key === 'is-job-logging-enabled') {
      return findData('is-job-logging-enabled')?.value === 'true' && findData('log-days-retained').value > 0 ? `${findData('log-days-retained').value} Day(s)` : 'Disabled';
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
      return findData('multi-stream')?.value > 1 ? `Enabled with ${findData('multi-stream')?.value} streams` : 'Disabled';
    }
    if (subOption.key === 'scripting-folder') {
      return findData('scripting-folder')?.value?.length ? `Enabled with ${findData('scripting-folder')?.value}` : 'Disabled';
    }
    if (subOption.key === 'activity-csv-settings') {
      return findData('activity-csv-settings')?.setting?.length > 0 ? 'Enabled' : 'Disabled';
    }
    if (subOption.key === 'job-option-packaging') {
      return findData('job-option-packaging-compression')?.value > 0 ? `${findData('job-option-packaging-compression')?.value} compression level` : 'Disabled';
    }
    if (subOption.key === 'obj-retrieve-priority-enabled') {
      return findData('obj-retrieve-priority-enabled')?.value === 'true' && findData('obj-retrieve-priority-value')?.value?.length ? `Enabled with ${findData('obj-retrieve-priority-value')?.value}` : 'Disabled';
    }
    if (subOption.key === 'copy-buffer-size-enabled') {
      return findData('copy-buffer-size-enabled')?.value === 'true' && findData('copy-buffer-size-in-kb')?.value > 0 ? `${findData('copy-buffer-size-in-kb')?.value} KB` : 'Disabled';
    }
    if (subOption.key === 'set-tier-enabled') {
      return findData('set-tier-enabled')?.value === 'true' ? `Enabled with ${findData('set-tier-value')?.value}` : 'Disabled';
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
      return Number(checkSumValue) ? `Enabled with ${ChecksumValues?.find((item) => item?.value === checkSumValue)?.display}` : 'Disabled';
    }
    if (subOption.key === 'target-snapshots') {
      return Number(findData('target-snapshots-to-keep')?.value) > 0 ? `Enabled with ${findData('target-snapshots-to-keep')?.value} copies` : 'Disabled';
    }
    if (subOption.key === 'file-system-probe-percentage') {
      return `Set to ${subOption.value}% of files to be probed`;
    }
    if (subOption.key === 'target-verification-files-percentage') {
      return `set ${subOption.value} of files to be read back verified`;
    }
    if (subOption.key === 'job-option-email-notification-enabled') {
      const emailNotificationData = findData('job-option-email-notification-type')?.constraints?.split(',')?.map((item, index) => ({ value: `${index + 1}`, display: `${item} enabled` }));
      const dataArr = [{ value: '0', display: 'Disabled' }, ...emailNotificationData];
      return dataArr?.find((itm) => itm?.value === findData('job-option-email-notification-type')?.value)?.display;
    }
    if (subOption.key === 'job-option-link-creation-enabled') {
      const linkData = findData('job-option-link-creation-type')?.constraints?.split(',')?.map((item, index) => ({ value: `${index + 1}`, display: `${item} links enabled` }));
      const dataArr = [{ value: '0', display: 'Disabled' }, ...linkData];
      return dataArr?.find((itm) => itm?.value === findData('job-option-link-creation-type')?.value)?.display;
    }
    if (subOption.key === 'download-frameio-resolution-enabled') {
      return `Selected resolution is ${findData('download-frameio-resolution')?.value}`;
    }
    if (subOption.value) {
      return subOption.value === 'true' ? 'Enabled' : (subOption.value === 'false' ? 'Disabled' : subOption.value);
    }
    if (subOption.default) {
      return subOption.default === 'true' ? 'Enabled' : (subOption.default === 'false' ? 'Disabled' : subOption.default);
    }
    return 'Enabled';
  };

  return (
    <>
      <Toast />
      <AppBar component="nav" position="sticky" sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', p: '24px 40px 24px', backgroundColor: '#000000' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Typography variant="h5">Options Summary</Typography>
        </Box>
        <Box display="flex" gap={2}>
          <Button
            startIcon={<TuneIcon color="primary" />}
            variant="outlined"
            onClick={() => {
              setIsTemplate(true);
              getOptionsTemplates();
            }}
            data-testid="applyTemplate"
          >
            Apply Template
          </Button>
          <Button
            startIcon={<SaveIcon color="primary" />}
            variant="outlined"
            onClick={handleOpenSaveTemplate}
            data-testid="saveTemplate"
          >
            Save Template
          </Button>
        </Box>
      </AppBar>
      <div style={{ height: 'calc(100vh - 420px)', overflow: 'auto' }}>
        <Masonry columns={2} spacing={3} sx={{ pl: 3, pt: 1 }}>
          {options.map((option, index) => (

            option.visible === 'true' && (
              <Card key={`card-${option.name}-${index.toString()}-key`} sx={{ backgroundColor: '#1B1B23', border: '1px #65676E solid' }}>
                <CardHeader
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '14px 24px'
                  }}
                  title={<Typography variant="h6">{option.name}</Typography>}
                  action={
                    <Button variant="text" size="small" onClick={() => editOption(option)} data-testid={`options-edit-${option.name}`}> Edit </Button>
                  }
                />
                <Divider sx={{ borderColor: '#65676e' }} />
                <CardContent sx={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: '20px', padding: '14px 24px !important' }}>
                  {
                    option?.subOptions.map((subOption) => {
                      const disable = () => {
                        if (subOption.subdisplay === '1') {
                          return subOption.visible === 'true';
                        }
                        return false;
                      };
                      const caption = subOption?.visible === 'true' ? displayValue(subOption, option?.subOptions) : 'Disabled';
                      const color = ['Disabled', 'No policy rules found', 'No filter selected']?.includes(caption) ? 'warning.main' : 'success.main';
                      const isHide = disable();
                      return (
                        <>
                          {subOption.display && isHide && (
                            <Box key={`${subOption.display}-${index.toString()}-key`} sx={{ width: 'calc(50% - 10px)' }}>
                              <Typography variant="subtitle2">
                                {subOption.display}
                              </Typography>

                              <Typography variant="caption" color={color}>
                                {caption}
                              </Typography>
                            </Box>
                          )}
                        </>
                      );
                    })
                  }
                </CardContent>
              </Card>
            )
          ))}
        </Masonry>
      </div>
      <ConfirmationDialog
        message="Enter template name"
        onCancel={() => {
          handleCloseSaveTemplate();
          setTemplateName('');
        }}
        disabled={!templateName?.length || templateName?.length > 128}
        onConfirm={handleConfirmSaveTemplate}
        open={saveTemplateOpen}
        cancelText="Cancel"
        confirmText="Confirm"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Save current options as a template"
        extensionField={(
          <FormControl fullWidth variant="outlined" sx={{ mt: 2.5 }}>
            <SdInput
              variant="outlined"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              size="small"
              error={templateName?.length > 128}
              helperText={templateName?.length > 128 && 'Template name length should be a maximum of 128 characters'}
            />
          </FormControl>
        )}
      />

      {
        isTemplate && (
          <ApplyTemplate
            open={isTemplate}
            templateList={templateList}
            onClose={() => setIsTemplate(false)}
            setIsTemplateApplied={setIsTemplateApplied}
          />
        )
      }
    </>
  );
};

interface SubOption {
  subHeader: string;
  isEnabled?: boolean;
  isShowOption?: boolean;
}

export interface CardOption {
  header: string;
  options: SubOption[];
  isShowOption?: boolean;
}

export interface OptionMenuCardsProps {
  options: CardOption[];
  editOption: any,
}

OptionMenuCards.propTypes = {
  // @ts-ignore
  options: PropTypes.arrayOf(PropTypes.shape({
    header: PropTypes.string.isRequired,
    options: PropTypes.array.isRequired,
  })).isRequired,
  editOption: PropTypes.any,
};
