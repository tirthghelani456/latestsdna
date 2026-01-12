/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  FormGroup,
  Switch,
} from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import { projectApi } from 'src/api/project';
import { useFormik } from 'formik';
import useToast from 'src/hooks/use-toast';
import { useAuth } from 'src/hooks/use-auth';
import { useNavigate } from 'react-router-dom';

export const AzureSettings = () => {
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [isAzureEnabled, setIsAzureEnabled] = useState(false);
  const [initialData, setInitialData]: any = useState({});
  const [isDataChanged, setIsDataChanged] = useState(false);
  const loginType = localStorage.getItem('loginType');
  const { logout } = useAuth();
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      clientId: '',
      clientSecret: '',
      tenantId: ''
    },
    // validationSchema: yup.object().shape({
    //   clientId: CustomYup.stringReq,
    //   clientSecret: CustomYup.stringReq,
    //   tenantId: CustomYup.stringReq,
    // }),
    enableReinitialize: true,
    onSubmit: async (values: any) => {

    },
  });

  const { values, handleSubmit, handleChange, touched, errors, setFieldValue } = formik;

  useEffect(() => {
    if ((values.clientId !== initialData.clientId) || (values.clientSecret !== initialData.clientSecret) || (values.tenantId !== initialData.tenantId)) {
      setIsDataChanged(true);
    } else {
      setIsDataChanged(false);
    }
  }, [values, initialData]);

  const getAzureSettings = async () => {
    try {
      const res = await projectApi.getSystemSetting('azureConfig');

      setIsAzureEnabled(res?.systemSettings?.isEnabled);
      if (!res.systemSettings) {
        handleToastOpen({
          status: false,
          message: res?.message
        });
      }
      if (res) {
        const { clientId, clientSecret, tenantId } = res.systemSettings.settings;
        setFieldValue('clientId', clientId);
        setFieldValue('clientSecret', clientSecret);
        setFieldValue('tenantId', tenantId);
        setInitialData({
          clientId,
          clientSecret,
          tenantId
        });
      }
    } catch (err) {
      console.error('error', err);

      // handleToastOpen({
      //   status: false,
      //   message: err?.data?.message
      // });
      setIsAzureEnabled(false);
    }
  };

  // const disableOktaAuthentication = async () => {
  //   try {
  //     const payload = {
  //       isEnabled: false
  //     };
  //     const res = await projectApi.updateSystemSetting('azureConfig', payload);
  //     if (res?.message) {
  //       handleToastOpen({
  //         status: true,
  //         message: res.message
  //       });
  //       setIsAzureEnabled(false);
  //     }
  //     if (loginType === 'azure') {
  //       await logout();
  //       navigate('/');
  //     }
  //   } catch (err) {
  //     handleToastOpen({
  //       status: false,
  //       message: err.data.message
  //     });
  //   }
  // };

  const handleAzureSetting = async (checked) => {
    if (!Object.keys(initialData)?.length) {
      setIsAzureEnabled(checked);
    } else {
      try {
        const res = await projectApi.updateSystemSetting('azureConfig', { isEnabled: checked, isActive: checked });
        if (res?.message) {
          handleToastOpen({
            status: true,
            message: res.message
          });
          setIsAzureEnabled(checked);
          if (loginType === 'azure' && checked === false) {
            await logout();
            navigate('/');
          }
        } else if (res?.error) {
          handleToastOpen({
            status: res?.success,
            message: res?.error
          });
        }
      } catch (err) {
        console.error('Error : ', err);
        handleToastOpen({
          status: false,
          message: err?.data?.message,
        });
        setIsAzureEnabled(false);
      }
    }
  };

  const saveChanges = async () => {
    const res = await projectApi.updateSystemSetting('azureConfig', { settings: { ...values, redirectUrl: `${window.location.protocol}//${window.location.host}` } });
    if (res?.message) {
      handleToastOpen({
        status: true,
        message: res.message
      });
      setIsDataChanged(false);
      setInitialData({
        clientId: values.clientId,
        clientSecret: values.clientSecret,
        tenantId: values.tenantId,
      });
    }
  };

  const saveSystemSettings = async () => {
    try {
      const payload = {
        settingName: 'azureConfig',
        isEnabled: true,
        isActive: true,
        settings: { ...values, redirectUrl: `${window.location.protocol}//${window.location.host}` }
      };
      const res = await projectApi.addSystemSetting(payload);
      if (res?.message) {
        handleToastOpen({
          status: true,
          message: res.message
        });
      }
      getAzureSettings();
    } catch (error) {
      console.error(error);
      handleToastOpen({
        status: false,
        message: error?.data?.message,
      });
    }
  };

  useEffect(() => {
    getAzureSettings();
  }, []);

  return (
    <>
      <Toast />
      {/* <SdPageHeader */}
      {/* header="Azure Authentication Settings" */}
      {/* subHeaderAction={( */}
      {/* <> */}
      {/* <Button
            variant="contained"
            size="small"
            onClick={() => handleOpenAddGroups()}
          >
            Add Groups
          </Button> */}
      {/* </> */}
      {/* )} */}
      {/* /> */}
      <h2 style={{ paddingLeft: '32px' }}>Azure Authentication</h2>
      <form onSubmit={handleSubmit}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            padding: '0px',
            maxHeight: 'calc(100vh - 286px)',
            height: 'calc(100vh - 286px)',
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
                <FormControlLabel
                  label={`Authentication ${isAzureEnabled ? 'Enabled' : 'Disabled'}`}
                  labelPlacement="end"
                  control={(
                    <FormControl sx={{ marginRight: '10px' }} variant="outlined">
                      <Switch checked={isAzureEnabled} onChange={(e) => handleAzureSetting(e.target.checked)} />
                    </FormControl>
                  )}
                />
              </Box>
              <Box display="flex" gap="30px">
                <Button
                  disabled={!isAzureEnabled || !isDataChanged || !values.clientId?.length || !values.clientSecret?.length || !values.tenantId?.length}
                  onClick={() => {
                    if (!Object.keys(initialData)?.length) {
                      saveSystemSettings();
                    } else {
                      saveChanges();
                    }
                  }} size="small"
                >
                  Save Changes
                </Button>
              </Box>
            </Box>

            <Box sx={{ p: '0px 24px 24px 24px' }}>
              <Box display="flex" justifyContent="space-between" gap="20px" flexDirection="column">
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
                          <FormControl sx={{ flexGrow: 1, ml: '100px' }} variant="outlined">
                            <SdInput
                              id="clientId"
                              disabled={!isAzureEnabled}
                              variant="outlined"
                              value={values?.clientId}
                              placeholder="Example: 0oaxxxxxxxxxxxxxl5d7"
                              error={isAzureEnabled && !values?.clientId?.length}
                              helperText={isAzureEnabled && !values?.clientId?.length && 'This field is required'}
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
                          <FormControl sx={{ flexGrow: 1, ml: '70px' }} variant="outlined">
                            <SdInput
                              id="clientSecret"
                              disabled={!isAzureEnabled}
                              variant="outlined"
                              value={values?.clientSecret}
                              placeholder="Example: xxxxxxxxxxxxxxxxxx"
                              error={isAzureEnabled && !values?.clientSecret?.length}
                              helperText={isAzureEnabled && !values?.clientSecret?.length && 'This field is required'}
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
                        label="Tenant ID"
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
                          <FormControl sx={{ flexGrow: 1, ml: '92px' }} variant="outlined">
                            <SdInput
                              id="tenantId"
                              disabled={!isAzureEnabled}
                              variant="outlined"
                              value={values?.tenantId}
                              placeholder="Example: xxxxxxxxxxxxxxxxxx"
                              error={isAzureEnabled && !values?.tenantId?.length}
                              helperText={isAzureEnabled && !values?.tenantId?.length && 'This field is required'}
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
        </Box>
      </form>
    </>
  );
};
