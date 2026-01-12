/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from 'react';
import type { FC } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@material-ui/core/styles';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

interface ProjectStatsGraphCountsProps {
  title: string;
  allData?: any[];
}

const bandwidthFormat = (bits: number) => {
  if (!bits && bits !== 0) {
    return 0;
  }
  let res = bits;
  // let unitIndex = 0;
  // while (unitIndex <= 2) {
  //   res /= 1024;
  //   ++unitIndex;
  // }

  res = bits / 1024 / 1024;
  const numFixed = +res.toFixed(2);
  const numDisplay = numFixed === 0 ? 0 : numFixed;
  return numDisplay;
};

const bandwidthYAxisTitle = (bits: number): string => {
  if (!bits && bits !== 0) {
    return '';
  }
  let res = bits;
  const units = ['bits', 'Kbits', 'Mbits', 'Gbits', 'Tbits'];
  let unitIndex = 0;
  while (unitIndex <= units.length - 1 && res >= 1024) {
    res /= 1024;
    ++unitIndex;
  }

  // const numFixed = Number(res)?.toFixed(2);
  // const numDisplay = numFixed === '0.00' ? '0' : numFixed;
  return `${units[unitIndex]}/s`;
};

const bandwidthFormat1 = (bits: number): string => {
  if (!bits && bits !== 0) {
    return '';
  }
  if (!bits) return '';

  let res = bits;
  const units = ['bits', 'Kbits', 'Mbits', 'Gbits', 'Tbits'];
  let unitIndex = 0;
  while (unitIndex <= units.length - 1 && res >= 1024) {
    res /= 1024;
    ++unitIndex;
  }

  const numFixed = Number(res)?.toFixed(2);
  const numDisplay = numFixed === '0.00' ? '0' : numFixed;
  return `${numDisplay} ${units[unitIndex]}/s`;
};

export const ProjectStatsActiveBarGraphs: FC<ProjectStatsGraphCountsProps> = (props) => {
  const theme = useTheme();
  const navigate = useNavigate();

  const {
    title, allData
  } = props;

  const [sortedStream, setSortedStream] = useState([]);
  const [sortedStreamValue, setSortedStreamValue] = useState([]);
  const [sortedBandwidth, setSortedBandwidth] = useState([]);
  const [sortedBandwidthValue, setSortedBandwidthValue] = useState([]);

  useEffect(() => {
    if (allData.length) {
      const top5sortedStreams = allData.sort((a, b) => b.numStreams - a.numStreams).slice(0, 5);
      setSortedStream(top5sortedStreams);
      const top5SortedStreamValue = top5sortedStreams.map((row) => row.numStreams);
      setSortedStreamValue(top5SortedStreamValue);

      const top5sortedBandwidth = allData.sort((a, b) => b.bandwidth - a.bandwidth).slice(0, 5);
      setSortedBandwidth(top5sortedBandwidth);
      const top5SortedBandwidthValue = top5sortedBandwidth.map((row) => row.bandwidth).map((ele) => bandwidthFormat(ele));
      setSortedBandwidthValue(top5SortedBandwidthValue);
    } else {
      setSortedStreamValue([]);
      setSortedBandwidthValue([]);
    }
  }, [allData]);

  useEffect(() => {
    const apiCall = setInterval(() => {
      if (allData.length) {
        const top5sortedStreams = allData.sort((a, b) => b.numStreams - a.numStreams).slice(0, 5);
        setSortedStream(top5sortedStreams);
        const top5SortedStreamValue = top5sortedStreams.map((row) => row.numStreams);
        setSortedStreamValue(top5SortedStreamValue);

        const top5sortedBandwidth = allData.sort((a, b) => b.bandwidth - a.bandwidth).slice(0, 5);
        setSortedBandwidth(top5sortedBandwidth);
        const top5SortedBandwidthValue = top5sortedBandwidth.map((row) => row.bandwidth).map((ele) => bandwidthFormat(ele));
        setSortedBandwidthValue(top5SortedBandwidthValue);
      } else {
        setSortedStreamValue([]);
        setSortedBandwidthValue([]);
      }
    }, 30000);

    return () => {
      clearInterval(apiCall);
    };
  }, [allData]);

  const barChartColour = (type) => {
    let chartColor;
    if (type === 'Top 5 Bandwidth') {
      chartColor = '#13B6AC';
    } else if (type === 'Top 5 Streams') {
      chartColor = '#8638AB';
    } else if (type === 'Top 5 Job Count') {
      chartColor = '#5664D2';
    }
    return chartColor;
  };

  const getChartOptions = () => ({
    title: {
      text: title,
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
          if (title === 'Top 5 Streams') {
            navigate(`/dashboard/projects/${sortedStream[config.dataPointIndex].jobGuid}/progress`);
          } else {
            navigate(`/dashboard/projects/${sortedBandwidth[config.dataPointIndex].jobGuid}/progress`);
          }
        }
      },
      align: 'left',
      background: 'transparent',
      toolbar: {
        show: false
      }
    },
    colors: Array(5).fill(barChartColour(title)),
    dataLabels: {
      // enabled: sortedBandwidthValue && sortedBandwidthValue?.length > 0 && title !== 'Top 5 Streams' && true,
      enabled: true,
      formatter: (val) => (val === 0 ? '' : `${(val)}`),
      offsetX: -6,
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
        barHeight: '20%',
        distributed: true,
        dataLabels: {
          position: 'top', // top, center, bottom
        },
      },

    },
    theme: {
      mode: theme.palette.mode
    },
    legend: {
      show: false,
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
      categories: title === 'Top 5 Streams' ? sortedStream.map((ele) => ele.jobName) : sortedBandwidth.map((ele) => ele.jobName),
      labels: {
        style: {
          colors: '#65676E',
          fontFamily: 'Inter'
        }
      },
      title: {
        // text: title === 'Top 5 Streams' ? 'Streams' : `Bandwidth ${bandwidthYAxisTitle(sortedBandwidthValue[0])}`,
        text: title === 'Top 5 Streams' ? 'Streams' : 'Bandwidth Mbits/s',

        style: {
          fontFamily: 'Inter',
          fontSize: '14px'
        }
      },
      max: Math.ceil((title === 'Top 5 Streams' ? sortedStreamValue[0] : sortedBandwidthValue[0]) / 10) * 10,
      tickAmount: 5, // number of ticks
    },
    yaxis: {
      labels: {
        style: {
          colors: '#65676E',
          fontFamily: 'Inter'
        },
      }
    }
  });

  return (
    <div style={{ padding: '16px 24px', height: '100%' }}>
      <Chart
        options={getChartOptions()}
        series={[{
          name: title === 'Top 5 Streams' ? 'Stream' : 'Bandwidth',
          data: title === 'Top 5 Streams' ? sortedStreamValue : sortedBandwidthValue
        }]}
        type="bar"
        width="100%"
        height="255px"
      />
    </div>
  );
};

ProjectStatsActiveBarGraphs.defaultProps = {
  title: 'Top 5 Bandwidth'
};

ProjectStatsActiveBarGraphs.propTypes = {
  title: PropTypes.string,
  allData: PropTypes.array,
};
