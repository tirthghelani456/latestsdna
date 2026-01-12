import { Grid2Props } from '@mui/material';
import Grid2 from '@mui/material/Unstable_Grid2';
import { darkBackground } from 'src/colors';

interface ISdBorderGrid2Props extends Grid2Props {
  children: React.ReactNode
}

export const SdBorderGrid2 = (props: ISdBorderGrid2Props) => {
  const { children, ...restProps } = props;

  return (
    <Grid2
      container
      sx={{
        backgroundColor: darkBackground.default,
        borderTop: '1px solid',
        borderLeft: '1px solid',
        borderBottom: '1px solid',
        borderColor: 'divider',
        borderRadius: '8px',
        overflow: 'auto',
        '& > div': {
          borderRight: '1px solid',
          borderBottom: '1px solid',
          borderColor: 'divider',
          '&:last-child': {
            borderBottom: '---',
          },
        },
      }}
      {...restProps}
    >
      {children}
    </Grid2>
  );
};
