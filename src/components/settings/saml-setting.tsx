/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormGroup,
  MenuItem,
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
import { ArrowDropDown } from '@material-ui/icons';
import { SdSelect } from 'src/shared/components/sd-select';
import { CustomYup } from 'src/shared/utils/custom-yup';
import * as yup from 'yup';

const views = [
  {
    label: 'All',
    value: 'all'
  },
  {
    label: 'Returning',
    value: 'isReturning'
  },
  {
    label: 'Ordered recently',
    value: 'orderedRecently'
  }
];
export const SamlSettings = () => {
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [isSamlEnabled, setIsSamlEnabled] = useState(false);
  const [initialData, setInitialData]: any = useState({});
  const [isDataChanged, setIsDataChanged] = useState(false);
  const loginType = localStorage.getItem('loginType');
  const { logout } = useAuth();
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      callbackUrl: '/saml/auth',
      entryPoint: '',
      issuer: '',
      cert: '',
      signatureAlgorithm: '',
      identifierFormat: '',
      idpEntityId: '',
      wantAssertionsSigned: true,
      wantAuthnResponseSigned: true,
    },
    validationSchema: yup.object().shape({
      callbackUrl: CustomYup.stringReq,
      entryPoint: CustomYup.stringReq,
      issuer: CustomYup.stringReq,
      cert: CustomYup.stringReq,
      signatureAlgorithm: CustomYup.stringReq,
      identifierFormat: CustomYup.stringReq,
      idpEntityId: CustomYup.stringReq,
    }),
    enableReinitialize: true,
    onSubmit: async (values: any) => {

    },
  });

  const { values, handleSubmit, handleChange, touched, errors, setFieldValue } = formik;

  useEffect(() => {
    if ((values.callbackUrl !== initialData.callbackUrl) || (values.entryPoint !== initialData.entryPoint) || (values.issuer !== initialData.issuer)
    || (values.cert !== initialData.cert) || (values.signatureAlgorithm !== initialData.signatureAlgorithm) || (values.identifierFormat !== initialData.identifierFormat)
    || (values.idpEntityId !== initialData.idpEntityId) || (values.wantAssertionsSigned !== initialData.wantAssertionsSigned) || (values.wantAuthnResponseSigned !== initialData.wantAuthnResponseSigned)
    ) {
      setIsDataChanged(true);
    } else {
      setIsDataChanged(false);
    }
  }, [values, initialData]);

  const getSAMLSettings = async () => {
    try {
      const res = await projectApi.getSystemSetting('samlConfig');

      setIsSamlEnabled(res?.systemSettings?.isEnabled);
      if (!res.systemSettings) {
        handleToastOpen({
          status: false,
          message: res?.message
        });
      }
      if (res) {
        const { callbackUrl, entryPoint, issuer, cert, signatureAlgorithm, identifierFormat, wantAssertionsSigned, wantAuthnResponseSigned, idpEntityId } = res.systemSettings.settings;
        setFieldValue('callbackUrl', callbackUrl);
        setFieldValue('entryPoint', entryPoint);
        setFieldValue('issuer', issuer);
        setFieldValue('cert', cert);
        setFieldValue('signatureAlgorithm', signatureAlgorithm);
        setFieldValue('identifierFormat', identifierFormat);
        setFieldValue('idpEntityId', idpEntityId);
        setFieldValue('wantAssertionsSigned', wantAssertionsSigned);
        setFieldValue('wantAuthnResponseSigned', wantAuthnResponseSigned);
        setInitialData({
          callbackUrl,
          entryPoint,
          issuer,
          cert,
          signatureAlgorithm,
          identifierFormat,
          idpEntityId,
          wantAssertionsSigned,
          wantAuthnResponseSigned,
        });
      }
    } catch (err) {
      console.error('error', err);

      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
      setIsSamlEnabled(false);
    }
  };

  const handleSAMLSetting = async (checked) => {
    if (!Object.keys(initialData)?.length) {
      setIsSamlEnabled(checked);
    } else {
      try {
        const res = await projectApi.updateSystemSetting('samlConfig', { isEnabled: checked, isActive: checked });
        if (res?.message) {
          handleToastOpen({
            status: true,
            message: res.message
          });
          setIsSamlEnabled(checked);
          if (loginType === 'saml' && checked === false) {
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
        setIsSamlEnabled(false);
      }
    }
  };

  const saveChanges = async () => {
    const res = await projectApi.updateSystemSetting('samlConfig', { settings: { ...values, redirectUrl: `${window.location.protocol}//${window.location.host}` } });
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
        settingName: 'samlConfig',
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
      getSAMLSettings();
    } catch (error) {
      console.error(error);
      handleToastOpen({
        status: false,
        message: error?.data?.message,
      });
    }
  };

  useEffect(() => {
    getSAMLSettings();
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
      <h2 style={{ paddingLeft: '32px' }}>SAML Authentication</h2>
      <form onSubmit={handleSubmit}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            padding: '0px',
            // maxHeight: 'calc(100vh - 286px)',
            // height: 'calc(100vh - 286px)',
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
                  label={`Authentication ${isSamlEnabled ? 'Enabled' : 'Disabled'}`}
                  labelPlacement="end"
                  control={(
                    <FormControl sx={{ marginRight: '10px' }} variant="outlined">
                      <Switch checked={isSamlEnabled} onChange={(e) => handleSAMLSetting(e.target.checked)} />
                    </FormControl>
                  )}
                />
              </Box>
              <Box display="flex" gap="30px">
                <Button
                  disabled={!isSamlEnabled || !isDataChanged || !values.callbackUrl?.length || !values.entryPoint?.length || !values.issuer?.length
                    || !values.cert?.length || !values.identifierFormat?.length || !values.idpEntityId?.length || !values.signatureAlgorithm?.length}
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
                        label="Callback URL"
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
                          <FormControl sx={{ flexGrow: 1, ml: '66px' }} variant="outlined">
                            <SdInput
                              id="callbackUrl"
                              disabled
                              variant="outlined"
                              value={values?.callbackUrl}
                              placeholder="Example: 0oaxxxxxxxxxxxxxl5d7"
                              error={isSamlEnabled && !values?.callbackUrl?.length}
                              helperText={isSamlEnabled && !values?.callbackUrl?.length && 'This field is required'}
                              size="small"
                              onChange={handleChange}
                              InputProps={{
                                readOnly: true,
                              }}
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
                        label="Entry Point"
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
                          <FormControl sx={{ flexGrow: 1, ml: '82px' }} variant="outlined">
                            <SdInput
                              id="entryPoint"
                              disabled={!isSamlEnabled}
                              variant="outlined"
                              value={values?.entryPoint}
                              placeholder="Example: xxxxxxxxxxxxxxxxxx"
                              error={isSamlEnabled && !values?.entryPoint?.length}
                              helperText={isSamlEnabled && !values?.entryPoint?.length && 'This field is required'}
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
                        label="Issuer"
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
                          <FormControl sx={{ flexGrow: 1, ml: '116px' }} variant="outlined">
                            <SdInput
                              id="issuer"
                              disabled={!isSamlEnabled}
                              variant="outlined"
                              value={values?.issuer}
                              placeholder="Example: xxxxxxxxxxxxxxxxxx"
                              error={isSamlEnabled && !values?.issuer?.length}
                              helperText={isSamlEnabled && !values?.issuer?.length && 'This field is required'}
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
                        label="Identifier Format"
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
                          <FormControl sx={{ flexGrow: 1, ml: '44px' }} variant="outlined">
                            <SdInput
                              id="identifierFormat"
                              disabled={!isSamlEnabled}
                              variant="outlined"
                              value={values?.identifierFormat}
                              placeholder="Example: xxxxxxxxxxxxxxxxxx"
                              error={isSamlEnabled && !values?.identifierFormat?.length}
                              helperText={isSamlEnabled && !values?.identifierFormat?.length && 'This field is required'}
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
                        label="IDP Entity Id"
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
                              id="idpEntityId"
                              disabled={!isSamlEnabled}
                              variant="outlined"
                              value={values?.idpEntityId}
                              placeholder="Example: xxxxxxxxxxxxxxxxxx"
                              error={isSamlEnabled && !values?.idpEntityId?.length}
                              helperText={isSamlEnabled && !values?.idpEntityId?.length && 'This field is required'}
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
                        label="Signature Algorithm"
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
                          <FormControl sx={{ flexGrow: 1, ml: '22px' }} variant="outlined">
                            <SdInput
                              id="signatureAlgorithm"
                              disabled={!isSamlEnabled}
                              variant="outlined"
                              value={values?.signatureAlgorithm}
                              placeholder="Example: xxxxxxxxxxxxxxxxxx"
                              error={isSamlEnabled && !values?.signatureAlgorithm?.length}
                              helperText={isSamlEnabled && !values?.signatureAlgorithm?.length && 'This field is required'}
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
                        label="Certificate"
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
                          <FormControl sx={{ flexGrow: 1, ml: '84px' }} variant="outlined">
                            <SdInput
                              id="cert"
                              disabled={!isSamlEnabled}
                              variant="outlined"
                              value={values?.cert}
                              placeholder="Example: xxxxxxxxxxxxxxxxxx"
                              multiline
                              minRows={2}
                              maxRows={5}
                              error={isSamlEnabled && !values?.cert?.length}
                              helperText={isSamlEnabled && !values?.cert?.length && 'This field is required'}
                              size="small"
                              onChange={handleChange}
                            />
                          </FormControl>
                        )}
                      />
                    </Box>
                  </FormGroup>
                </Box>
                <Box sx={{ maxWidth: '50%', gap: '26px' }} display="flex" alignItems="center" justifyContent="end">
                  <FormControlLabel
                    label={`Assertions Signed ${values?.wantAssertionsSigned ? 'Enabled' : 'Disabled'}`}
                    labelPlacement="end"
                    sx={{ gap: '0px', margin: 0 }}
                    control={(
                      <FormControl sx={{ marginRight: '10px' }} variant="outlined">
                        <Switch id="wantAssertionsSigned" name="wantAssertionsSigned" checked={values?.wantAssertionsSigned} onChange={handleChange} />
                      </FormControl>
                  )}
                  />
                  <FormControlLabel
                    label={`Auth Response Signed ${values?.wantAuthnResponseSigned ? 'Enabled' : 'Disabled'}`}
                    labelPlacement="end"
                    sx={{ gap: '0px', margin: 0 }}
                    control={(
                      <FormControl sx={{ marginRight: '10px' }} variant="outlined">
                        <Switch id="wantAuthnResponseSigned" name="wantAuthnResponseSigned" checked={values?.wantAuthnResponseSigned} onChange={handleChange} />
                      </FormControl>
                  )}
                  />
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </form>
    </>
  );
};
