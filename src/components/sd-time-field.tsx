/* eslint-disable react/prop-types */
import React, { FC } from 'react';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { LocalizationProvider, renderTimeViewClock } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Box, Typography } from '@mui/material';
import dayjs, { Dayjs } from 'dayjs';

interface SdTimeFieldProps {
  value?: Date | string;
  onChange?: (newValue: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minutesStep?: number;
  error?: boolean;
  helperText?: any;
  label?: string
}

const SdTimeField: FC<SdTimeFieldProps> = (props) => {
  const { value = null, onChange,
    // placeholder = 'hh:mm (a|p)m',
    disabled, minutesStep, error, helperText, label } = props;

  const handleChange = (newValue: Dayjs | null) => {
    if (newValue) {
      onChange(newValue?.format('HH:mm:ss'));
    }
  };

  // Parse time with the format
  const parseTime = value ? dayjs(value, 'HH:mm:ss') : null;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box>
        {label && <Typography variant="subtitle2" sx={{ minWidth: '100px', fontWeight: '300', p: '0px 0px 6px 0px', lineHeight: 'normal' }} noWrap>{label}</Typography>}
        <TimePicker
          value={parseTime || null}
          onChange={handleChange}
          views={['hours', 'minutes']} // Ensure clock view for hours and minutes
          slotProps={{
            textField: {
              fullWidth: true,
              InputProps: {
                placeholder: !value ? 'hh:mm (a|p)m' : '', // Show placeholder if no value
                error,
                size: 'small',
              },
              inputProps: { readOnly: true },
              helperText,
              sx: {
                backgroundColor: '#1E212A',
                width: '100%',
                border: '1px solid rgba(80, 97, 118, 0.5)',
                boxShadow: '0px 1px 2px rgba(9, 30, 66, 0.08)',
                borderRadius: '6px',
              },
              FormHelperTextProps: { style: { color: '#F44336', whiteSpace: 'nowrap' } }
            },
            actionBar: {
              actions: [] // This removes the "OK" button
            }
          }}
          // ampm // Optional: 12-hour format
          viewRenderers={{
            hours: renderTimeViewClock,
            minutes: renderTimeViewClock,
            seconds: renderTimeViewClock,
          }} // Use clock view renderers
          disabled={disabled}
          minutesStep={minutesStep}
        />
      </Box>
    </LocalizationProvider>
  );
};

export default SdTimeField;
