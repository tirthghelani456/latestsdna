/* eslint-disable @typescript-eslint/no-unused-vars */
import type { FC } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@material-ui/core/styles';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

interface ProjectStatsGraphCountsProps {
  stats: any;
  status: string;
  maxVal: number;
}

const computeGraphData = (stats, status) => {
  const dataLen = 5; // we want the top 5

  const top = Object.keys(stats)
    .filter((key) => key !== '_accumulated')
    .map((proj) => ({ project: proj, value: stats[proj][status] + stats[proj].warning, topFailed: stats[proj][status], topWarning: stats[proj].warning }))
    .sort((a, b) => b.value - a.value)
    .slice(0, dataLen);

  const series = top.map((data) => data.topFailed);
  const seriesWarn = top.map((data) => data.topWarning);

  const categories = top.map((data) => (data.value === 0 ? '-' : data.project));

  if (categories.length < dataLen) {
    categories.push(...Array(dataLen - categories.length).fill('-'));
  }
  if (series.length < dataLen && seriesWarn.length < dataLen) {
    series.push(...Array(dataLen - series.length).fill(0));
    seriesWarn.push(...Array(dataLen - seriesWarn.length).fill(0));
  }

  return { categories, series, seriesWarn };
};

export const ProjectStatsGraphIssues: FC<ProjectStatsGraphCountsProps> = (props) => {
  const theme = useTheme();
  const navigate = useNavigate();

  const {
    stats, status, maxVal
  } = props;

  const graphData = computeGraphData(stats, status);

  const getChartOptions = (categories, text) => ({
    title: {
      text,
      style: {
        fontFamily: 'Inter',
        fontSize: '16px',
        fontWeight: 500,
        lineHeight: '175%',
      }
    },
    chart: {
      events: {
        dataPointSelection: (event, chartContext, config) => {
          navigate(`/dashboard/projects/${stats[categories[config.dataPointIndex]]?.jobGuid}/history`);
        }
      },
      align: 'left',
      background: 'transparent',
      toolbar: {
        show: false
      },
      stacked: true,
    },
    colors: ['#EC4C47', '#FFB547'],
    dataLabels: {
      enabled: false
    },
    grid: {
      borderColor: theme.palette.divider,
      xaxis: {
        lines: {
          show: true
        }
      },
      yaxis: {
        lines: {
          show: true
        }
      }
    },
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: '50%',
        distributed: false
      }
    },
    theme: {
      mode: theme.palette.mode
    },
    legend: {
      show: true,
      fontFamily: 'Inter'
    },
    xaxis: {
      axisBorder: {
        color: theme.palette.divider,
        show: true
      },
      axisTicks: {
        color: theme.palette.divider,
        show: true
      },
      categories,
      labels: {
        style: {
          colors: '#65676E',
          fontFamily: 'Inter'
        }
      },
      // max: maxX,
      tickAmount: 5, // number of ticks
    },
    yaxis: {
      labels: {
        style: {
          colors: 'silver',
          fontFamily: 'Inter',
          fontSize: '12px'
        },
      }
    }
  });

  return (
    <div style={{ padding: '16px' }}>
      <Chart
        // options={getChartOptions(graphData.categories, Math.ceil(maxVal / 10) * 10, 'Top 5 issues')}
        options={getChartOptions(graphData.categories, 'Top 5 issues')}
        series={[{ name: 'Failures', data: graphData.series }, { name: 'Warning', data: graphData.seriesWarn }]}
        type="bar"
        height="240px"
        width="100%"
      />
    </div>
  );
};

ProjectStatsGraphIssues.defaultProps = {
  stats: null,
  status: '',
  maxVal: 100,
};

ProjectStatsGraphIssues.propTypes = {
  stats: PropTypes.any,
  status: PropTypes.string,
  maxVal: PropTypes.number,
};
