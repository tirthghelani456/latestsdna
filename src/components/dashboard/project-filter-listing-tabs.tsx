/* eslint-disable @typescript-eslint/no-unused-vars */
import { FC } from 'react';
import PropTypes from 'prop-types';
import { Box, Tab, Tabs } from '@material-ui/core';
import ListIcon from '@mui/icons-material/List';
import PieChartIcon from '@mui/icons-material/PieChart';
import { useLocation, useNavigate } from 'react-router-dom';

interface ProjectsFilterListingTabsProps {
  disabled: boolean;
  onListingViewChange: (newView: string) => void;
  listingView: string;
}

export const ProjectsFilterListingTabs: FC<ProjectsFilterListingTabsProps> = (props) => {
  const {
    disabled,
    onListingViewChange,
    listingView
  } = props;
  const navigate = useNavigate();
  const { state, pathname } : any = useLocation();
  const views = [
    {
      icon: <ListIcon style={{ backgroundColor: listingView === 'list' ? '#FFFFFF' : '', borderRadius: listingView === 'list' ? '6px' : '', padding: listingView === 'list' ? '2px' : '' }} />,
      value: 'list'
    },
    {
      icon: <PieChartIcon style={{ marginRight: '12px', backgroundColor: listingView === 'stats' ? '#FFFFFF' : '', borderRadius: listingView === 'stats' ? '6px' : '', padding: listingView === 'stats' ? '2px' : '' }} />,
      value: 'stats'
    }
  ];

  const setLocalValues = (viewType) => {
    if (pathname) {
      if (pathname.includes('probe')) localStorage.setItem('probeViewType', viewType);
      if (pathname.includes('duplication')) localStorage.setItem('duplicationViewType', viewType);
      if (pathname.includes('Storage')) localStorage.setItem('storageViewType', viewType);
      if (pathname.includes('all')) localStorage.setItem('allViewType', viewType);
      if (pathname.includes('active')) localStorage.setItem('activeViewType', viewType);
      if (pathname.includes('history')) localStorage.setItem('jobHistoryViewType', 'list');
    }
  };

  return (
    <>
      <Box>
        <Tabs
          TabIndicatorProps={{ style: { backgroundColor: '#1B1B23' } }}
          onChange={(event, value) => {
            onListingViewChange(value);
            setLocalValues(value);
            navigate(pathname, { state: { state: { ...state?.state, viewType: value } }, replace: true });
          }}
          allowScrollButtonsMobile
          value={listingView}
          variant="scrollable"
        >
          {views.map((option) => (
            <Tab
              // disabled={disabled}
              key={option.value}
              icon={option.icon}
              value={option.value}
            />
          ))}
        </Tabs>
      </Box>
    </>
  );
};

ProjectsFilterListingTabs.propTypes = {
  disabled: PropTypes.bool,
  onListingViewChange: PropTypes.func,
  listingView: PropTypes.string
};
