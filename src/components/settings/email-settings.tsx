/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from 'react';
// import type { FC } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControl,
  FormControlLabel,
  FormGroup,
  IconButton,
  InputAdornment,
  Typography,
} from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { projectApi } from 'src/api/project';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { CustomYup } from 'src/shared/utils/custom-yup';
import useToast from 'src/hooks/use-toast';
import { darkPrimary } from 'src/colors';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';

export const EmailSettings = () => {
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [userData, setUserData] = useState<any>({});
  const [isSaveChanges, setIsSavechanges] = useState(false);
  // const [password, setPassword] = useState('');
  const [showJsonPyload, setShowJsonPayload] = useState('');

  const getEmailSettingsData = async () => {
    const result = await projectApi.getEmailSetting();
    setUserData(result);
  };

  useEffect(() => {
    getEmailSettingsData();
  }, []);

  const formik = useFormik({
    initialValues: {
      hostName: userData?.hostName || '',
      mailFrom: userData?.mailFrom || '',
      password: '',
      port: userData?.port || '',
      reportURLPrefix: userData?.reportURLPrefix || '',
      useAuthentication: userData?.useAuthentication || false,
      useSecureSockets: userData?.useSecureSockets || false,
      useTransportLayer: userData?.useTransportLayer || false,
      username: userData?.username || '',
    },
    validationSchema: yup.object().shape({
      hostName: CustomYup.stringReq,
      mailFrom: CustomYup.emailReq,
      password: CustomYup.string.when('useAuthentication', {
        is: true,
        then: CustomYup.stringReq,
        otherwise: CustomYup.string,
      }),
      port: CustomYup.numberReq,
      reportURLPrefix: CustomYup.stringReq,
      useAuthentication: CustomYup.boolean,
      useSecureSockets: CustomYup.boolean,
      useTransportLayer: CustomYup.boolean,
      username: CustomYup.string.when('useAuthentication', {
        is: true,
        then: CustomYup.stringReq,
        otherwise: CustomYup.string,
      }),
    }),
    enableReinitialize: true,
    onSubmit: async (values: any) => {
      try {
        const result = await projectApi.addEmailSettingsDetails(values);
        if (result?.success === '1') {
          await getEmailSettingsData();
        }
        handleToastOpen({
          status: true,
          message: `${result?.message}`,
        });
      } catch (err) {
        handleToastOpen({
          status: false,
          message: `${err.data.message}`,
        });
      }
    },
  });

  const { values, handleSubmit, handleChange, touched, errors, setFieldValue } = formik;

  useEffect(() => {
    if (!values?.useAuthentication) {
      setFieldValue('username', '');
      setFieldValue('password', '');
    }
  }, [values?.useAuthentication]);

  useEffect(() => {
    if (userData?.hostName !== values?.hostName) {
      setIsSavechanges(true);
    } else if (userData?.mailFrom !== values?.mailFrom) {
      setIsSavechanges(true);
    } else if (userData?.port !== values?.port) {
      setIsSavechanges(true);
    } else if (userData?.reportURLPrefix !== values?.reportURLPrefix) {
      setIsSavechanges(true);
    } else if (userData?.useAuthentication !== values?.useAuthentication) {
      setIsSavechanges(true);
    } else if (userData?.useSecureSockets !== values?.useSecureSockets) {
      setIsSavechanges(true);
    } else if (userData?.useTransportLayer !== values?.useTransportLayer) {
      setIsSavechanges(true);
    } else if (userData?.username !== values?.username) {
      setIsSavechanges(true);
    } else {
      setIsSavechanges(false);
    }
    if (values?.password) {
      setIsSavechanges(true);
    }
    //   const objA = { ...values, password: '' };
    //   const objB = { ...userData, password: '' };
    //   setIsSavechanges(JSON.stringify(objA) !== JSON.stringify(objB));
  }, [values, userData]);

  return (
    <>
      <Toast />
      <SdPageHeader
        header="Email Settings"
        subHeaderAction={(
          <>
            {/* <Button
            variant="contained"
            size="small"
            onClick={() => handleOpenAddGroups()}
          >
            Add Groups
          </Button> */}
          </>
        )}
      />
      <form onSubmit={handleSubmit}>
        <SdPageContainer
          sx={{
            display: 'flex',
            flexDirection: 'row',
            padding: '0px',
            maxHeight: 'calc(100vh - 160px)',
            height: 'calc(100vh - 160px)',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              overflow: 'auto',
              padding: '0px 20px 0px 20px',
              marginRight: '30px',
              gap: '10px',
            }}
          >
            <Box
              display="flex"
              justifyContent="space-between"
              sx={{
                position: 'sticky',
                top: 0,
                background: 'black',
                zIndex: '1',
                p: '24px 24px 15px 24px',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Typography variant="h4">Outgoing SMTP Email Server Settings</Typography>
                <IconButton sx={{ p: 0 }} onClick={() => setShowJsonPayload('get')}>
                  <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
                </IconButton>
              </Box>
              {/*
              <Box display="flex" gap="30px">
                <Button size="small" type="submit" disabled={!isSaveChanges}>
                  Save changes
                </Button>
              </Box>
              */}
              <SdButtonGroup
                size="small" type="submit" disabled={!isSaveChanges}
                label="Save changes"
                handleJsonClick={() => setShowJsonPayload('save')}
              />
            </Box>

            <Box sx={{ p: '0px 24px 24px 24px' }}>
              <Box display="flex" justifyContent="space-between" gap="40px">
                <Box sx={{ width: '50%' }}>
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
                        label="Report URL Prefix: "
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
                          <FormControl sx={{ flexGrow: 1, ml: '21px' }} variant="outlined">
                            <SdInput
                              id="reportURLPrefix"
                              variant="outlined"
                              value={values?.reportURLPrefix}
                              error={Boolean(touched.reportURLPrefix && errors.reportURLPrefix)}
                              helperText={touched.reportURLPrefix && errors.reportURLPrefix}
                              size="small"
                              onChange={handleChange}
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
                        label="Hostname/IP: "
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
                          <FormControl variant="outlined" sx={{ flexGrow: 1, ml: '51px' }}>
                            <SdInput
                              id="hostName"
                              variant="outlined"
                              value={values?.hostName}
                              error={Boolean(touched.hostName && errors.hostName)}
                              helperText={touched.hostName && errors.hostName}
                              size="small"
                              onChange={handleChange}
                            />
                          </FormControl>
                        )}
                      />
                    </Box>
                  </FormGroup>
                </Box>
                <Box sx={{ width: '50%' }}>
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
                        label="Port# (25, 587, other): "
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
                          <FormControl sx={{ flexGrow: 1, ml: '21px' }} variant="outlined">
                            <SdInput
                              id="port"
                              type="number"
                              variant="outlined"
                              value={values?.port}
                              error={Boolean(touched.port && errors.port)}
                              helperText={touched.port && errors.port}
                              size="small"
                              onChange={handleChange}
                              sx={{
                                '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
                                  display: 'none',
                                },
                                '& input[type=number]': {
                                  MozAppearance: 'textfield',
                                }, }}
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
                        label="Mail From: "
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
                          <FormControl sx={{ flexGrow: 1, ml: '100px' }} variant="outlined">
                            <SdInput
                              id="mailFrom"
                              variant="outlined"
                              value={values?.mailFrom}
                              error={Boolean(touched.mailFrom && errors.mailFrom)}
                              helperText={touched.mailFrom && errors.mailFrom}
                              size="small"
                              onChange={handleChange}
                            />
                          </FormControl>
                        )}
                      />
                    </Box>
                  </FormGroup>
                </Box>
              </Box>
              <Box
                sx={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  width: '100%',
                  mt: '20px',
                  padding: '10px, 40px, 10px, 40px',
                  fontSize: '14px',
                }}
              >
                <Typography sx={{ padding: '20px 0px' }}>
                  <span
                    style={{
                      color: 'rgba(255, 180, 0, 1)',
                    }}
                  >
                    Note:
                    {' '}
                  </span>
                  URLs within reports will use this Hostname/IP to link to web interface e.g.
                  {window.location.hostname}
                  {' '}
                  → http://
                  {window.location.hostname}
                  /reports.jsp
                </Typography>
              </Box>
              <Divider />

              <Box sx={{ width: '100%', py: '20px', display: 'flex', flexDirection: 'column' }}>
                <FormControlLabel
                  label="Use Transport layer security to connect securely to SMTP server."
                  sx={{
                    fontWeight: '400',
                    fontSize: '14px',
                    letterSpacing: '0.15 px',
                    marginBottom: '15px',
                    width: 'fit-content'
                  }}
                  control={(
                    <Checkbox
                      id="useTransportLayer"
                      checked={Boolean(values?.useTransportLayer)}
                      name="useTransportLayer"
                      onChange={handleChange}
                    />
                  )}
                />
                <FormControlLabel
                  label="Use Secure Socket Layer to connect securely to SMTP server."
                  sx={{
                    fontWeight: '400',
                    fontSize: '14px',
                    letterSpacing: '0.15 px',
                    marginBottom: '15px',
                    width: 'fit-content'
                  }}
                  control={(
                    <Checkbox
                      id="useSecureSockets"
                      checked={Boolean(values?.useSecureSockets)}
                      name="useSecureSockets"
                      onChange={handleChange}
                    />
                  )}
                />
                <FormControlLabel
                  label="Use Authentication"
                  sx={{
                    fontWeight: '400',
                    fontSize: '14px',
                    letterSpacing: '0.15 px',
                    marginBottom: '15px',
                    width: 'fit-content'
                  }}
                  control={(
                    <Checkbox
                      id="useAuthentication"
                      checked={Boolean(values?.useAuthentication)}
                      name="useAuthentication"
                      onChange={handleChange}
                    />
                  )}
                />
                {values?.useAuthentication && (
                  <>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        width: '100%',
                        marginBottom: '10px',
                      }}
                    >
                      <FormControlLabel
                        label="Username: "
                        labelPlacement="start"
                        sx={{
                          ml: 0,
                          whiteSpace: 'nowrap',
                          // width: '100%',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                        control={(
                          <FormControl
                            sx={{ flexGrow: 1, ml: '70px', width: '400px' }}
                            variant="outlined"
                          >
                            <SdInput
                              id="username"
                              disabled={!values?.useAuthentication}
                              variant="outlined"
                              value={values?.username || ''}
                              error={Boolean(touched.username && errors.username)}
                              helperText={
                                values?.useAuthentication && touched.username && errors.username
                              }
                              size="small"
                              onChange={handleChange}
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
                        marginTop: '12px',
                      }}
                    >
                      <FormControlLabel
                        label="Password: "
                        labelPlacement="start"
                        sx={{
                          ml: 0,
                          whiteSpace: 'nowrap',
                          // width: '100%',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                        control={(
                          <FormControl
                            sx={{ flexGrow: 1, ml: '72px', width: '400px' }}
                            variant="outlined"
                          >
                            <SdInput
                              id="password"
                              disabled={!values?.useAuthentication}
                              variant="outlined"
                              value={values?.password || ''}
                              error={Boolean(touched.password && errors.password)}
                              helperText={
                                values?.useAuthentication && touched.password && errors.password
                              }
                              onChange={handleChange}
                              size="small"
                              type={isShowPassword ? 'text' : 'password'}
                              InputProps={{
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton onClick={() => setIsShowPassword(!isShowPassword)}>
                                      {isShowPassword ? (
                                        <VisibilityIcon color="disabled" />
                                      ) : (
                                        <VisibilityOffIcon color="disabled" />
                                      )}
                                    </IconButton>
                                  </InputAdornment>
                                ),
                              }}
                            />
                          </FormControl>
                        )}
                      />
                    </Box>
                  </>
                )}
              </Box>
            </Box>
          </Box>
        </SdPageContainer>
      </form>

      {showJsonPyload?.length > 0 && (
      <SdShowJsonDialog
        open={showJsonPyload?.length > 0}
        handleClose={() => setShowJsonPayload('')}
        data={[{
          ...(showJsonPyload === 'save' ? { jsonData: formik?.values } : {}),
          url: '/wildfly/emailSettings',
          swaggerLink: showJsonPyload === 'get' ? '/wildfly/getWildflyEmailsettings' : '/wildfly/postWildflyEmailsettings'
        }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
