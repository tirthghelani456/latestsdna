import { Box, Typography, TextField, OutlinedTextFieldProps } from '@material-ui/core';

interface ISdInputProps extends OutlinedTextFieldProps {
  label?: string | number | boolean,
  parentProps?: any,
  width?: string
}

export const SdInput = (props: ISdInputProps) => {
  const { label, children, variant = 'outlined', parentProps, width, ...restProps } = props;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'start', position: 'relative', width }} {...parentProps}>
      {label && <Typography variant="subtitle2" sx={{ minWidth: '100px', fontWeight: '300', p: '0px 0px 6px 0px', lineHeight: 'normal' }} noWrap>{label}</Typography>}
      <TextField
        autoFocus
        fullWidth
        variant={variant}
        {...restProps}
      >
        {children}
      </TextField>
    </Box>
  );
};
