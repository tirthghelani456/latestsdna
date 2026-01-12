import type { FC } from 'react';
import PropTypes from 'prop-types';
import { TextField } from '@material-ui/core';
import { alpha } from '@material-ui/core/styles';
import DatePicker from '@material-ui/lab/DatePicker';
import type { DatePickerProps } from '@material-ui/lab/DatePicker';

interface DateFieldProps extends Omit<DatePickerProps<Date>, 'renderInput'> {
  error?: boolean;
  fullWidth: boolean;
  helperText?: any;
  label?: string;
  onChange: (date: Date) => void;
  placeholder?: string;
  value: Date | string | null;
  name?: string;
  isColorChange?: string;
  format?: string
}

export const DateField: FC<DateFieldProps> = (props) => {
  const {
    error,
    fullWidth,
    helperText,
    label,
    onChange,
    placeholder,
    value,
    name,
    isColorChange = 'background.paper',
    format = 'yyyy/MM/dd',
    ...other
  } = props;

  return (
    <DatePicker
      inputFormat={format}
      onChange={onChange}
      renderInput={({ InputProps, ...rest }) => (
        <TextField
          {...rest}
          name={name}
          onKeyDown={(e) => {
            e.preventDefault();
          }}
          error={error}
          fullWidth={fullWidth}
          helperText={helperText}
          label={label}
          placeholder={placeholder}
          sx={{
            '& .MuiFilledInput-root': {
              backgroundColor: isColorChange,
              borderWidth: 1,
              borderStyle: 'solid',
              borderColor: error ? '#F44336' : 'neutral.300',
              borderRadius: 1,
              boxShadow: '0px 1px 2px 0px rgba(9, 30, 66, 0.08)',
              px: 1.5,
              py: 0.75,
              transition: (theme) => theme.transitions.create([
                'border-color',
                'box-shadow'
              ]),
              '&:hover': {
                backgroundColor: isColorChange
              },
              '&.Mui-focused': {
                backgroundColor: isColorChange,
                boxShadow: (theme) => `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 0.2rem`
              },
              '& .MuiFilledInput-input': {
                fontSize: 14,
                height: 'unset',
                lineHeight: 1.6,
                p: 0
              },
              '& .MuiOutlinedInput-notchedOutline': {
                border: '#7B61FF'
              },
              '&.Mui-disabled': {
                backgroundColor: 'action.disabledBackground',
                boxShadow: 'none',
                borderColor: alpha('#D6DBE1', 0.5)
              }
            }
          }}
          variant="filled"
          InputProps={{
            disableUnderline: true,
            ...InputProps
          }}
          InputLabelProps={{
            shrink: true,
            sx: {
              color: 'text.primary',
              fontSize: 14,
              fontWeight: 500,
              mb: 0.5,
              position: 'relative',
              transform: 'none'
            }
          }}
        />
      )}
      value={value}
      {...other}
    />
  );
};

DateField.propTypes = {
  error: PropTypes.bool,
  fullWidth: PropTypes.bool,
  helperText: PropTypes.string,
  label: PropTypes.string,
  name: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  value: PropTypes.instanceOf(Date),
  isColorChange: PropTypes.string,
  format: PropTypes.string
};
