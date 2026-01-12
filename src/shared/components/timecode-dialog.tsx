/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unused-expressions */
import {
  Box,
} from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { CustomYup } from 'src/shared/utils/custom-yup';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { ConfirmationDialog } from '../../components/confirmation-dialog';

interface TimecodeDialogProps {
  onCancel?: () => void;
  onConfirm?: (data?: string) => void;
  open: boolean;
  editData?: string;
  isRequired?: boolean
}

export const TimecodeDialog = ({ open, onCancel, onConfirm, editData, isRequired } : TimecodeDialogProps) => {
  const { values, handleChange, handleSubmit, errors, touched, resetForm } = useFormik({
    initialValues: {
      hours: editData?.split(':')[0] || '',
      minutes: editData?.split(':')[1] || '',
      seconds: editData?.split(':')[2] || '',
      frames: editData?.split(':')[3] || ''
    },
    // validationSchema: Yup.object().shape({
    //   hours: isRequired && CustomYup?.string.required('Required'),
    //   minutes: isRequired && CustomYup?.string.required('Required'),
    //   seconds: isRequired && CustomYup?.string.required('Required'),
    //   frames: isRequired && CustomYup?.string.required('Required')
    // }),
    // validate: () => {
    //   const error: any = {};
    //   if (isRequired && !values?.hours?.length && !values?.minutes?.length && !values?.seconds?.length && !values?.frames?.length) {
    //     error.hours = 'Required';
    //     error.minutes = 'Required';
    //     error.seconds = 'Required';
    //     error.frames = 'Required';
    //   } else {
    //     delete error.hours;
    //     delete error.minutes;
    //     delete error.seconds;
    //     delete error.frames;
    //   }
    //   return error;
    // },
    enableReinitialize: true,
    onSubmit: async () => {
      if (!values?.hours?.length && !values?.minutes?.length && !values?.seconds?.length && !values?.frames?.length) {
        onConfirm(null);
        resetForm();
      } else {
        let hh = values?.hours?.length ? values?.hours : '00';
        let mm = values?.minutes?.length ? values?.minutes : '00';
        let ss = values?.seconds?.length ? values?.seconds : '00';
        let ff = values?.frames?.length ? values?.frames : '00';
        if (hh.length === 1) {
          hh = `0${hh}`;
        }
        if (mm.length === 1) {
          mm = `0${mm}`;
        }
        if (ss.length === 1) {
          ss = `0${ss}`;
        }
        if (ff.length === 1) {
          ff = `0${ff}`;
        }
        if ((/^(2[0-3]|1[0-9]|0[0-9]|[0-9])$/)?.test(hh) && (/^([0-5][0-9]|[0-9])$/)?.test(mm) && (/^([0-5][0-9]|[0-9])$/)?.test(ss) && (/^([0-9][0-9]|[0-9])$/)?.test(ff)) {
          onConfirm(`${hh}:${mm}:${ss}:${ff}`);
          resetForm();
        }
      }
    }
  });

  return (
    <ConfirmationDialog
      title="Add a timecode default value"
      open={open}
      message=""
      onCancel={onCancel}
      onConfirm={handleSubmit}
      cancelText="Cancel"
      confirmText="Apply"
      cancelBtnColor="primary"
      cancelVariant="text"
      confirmBtncolor="primary"
      confirmVariant="contained"
      extensionField={(
        <Box sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: '22px'
        }}
        >
          <SdInput
            autoFocus
            name="hours"
            variant="outlined"
            placeholder="HH"
            value={values?.hours}
            type="number"
            onChange={(e) => {
              e.target.value.toString().length < 3 && handleChange({ target: { name: 'hours', value: e?.target?.value } });
            }}
            error={Boolean(touched?.hours && errors?.hours) || (values?.hours?.toString()?.length !== 0 && (+values?.hours > 23 || +values?.hours < 0))}
            helperText={(touched?.hours && errors?.hours) || ((values?.hours?.toString()?.length !== 0 && (+values?.hours > 23 || +values?.hours < 0)) ? '0 - 23' : '')}
            sx={{
              '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
                display: 'none',
              },
              '& input[type=number]': {
                MozAppearance: 'textfield',
              },
            }}
            inputProps={{
              maxLength: 2
            }}
          />
          :
          <SdInput
            autoFocus={false}
            name="minutes"
            variant="outlined"
            placeholder="MM"
            value={values?.minutes}
            type="number"
            onChange={(e) => {
              e.target.value.toString().length < 3 && handleChange({ target: { name: 'minutes', value: e?.target?.value } });
            }}
            error={Boolean(touched?.minutes && errors?.minutes) || (values?.minutes?.toString()?.length !== 0 && (+values?.minutes > 59 || +values?.minutes < 0))}
            helperText={(touched?.minutes && errors?.minutes) || ((values?.minutes?.toString()?.length !== 0 && (+values?.minutes > 59 || +values?.minutes < 0)) ? '0 - 59' : '')}
            sx={{
              '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
                display: 'none',
              },
              '& input[type=number]': {
                MozAppearance: 'textfield',
              },
            }}
          />
          :
          <SdInput
            autoFocus={false}
            name="seconds"
            variant="outlined"
            placeholder="SS"
            value={values?.seconds}
            type="number"
            onChange={(e) => {
              e.target.value.toString().length < 3 && handleChange({ target: { name: 'seconds', value: e?.target?.value } });
            }}
            error={Boolean(touched?.seconds && errors?.seconds) || (values?.seconds?.toString()?.length !== 0 && (+values?.seconds > 59 || +values?.seconds < 0))}
            helperText={(touched?.seconds && errors?.seconds) || ((values?.seconds?.toString()?.length !== 0 && (+values?.seconds > 59 || +values?.seconds < 0)) ? '0 - 59' : '')}
            sx={{
              '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
                display: 'none',
              },
              '& input[type=number]': {
                MozAppearance: 'textfield',
              },
            }}
          />
          :
          <SdInput
            autoFocus={false}
            name="frames"
            variant="outlined"
            placeholder="FF"
            value={values?.frames}
            type="number"
            onChange={(e) => {
              e.target.value.toString().length < 3 && handleChange({ target: { name: 'frames', value: e?.target?.value } });
            }}
            error={Boolean(touched?.frames && errors?.frames) || (values?.frames?.toString()?.length !== 0 && (+values?.frames > 99 || +values?.seconds < 0))}
            helperText={(touched?.frames && errors?.frames) || ((values?.frames?.toString()?.length !== 0 && (+values?.frames > 99 || +values?.seconds < 0)) ? '0 - 99' : '')}
            sx={{
              '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
                display: 'none',
              },
              '& input[type=number]': {
                MozAppearance: 'textfield',
              },
            }}
          />
        </Box>
        )}
    />
  );
};
