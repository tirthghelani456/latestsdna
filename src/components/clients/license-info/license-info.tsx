/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
import { useContext, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormGroup,
  IconButton,
  Tooltip,
  Typography,
} from '@material-ui/core';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { darkDisabled, darkPrimary } from 'src/colors';
import { SdInput } from 'src/shared/components/sd-input';
import { SdTable } from 'src/shared/components/sd-table';
import { ClientMachineInfoContext } from 'src/contexts/clients-machine-info-context';
import { projectApi } from 'src/api/project';
import { useAuth } from 'src/hooks/use-auth';
import useToast from 'src/hooks/use-toast';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import DesktopAccessDisabledIcon from '@mui/icons-material/DesktopAccessDisabled';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';

export const LicenseInfo = () => {
  const { selectedClientInfo } = useContext(ClientMachineInfoContext);
  const { logout } = useAuth();
  const [licenseFeature, setLicenseFeature] = useState(null);
  const [loading, setLoading] = useState(false);
  const [key, setKey] = useState('');
  const [isLicenseUpdate, setIsLicenseUpdate] = useState(false);
  const [isLicenseActivate, setIsLicenseActivate] = useState(false);
  const [isLicenseDeactivate, setIsLicenseDeactivate] = useState(false);
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [activateLicenseOpen, handleOpenActivateLicense, handleCloseActivateLicense] = useDialog();
  const [deactivateLicenseOpen, handleOpenDeactivateLicense, handleCloseDeactivateLicense] = useDialog();
  const [infoDeactivateLicenseOpen, handleOpenInfoDeactivateLicense, handleCloseInfoDeactivateLicense] = useDialog();
  const [updateLicenseOpen, handleOpenUpdateLicense, handleCloseUpdateLicense] = useDialog();
  const [infoUpdateLicenseOpen, handleOpenInfoUpdateLicense, handleCloseInfoUpdateLicense] = useDialog();
  const [showJsonPyload, setShowJsonPayload] = useState('');

  const getClientLicenseFeature = async () => {
    setLoading(true);
    try {
      const result = await projectApi.getClientLicenseFeature(selectedClientInfo?.clientguid);
      setLicenseFeature(result);
      setLoading(false);
      if (result?.success === '0') {
        handleToastOpen({
          status: true,
          message: result?.message,
        });
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) {
        await logout();
      }
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedClientInfo?.clientguid) getClientLicenseFeature();
  }, [selectedClientInfo?.clientguid]);

  const LicenseColumns: GridColDef[] = [
    {
      field: 'Feature',
      headerName: 'Feature',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { Feature } = row;

        return (
          <Tooltip title={Feature || ''} arrow>
            <Typography variant="subtitle2" fontWeight={300} noWrap>
              {Feature}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'Value',
      headerName: 'Value',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { Value } = row;

        return (
          <Tooltip title={Value || ''} arrow>
            <Typography variant="subtitle2" fontWeight={300} noWrap>
              {Value}
            </Typography>
          </Tooltip>
        );
      },
    },
  ];

  const handleActivateLicense = (): void => {
    setIsLicenseActivate(true);
    const activateKey = Object.values(key).map((item) => item);

    // api
    const payload = {
      clientMachine: selectedClientInfo?.clientguid,
      key: activateKey.join('-'),
    };

    const postActivateLicense = async () => {
      try {
        const result = await projectApi.activateLicense(payload);
        setIsLicenseActivate(false);
        if (result?.success === 1) {
          handleToastOpen({
            status: true,
            message: `${result?.message}`
          });
        } else if (result?.success === '0') {
          handleToastOpen({
            status: false,
            message: 'Unable to activate license.'
          });
        }
        getClientLicenseFeature();
      } catch (err) {
        setIsLicenseActivate(false);
        handleToastOpen({
          status: false,
          message: `${err.data.message}`
        });
        if (err?.response?.status === 401) { await logout(); }
      }
    };
    postActivateLicense();
    setKey('');
    handleCloseActivateLicense();
  };

  const handleDeactivateLicense = (): void => {
    setIsLicenseDeactivate(true);
    // api
    const payload = {
      clientMachine: selectedClientInfo?.clientguid,
    };

    const postDeactivateLicense = async () => {
      try {
        const result = await projectApi.deActivateLicense(payload);
        getClientLicenseFeature();
        setIsLicenseDeactivate(false);
        handleOpenInfoDeactivateLicense();
        handleToastOpen({
          status: true,
          message: `${result?.message}`
        });
      } catch (err) {
        setIsLicenseDeactivate(false);
        handleToastOpen({
          status: false,
          message: `${err.data.message}`
        });
        if (err?.response?.status === 401) { await logout(); }
      }
    };
    postDeactivateLicense();
    handleCloseDeactivateLicense();
  };

  const handleInfoDeactivateLicense = () => {
    handleCloseInfoDeactivateLicense();
  };

  const handleUpdateLicense = (): void => {
    setIsLicenseUpdate(true);
    // api
    const payload = {
      clientMachine: selectedClientInfo?.clientguid,
    };

    const putUpdateClientLicense = async () => {
      try {
        const resp = await projectApi.updateClientLicense(payload);
        getClientLicenseFeature();
        handleOpenInfoUpdateLicense();
        setIsLicenseUpdate(false);
        handleToastOpen({
          status: true,
          message: resp.message
        });
      } catch (error) {
        setIsLicenseUpdate(false);
        handleToastOpen({
          status: false,
          message: error?.response?.data?.message
        });
      }
    };
    putUpdateClientLicense();
    handleCloseUpdateLicense();
  };

  const handleInfoUpdateLicense = () => {
    handleCloseInfoUpdateLicense();
  };

  const customLicenseOverlay = () => (
    <Box display="flex" justifyContent="center" alignItems="center" height="100%">
      {
        (selectedClientInfo?.isenabled === 'true' && selectedClientInfo?.connected === 'false') ? (
          <Box>
            <Typography variant="body1" textAlign="center">
              <DesktopAccessDisabledIcon style={{ fontSize: '70px' }} />
            </Typography>
            <Typography variant="body1" textAlign="center">
              The selected machine is disconnected.
            </Typography>
            <Typography variant="body1" textAlign="center">
              You need to have the machine connected to see the license details.
            </Typography>
          </Box>
        ) : (selectedClientInfo?.isenabled === 'false' && selectedClientInfo?.connected === 'false') ? (
          <Box>
            <Typography variant="body1" textAlign="center"><LinkOffIcon style={{ fontSize: '70px' }} /></Typography>
            <Box>
              <Typography variant="body1" textAlign="center">
                The selected machine is disabled.
              </Typography>
            </Box>
          </Box>
        ) : (
          <Typography variant="body1">
            No Rows
          </Typography>
        )
      }
    </Box>
  );

  const isError = useMemo(() => {
    if (key?.length <= 34 && key?.match(/-/g)?.length === 6) {
      if (key.slice(-1) !== '-') {
        if (key.match(/([\dA-Z]{4}-?)/g)?.length !== 7) {
          return true;
        }
        return false;
      }
      return true;
    }

    return true;
  }, [key]);

  const handleKey = (value = '') => {
    setKey(value.toUpperCase().trim());
  };

  return (
    <>
      <Toast />
      <Box sx={{ p: '24px' }}>
        <Box
          display="flex"
          sx={{ mb: '15px' }}
          flexDirection="row"
          justifyContent="space-between"
          flexWrap="wrap"
          width="100%"
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Typography variant="h4">License Information</Typography>
              <IconButton sx={{ p: 0 }} onClick={() => setShowJsonPayload('get')}>
                <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
              </IconButton>
            </Box>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              <span>
                The licenses listed in the table below are assigned to your account (if any).
              </span>
              <br />
              <span>
                If none are shown, please request information from your admin, if you need a license
                key.
              </span>
            </Typography>
          </Box>

          <Box sx={{ mt: '13px' }}>
            <FormGroup>
              <FormControlLabel
                label="GUID: "
                labelPlacement="start"
                sx={{
                  ml: 0,
                  whiteSpace: 'nowrap',
                }}
                control={(
                  <FormControl sx={{ ml: '15px' }} variant="outlined">
                    <SdInput
                      disabled
                      variant="outlined"
                      value={selectedClientInfo?.clientguid || ''}
                      size="small"
                      sx={{ width: '350px' }}
                    />
                  </FormControl>
                )}
              />
            </FormGroup>
          </Box>
        </Box>

        <Box sx={{ mb: '18px' }}>
          <Box>
            <Typography
              variant="subtitle2"
              sx={{
                mb: '10px',
              }}
            >
              License Features:
            </Typography>
          </Box>

          <Box sx={{ width: '100%', height: '656px' }}>
            <SdTable
              loading={loading}
              columns={LicenseColumns}
              rows={licenseFeature}
              headerColor={darkPrimary.dark}
              rowUniqFieldName="Feature"
              checkboxSelection={false}
              autoHeight={false}
              density="compact"
              hideFooter
              pagination={false}
              slots={{
                noRowsOverlay: customLicenseOverlay,
              }}
            />
          </Box>
        </Box>

        <Box display="flex" gap="15px">
          {/*
          <Button
            variant="outlined"
            size="small"
            startIcon={isLicenseActivate && <CircularProgress size="1rem" />}
            disabled={
              licenseFeature?.length
              || (selectedClientInfo?.isenabled === 'true'
                && selectedClientInfo?.connected === 'false')
              || (selectedClientInfo?.isenabled === 'false'
                && selectedClientInfo?.connected === 'false')
            }
            onClick={handleOpenActivateLicense}
          >
            Activate
          </Button>
          */}
          <SdButtonGroup
            variant="contained"
            size="small"
            startIcon={isLicenseActivate && <CircularProgress size="1rem" />}
            disabled={
            licenseFeature?.length
            || (selectedClientInfo?.isenabled === 'true'
              && selectedClientInfo?.connected === 'false')
            || (selectedClientInfo?.isenabled === 'false'
              && selectedClientInfo?.connected === 'false')
          }
            onClick={handleOpenActivateLicense}
            label="Activate"
            handleJsonClick={() => setShowJsonPayload('activate')}
          />
          {/*
          <Button
            variant="outlined"
            size="small"
            startIcon={isLicenseDeactivate && <CircularProgress size="1rem" />}
            onClick={handleOpenDeactivateLicense}
            disabled={
              (selectedClientInfo?.isenabled === 'true'
                && selectedClientInfo?.connected === 'false')
              || (selectedClientInfo?.isenabled === 'false'
                && selectedClientInfo?.connected === 'false')
              || !licenseFeature?.length
            }
          >
            Deactivate
          </Button>
           */}
          <SdButtonGroup
            variant="contained"
            size="small"
            startIcon={isLicenseDeactivate && <CircularProgress size="1rem" />}
            onClick={handleOpenDeactivateLicense}
            disabled={
             (selectedClientInfo?.isenabled === 'true'
               && selectedClientInfo?.connected === 'false')
             || (selectedClientInfo?.isenabled === 'false'
               && selectedClientInfo?.connected === 'false')
             || !licenseFeature?.length
           }
            label="Deactivate"
            handleJsonClick={() => setShowJsonPayload('deactivate')}
          />
          {/*
          <Button
            variant="outlined"
            size="small"
            onClick={handleOpenUpdateLicense}
            startIcon={isLicenseUpdate && <CircularProgress size="1rem" />}
            disabled={
              (selectedClientInfo?.isenabled === 'true'
                && selectedClientInfo?.connected === 'false')
              || (selectedClientInfo?.isenabled === 'false'
                && selectedClientInfo?.connected === 'false')
              || !licenseFeature?.length
            }
          >
            Update
          </Button>
          */}
          <SdButtonGroup
            variant="contained"
            size="small"
            onClick={handleOpenUpdateLicense}
            startIcon={isLicenseUpdate && <CircularProgress size="1rem" />}
            disabled={
            (selectedClientInfo?.isenabled === 'true'
              && selectedClientInfo?.connected === 'false')
            || (selectedClientInfo?.isenabled === 'false'
              && selectedClientInfo?.connected === 'false')
            || !licenseFeature?.length
          }
            label="Update"
            handleJsonClick={() => setShowJsonPayload('update')}
          />
        </Box>
        <ConfirmationDialog
          title="Enter Activation Key"
          variant="warning"
          message="Please enter or paste the key provided by StorageDNA"
          multiLineMessage
          disabled={isError}
          onCancel={() => {
            handleCloseActivateLicense();
            setKey('');
          }}
          onConfirm={() => {
            handleActivateLicense();
          }}
          open={activateLicenseOpen}
          cancelText="Cancel"
          confirmText="Confirm"
          cancelBtnColor="primary"
          cancelVariant="text"
          confirmBtncolor="primary"
          confirmVariant="contained"
          extensionField={(
            <FormControl fullWidth variant="outlined" sx={{ mt: 2.5 }}>
              <SdInput
                error={key?.length && isError}
                variant="outlined"
                value={key}
                onChange={(e) => handleKey(e.target.value)}
                size="small"
                helperText={key?.length && isError ? 'Please enter valid key.' : ''}
              />
              {
                key?.length && isError ? (
                  <Box display="flex" justifyContent="space-evenly" mt={1.5}>
                    <Typography variant="subtitle1" color={darkDisabled.contrast}>Activation key should be:</Typography>
                    <Typography variant="subtitle1" color={darkDisabled.contrast}>XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX</Typography>
                  </Box>
                ) : ''
              }
            </FormControl>
          )}
        />
        <ConfirmationDialog
          message="Are you sure you want to Deactivate the License?"
          onCancel={handleCloseDeactivateLicense}
          onConfirm={handleDeactivateLicense}
          open={deactivateLicenseOpen}
          cancelText="No"
          confirmText="Yes"
          cancelBtnColor="error"
          cancelVariant="contained"
          confirmBtncolor="success"
          confirmVariant="contained"
          title="Warning"
          variant="warning"
        />
        <ConfirmationDialog
          message="Your License has been Deactivated."
          onCancel={handleCloseInfoDeactivateLicense}
          onConfirm={handleInfoDeactivateLicense}
          open={infoDeactivateLicenseOpen}
          cancelText=""
          confirmText="Ok"
          cancelBtnColor=""
          cancelVariant=""
          confirmBtncolor="primary"
          confirmVariant="contained"
          title="Info"
          variant="info"
        />
        <ConfirmationDialog
          message="Are you sure you want to update the licensing information?"
          onCancel={handleCloseUpdateLicense}
          onConfirm={handleUpdateLicense}
          open={updateLicenseOpen}
          cancelText="No"
          confirmText="Yes"
          cancelBtnColor="error"
          cancelVariant="contained"
          confirmBtncolor="success"
          confirmVariant="contained"
          title="Warning"
          variant="warning"
        />
        <ConfirmationDialog
          message="Your request to update license has be carried out successfully."
          onCancel={handleCloseInfoUpdateLicense}
          onConfirm={handleInfoUpdateLicense}
          open={infoUpdateLicenseOpen}
          cancelText=""
          confirmText="Ok"
          cancelBtnColor=""
          cancelVariant=""
          confirmBtncolor="primary"
          confirmVariant="contained"
          title="Info"
          variant="info"
        />

        {showJsonPyload?.length > 0 && (
        <SdShowJsonDialog
          open={showJsonPyload?.length > 0}
          handleClose={() => setShowJsonPayload('')}
          data={[
            ...(showJsonPyload === 'get' ? [{
              url: '/wildfly/client/license',
              queryParams: {
                clientMachine: selectedClientInfo?.clientguid
              },
              swaggerLink: '/wildfly/getWildflyClientLicense'
            }] : []),
            ...(showJsonPyload === 'update' ? [{
              url: '/wildfly/client/license/update',
              jsonData: {
                clientMachine: selectedClientInfo?.clientguid,
              },
              swaggerLink: '/wildfly/putWildflyClientLicenseUpdate'
            }] : []),
            ...(showJsonPyload === 'deactivate' ? [{
              url: '/wildfly/client/license/deactivate',
              jsonData: {
                clientMachine: selectedClientInfo?.clientguid,
              },
              swaggerLink: '/wildfly/postWildflyClientLicenseDeactivate'
            }] : []),
            ...(showJsonPyload === 'activate' ? [{
              url: '/wildfly/client/license/activate',
              jsonData: {
                clientMachine: selectedClientInfo?.clientguid,
                key: Object.values(key).map((item) => item)?.join('-'),
              },
              swaggerLink: '/wildfly/postWildflyClientLicenseActivate'
            }] : [])
          ]}
          handleToastOpen={handleToastOpen}
        />
        )}
      </Box>
    </>
  );
};
