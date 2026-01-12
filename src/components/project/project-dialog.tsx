import type { FC } from 'react';
import PropTypes from 'prop-types';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormHelperText,
  Grid,
  MenuItem
} from '@material-ui/core';
import type { Project } from '../../types/project';
import { InputField } from '../input-field';

interface ProjectDialogProps {
  project?: Project;
  open: boolean;
  onClose: () => void;
}

const typeOptions = ['ARCHIVE', 'SOMETHINGELSE'];

export const ProjectDialog: FC<ProjectDialogProps> = (props) => {
  const { project, open, onClose, ...other } = props;
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id: project?.jobName || '',
      name: project?.jobName || '',
      type: project?.jobName || '',
      isApiProj: project?.jobName || '',
      submit: null
    },
    validationSchema: Yup.object().shape({
      id: Yup.string().max(255).required('id is required'),
      name: Yup.string().max(255).required('name is required'),
      type: Yup.string().oneOf(typeOptions).required('type is required'),
      isApiProj: Yup.boolean().required('isapiproj is required')
    }),
    onSubmit: async (values, helpers) => {
      try {
        toast.success(`Project ${project ? 'updated' : 'created'}`);
        helpers.resetForm();
        helpers.setStatus({ success: true });
        helpers.setSubmitting(false);
      } catch (err) {
        console.error(err);
        helpers.setStatus({ success: false });
        helpers.setErrors({ submit: err.message });
        helpers.setSubmitting(false);
      }
    }
  });

  return (
    <Dialog
      onClose={onClose}
      open={open}
      TransitionProps={{
        onExited: () => formik.resetForm()
      }}
      {...other}
    >
      <DialogTitle>
        {project ? 'Update Project' : 'Create Project'}
      </DialogTitle>
      <DialogContent>
        <Grid
          container
          spacing={2}
        >
          <Grid
            item
            xs={12}
          >
            <InputField
              error={Boolean(formik.touched.id && formik.errors.id)}
              fullWidth
              helperText={formik.touched.id && formik.errors.id}
              label="Project id"
              name="id"
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              required
              value={formik.values.id}
            />
          </Grid>
          <Grid
            item
            xs={12}
          >
            <InputField
              error={Boolean(formik.touched.name && formik.errors.name)}
              fullWidth
              helperText={formik.touched.name && formik.errors.name}
              label="Proj Name"
              name="name"
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              required
              value={formik.values.name}
            />
          </Grid>
          <Grid
            item
            xs={12}
          >
            <InputField
              error={Boolean(formik.touched.type && formik.errors.type)}
              fullWidth
              helperText={formik.touched.type && formik.errors.type}
              label="project type"
              name="type"
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              select
              value={formik.values.type}
            >
              {typeOptions.map((option) => (
                <MenuItem
                  key={option}
                  value={option}
                >
                  {option}
                </MenuItem>
              ))}
            </InputField>
          </Grid>
          {formik.errors.submit && (
            <Grid
              item
              xs={12}
            >
              <FormHelperText error>
                {formik.errors.submit}
              </FormHelperText>
            </Grid>
          )}
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button
          color="primary"
          onClick={onClose}
          variant="outlined"
        >
          Cancel
        </Button>
        <Button
          color="primary"
          disabled={formik.isSubmitting}
          onClick={() => { formik.handleSubmit(); }}
          variant="contained"
        >
          {project ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

ProjectDialog.defaultProps = {
  open: false
};

ProjectDialog.propTypes = {
  // @ts-ignore
  project: PropTypes.object,
  open: PropTypes.bool,
  onClose: PropTypes.func
};
