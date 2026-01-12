import { Dialog, DialogTitle, DialogContent, DialogActions, Button, FormHelperText, Grid } from '@material-ui/core';
import { useFormik } from 'formik';
import { useNavigate } from 'react-router-dom';
import { useMounted } from 'src/hooks/use-mounted';
import { SdInput } from 'src/shared/components/sd-input';
import { CustomYup } from 'src/shared/utils/custom-yup';
import * as yup from 'yup';

interface IAddParametersDialog {
  isOpen: boolean,
  handleClose?: (result?: any) => void;
  list: Array<Object>
}

export const AddParametersDialog = (props: IAddParametersDialog) => {
  const { isOpen, handleClose, list } = props;
  const navigate = useNavigate();
  const mounted = useMounted();
  const formik = useFormik({
    initialValues: {
      name: '',
      value: '',
      submit: null
    },
    validationSchema: yup.object().shape({
      name: CustomYup.stringReq,
      value: CustomYup.stringReq,
    }),
    validate: (values) => {
      const errors = {} as any;
      const isExist = list?.some((val: any) => val?.name === values?.name);

      if (isExist) {
        errors.name = 'This name is already exists';
      }
      return errors;
    },
    onSubmit: async (values, helpers) => {
      try {
        const reqBody = { ...values };
        delete reqBody.submit;

        if (mounted.current) {
          formik.resetForm();
          helpers.setStatus({ success: true });
          helpers.setSubmitting(false);
          handleClose(reqBody);
        }
      } catch (err) {
        console.error(err);

        if (err.code === 'UserNotConfirmedException') {
          navigate('/verify-code', { state: { username: values.name } });
          return;
        }

        if (mounted.current) {
          helpers.setStatus({ success: false });
          helpers.setErrors({ submit: err.message });
          helpers.setSubmitting(false);
        }
      }
    }
  });

  return (
    <Dialog PaperProps={{ sx: { width: '600px' } }} maxWidth="sm" open={isOpen} onClose={handleClose}>
      <DialogTitle>Enter the new parameter</DialogTitle>

      <DialogContent sx={{ pb: '24px' }}>
        <Grid
          id="add-edit-parameters-form"
          container
          direction="row"
          justifyContent="start"
          alignItems="flex-start"
          component="form"
          onSubmit={formik.handleSubmit}
          spacing={3}
        >
          {
            formik.errors.submit && (
              <FormHelperText error>
                {formik.errors.submit}
              </FormHelperText>
            )
          }

          <Grid item xs={12} md={12}>
            <SdInput
              label="Name"
              id="name"
              name="name"
              variant="outlined"
              error={Boolean(formik.touched.name && formik.errors.name)}
              helperText={formik.touched.name && formik.errors.name}
              onChange={formik.handleChange}
              value={formik.values.name}
            />
          </Grid>

          <Grid item xs={12} md={12}>
            <SdInput
              label="Value"
              id="value"
              name="value"
              variant="outlined"
              error={Boolean(formik.touched.value && formik.errors.value)}
              helperText={formik.touched.value && formik.errors.value}
              onChange={formik.handleChange}
              value={formik.values.value}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button size="small" variant="text" onClick={handleClose}>Cancel</Button>
        <Button size="small" type="submit" form="add-edit-parameters-form" disabled={formik.isSubmitting}>Add</Button>
      </DialogActions>
    </Dialog>
  );
};
