/* eslint-disable no-nested-ternary */
import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  FormControlLabel,
  IconButton,
  MenuItem,
  Typography,
} from '@material-ui/core';
import { Select } from '@mui/material';
import { SdInput } from 'src/shared/components/sd-input';
import CloseIcon from '@mui/icons-material/Close';
import SdTimeField from 'src/components/sd-time-field';
import { projectApi } from 'src/api/project';
import { darkDisabled, darkError, darkText } from 'src/colors';
import DraggableBrowser from 'src/shared/utils/dragabbleBrowser';
import useToast from 'src/hooks/use-toast';
import moment from 'moment';

const TimeCombo = [
  { name: 'day', value: '0' },
  // { name: '15 mins', value: '15' },
  // { name: '30 mins', value: '30' },
  { name: '1 hr', value: '60' },
  { name: '2 hrs', value: '120' },
  { name: '3 hrs', value: '180' },
  { name: '4 hrs', value: '240' },
  { name: '6 hrs', value: '360' },
  { name: '8 hrs', value: '480' },
  { name: '12 hrs', value: '720' },
];

const getGMTFormattedTime = (timeStr) => {
  const localTime = moment(timeStr, 'HH:mm:ss');
  return localTime.utc().format('ddd, DD MMM YYYY HH:mm:ss [GMT]');
};

