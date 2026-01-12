import type { FC } from 'react';
import PropTypes from 'prop-types';
import {
  List, ListItem,
  Typography
} from '@material-ui/core';
import Chart from 'react-apexcharts';
import { useTheme } from '@emotion/react';
import { StatusBadge } from '../status-badge';

interface ProjectStatsGraphPiechartProps {
  stats: any;
}

const statuses = [
  { name: 'Success', color: '#27AB6E' },
  { name: 'Warning', color: '#FFB547' },
  { name: 'Failure', color: '#EC4C47' },
];

const getPieOptions = (theme) => ({
  title: {
    text: 'Run Summary',
    style: {
      fontWeight: 500,
      fontSize: '16px',
      fontFamily: 'Inter',
      lineHeight: '175%',
      color: '#FFFFFF'
    }
  },
  chart: {
    background: 'transparent',
    stacked: false,
    toolbar: {
      show: false
    },
    zoom: {
      enabled: false
    }
  },
  colors: statuses.map((status) => status.color),
  dataLabels: {
    enabled: false
  },
  grid: {
    padding: {
      left: 5,
      right: 45,
      top: 50
    }
  },
  labels: statuses.map((status) => status.name),
  legend: {
    show: false
  },
  stroke: {
    width: 0
  },
  theme: {
    mode: theme.palette.mode
  },
  tooltip: {
    theme: theme.palette.mode
  }
});

export const ProjectStatsGraphPiechart: FC<ProjectStatsGraphPiechartProps> = (props) => {
  // state
  const theme = useTheme();

  // props
  const { stats } = props;

  return (
    <div style={{ padding: '16px', display: 'flex', flexDirection: 'row' }}>
      <Chart
        options={getPieOptions(theme)}
        series={['success', 'warning', 'failed'].map((status) => stats._accumulated[status])}
        type="donut"
        height="210px"
        width="100%"
      />
      <List sx={{ mt: 10, ml: 3 }}>
        {statuses.map((status, index) => (
          <ListItem
            disableGutters
            divider={statuses.length > index + 1}
            key={status.name}
            sx={{ display: 'flex' }}
          >
            <StatusBadge
              color={status.color}
              sx={{ mr: 1 }}
            />
            <Typography
              color="textSecondary"
              variant="body2"
            >
              {status.name}
            </Typography>
          </ListItem>
        ))}
      </List>
    </div>
  );
};

ProjectStatsGraphPiechart.defaultProps = {
  stats: null,
};

ProjectStatsGraphPiechart.propTypes = {
  stats: PropTypes.any,
};
