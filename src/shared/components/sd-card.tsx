import { Card, CardProps } from '@material-ui/core';
import { darkBackground } from 'src/colors';

interface ISdCardProps extends CardProps {
  children: React.ReactNode
}

export const SdCard = (props: ISdCardProps) => {
  const { children, ...restProps } = props;

  return (
    <Card
      variant="outlined"
      sx={{ display: 'flex', flexDirection: 'column', minHeight: '180px', backgroundColor: darkBackground.default, height: '100%' }}
      {...restProps}
    >
      {children}
    </Card>
  );
};
