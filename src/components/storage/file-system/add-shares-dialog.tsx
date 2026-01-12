import { Dialog, DialogTitle, DialogContent, DialogActions, Button, FormHelperText, Grid } from '@material-ui/core';
import { useFormik } from 'formik';
import { useNavigate } from 'react-router-dom';
import { useMounted } from 'src/hooks/use-mounted';
import { SdInput } from 'src/shared/components/sd-input';
import { CustomYup } from 'src/shared/utils/custom-yup';
import { SdUtils } from 'src/shared/utils/sd-utils';
import * as yup from 'yup';

interface IAddSharesDialog {
  isOpen: boolean,
  list: Array<Object>,
  handleClose?: (result?: any) => void;
}

export const AddSharesDialog = (props: IAddSharesDialog) => {
  const { isOpen, list, handleClose } = props;

  const navigate = useNavigate();
  const mounted = useMounted();
  const formik = useFormik({
    initialValues: {
      name: '',
      submit: null
    },
    validationSchema: yup.object().shape({
      name: CustomYup.stringReq,
    }),
    validate: (values) => {
      const errors = {} as any;
      const isExist = list?.some((val: any) => values?.name?.split(',')?.map((e) => e?.trim())?.includes(val.name));

      if (isExist) {
        errors.name = 'One or more share name already exists. Please check & re-enter';
      }
      return errors;
    },
    onSubmit: async (values, helpers) => {
      try {
        const reqBody = { ...values };
        delete reqBody.submit;

        let newReqBody = [];
        if (reqBody.name.includes(',')) {
          newReqBody = SdUtils.strToArrOfObjSingleKey(reqBody.name, ',', 'name');
        } else {
          newReqBody.push(reqBody);
        }

        if (mounted.current) {
          formik.resetForm();
          helpers.setStatus({ success: true });
          helpers.setSubmitting(false);
          handleClose(newReqBody);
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
      <DialogTitle>Enter the new share name(s)</DialogTitle>

      <DialogContent>
        <Grid
          id="add-edit-shares-form"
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
              label="Share Name"
              id="name"
              name="name"
              variant="outlined"
              error={Boolean(formik.touched.name && formik.errors.name)}
              helperText={(formik.touched.name && formik.errors.name) || 'Enter share name separated with commas'}
              onChange={formik.handleChange}
              value={formik.values.name}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button size="small" variant="text" onClick={handleClose}>Cancel</Button>
        <Button size="small" type="submit" form="add-edit-shares-form" disabled={formik.isSubmitting}>Add</Button>
      </DialogActions>
    </Dialog>
  );
};
