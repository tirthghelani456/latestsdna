import type { FC } from 'react';
import PropTypes from 'prop-types';
import { Box, Grid, styled, Typography } from '@material-ui/core';

interface ProjectStatusCountsProps {
  total: number,
  failed: number,
  success: number,
  warning: number,
}

const ProjectstatusCounts = styled('div')(
  () => ({
    display: 'flex',
    gap: '10px',
  })
);

export const ProjectStatusCounts: FC<ProjectStatusCountsProps> = (props) => {
  const { total, failed, success, warning } = props;

  const data = [
    { label: 'Total', value: total, color: 'info.main' },
    { label: 'Success', value: success, color: 'success.main' },
    { label: 'Warning', value: warning, color: 'warning.main' },
    { label: 'Failure', value: failed, color: 'error.main' },
  ];

  return (
    <ProjectstatusCounts>
      {data.map((box) => (
        <Grid item md={3} sm={6} xs={12} key={box.label}>
          <Box
            sx={{
              backgroundColor: '#000000',
              border: 'none',
              alignItems: 'center',
              borderRadius: 1,
              px: 3,
              py: 2,
              height: '98px'
            }}
          >
            <Typography
              color={box.color}
              variant="overline"
              fontSize={16}
            >
              {box.label}
            </Typography>
            <Typography
              color="textPrimary"
              variant="h6"
              fontSize={18}
            >
              {box.value}
            </Typography>
          </Box>
        </Grid>
      ))}
    </ProjectstatusCounts>
  );
};

ProjectStatusCounts.defaultProps = {
  total: 0,
  failed: 0,
  success: 0,
  warning: 0,
};

ProjectStatusCounts.propTypes = {
  total: PropTypes.number,
  failed: PropTypes.number,
  success: PropTypes.number,
  warning: PropTypes.number,
};
