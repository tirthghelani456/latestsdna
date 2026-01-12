import React, { useEffect, useState } from 'react';
import { Box, FormControl, FormControlLabel, FormGroup, FormHelperText, IconButton, InputAdornment, ListItemIcon, ListItemText, MenuItem, Select, Typography } from '@material-ui/core';
import Proptypes from 'prop-types';
import { SdInput } from 'src/shared/components/sd-input';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { projectApi } from 'src/api/project';
import useToast from 'src/hooks/use-toast';
import { useAuth } from 'src/hooks/use-auth';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { ConfirmationDialog } from '../confirmation-dialog';

export const AddUser = (props) => {
  const { addUserOpen, handleCloseAddUser, handleRefreshAPIKey, setSelectedUserFromList, setIsToken, getUserList, getUserDetails, setInfoDialogOpen } = props;
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [isPassword, setIsPassword] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [isConfirmPassword, setIsConfirmPassword] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState(false);

  const { logout } = useAuth();
  const userRole = [
    {
      value: 'SDNA_NormalUser',
      text: 'Normal User',
    },
    {
      value: 'SDNA_AdminUser',
      text: 'Administrator',
    },
  ];

  const initialValues = {
    userName: '',
    userRole: 'SDNA_NormalUser',
    firstName: '',
    lastName: '',
    password: '',
    confirmPassword: ''
  };

  useEffect(() => {
    setIsToken(false);
    setIsUpdate(false);
  }, [addUserOpen]);

  useEffect(() => {
    getUserDetails();
  }, [isUpdate]);

  const { values, handleChange, touched, handleSubmit, errors, setFieldValue, resetForm } = useFormik({
    initialValues,
    validationSchema: Yup.object().shape({
      userName: Yup.string().required('Required'),
      firstName: Yup.string().required('Required'),
      lastName: Yup.string().required('Required'),
      password: Yup
        .string()
        .trim()
        .matches(/^(?=.*)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*])(?=.*[a-zA-Z]).{8,16}$/, 'Password is weak.')
        .required('Required'),
      confirmPassword: Yup.string().oneOf([Yup.ref('password'), null], 'Password must match').required('Required'),
      userRole: Yup.string().required('Required')
    }),
    onSubmit: async () => {
      const payload = {
        user: values.userName,
        firstname: values.firstName,
        lastname: values.lastName,
        authCode: values.password,
        email: values.userName,
        roles: values.userRole,
        groups: '',
        prevRoles: 'SDNA_NormalUser',
      };

      try {
        const result = await projectApi.addUserDetails(payload);
        localStorage.setItem('Users', result?.email);
        setSelectedUserFromList(localStorage.getItem('Users'));
        getUserList();
        setTimeout(() => {
          handleToastOpen({
            status: result?.success === '1',
            message: `${result?.message}`,
          });
          if (result?.success === '1') {
            setInfoDialogOpen(true);
          }
        }, 2000);
        handleRefreshAPIKey();
        setIsUpdate(true);
      } catch (err) {
        handleToastOpen({
          status: false,
          message: `${err.data.message}`,
        });
        if (err?.response?.status === 401) {
          await logout();
        }
      }
      handleCloseAddUser();
      resetForm({});
      setIsToken(true);
    }
  });

  return (
    <>
      <Toast />
      <ConfirmationDialog
        title="Add User Information"
        message=""
        onCancel={() => {
          handleCloseAddUser();
          resetForm({});
          setIsToken(true);
        }}
        onConfirm={handleSubmit}
        open={addUserOpen}
        cancelText="Cancel"
        confirmText="Add"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        additionalBtnText="JSON"
        additionalBtnColor="primary"
        additionalBtnVariant="contained"
        handleAdditionalBtn={() => { setShowJsonPayload(true); }}
        extensionField={(
          <Box sx={{ width: '100%' }}>
            <Box>
              <Box>
                <FormGroup
                  sx={{ display: 'flex', flexDirection: 'row', mt: '20px', rowGap: '20px' }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      width: '100%',
                    }}
                  >
                    <FormControlLabel
                      label="Username: "
                      labelPlacement="start"
                      sx={{
                        ml: 0,
                        whiteSpace: 'nowrap',
                        width: '100%',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexDirection: 'row-reverse',
                      }}
                      control={(
                        <FormControl sx={{ flexGrow: 1, ml: '74px' }} variant="outlined">
                          <SdInput
                            name="userName"
                            placeholder="Enter your username"
                            variant="outlined"
                            onChange={handleChange}
                            size="small"
                            error={touched.userName && !!errors.userName}
                            helperText={touched.userName && errors.userName}
                            autoComplete="new-password"
                          />
                        </FormControl>
              )}
                    />
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      width: '100%',
                    }}
                  >
                    <FormControlLabel
                      label="User Role: "
                      labelPlacement="start"
                      sx={{
                        ml: 0,
                        whiteSpace: 'nowrap',
                        width: '100%',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexDirection: 'row-reverse',
                      }}
                      control={(
                        <FormControl variant="outlined" sx={{ flexGrow: 1, ml: '78px' }}>
                          <Select
                            size="small"
                            name="userRole"
                            value={values.userRole}
                            onChange={(event) => setFieldValue('userRole', event.target.value)}
                            error={touched.userRole && !!errors.userRole}
                          >
                            <MenuItem disabled sx={{ color: '#7E7F86' }} value="">
                              Select user role
                            </MenuItem>
                            {userRole.map((item) => (
                              <MenuItem value={item?.value} key={item?.value}>
                                <ListItemIcon sx={{ minWidth: '35px' }}>
                                  {
                          item?.value === 'SDNA_NormalUser' ? (
                            <AccountCircleIcon sx={{ color: '#7E7F86D9' }} />
                          ) : (
                            <AdminPanelSettingsIcon sx={{ color: '#7E7F86D9' }} />
                          )
                        }
                                </ListItemIcon>
                                <ListItemText primary={item?.text} />
                              </MenuItem>
                            ))}
                          </Select>
                          {(touched.userRole && !!errors.userRole) && <FormHelperText error>{errors.userRole}</FormHelperText>}
                        </FormControl>
              )}
                    />
                  </Box>
                </FormGroup>
              </Box>
              <Box>
                <FormGroup
                  sx={{ display: 'flex', flexDirection: 'row', mt: '20px', rowGap: '20px' }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      width: '100%',
                    }}
                  >
                    <FormControlLabel
                      label="First Name: "
                      labelPlacement="start"
                      sx={{
                        ml: 0,
                        whiteSpace: 'nowrap',
                        width: '100%',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexDirection: 'row-reverse',
                      }}
                      control={(
                        <FormControl sx={{ flexGrow: 1, ml: '70px' }} variant="outlined">
                          <SdInput
                            name="firstName"
                            placeholder="Enter your first name"
                            variant="outlined"
                            onChange={handleChange}
                            error={touched.firstName && !!errors.firstName}
                            helperText={touched.firstName && errors.firstName}
                            autoComplete="new-password"
                            size="small"
                            autoFocus={false}
                          />
                        </FormControl>
              )}
                    />
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      width: '100%',
                    }}
                  >
                    <FormControlLabel
                      label="Last Name: "
                      labelPlacement="start"
                      sx={{
                        ml: 0,
                        whiteSpace: 'nowrap',
                        width: '100%',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexDirection: 'row-reverse',
                      }}
                      control={(
                        <FormControl sx={{ flexGrow: 1, ml: '70px' }} variant="outlined">
                          <SdInput
                            name="lastName"
                            autoFocus={false}
                            placeholder="Enter your last name"
                            variant="outlined"
                            onChange={handleChange}
                            error={touched.lastName && !!errors.lastName}
                            helperText={touched.lastName && errors.lastName}
                            size="small"
                            autoComplete="new-password"
                          />
                        </FormControl>
              )}
                    />
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      width: '100%',
                    }}
                  >
                    <FormControlLabel
                      label="Password: "
                      labelPlacement="start"
                      sx={{
                        ml: 0,
                        whiteSpace: 'nowrap',
                        width: '100%',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexDirection: 'row-reverse',
                      }}
                      control={(
                        <FormControl sx={{ flexGrow: 1, ml: '76px' }} variant="outlined">
                          <SdInput
                            name="password"
                            placeholder="Enter your password"
                            variant="outlined"
                            onChange={handleChange}
                            error={touched.password && !!errors.password}
                            helperText={touched.password && errors.password}
                            size="small"
                            type={isPassword ? 'string' : 'password'}
                            autoComplete="new-password"
                            autoFocus={false}
                            InputProps={{
                              endAdornment:
  <InputAdornment position="end">
    <IconButton onClick={() => setIsPassword(!isPassword)}>
      {
    isPassword ? <VisibilityIcon color="disabled" /> : <VisibilityOffIcon color="disabled" />
        }
    </IconButton>
  </InputAdornment>
                            }}
                          />
                          {touched.password
                  && !values.password.match(
                    '(^(?=.*)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*])(?=.*[a-zA-Z]).{8,16}$)'
                  ) ? (
                    <Box mt={2.5}>
                      <Typography
                        variant="subtitle2"
                        sx={{
                          whiteSpace: 'break-spaces',
                          fontSize: '12px',
                          lineHeight: '1.2',
                          color: '#7E7F86',
                        }}
                      >
                        Password must be 8-16 charcters long and should contain uppercase,
                        lowercase, number and special character.
                      </Typography>
                    </Box>
                            ) : (
                              ''
                            )}
                        </FormControl>
              )}
                    />
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      width: '100%',
                    }}
                  >
                    <FormControlLabel
                      label="Confirm Password: "
                      labelPlacement="start"
                      sx={{
                        ml: 0,
                        whiteSpace: 'nowrap',
                        width: '100%',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexDirection: 'row-reverse',
                      }}
                      control={(
                        <FormControl sx={{ flexGrow: 1, ml: '20px' }} variant="outlined">
                          <SdInput
                            name="confirmPassword"
                            placeholder="Enter your confirm password"
                            variant="outlined"
                            onChange={handleChange}
                            error={touched.password && !!errors.confirmPassword}
                            helperText={touched.confirmPassword && errors.confirmPassword}
                            size="small"
                            type={isConfirmPassword ? 'string' : 'password'}
                            autoComplete="new-password"
                            autoFocus={false}
                            InputProps={{
                              endAdornment:
  <InputAdornment position="end">
    <IconButton onClick={() => setIsConfirmPassword(!isConfirmPassword)}>
      {
      isConfirmPassword ? <VisibilityIcon color="disabled" /> : <VisibilityOffIcon color="disabled" />
          }
    </IconButton>
  </InputAdornment>
                            }}
                          />
                        </FormControl>
              )}
                    />
                  </Box>
                </FormGroup>
              </Box>
            </Box>
          </Box>
       )}
      />

      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{
          jsonData: {
            user: values.userName,
            firstname: values.firstName,
            lastname: values.lastName,
            authCode: values.password,
            email: values.userName,
            roles: values.userRole,
            groups: '',
            prevRoles: 'SDNA_NormalUser',
          },
          url: '/wildfly/users/detail',
          swaggerLink: '/wildfly/postWildflyUsersDetail'
        }]}
        handleToastOpen={handleToastOpen}
      />
      )}

    </>
  );
};

AddUser.propTypes = {
  addUserOpen: Proptypes.bool,
  handleCloseAddUser: Proptypes.func,
  getUserList: Proptypes.func,
  handleRefreshAPIKey: Proptypes.func,
  setSelectedUserFromList: Proptypes.func,
  setIsToken: Proptypes.func,
  getUserDetails: Proptypes.func,
  setInfoDialogOpen: Proptypes.func
};
