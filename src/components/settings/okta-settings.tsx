/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  FormGroup,
  Switch,
  Typography,
} from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import { projectApi } from 'src/api/project';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { CustomYup } from 'src/shared/utils/custom-yup';
import useToast from 'src/hooks/use-toast';
import { OktaTextIcon } from 'src/icons/okta-text-icon';
import { IconButton } from '@mui/material';
import { OktaSmallIcon } from 'src/icons/okta-small-icon';

export const OktaSettings = () => {
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [isAdminDetailAvailable, setIsAdminDetailAvailable] = useState(false);
  const [isOktaEnabled, setIsOktaEnabled] = useState((localStorage.getItem('isOktaEnabled') === 'true') || false);
  const [initialData, setInitialData]: any = useState({});
  const [isDataChanged, setIsDataChanged] = useState(false);
  const [isDataSet, setIsDataSet] = useState(false);

  const formik = useFormik({
    initialValues: {
      orgURI: '',
      issuerURI: '',
      redirectURI: '',
      clientId: '',
      clientSecret: '',
    },
    // initialValues: {
    //   orgURI: 'https://dev-02210223.okta.com',
    //   issuerURI: 'https://dev-02210223.okta.com/oauth2/default',
    //   redirectURI: 'http://localhost:4080/auth/okta',
    //   clientId: '0oafbea5dlwDcxV595d7',
    //   clientSecret: 'FmM3ppbgPXzw-RLrn0W2-3C2yEUX9bhnh1GV6jamxgZvIySh2SliK09z8-wTcbPW',
    // },
    // validationSchema: yup.object().shape({
    //   hostName: CustomYup.stringReq,
    //   mailFrom: CustomYup.emailReq,
    //   password: CustomYup.string.when('useAuthentication', {
    //     is: true,
    //     then: CustomYup.stringReq,
    //     otherwise: CustomYup.string,
    //   }),
    //   port: CustomYup.numberReq,
    //   reportURLPrefix: CustomYup.stringReq,
    //   useAuthentication: CustomYup.boolean,
    //   useSecureSockets: CustomYup.boolean,
    //   useTransportLayer: CustomYup.boolean,
    //   username: CustomYup.string.when('useAuthentication', {
    //     is: true,
    //     then: CustomYup.stringReq,
    //     otherwise: CustomYup.string,
    //   }),
    // }),
    enableReinitialize: true,
    onSubmit: async (values: any) => {

    },
  });

  const { values, handleSubmit, handleChange, touched, errors, setFieldValue } = formik;

  useEffect(() => {
    if (isDataSet) {
      if ((values.orgURI !== initialData.orgURI)
        || (values.issuerURI !== initialData.issuerURI)
        || (values.redirectURI !== initialData.redirectURI)
        || (values.clientId !== initialData.clientId)
        || (values.clientSecret !== initialData.clientSecret)) {
        setIsDataChanged(true);
      } else {
        setIsDataChanged(false);
      }
    }
    if (isOktaEnabled) {
      localStorage.setItem('isOktaEnabled', 'true');
    } else {
      localStorage.setItem('isOktaEnabled', 'false');
    }
  }, [values, isDataSet, isOktaEnabled, initialData]);

  useEffect(() => {
    (async () => {
      try {
        const res = await projectApi.getSystemSetting('oktaConfig');

        if (res) {
          if (res?.systemSettings?.isEnabled) setIsOktaEnabled(true);

          const { orgURI, clientId, issuerURI, redirectURI, clientSecret } = res.systemSettings.settings;
          setFieldValue('orgURI', orgURI);
          setFieldValue('clientId', clientId);
          setFieldValue('issuerURI', issuerURI);
          setFieldValue('redirectURI', redirectURI);
          setFieldValue('clientSecret', clientSecret);
          setInitialData({
            orgURI,
            clientId,
            issuerURI,
            redirectURI,
            clientSecret,
          });

          if (res?.systemSettings?.isEnabled) setIsDataSet(true);
          if (res?.systemSettings?.isEnabled === false) setIsAdminDetailAvailable(true);
        }
      } catch (err) {
        console.log('error', err);

        handleToastOpen({
          status: false,
          message: err?.data?.message
        });
        setIsAdminDetailAvailable(false);
        setIsOktaEnabled(false);
      }
    })();
  }, []);

  const disableOktaAuthentication = async () => {
    try {
      const payload = {
        isEnabled: false
      };
      const res = await projectApi.updateSystemSetting('oktaConfig', payload);
      if (res?.message) {
        handleToastOpen({
          status: true,
          message: res.message
        });
        setIsOktaEnabled(false);
        // setIsDataSet(false);
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    }
  };

  const handleOktaSetting = async (checked) => {
    if (checked) {
      try {
        if (isAdminDetailAvailable) {
          const res = await projectApi.updateSystemSetting('oktaConfig', { isEnabled: true });
          if (res?.message) {
            handleToastOpen({
              status: true,
              message: res.message
            });
            setIsOktaEnabled(true);
            setIsDataSet(true);
          }
        } else {
          const payload = {
            settingName: 'oktaConfig',
            isEnabled: true,
            settings: values
          };
          const res = await projectApi.addSystemSetting(payload);
          if (res?.message) {
            setIsOktaEnabled(true);
            setInitialData({
              orgURI: res.systemSettings.settings.orgURI,
              issuerURI: res.systemSettings.settings.issuerURI,
              redirectURI: res.systemSettings.settings.redirectURI,
              clientId: res.systemSettings.settings.clientId,
              clientSecret: res.systemSettings.settings.clientSecret,
            });
            setIsDataSet(true);
            handleToastOpen({
              status: true,
              message: res.message
            });
          }
        }
      } catch (err) {
        console.log('Error : ', err);
        handleToastOpen({
          status: false,
          message: err?.data?.message,
        });
      }
    } else {
      disableOktaAuthentication();
    }
  };

  const saveChanges = async () => {
    const res = await projectApi.updateSystemSetting('oktaConfig', { settings: values });
    if (res?.message) {
      handleToastOpen({
        status: true,
        message: res.message
      });
      setIsDataChanged(false);
      setInitialData({
        orgURI: values.orgURI,
        clientId: values.clientId,
        issuerURI: values.issuerURI,
        redirectURI: values.redirectURI,
        clientSecret: values.clientSecret,
      });
    }
  };

  return (
    <>
      <Toast />
      <SdPageHeader
        header="Okta Authentication Settings"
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
              <Box display="flex" alignItems="center" justifyContent="center">
                <OktaSmallIcon sx={{ fontSize: '30px', marginRight: '10px' }} />
                <OktaTextIcon sx={{ fontSize: '60px', marginRight: '30px' }} />
                <FormControlLabel
                  label={`Authentication ${isOktaEnabled ? 'Enabled' : 'Disabled'}`}
                  labelPlacement="end"
                  control={(
                    <FormControl sx={{ marginRight: '10px' }} variant="outlined">
                      <Switch checked={isOktaEnabled} onChange={(e) => handleOktaSetting(e.target.checked)} />
                    </FormControl>
                  )}
                />
              </Box>
              <Box display="flex" gap="30px">
                <Button disabled={!isDataChanged} onClick={() => saveChanges()} size="small">
                  Save Changes
                </Button>
              </Box>
            </Box>

            <Box sx={{ p: '0px 24px 24px 24px' }}>
              <Box display="flex" justifyContent="space-between" gap="40px" flexDirection="column">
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
                        label="Organization URI (Okta domain URI)"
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
                          <FormControl sx={{ flexGrow: 1, ml: '21px', maxWidth: '400px' }} variant="outlined">
                            <SdInput
                              disabled={!isOktaEnabled}
                              id="orgURI"
                              variant="outlined"
                              value={values?.orgURI}
                              placeholder="Example: https://{yourOktaDomain}"
                              // error={Boolean(touched.reportURLPrefix && errors.reportURLPrefix)}
                              // helperText={touched.reportURLPrefix && errors.reportURLPrefix}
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
                        label="Issuer URI"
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
                          <FormControl variant="outlined" sx={{ flexGrow: 1, ml: '51px', maxWidth: '400px' }}>
                            <SdInput
                              disabled={!isOktaEnabled}
                              id="issuerURI"
                              variant="outlined"
                              placeholder="Example: https://{yourOktaDomain}/oauth2/default"
                              value={values?.issuerURI}
                              // error={Boolean(touched.hostName && errors.hostName)}
                              // helperText={touched.hostName && errors.hostName}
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
                        label="Redirect URI"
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
                          <FormControl sx={{ flexGrow: 1, ml: '21px', maxWidth: '400px' }} variant="outlined">
                            <SdInput
                              id="redirectURI"
                              // type="number"
                              disabled={!isOktaEnabled}
                              variant="outlined"
                              value={values?.redirectURI}
                              placeholder="Example: {{Your host name}}/login/okta"
                              // error={Boolean(touched.port && errors.port)}
                              // helperText={touched.port && errors.port}
                              size="small"
                              onChange={handleChange}
                              sx={{
                                '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
                                  display: 'none',
                                },
                                '& input[type=number]': {
                                  MozAppearance: 'textfield',
                                },
                              }}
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
                        label="Client ID"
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
                          <FormControl sx={{ flexGrow: 1, ml: '100px', maxWidth: '400px' }} variant="outlined">
                            <SdInput
                              id="clientId"
                              disabled={!isOktaEnabled}
                              variant="outlined"
                              value={values?.clientId}
                              placeholder="Example: 0oaxxxxxxxxxxxxxl5d7"
                              // error={Boolean(touched.mailFrom && errors.mailFrom)}
                              // helperText={touched.mailFrom && errors.mailFrom}
                              size="small"
                              onChange={handleChange}
                            />
                          </FormControl>
                        )}
                      />
                    </Box>
                  </FormGroup>
                </Box>
                <Box sx={{ maxWidth: '50%' }}>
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
                        label="Client Secret"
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
                          <FormControl sx={{ flexGrow: 1, ml: '100px', maxWidth: '400px' }} variant="outlined">
                            <SdInput
                              id="clientSecret"
                              disabled={!isOktaEnabled}
                              variant="outlined"
                              value={values?.clientSecret}
                              placeholder="Example: xxxxxxxxxxxxxxxxxx"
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
            </Box>
          </Box>
        </SdPageContainer>
      </form>
    </>
  );
};
