import { useState, useEffect } from 'react';
import type { FC, ElementType } from 'react';
import { matchPath, useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';
import { Drawer, List } from '@material-ui/core';
import { DashboardNavbarMenuItem } from './dashboard-navbar-menu-item';
import { Clients as ClientsIcon } from '../icons/clients';
import { Home as HomeIcon } from '../icons/home';
import { SidebarUsers as UsersIcon } from '../icons/sidebar-users';
import { Reports as ReportsIcon } from '../icons/reports';
import { Groups as GroupsIcon } from '../icons/groups';
import { Settings as SettingsIcon } from '../icons/settings';

interface DashboardNavbarMenuProps {
  onClose: () => void;
  open: boolean;
}

interface Item {
  href?: string;
  external?: boolean;
  icon: ElementType;
  items?: Array<{ href: string; title: string; }>
  title: string;
}

const items: Item[] = [
  {
    icon: HomeIcon,
    title: 'Home',
    items: [
      {
        href: '/dashboard/home/create-job',
        title: 'Create Job'
      },
      {
        href: '/dashboard/home/all',
        title: 'All'
      },
      {
        href: '/dashboard/home/active',
        title: 'Active'
      },
      {
        href: '/dashboard/home/failure',
        title: 'Failure'
      },
      {
        href: '/dashboard/home/analysis',
        title: 'Analysis'
      },
    ]
  },
  {
    icon: ClientsIcon,
    title: 'Data Manager',
    items: [
      {
        href: '/dashboard/dataManager/general-info',
        title: 'General Info'
      },
      {
        href: '/dashboard/dataManager/license-info',
        title: 'License Info'
      },
    ]
  },
  {
    icon: UsersIcon,
    title: 'Users',
    items: [
    ]
  },
  {
    icon: GroupsIcon,
    title: 'Groups',
    items: [
    ]
  },
  {
    icon: ReportsIcon,
    title: 'Reports',
    href: '',
  },
  {
    icon: SettingsIcon,
    title: 'Settings',
    items: [
    ]
  },
];

export const DashboardNavbarMenu: FC<DashboardNavbarMenuProps> = (props) => {
  const { open, onClose } = props;
  const { pathname } = useLocation();
  const [openedItem, setOpenedItem] = useState<Item | null>(null);
  const [activeItem, setActiveItem] = useState<Item | null>(null);
  const [activeHref, setActiveHref] = useState('');

  const handleOpenItem = (item: Item): void => {
    if (openedItem === item) {
      setOpenedItem(null);
      return;
    }

    setOpenedItem(item);
  };

  useEffect(() => {
    items.forEach((item) => {
      if (item.items) {
        for (let index = 0; index < item.items.length; index++) {
          const active = matchPath({ path: item.items[index].href, end: true }, pathname);

          if (active) {
            setActiveItem(item);
            setActiveHref(item.items[index].href);
            setOpenedItem(item);
            break;
          }
        }
      } else {
        const active = !!matchPath({ path: item.href, end: true }, pathname);

        if (active) {
          setActiveItem(item);
          setOpenedItem(item);
        }
      }
    });
  }, [pathname]);

  return (
    <Drawer
      anchor="top"
      onClose={onClose}
      open={open}
      transitionDuration={0}
      ModalProps={{
        BackdropProps: {
          invisible: true
        }
      }}
      PaperProps={{
        sx: {
          backgroundColor: '#2B2F3C',
          color: '#B2B7C8',
          display: 'flex',
          flexDirection: 'column',
          top: 64,
          maxHeight: 'calc(100% - 64px)',
          width: '100vw'
        }
      }}
    >
      <List>
        {activeItem && (
          items.map((item) => (
            <DashboardNavbarMenuItem
              active={activeItem?.title === item.title}
              activeHref={activeHref}
              key={item.title}
              onClose={onClose}
              onOpenItem={() => handleOpenItem(item)}
              open={openedItem?.title === item.title}
              {...item}
            />
          ))
        )}
      </List>
    </Drawer>
  );
};

DashboardNavbarMenu.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func
};
