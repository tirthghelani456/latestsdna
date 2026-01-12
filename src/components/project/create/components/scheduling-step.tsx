/* eslint-disable @typescript-eslint/no-unused-vars */
import { Button, Checkbox, FormControlLabel, Grid, MenuItem, Radio, Typography } from '@material-ui/core';
import SdTimeField from 'src/components/sd-time-field';
import { FormHelperText } from '@mui/material';
import { useFormik } from 'formik';
import { useEffect } from 'react';
import { useMounted } from 'src/hooks/use-mounted';
import { useRouterBlocker } from 'src/hooks/use-router-blocker';
import { SdInput } from 'src/shared/components/sd-input';
import { CustomYup } from 'src/shared/utils/custom-yup';
import * as yup from 'yup';

const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

interface ISchedulingStep {
  defaultData: any,
  backStep: any;
  nextStep: any;
  setIsSavechanges?: (id: boolean) => void;
}

export const SchedulingStep = (props: ISchedulingStep) => {
  const { defaultData, backStep, nextStep, setIsSavechanges } = props;

  const ConfirmationBlockerDialog = useRouterBlocker({ when: Boolean(defaultData?.jobName) });

  const mounted = useMounted();
  const formik = useFormik({
    initialValues: {
      scheduleType: defaultData.scheduleType || 'Manual',
      interval: defaultData.interval || 1,
      dailyStartTime: defaultData.dailyStartTime || '',
      dailyStopTime: defaultData.dailyStopTime || '',
      weeklyStartTime: defaultData.weeklyStartTime || '',
      weeklyStopTime: defaultData.weeklyStopTime || '',
      daysOfWeek: defaultData.daysOfWeek || [],
      submit: null,
    },
    validationSchema: () => {
      const { scheduleType } = formik.values;

      return yup.object().shape({
        scheduleType: CustomYup.stringReq,
        interval: scheduleType === 'Interval' ? CustomYup.numberReq : CustomYup.number,
        dailyStartTime: CustomYup.string.when('scheduleType', {
          is: 'Daily',
          then: CustomYup.stringReq
            .test('isInvalidDate', 'Invalid Date', (value) => value !== 'Invalid Date'),
          otherwise: CustomYup.string.test('isInvalidDate', 'Invalid Date', (value) => value !== 'Invalid Date'),
        }),
        dailyStopTime: CustomYup.string.test('isInvalidDate', 'Invalid Date', (value) => value !== 'Invalid Date'),
        weeklyStartTime: CustomYup.string.when('scheduleType', {
          is: 'Weekly',
          then: CustomYup.stringReq
            .test('isInvalidDate', 'Invalid Date', (value) => value !== 'Invalid Date'),
          otherwise: CustomYup.string.test('isInvalidDate', 'Invalid Date', (value) => value !== 'Invalid Date'),
        }),
        weeklyStopTime: CustomYup.string.test('isInvalidDate', 'Invalid Date', (value) => value !== 'Invalid Date'),
        daysOfWeek: scheduleType === 'Weekly' ? CustomYup.arrayReq : CustomYup.array,
      });
    },
    onSubmit: async (values, helpers) => {
      try {
        const reqBody = { ...values } as any;
        if (mounted.current) {
          formik.resetForm();
          helpers.setStatus({ success: true });
          helpers.setSubmitting(false);

          nextStep(reqBody);
        }
      } catch (err) {
        console.error(err);

        if (mounted.current) {
          helpers.setStatus({ success: false });
          helpers.setErrors({ submit: err.message });
          helpers.setSubmitting(false);
        }
      }
      setIsSavechanges(false);
    }
  });

  useEffect(() => {
    if (formik?.initialValues?.scheduleType !== formik?.values?.scheduleType) {
      setIsSavechanges(true);
    } else if (formik?.initialValues?.interval !== formik?.values?.interval) {
      setIsSavechanges(true);
    } else if (formik?.initialValues?.dailyStartTime !== formik?.values?.dailyStartTime) {
      setIsSavechanges(true);
    } else if (formik?.initialValues?.dailyStopTime !== formik?.values?.dailyStopTime) {
      setIsSavechanges(true);
    } else if (formik?.initialValues?.weeklyStartTime !== formik?.values?.weeklyStartTime) {
      setIsSavechanges(true);
    } else if (formik?.initialValues?.weeklyStopTime !== formik?.values?.weeklyStopTime) {
      setIsSavechanges(true);
    } else if (formik?.initialValues?.daysOfWeek !== formik?.values?.daysOfWeek) {
      setIsSavechanges(true);
    } else {
      setIsSavechanges(false);
    }
  }, [formik?.values, formik?.initialValues, defaultData]);

  const handleFormScheduleTimeChange = (target: string, e: Date | string) => {
    formik.setFieldValue(target, e || '');
    // formik.setFieldValue(target, e ? `${e.getHours().toString().padStart(2, '0')}:${e.getMinutes().toString().padStart(2, '0')}` : '');
    // formik.setFieldValue(target, e ? `${moment(e).format('HH:mm:ss')}` : '');
  };

  const stringToDate = (dateStr: string) => {
    if (dateStr.length === 0) {
      return null;
    }
    return new Date(2022, 1, 1, Number.parseInt(dateStr.substring(0, 2), 10), Number.parseInt(dateStr.substring(3, 5), 10));
  };

  const scheduleTypeOnChange = (e: any) => {
    formik.resetForm();
    formik.handleChange(e);
  };

  return (
    <>
      <Grid
        container
        direction="row"
        justifyContent="start"
        alignItems="flex-start"
        component="form"
        onSubmit={formik.handleSubmit}
        rowSpacing={5}
      >
        {/* interval */}
        <Grid container item xs={12} xl={10}>
          <Grid item xs={2} md={2}>
            <FormControlLabel
              control={(
                <Radio
                  data-testid="scheduleTypeInterval"
                  id="scheduleTypeInterval"
                  name="scheduleType"
                  sx={{ py: '0px' }}
                  onChange={scheduleTypeOnChange}
                  checked={formik.values.scheduleType === 'Interval'}
                  value="Interval"
                />
              )}
              label="Interval"
            />
          </Grid>

          <Grid container item xs={10} md={10} spacing={3}>
            <Grid item xs={12} md={6}>
              <SdInput
                data-testid="interval"
                select
                type="number"
                label="Run the selected directories every:"
                placeholder="Minutes"
                id="interval"
                name="interval"
                variant="outlined"
                disabled={formik.values.scheduleType !== 'Interval'}
                error={Boolean(formik.touched.interval && formik.errors.interval)}
                helperText={formik.touched.interval && formik.errors.interval}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                value={formik.values.interval || 1}
              >
                <MenuItem data-testid="0" disabled value={0}>minutes</MenuItem>
                <MenuItem data-testid="1" value={1}>1 minute</MenuItem>
                <MenuItem data-testid="5" value={5}>5 minutes</MenuItem>
                <MenuItem data-testid="10" value={10}>10 minutes</MenuItem>
                <MenuItem data-testid="15" value={15}>15 minutes</MenuItem>
                <MenuItem data-testid="20" value={20}>20 minutes</MenuItem>
                <MenuItem data-testid="25" value={25}>25 minutes</MenuItem>
                <MenuItem data-testid="30" value={30}>30 minutes</MenuItem>
                <MenuItem data-testid="35" value={35}>35 minutes</MenuItem>
                <MenuItem data-testid="40" value={40}>40 minutes</MenuItem>
                <MenuItem data-testid="45" value={45}>45 minutes</MenuItem>
                <MenuItem data-testid="50" value={50}>50 minutes</MenuItem>
                <MenuItem data-testid="55" value={55}>55 minutes</MenuItem>
                <MenuItem data-testid="60" value={60}>1 hour</MenuItem>
                <MenuItem data-testid="120" value={120}>2 hours</MenuItem>
              </SdInput>
            </Grid>
          </Grid>
        </Grid>

        {/* daily */}
        <Grid container item xs={12} xl={10}>
          <Grid item xs={2} md={2}>
            <FormControlLabel
              control={(
                <Radio
                  data-testid="scheduleTypeDaily"
                  id="scheduleTypeDaily"
                  name="scheduleType"
                  sx={{ py: '0px' }}
                  onChange={scheduleTypeOnChange}
                  checked={formik.values.scheduleType === 'Daily'}
                  value="Daily"
                />
              )}
              label="Daily"
            />
          </Grid>

          <Grid container item xs={10} md={10} spacing={3}>
            <Grid item xs={12} md={6}>
              <SdTimeField
                data-testid="dailyStartTime"
                onChange={(e) => handleFormScheduleTimeChange('dailyStartTime', e)}
                value={formik.values.dailyStartTime}
                disabled={formik.values.scheduleType !== 'Daily'}
                minutesStep={5}
                label="Run the selected directories every day at:"
                placeholder="Start time"
                error={Boolean(formik.touched.dailyStartTime && formik.errors.dailyStartTime)}
                helperText={formik.touched.dailyStartTime && formik.errors.dailyStartTime}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <SdTimeField
                onChange={(e) => handleFormScheduleTimeChange('dailyStopTime', e)}
                value={formik.values.dailyStopTime}
                disabled={formik.values.scheduleType !== 'Daily'}
                minutesStep={5}
                label="Set stop time (optional):"
                placeholder="Stop time"
                error={Boolean(formik.touched.dailyStopTime && formik.errors.dailyStopTime)}
                helperText={formik.touched.dailyStopTime && formik.errors.dailyStopTime}
              />
            </Grid>
          </Grid>
        </Grid>

        {/* weekly */}
        <Grid container item xs={12} xl={10}>
          <Grid item xs={2} md={2}>
            <FormControlLabel
              control={(
                <Radio
                  data-testid="scheduleTypeWeekly"
                  id="scheduleTypeWeekly"
                  name="scheduleType"
                  sx={{ py: '0px' }}
                  onChange={scheduleTypeOnChange}
                  checked={formik.values.scheduleType === 'Weekly'}
                  value="Weekly"
                />
              )}
              label="Weekly"
            />
          </Grid>

          <Grid container item xs={10} md={10} spacing={3}>
            <Grid item xs={12} md={6}>
              <SdTimeField
                data-testid="weeklyStartTime"
                onChange={(e) => handleFormScheduleTimeChange('weeklyStartTime', e)}
                value={formik.values.weeklyStartTime}
                disabled={formik.values.scheduleType !== 'Weekly'}
                minutesStep={5}
                label="Run the selected directories every day at:"
                placeholder="Start time"
                error={Boolean(formik.touched.weeklyStartTime && formik.errors.weeklyStartTime)}
                helperText={formik.touched.weeklyStartTime && formik.errors.weeklyStartTime}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <SdTimeField
                data-testid="weeklyStopTime"
                onChange={(e) => handleFormScheduleTimeChange('weeklyStopTime', e)}
                value={formik.values.weeklyStopTime}
                disabled={formik.values.scheduleType !== 'Weekly'}
                minutesStep={5}
                label="Set stop time (optional):"
                placeholder="Stop time"
                error={Boolean(formik.touched.weeklyStopTime && formik.errors.weeklyStopTime)}
                helperText={formik.touched.weeklyStopTime && formik.errors.weeklyStopTime}
              />
            </Grid>

            <Grid container item xs={12} md={12} columnSpacing={3} sx={{ position: 'relative' }}>
              <Grid item xs={3} md={3}>
                <FormControlLabel
                  disabled={formik.values.scheduleType !== 'Weekly'}
                  control={(
                    <Checkbox
                      data-testid="allDays"
                      checked={daysOfWeek.every((day: string) => formik.values.daysOfWeek.includes(day))}
                      indeterminate={formik.values.daysOfWeek.length > 0 && formik.values.daysOfWeek.length < daysOfWeek.length}
                      onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                        if (event.target.checked) {
                          formik.setFieldValue('daysOfWeek', daysOfWeek);
                        } else {
                          formik.setFieldValue('daysOfWeek', []);
                        }
                      }}
                    />
                  )}
                  label="All"
                />
              </Grid>

              {
                daysOfWeek.map((name, index) => (
                  <Grid key={name} item xs={3} md={3}>
                    <FormControlLabel
                      disabled={formik.values.scheduleType !== 'Weekly'}
                      control={(
                        <Checkbox
                          data-testid={`day${index}`}
                          name="daysOfWeek"
                          onChange={formik.handleChange}
                          checked={formik.values.daysOfWeek.includes(name)}
                          value={name}
                        />
                      )}
                      label={name}
                    />
                  </Grid>
                ))
              }

              {
                Boolean(formik.touched.daysOfWeek && formik.errors.daysOfWeek) && (
                  <Grid item xs={12}>
                    <FormHelperText error>{formik.touched.daysOfWeek && formik.errors.daysOfWeek}</FormHelperText>
                  </Grid>
                )
              }
            </Grid>
          </Grid>
        </Grid>

        {/* manual */}
        <Grid container item xs={12} xl={10}>
          <Grid item xs={2} md={2}>
            <FormControlLabel
              control={(
                <Radio
                  data-testid="scheduleTypeManual"
                  id="scheduleTypeManual"
                  name="scheduleType"
                  sx={{ py: '0px' }}
                  onChange={scheduleTypeOnChange}
                  checked={formik.values.scheduleType === 'Manual'}
                  value="Manual"
                />
              )}
              label="Manual"
            />
          </Grid>

          <Grid item xs={10} md={10} sx={{ justifyContent: 'center' }}>
            <Typography variant="caption" fontSize={14} fontWeight={300}>Jobs will be manually controlled.</Typography>
          </Grid>
        </Grid>

        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'end', gap: '24px' }}>
          <Button data-testid="backSchedulingStep" variant="text" onClick={backStep}>Back</Button>
          <Button data-testid="submitSchedulingStep" type="submit" disabled={formik.isSubmitting}>Next Step</Button>
        </Grid>
      </Grid>

      <ConfirmationBlockerDialog />
    </>
  );
};
