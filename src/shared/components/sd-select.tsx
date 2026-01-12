import { Box, Typography, Select, SelectProps, FormHelperText, MenuItem, Tooltip } from '@material-ui/core';
import { ArrowDropDown } from '@material-ui/icons';
import { CircularProgress } from '@mui/material';

interface ISdSelectProps extends SelectProps {
  label?: string | number | boolean,
  helperText?: React.ReactNode,
  isLoading?: boolean,
  width? : string
}

export const SdSelect = (props: ISdSelectProps) => {
  const { label, helperText, isLoading = false, children, width, ...restProps } = props;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'start', position: 'relative', width }}>
      { label && <Typography variant="subtitle2" sx={{ minWidth: '100px', fontWeight: '300', p: '0px 0px 6px 0px', lineHeight: 'normal' }} noWrap>{label}</Typography> }

      <Tooltip title={isLoading ? `Please wait ${label?.toString()?.toLowerCase()} options is loading.` : ''} arrow>
        <Select
          fullWidth
          displayEmpty
          disabled={isLoading}
          IconComponent={(iconProps) => (
            isLoading ? (
              <CircularProgress
                size={20}
                color="primary"
                {...iconProps}
              />
            ) : (
              <ArrowDropDown {...iconProps} />
            )
          )}
          {...restProps}
        >
          {
            restProps?.placeholder && (
              <MenuItem disabled value="">
                <Typography variant="subtitle2" color="white" sx={{ fontWeight: '300', opacity: 0.5 }}>{restProps?.placeholder}</Typography>
              </MenuItem>
            )
          }
          {children}
        </Select>
      </Tooltip>

      { helperText && <FormHelperText sx={{ whiteSpace: 'nowrap' }} error={restProps?.error}>{helperText}</FormHelperText> }
    </Box>
  );
};