export const AutoVerify = (props: any) => {
  const { openAutoVerify, handleCloseVerify, clientGuid, deviceId } = props;
  const [autoVerifyData, setAutoVerifyData] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);
  const [verifyStatus, setVerifyStatus] = useState('');
  const [verifyEvery, setVerifyEvery] = useState('');
  const [selectDate, setSelectDate] = useState('00:00');
  const [isChecked, setIsChecked] = useState(false);
  const [tapeSerial, setTapeSerial] = useState('');
  const { Toast, handleOpen: handleToastOpen } = useToast();

  const TapeSerialValidation = '^([a-zA-Z0-9*]+,)*[a-zA-Z0-9*]+$';

  const getLoadAutoVerify = async () => {
    setIsLoading(true);
    try {
      const res = await projectApi.getLoadAutoVerify(clientGuid, deviceId);
      setAutoVerifyData(res?.result);
      setVerifyStatus(res?.success);
      setIsLoading(false);
      setIsChecked(res?.result?.filters?.length);
      setTapeSerial(res?.result?.filters);
      setSelectDate(res?.result?.time || '00:00');
      setVerifyEvery(`${res?.result?.interval}`);
    } catch (error) {
      console.log(error);
    }
  };

  const scheduleAutoVerify = async () => {
    const payload = {
      clientGuid,
      deviceId,
      customFilter: isChecked ? tapeSerial : '',
      autoVerify: true,
      intervalValue: `${verifyEvery}`,
      // scheduleValue: selectDate ? moment(selectDate).format('ddd, DD MMM YYYY HH:mm:ss [GMT]') : '',
      scheduleValue: selectDate && selectDate !== 'Invalid Date' ? getGMTFormattedTime(selectDate) : '',
    };

    try {
      const res = await projectApi?.scheduleAutoVerify(payload);
      handleToastOpen({
        status: res?.success !== '0',
        message: res?.message,
      });
      getLoadAutoVerify();
    } catch (error) {
      console.log(error);
    }
  };

  const unscheduleAutoVerify = async () => {
    const payload = {
      clientGuid,
      deviceId,
      autoVerify: false,
    };

    try {
      const res = await projectApi?.unscheduleAutoVerify(payload);
      handleToastOpen({
        status: res?.success !== '0',
        message: res?.message,
      });
      getLoadAutoVerify();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getLoadAutoVerify();
  }, []);

  const TimeInterval = TimeCombo.find((item) => item?.value === `${autoVerifyData?.interval}`);

  const time24 = selectDate ? moment(selectDate, ['hh:mm A', 'HH:mm:ss']).format('HH:mm:ss') : '00:00';

  return (
    <>
      <Toast />
      <Dialog
        open={openAutoVerify}
        onClose={handleCloseVerify}
        PaperComponent={DraggableBrowser}
        PaperProps={{ sx: { height: '600px', maxWidth: '900px', width: '900px' } }}
      >
        <Box id="draggableDialog" style={{ cursor: 'move', height: '30px' }}>
          <IconButton
            aria-label="close"
            onClick={handleCloseVerify}
            sx={{
              position: 'absolute',
              right: 0,
              top: 0,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
        <Box style={{ padding: '5px 32px 20px 32px' }}>
          <Typography
            sx={{
              fontWeight: '600',
              fontSize: '24px',
              lineHeight: '150%',
              marginLeft: '20px',
            }}
          >
            Automated Verification Settings
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ marginLeft: '20px', marginTop: '8px' }}
          >
            The automated verification can be setup to run once a day at the designated time. The
            automated verification will attempt to verify all full tapes that have not be verified
            yet. You can apply a filter to limit the scope of tapes being verified.. When scheduling
            the automatic verification to run enter the username and password for the client machine
            and click the Schedule or Unschedule button.
          </Typography>
        </Box>

        <DialogContent sx={{ marginLeft: '20px' }}>
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            marginTop="10px"
            sx={{
              border:
                isLoading || verifyStatus === '0'
                  ? `1px solid ${darkDisabled.contrast}`
                  : !autoVerifyData?.scheduled
                    ? `1px solid ${darkError.light}`
                    : `1px solid ${darkDisabled.contrast}`,
            }}
          >
            <Typography
              variant="body1"
              color={
                isLoading || verifyStatus === '0'
                  ? darkText.secondary
                  : !autoVerifyData?.scheduled
                    ? darkError.light
                    : darkText.secondary
              }
              margin="15px"
            >
              {isLoading || verifyStatus === '0'
                ? `Checking for any auto-verifications scheduled on device ${deviceId}.`
                : (!autoVerifyData?.scheduled
                  ? 'Auto-verification has not been scheduled.'
                  : `Auto-verification scheduled every ${
                    TimeInterval ? TimeInterval?.name : null
                  } ${verifyEvery === '0' ? `at ${autoVerifyData?.time}` : ''} on device ${deviceId}${autoVerifyData?.filters?.length > 0 ? ` with filter(s): ${autoVerifyData?.filters}` : ''}.`)}
            </Typography>
          </Box>

          <Box display="flex" alignItems="center" gap={2} width="100%" marginTop="40px">
            <Typography>Verify every:</Typography>
            <Select
              sx={{ width: '30%' }}
              value={verifyEvery}
              onChange={(e) => setVerifyEvery(e.target.value)}
            >
              {TimeCombo?.map((item) => (
                <MenuItem value={item?.value}>{item?.name}</MenuItem>
              ))}
            </Select>
            {verifyEvery === '0' && (
            <>
              <Typography>at</Typography>
              <Box width="calc(100% - 404px)">
                <SdTimeField
                  value={time24}
                  onChange={(e) => setSelectDate(e)}
                  minutesStep={15}
                  // error={false}
                />
              </Box>
            </>
            )}
          </Box>

          <Box sx={{ display: 'flex', gap: '8px', marginTop: '25px' }}>
            <FormControlLabel
              label="Enable Tape Serial Filter"
              control={(
                <Checkbox
                  data-testid="TapeSerial"
                  checked={isChecked}
                  onChange={(e) => setIsChecked(e.target.checked)}
                />
              )}
            />
          </Box>

          <Typography
            variant="body2"
            marginTop="6px"
            color={!isChecked ? darkDisabled.contrast : 'text.secondary'}
          >
            Enter the new filter. You can enter the exact name (Eg. AYX407) or use wildcards (*)
            (Eg. *AYX* or DNA*). If you intend to pass more filters, please separate them using a
            comma (,) and NO SPACE (Eg. AYX407,*DNA*).
          </Typography>
          <SdInput
            variant="outlined"
            width="100%"
            helperText={
              isChecked && tapeSerial?.length && !tapeSerial.match(TapeSerialValidation)
                ? 'Enter a valid tape serial'
                : ''
            }
            error={isChecked && tapeSerial?.length && !tapeSerial.match(TapeSerialValidation)}
            value={tapeSerial}
            onChange={(e) => {
              setTapeSerial(e.target.value.toUpperCase());
            }}
            sx={{ marginTop: '6px' }}
            disabled={!isChecked}
          />
        </DialogContent>

        <DialogActions>
          <Button
            variant="outlined"
            size="small"
            // disabled={autoVerifyData?.scheduled}
            onClick={() => scheduleAutoVerify()}
          >
            Schedule
          </Button>
          <Button
            variant="outlined"
            size="small"
            // disabled={!autoVerifyData?.scheduled}
            onClick={() => unscheduleAutoVerify()}
          >
            Unschedule
          </Button>
          <Button variant="outlined" size="small" onClick={handleCloseVerify}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
