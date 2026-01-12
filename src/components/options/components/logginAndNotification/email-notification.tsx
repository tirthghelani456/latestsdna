/* eslint-disable no-nested-ternary */
import React, { useState, useEffect } from 'react';
import { Box, FormControl, FormControlLabel, FormGroup, MenuItem, Select, styled, Switch, TextField, Typography } from '@material-ui/core';
import debounce from 'src/shared/utils/debounce';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);
const EmailNotification = ({ data, input, isNewChangesGet, setIsNewChangesGet, isSaveChangesClicked, getData }: any) => {
  const [isEmailNotification, setIsEmailNotification] = useState(data?.value === 'true');
  const [emailAddress, setEmailAddress] = useState(input?.input?.value);
  const [jobStatus, setJobStatus] = useState(input?.emailDropDown?.value === '0' ? '1' : input?.emailDropDown?.value);
  const [isError, setIsError] = useState(false);
  const isEmailValid = (value) => {
    let errors = true;
    if (value) {
      const split = value.split(',');
      if (split.length) {
        for (let i = 0; i < split.length; i++) {
          if (!split[i].match(/^(?=.*@)(?=.*\.).+$/)) {
            errors = true;
          } else {
            errors = false;
          }
        }
      } else if (!value.match(/^(?=.*@)(?=.*\.).+$/)) {
        errors = true;
      } else {
        errors = false;
      }
    }
    return errors;
  };
  const isSaveChangeDisableOrNot = !!(isEmailNotification ? !!(jobStatus && emailAddress && !isEmailValid(emailAddress)) : true);
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if ((input?.input?.value !== emailAddress) && !isEmailValid(emailAddress)) {
      handleChangeData(false);
    } else if ((isEmailNotification !== (data?.value === 'true')) && !isEmailValid(emailAddress)) {
      handleChangeData(false);
    } else if (jobStatus !== (input?.emailDropDown?.value === '0' ? '1' : input?.emailDropDown?.value) && !isEmailValid(emailAddress)) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isEmailNotification, emailAddress, jobStatus]);

  const emailValidation = (value) => {
    if (value) {
      const split = value.split(',');
      if (split.length) {
        for (let i = 0; i < split.length; i++) {
          debounce(() => {
            if (split[i].match(/^(?=.*@)(?=.*\.).+$/)) {
              setIsError(false);
            } else {
              setIsError(true);
            }
          }, 500);
        }
      } else {
        debounce(() => {
          if (value.match(/^(?=.*@)(?=.*\.).+$/)) {
            setIsError(false);
          } else {
            setIsError(true);
          }
        }, 500);
      }
    }
  };

  useEffect(() => {
    if (isSaveChangesClicked && emailAddress) {
      const optionData = {
        jobOptionEmailNotificationEnabled: `${isEmailNotification}`,
        jobOptionEmailNotificationAddresses: `${emailAddress}`,
        jobOptionEmailNotificationType: `${isEmailNotification ? jobStatus : '0'}`,
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);
  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">Email Notification</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Sends emails with job run summary to specified users</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success" data-testid="emailNotificationEnable" checked={isEmailNotification} onChange={(event) => {
              // setJobStatus(input?.emailDropDown?.value);
              if (!event.target.checked) {
                setJobStatus(input?.emailDropDown?.value === '0' ? '1' : input?.emailDropDown?.value);
              }
              setEmailAddress(input?.input?.value);
              setIsError(false);
              setIsEmailNotification(() => event.target.checked);
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will send emails on job runs</Typography>
        </Box>
        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
            <FormControlLabel
              label="Send email notification on: "
              labelPlacement="start"
              sx={{ ml: 0 }}
              control={(
                <FormControl sx={{ width: '220px', ml: '10px' }} disabled={!isEmailNotification}>
                  <Select
                    size="small" value={jobStatus} data-testid="sendEmailNotification" onChange={(e) => {
                      // if (e.target.value === 0) {
                      //   setIsEmailNotification(false);
                      // }
                      setJobStatus(e.target.value);
                    }}
                  >

                    <MenuItem disabled value="">Select job status</MenuItem>
                    {
                      input?.emailDropDown?.constraints.split(',').map((item, index) => (
                        <MenuItem value={`${index + 1}`} data-testid={item}>{item.trim()}</MenuItem>
                      ))
                    }

                  </Select>
                </FormControl>
              )}
            />
          </Box>
        </FormGroup>
        <Box sx={{ mt: '10px' }}>
          <FormControl fullWidth variant="outlined" disabled={!isEmailNotification}>
            <TextField
              error={isEmailNotification && (isError || !emailAddress)}
              helperText={isEmailNotification && (isError ? 'Please add valid email addresses' : emailAddress ? '' : 'Email is required')}
              variant="outlined"
              spellCheck={false}
              disabled={!isEmailNotification}
              size="small"
              value={emailAddress}
              data-testid="emailField"
              onChange={(e) => {
                emailValidation(e.target.value);
                setEmailAddress(e.target.value);
              }}
              placeholder="Enter emai​l ID​ separated with commas or semi-colons" id="email-id"
            />
          </FormControl>
        </Box>
      </Box>
    </SectionDiv>
  );
};

export default EmailNotification;
