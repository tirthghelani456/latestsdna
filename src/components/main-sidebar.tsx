import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
  Box,
  Button,
  Collapse,
  Drawer,
  IconButton,
  List,
  ListSubheader,
  Typography
} from '@material-ui/core';
import { DeviasChevronDown as ChevronDownIcon } from '../icons/devias-chevron-down';
import { DeviasChevronRight as ChevronRightIcon } from '../icons/devias-chevron-right';
import { X as XICon } from '../icons/x';
import { lightNeutral } from '../colors';
import { MainSidebarLink } from './main-sidebar-link';

interface Section {
  title: string;
  items: Array<{ title: string, href: string }>
}

interface MainSidebarSectionProps {
  section: Section;
}

interface MainSidebarProps {
  open: boolean;
  onClose: () => void;
}

const sections = [

  {
    title: 'Home',
    items: [
      {
        title: 'Create Job',
        href: '/dashboard/home/create-job'
      },
      {
        title: 'All',
        href: '/dashboard/home/all'
      },
      {
        title: 'Active',
        href: '/dashboard/home/active'
      },
      {
        title: 'Failure',
        href: '/dashboard/home/failure'
      },
      {
        href: '/dashboard/home/analysis',
        title: 'Analysis'
      }
    ]
  },
  {
    title: 'Data Manager',
    items: [
      {
        title: 'General Info',
        href: '/dashboard/dataManager/general-info'
      },
      {
        title: 'License Info',
        href: '/dashboard/dataManager/license-info'
      },
    ]
  },
  {
    title: 'Users',
    items: [
    ]
  },
  {
    title: 'Groups',
    items: [
    ]
  },
  {
    title: 'Reports',
    items: [
    ]
  },
  {
    title: 'Settings',
    items: [
    ]
  },
];

const MainSidebarSection: FC<MainSidebarSectionProps> = (props) => {
  const { section } = props;
  const [open, setOpen] = useState(false);

  const handleClick = () => {
    setOpen(!open);
  };

  return (
    <>
      <li>
        <Button
          variant="text"
          fullWidth
          sx={{ width: '200px' }}
          onClick={handleClick}
        >
          {section.title}
          {open ? <ChevronDownIcon /> : <ChevronRightIcon />}
        </Button>
      </li>
      <Collapse
        in={open}
        timeout="auto"
        unmountOnExit
      >
        <List
          disablePadding
          sx={{ color: 'neutral.500' }}
        >
          {section.items.map((item) => (
            <MainSidebarLink
              key={item.title}
              label={item.title}
              sx={{ pl: 3 }}
              component={RouterLink}
              to={item.href}
            />
          ))}
        </List>
      </Collapse>
    </>
  );
};

MainSidebarSection.propTypes = {
  // @ts-ignore
  section: PropTypes.object.isRequired
};

export const MainSidebar: FC<MainSidebarProps> = (props) => {
  const { onClose, open } = props;
  const location = useLocation();

  useEffect(() => {
    if (open && onClose) {
      onClose();
    }
  }, [location.pathname]);

  return (
    <Drawer
      anchor="right"
      onClose={onClose}
      open={open}
      variant="temporary"
      PaperProps={{
        sx: {
          backgroundColor: lightNeutral[900],
          color: 'primary.contrastText',
          width: 269
        }
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          pt: 2,
          px: 3
        }}
      >
        <IconButton
          onClick={onClose}
          sx={{ color: '#ffffff' }}
        >
          <XICon />
        </IconButton>
      </Box>
      <Box
        sx={{
          alignItems: 'flex-start',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          p: 2
        }}
      >
        <List sx={{ width: '100%' }}>
          <MainSidebarLink
            component={RouterLink}
            to="/dashboard"
            label="Live Demo"
          />
          <MainSidebarLink
            component={RouterLink}
            to="/docs"
            label="Docs"
          />
          <List
            subheader={(
              <ListSubheader
                disableGutters
                disableSticky
              >
                <Typography
                  color="textSecondary"
                  variant="overline"
                  sx={{ pl: 1 }}
                >
                  Pages
                </Typography>
              </ListSubheader>
            )}
            sx={{ width: '100%' }}
          >
            {sections.map((section) => (
              <MainSidebarSection
                section={section}
                key={section.title}
              />
            ))}
          </List>
        </List>
      </Box>
    </Drawer>
  );
};

MainSidebar.propTypes = {
  onClose: PropTypes.func,
  open: PropTypes.bool
};
