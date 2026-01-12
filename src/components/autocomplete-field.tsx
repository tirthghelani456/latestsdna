import type { FC } from 'react';
import PropTypes from 'prop-types';
import { Autocomplete, Box, CircularProgress, FormHelperText, TextField, Typography } from '@material-ui/core';
import type { AutocompleteProps } from '@material-ui/core';
import { darkPrimary, darkSecondary } from 'src/colors';
// import { alpha } from '@material-ui/core/styles';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';

interface AutocompleteFieldProps extends Omit<AutocompleteProps<string, true, false, false>, 'renderInput'> {
  error?: boolean;
  helperText?: any;
  label?: string;
  options: any;
  placeholder?: string;
  isLoading?:boolean
  value?: any;
  [key: string]: any;
}

export const AutocompleteField: FC<AutocompleteFieldProps> = (props) => {
  const { error, helperText, label, options, placeholder, isLoading, value, ...other } = props;

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'start', position: 'relative' }}>
        { label && <Typography variant="subtitle2" sx={{ minWidth: '100px', fontWeight: '300', p: '0px 0px 6px 0px', lineHeight: 'normal' }} noWrap>{label}</Typography> }
        <Autocomplete
          options={options}
          loading={isLoading}
          value={value}
          sx={{
            '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
              padding: '0px 8px 0px !important'
            },
            '& .MuiAutocomplete-endAdornment': {
              fill: darkSecondary.main
            },
            width: '100%'
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              error={error}
              placeholder={placeholder}
              sx={{
                '& .MuiFilledInput-root': {
                  backgroundColor: 'background.paper',
                  borderWidth: 1,
                  borderStyle: 'solid',
                  borderColor: 'neutral.300',
                  borderRadius: 1,
                  boxShadow: '0px 1px 2px 0px rgba(9, 30, 66, 0.08)',
                  '&.MuiAutocomplete-inputRoot': {
                    p: 0
                  },
                  transition: (theme) => theme.transitions.create([
                    'border-color',
                    'box-shadow'
                  ]),
                  '& .MuiOutlinedInput-root.Mui-error .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#f44336', // Red, MUI's default error color
                  },
                  '& .MuiFormHelperText-root.Mui-error': {
                    color: '#f44336', // Red, MUI's default error color for helper text
                  },
                  '& .MuiFilledInput-input': {
                    fontSize: 14,
                    height: 'unset',
                    lineHeight: 1.6,
                    px: 1,
                    py: 0.75
                  },
                  ':not(.MuiInputBase-adornedStart)': {
                    p: 0
                  }
                }
              }}
              InputProps={{
                ...params.InputProps,
                disableUnderline: true,
                endAdornment: (
                  <>
                    {isLoading ? <CircularProgress sx={{ color: darkPrimary?.main }} size={20} /> : params?.InputProps?.endAdornment}
                  </>
                ),
              }}
            />
          )}
          popupIcon={<ArrowDropDownIcon sx={{ color: darkSecondary.main }} />}
          ListboxProps={
            {
              style: {
                maxHeight: '350px',
              }
            }
          }
          ChipProps={{ variant: 'outlined' }}
          {...other}
        />
        { helperText && <FormHelperText error={error}>{helperText}</FormHelperText> }
      </Box>
    </>
  );
};

AutocompleteField.propTypes = {
  error: PropTypes.bool,
  helperText: PropTypes.string,
  label: PropTypes.string,
  options: PropTypes.arrayOf(PropTypes.string).isRequired,
  placeholder: PropTypes.string,
  isLoading: PropTypes.bool,
  value: PropTypes.string
};
