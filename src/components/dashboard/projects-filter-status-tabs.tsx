/* eslint-disable @typescript-eslint/no-unused-vars */
import type { FC } from 'react';
import PropTypes from 'prop-types';
import { Box, Tab, Tabs } from '@material-ui/core';
import { useNavigate } from 'react-router-dom';

interface ProjectsFilterStatusTabsProps {
  disabled?: boolean;
  onStatusViewChange?: (newView: string) => void;
  statusView?: string;
}

const views = [
  {
    label: 'All',
    value: 'allJobs'
  },
  {
    label: 'Active',
    value: 'activeJobs'
  },
  {
    label: 'Failure',
    value: 'failure'
  },
  {
    label: 'Analysis',
    value: 'analysis'
  }
];

export const ProjectsFilterStatusTabs: FC<ProjectsFilterStatusTabsProps> = (props) => {
  const navigate = useNavigate();
  const {
    disabled,
    onStatusViewChange,
    statusView
  } = props;

  return (
    <>
      <Box>
        <Tabs
          onChange={(event, value) => {
            onStatusViewChange(value);
            if (value === 'allJobs') {
              localStorage.setItem('dashboardPage', 'all');
              navigate('/dashboard/home/all', { state: { locator: 'localNav' } });
            } else if (value === 'activeJobs') {
              localStorage.setItem('dashboardPage', 'active');
              navigate('/dashboard/home/active', { state: { locator: 'localNav' } });
            } else if (value === 'failure') {
              localStorage.setItem('dashboardPage', 'failure');
              navigate('/dashboard/home/failure', { state: { locator: 'localNav' } });
            } else if (value === 'analysis') {
              localStorage.setItem('dashboardPage', 'analysis');
              navigate('/dashboard/home/analysis', { state: { locator: 'localNav' } });
            }
          }}
          allowScrollButtonsMobile
          value={statusView}
          variant="scrollable"
        >
          {views.map((option) => (
            <Tab
              // disabled={disabled}
              key={option.label}
              label={option.label}
              value={option.value}
              style={{ marginRight: '16px' }}
            />
          ))}
        </Tabs>
      </Box>
    </>
  );
};

ProjectsFilterStatusTabs.defaultProps = {
  statusView: 'allJobs'
};

ProjectsFilterStatusTabs.propTypes = {
  disabled: PropTypes.bool,
  onStatusViewChange: PropTypes.func,
  statusView: PropTypes.string
};
