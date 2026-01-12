/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import { Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, MenuItem, Radio, Select, Stack, styled, TextField, Tooltip, Typography } from '@material-ui/core';
import { ArrowDropDown, Close } from '@material-ui/icons';
import { useFormik } from 'formik';
import { useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { projectApi } from 'src/api/project';
import { darkPrimary, darkSecondary, lightNeutral } from 'src/colors';
import SdTimeField from 'src/components/sd-time-field';
import { ProjectContext } from 'src/contexts/project-context';
import { Filter } from 'src/icons/filter';
import { SdAnalysisDashboardFilterDialog } from 'src/shared/components/sd-analysis-dashboard-filter-dialog';
import { SdInput } from 'src/shared/components/sd-input';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { SdSelect } from 'src/shared/components/sd-select';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { CustomYup } from 'src/shared/utils/custom-yup';
import * as Yup from 'yup';
import moment from 'moment';
import { AutocompleteField } from 'src/components/autocomplete-field';

const CheckboxLabel = styled('span')(() => ({
  fontSize: 12,
  fontWeight: 400,
  letterSpacing: 0.15,
  lineHeight: 1.6,
}));

const intervalData = [
  { name: '1 min', value: '1' },
  { name: '2 mins', value: '2' },
  { name: '5 mins', value: '5' },
  { name: '30 mins', value: '30' },
  { name: '1 hour', value: '60' },
  { name: '2 hours', value: '120' },
  { name: '4 hours', value: '240' },
  { name: '8 hours', value: '480' },
  { name: '12 hours', value: '720' },
];

const QueryRoot = styled('div')({
  overflowX: 'auto',
  overflowY: 'hidden',
  display: 'flex',
  width: '100%',
  height: '100%',
  '&::-webkit-scrollbar': { display: 'none', width: '0px' }
});

const StyledBadge = styled(Box)(
  () => ({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '10px',
    color: darkSecondary.contrast,
    height: '24px',
    width: '24px',
    borderRadius: '50%',
    backgroundColor: darkSecondary.main,
  })
);

const propertyList = [
  {
    label: 'Created At',
    name: 'createdAt',
    type: 'date'
  },
  {
    label: 'Run Time',
    name: 'runTime',
    type: 'date'
  },
  {
    label: 'File Name',
    name: 'fileName',
    type: 'string'
  },
  {
    label: 'File Size',
    name: 'size',
    type: 'number'
  },
  {
    label: 'Path',
    name: 'relativePath',
    type: 'string'
  }
];

export const MetaTriggerDialog = (props) => {
  const { open, handleClose, catalogIds, handleToastOpen } = props;
  const { project } = useContext(ProjectContext);
  const [sourceProjectsState, setSourceProjectsState] = useState(null);
  const [actionsList, setActionsList] = useState(null);
  const [appliedFilters, setAppliedFilters] = useState({ filters: [], condition: 'and' });
  const [openFilterDialog, setOpenFilterDialog] = useState(false);
  const [isEditFilterView, setIsEditFilterView] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const [getColorList, setGetColorList] = useState([]);
  const [selectedColor, setSelectedColor] = useState([]);
  const [defaultActionList, setDefaultActionList] = useState([]);
  const [loading, setLoading] = useState('');
  const navigate = useNavigate();
  const location: any = useLocation();
  const getData = localStorage.getItem('colorLabelValue') ? JSON.parse(localStorage.getItem('colorLabelValue')) : [];
  const getFormattedTimestamp = () => {
    const now = new Date();
    return moment(now).format('DD-MM-YYYY hh:mm');
  };

  const formik = useFormik({
    initialValues: {
      name: `${project?.jobName} - ${getFormattedTimestamp()}`,
      action: location?.state?.state?.actionId || '',
      job: project?.repoGuid || '',
      isJumpToPage: false,
      // triggerType: '',
      // scheduleType: 'daily',
      // interval: '',
      // dailyStartTime: '',
      // dailyStopTime: '',
      // weeklyStartTime: '',
      // weekDay: '',
      // weeklyStopTime: '',
      // tag: '',
    },
    validationSchema: () => Yup.object().shape({
      name: CustomYup.stringReq,
      action: CustomYup.stringReq,
      job: CustomYup.stringReq,
      isJumpToPage: CustomYup.boolean
      // triggerType: CustomYup.stringReq,
      // dailyStartTime: CustomYup.string.when('scheduleType', {
      //   is: 'daily',
      //   then: CustomYup.stringReq
      //     .test('isInvalidDate', 'Invalid Date', (value) => value !== 'Invalid Date'),
      //   otherwise: CustomYup.string.test('isInvalidDate', 'Invalid Date', (value) => value !== 'Invalid Date'),
      // }),
      // weeklyStartTime: CustomYup.string.when('scheduleType', {
      //   is: 'weekly',
      //   then: CustomYup.stringReq
      //     .test('isInvalidDate', 'Invalid Date', (value) => value !== 'Invalid Date'),
      //   otherwise: CustomYup.string.test('isInvalidDate', 'Invalid Date', (value) => value !== 'Invalid Date'),
      // }),
      // weekDay: scheduleType === 'weekly' ? CustomYup.stringReq : CustomYup.string,
    }),
    onSubmit: async (values) => {
      const payload = {
        ...(catalogIds?.some((item) => item?.isDir) ? { folderPath: catalogIds?.filter((item) => item?.isDir).map((item) => item?.fullPath) } : {}),
        ...(catalogIds?.some((item) => !item?.isDir) ? { catalogIds: catalogIds?.filter((item) => !item?.isDir).map((item) => item?.id) } : {}),
        sourceRepoGuid: project?.repoGuid,
        actionId: values?.action,
        targetRepoGuid: values?.job,
        name: values?.name,
        triggerType: 'manual'
      };
      try {
        setLoading(values?.isJumpToPage ? 'submitToJump' : 'submit');
        const result = await projectApi.addTrigger(payload);
        handleToastOpen({
          status: true,
          message: result?.message
        });
        if (values?.isJumpToPage) {
          formik.setFieldValue('isJumpToPage', false);
          navigate('/dashboard/action-trigger');
        }

        handleClose();
      } catch (err) {
        console.error(err);
        handleToastOpen({
          status: false,
          message: err?.data?.error
        });
      } finally {
        setLoading('');
      }
    }
  });

  const getPayload = () => {
    const payload = {
      ...(catalogIds?.some((item) => item?.isDir) ? { folderPath: catalogIds?.filter((item) => item?.isDir).map((item) => item?.fullPath) } : {}),
      ...(catalogIds?.some((item) => !item?.isDir) ? { catalogIds: catalogIds?.filter((item) => !item?.isDir).map((item) => item?.id) } : {}),
      sourceRepoGuid: project?.repoGuid,
      actionId: formik?.values?.action,
      targetRepoGuid: formik?.values?.job,
      name: formik?.values?.name,
      triggerType: 'manual'
    };
    return payload;
  };

  useEffect(() => {
    (async () => {
      setSourceProjectsState(null);
      try {
        let projects = await projectApi.getCollectionProject('false');
        projects = projects.sort((a: any, b: any) => (a.projectName < b.projectName ? -1 : 1));
        setSourceProjectsState([...projects]);
      } catch (err) {
        setSourceProjectsState([]);
        console.error(err);
      }
    })();

    (async () => {
      setActionsList(null);
      try {
        const res = await projectApi.getActions();
        setActionsList([...res?.result]);
        setDefaultActionList([...res?.result]);
      } catch (err) {
        setActionsList([]);
        console.error(err);
      }
    })();

    (async () => {
      try {
        const res = await projectApi.getColorLabelsList('action');
        setGetColorList([...res?.result.map((item) => ({ ...item, colorLabel: `${item?.label}${item?.colorCode}` }))]);
        const matches = res?.result.filter((item) => getData?.some((data) => data?._id === item?._id));
        setSelectedColor([...matches]);
      } catch (err) {
        setGetColorList([]);
        console.error(err);
      }
    })();
  }, []);

  useEffect(() => {
    if (selectedColor?.length > 0) {
      const filteredData = defaultActionList?.filter((item) => selectedColor?.some((match) => match?.label === item?.colorLabels?.label));
      setActionsList([...filteredData]);
    } else {
      setActionsList([...defaultActionList]);
    }
  }, [selectedColor]);

  const applyFilter = (filters, condition) => {
    setAppliedFilters({ filters, condition });
    setOpenFilterDialog(false); setIsEditFilterView(false);
  };

  const handleDeleteChip = (index) => {
    const temp = selectedColor?.filter((e, i) => i !== index);
    setSelectedColor(temp);
    localStorage.setItem('colorLabelValue', JSON.stringify(temp));
  };

  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        <Dialog
          open={open}
          onClose={() => {
            handleClose();
          }}
          PaperProps={{ sx: { maxWidth: '950px', width: '750px' } }}
        >
          <DialogTitle style={{ padding: '32px 16px 32px 36px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            Trigger Action
          </DialogTitle>
          <IconButton
            onClick={handleClose} sx={{
              position: 'absolute',
              right: 0,
              top: 0,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <Close />
          </IconButton>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <Box sx={{ width: '100%' }}>
              <FormControlLabel
                label="Run Name"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '40px' }}>
                    <SdInput
                      variant="outlined"
                      name="name"
                      fullWidth
                      sx={{
                        width: '100%',
                        '.MuiSelect-select': {
                          display: 'block',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }
                      }}
                      placeholder="Enter Name"
                      value={formik?.values?.name}
                      onChange={(event) => {
                        const { value } = event.target;
                        formik.setFieldValue('name', value);
                      }}
                      error={!!(formik?.touched?.name && formik?.errors?.name)}
                      helperText={formik?.touched?.name && formik?.errors?.name}
                    />
                  </Box>
                )}
              />
            </Box>

            <Box sx={{ width: '100%' }}>
              <FormControlLabel
                label="Group"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '68px' }}>
                    <AutocompleteField
                      multiple
                      size="small"
                      name="color"
                      data-testid="create color"
                      disableCloseOnSelect
                      placeholder="Select the Group"
                      isLoading={sourceProjectsState === null}
                      renderTags={() => null}
                      options={getColorList?.length > 0
                        ? [{ colorLabel: 'All', label: 'All', colorCode: '' }, ...getColorList]
                        : []}
                      getOptionLabel={(option: any) => option?.label || ''}
                      isOptionEqualToValue={(option: any, val: any) => option?.colorLabel === val?.colorLabel}
                      value={selectedColor}
                      onChange={(event: any, newValue: any[]) => {
                        const isAllSelected = newValue?.some((v) => v.label === 'All');
                        const label = event?.target?.getAttribute('label');
                        if (isAllSelected && (event?.target?.checked === true || getColorList?.length !== selectedColor?.length)) {
                          setSelectedColor([...getColorList]);
                          localStorage.setItem('colorLabelValue', JSON.stringify([...getColorList]));
                        } else if (isAllSelected && getColorList?.length === selectedColor?.length) {
                          setSelectedColor([]);
                          localStorage.setItem('colorLabelValue', JSON.stringify([]));
                        } else if (event?.target?.checked === true && isAllSelected && getColorList?.length !== newValue?.length) {
                          setSelectedColor(newValue?.filter((item) => item?.label !== 'All'));
                          localStorage.setItem('colorLabelValue', JSON.stringify(newValue?.filter((item) => item?.label !== 'All')));
                        } else if (event?.target?.checked === false && getColorList?.length === newValue?.length) {
                          setSelectedColor([]);
                          localStorage.setItem('colorLabelValue', JSON.stringify([]));
                        } else if (event?.target?.checked === true && getColorList?.length === newValue?.filter((item) => item?.label !== 'All')?.length) {
                          setSelectedColor([...newValue]);
                          localStorage.setItem('colorLabelValue', JSON.stringify([...newValue]));
                        } else {
                          setSelectedColor(newValue);
                          localStorage.setItem('colorLabelValue', JSON.stringify(newValue));
                        }
                      }}
                      MenuProps={{
                        PaperProps: {
                          sx: {
                            maxHeight: 300,
                            overflowY: 'auto',
                            width: '100%',
                          }
                        }
                      }}
                      renderOption={(propsData, option: any, { selected }) => {
                        const isAllOption = option?.label === 'All';
                        const allSelected = selectedColor?.length === getColorList?.length;

                        return (
                          <li {...propsData} style={{ display: 'flex' }}>
                            <Box sx={{ pr: '10px', display: 'flex', alignItems: 'center', }}>
                              <Checkbox
                                checked={isAllOption ? allSelected : selected}
                                indeterminate={isAllOption && selectedColor?.length > 0 && !allSelected}
                                sx={{ padding: '4px 9px' }}
                              />

                              { option?.label !== 'All' ? (
                                <div
                                  role="button"
                                  tabIndex={0}
                                  aria-label="Change color"
                                  style={{
                                    width: '16px',
                                    height: '16px',
                                    borderRadius: '50%',
                                    backgroundColor: option?.colorCode,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    paddingTop: '5px'
                                  }}
                                />
                              ) : option?.label}
                            </Box>
                            {option?.label !== 'All' && option?.label}
                          </li>
                        );
                      }}
                      renderInput={(params) => (
                        <>
                          <TextField
                            {...params}
                            variant="outlined"
                            placeholder={selectedColor?.length === 0 ? 'Select the Group' : ''}
                            InputProps={{
                              ...params.InputProps,
                              readOnly: true,
                              style: {
                                whiteSpace: 'nowrap',
                                overflowX: 'auto',
                                textOverflow: 'ellipsis',
                                padding: '4px 8px',
                              },
                              startAdornment: (
                                <Typography
                                  sx={{
                                    fontSize: 14,
                                    fontWeight: 300,
                                    whiteSpace: 'nowrap',
                                    overflowX: 'auto',
                                    display: 'grid',
                                    maxWidth: '90%',
                                    '&::-webkit-scrollbar': { height: 0 },
                                  }}
                                >
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto' }}>
                                    <QueryRoot>
                                      {selectedColor?.length > 0 && selectedColor?.map((item, index) => (
                                        <Tooltip key={item?.colorLabel} title={item?.label}>
                                          <Chip
                                            key={item?.colorLabel}
                                            style={{ cursor: 'pointer' }}
                                            label={(
                                              <Box sx={{ display: 'flex', gap: '5px' }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                  <div
                                                    role="button"
                                                    tabIndex={0}
                                                    aria-label="Change color"
                                                    style={{
                                                      width: '16px',
                                                      height: '16px',
                                                      borderRadius: '50%',
                                                      backgroundColor: item?.colorCode,
                                                      cursor: 'pointer',
                                                      display: 'flex',
                                                      alignItems: 'center',
                                                      justifyContent: 'center',
                                                    }}
                                                  />
                                                </Box>
                                                {item?.label}
                                              </Box>
                                          )}
                                            onDelete={() => handleDeleteChip(index)} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }}
                                          />
                                        </Tooltip>
                                      ))}
                                    </QueryRoot>
                                  </Box>
                                </Typography>
                              ),
                            }}
                          />
                        </>
                      )}
                    />
                  </Box>
                )}
              />
            </Box>

            <Box sx={{ width: '100%' }}>
              <FormControlLabel
                label="Action"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '66px' }}>
                    <SdSelect
                      name="action"
                      placeholder="Select Action"
                      value={formik?.values?.action}
                      onChange={(e) => {
                        formik.setFieldValue('action', e?.target?.value);
                        // formik.setFieldValue('selectedProject', []);
                        // formik.setFieldValue('selectedTapes', []);
                      }}
                      error={!!(formik?.touched?.action && formik?.errors?.action && !formik?.values?.action)}
                      helperText={formik?.touched?.action && !formik?.values?.action && formik?.errors?.action}
                      MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                      IconComponent={(iconProps) => (
                        actionsList === null ? (
                          <CircularProgress
                            size={20}
                            color="primary"
                            {...iconProps}
                          />
                        ) : (
                          <ArrowDropDown {...iconProps} />
                        )
                      )}
                    >
                      {
                        actionsList?.map((item) => (
                          <MenuItem key={item?._id} value={item?._id}>{item?.actionName}</MenuItem>
                        ))
                      }
                    </SdSelect>
                  </Box>
                  )}
              />
            </Box>
            <Box sx={{ width: '100%' }}>
              <FormControlLabel
                label="Target"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '66px' }}>
                    <SdSelect
                      id="job"
                      name="job"
                      placeholder="Select Target"
                      value={formik?.values?.job}
                      onChange={(e) => {
                        formik.setFieldValue('job', e?.target?.value);
                        // formik.setFieldValue('selectedProject', []);
                        // formik.setFieldValue('selectedTapes', []);
                      }}
                      MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                      error={!!(formik?.touched?.job && formik?.errors?.job && !formik?.values?.job)}
                      helperText={formik?.touched?.job && !formik?.values?.job && formik?.errors?.job}
                      IconComponent={(iconProps) => (
                        sourceProjectsState === null ? (
                          <CircularProgress
                            size={20}
                            color="primary"
                            {...iconProps}
                          />
                        ) : (
                          <ArrowDropDown {...iconProps} />
                        )
                      )}
                    >
                      {
                        sourceProjectsState?.map((item) => (
                          <MenuItem key={item?.repoGuid} value={item?.repoGuid}>{item?.projectName}</MenuItem>
                        ))
                      }
                      {/* {[...new Set(defaultProjects?.map((e) => e?.targetType)?.filter((e) => e))]?.map((e) => <MenuItem value={e} key={e}>{e}</MenuItem>)} */}
                    </SdSelect>
                  </Box>
                  )}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ gap: '16px' }}>
            <Button variant="text" onClick={handleClose}>Cancel</Button>
            <Button startIcon={loading === 'submitToJump' && <CircularProgress size={20} color="inherit" />} variant="contained" onClick={() => { formik.setFieldValue('isJumpToPage', true); formik.handleSubmit(); }}>Submit & Jump</Button>

            <SdButtonGroup
              variant="contained"
              type="submit"
              onClick={() => { formik.setFieldValue('isJumpToPage', false); formik.handleSubmit(); }}
              label="Submit"
              handleJsonClick={() => setShowJsonPayload(true)}
              loader={loading === 'submit'}
            />
          </DialogActions>
        </Dialog>
      </form>
      {openFilterDialog && (
      <SdAnalysisDashboardFilterDialog
        open={openFilterDialog}
        handleClose={() => { setOpenFilterDialog(false); setIsEditFilterView(false); }}
        appliedFilters={appliedFilters}
        isEditFilterView={isEditFilterView}
        applyFilter={applyFilter}
        analysisType=""
        properties={propertyList}
      />
      )}
      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{ url: '/trigger/create', jsonData: getPayload() }]}
        handleToastOpen={handleToastOpen}
      />
      )}

    </>
  );
};
