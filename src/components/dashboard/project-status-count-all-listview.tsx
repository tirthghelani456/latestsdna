import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Box, Grid, styled, Typography } from '@material-ui/core';
import PropTypes from 'prop-types';

interface Data {
  status?: string;
}

interface ProjectStatusAllCountsProps {
  statusView?: string;
  data?: Data[];
  statsData?: object;
}

const FailureCards = styled('div')(
  () => ({
    display: 'flex',
    gap: '10px',
    marginTop: '10px'
  })
);

export const ProjectStatusCountAllListview: FC<ProjectStatusAllCountsProps> = (props) => {
  const { data } = props;

  const [header, setHeader] = useState({ warning: 0, failure: 0, success: 0 });

  useEffect(() => {
    let warning = 0;
    let failure = 0;
    let success = 0;
    if (data?.length) {
      data.forEach((row) => {
        if (row.status === 'WARNING') {
          warning++;
        } else if (row.status === 'SUCCESS') {
          success++;
        } else if (row.status === 'FAILED') {
          failure++;
        }
      });
    }
    setHeader({ warning, failure, success });
  }, [data]);

  const titleForStats = [
    { label: 'Total', value: data?.length || 0, color: 'info.main' },
    { label: 'Success', value: header.success || 0, color: 'success.main' },
    { label: 'Warning', value: header.warning || 0, color: 'warning.main' },
    { label: 'Failure', value: header.failure || 0, color: 'error.main' },
  ];

  const dataArray = titleForStats.map((box) => (
    <Grid item md={4} sm={4} xs={12} key={box.label}>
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
  ));

  return (
    <FailureCards>
      {dataArray}
    </FailureCards>
  );
};

ProjectStatusCountAllListview.propTypes = {
  data: PropTypes.array,
};
