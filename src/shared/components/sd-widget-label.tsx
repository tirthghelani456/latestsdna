import { FormControlLabelProps, FormControlLabel, Box } from '@material-ui/core';

export const SdWidgetLabel = (props: FormControlLabelProps) => {
  const { label, control, ...restProps } = props;

  return (
    <FormControlLabel
      sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '36px', ml: '0px', color: restProps.color }}
      control={<Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: '4px', color: restProps.color }}>{control}</Box>}
      label={label || ''}
      {...restProps}
    />
  );
};
