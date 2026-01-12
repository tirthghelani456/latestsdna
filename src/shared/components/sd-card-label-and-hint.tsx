import { Box, Typography, FormHelperText, Card } from '@material-ui/core';

interface ISdCardLabelAndHintProps {
  label?: string,
  helperText?: string,
  children: React.ReactNode
}

export const SdCardLabelAndHint = (props: ISdCardLabelAndHintProps) => {
  const { label, helperText, children } = props;

  return (
    <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'start' }}>
      { label && <Typography variant="subtitle2" sx={{ minWidth: '100px', fontWeight: '300', p: '0px 0px 6px 0px', lineHeight: 'normal' }} noWrap>{label}</Typography> }
      <Card variant="outlined" sx={{ width: '100%', p: '9.5px 12px' }}>
        {children}
      </Card>
      { helperText && <FormHelperText>{helperText}</FormHelperText> }
    </Box>
  );
};
