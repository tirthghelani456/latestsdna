/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Button, Popover, Tooltip, Typography } from '@material-ui/core';
import React, { useState } from 'react';
import type { FC } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { ErrorIcon } from 'src/icons/errorIcon';
import { InfoIcon } from 'src/icons/infoIcon';
import { SuccessIcon } from 'src/icons/successIcon';
import { WarningIcon } from 'src/icons/warningIcon';
import { WarningPopover } from 'src/icons/warningPopover';
import { SuccessPopover } from 'src/icons/successPopover';
import { InfoPopover } from 'src/icons/infoPopover';
import { ErrorPopover } from 'src/icons/errorPopover';
import MessageIcon from '@mui/icons-material/Message';
import { AddFileSystemDialog } from './add-file-system-dialog';
import { AddEditObjectConfigDialog } from '../storage/object-config/add-edit-object-config-dialog';
import { AddEditFileSystemDialog } from '../storage/file-system/add-edit-file-system-dialog';

interface QuickStartCardProps {
  cardTitle?: string;
  data?: any;
  userRole?: string;
  statsData?: object;
  reloadData?: any;
  fileSystemFileNames?: any;
  objectStoreFileNames?: any;
  handleToastOpen?: (result: any) => void;
  handleToastClose?: () => void;
}

const colorSet = {
  error: '#EC4C47',
  info: '#1070CA',
  success: '#4CAF50',
  warning: '#D9822B'
};
const iconSet = {
  error: <ErrorIcon />,
  info: <InfoIcon />,
  success: <SuccessIcon />,
  warning: <WarningIcon />,
};

const popoverIconColor = {
  error: '#BD3D44',
  info: 'rgba(16, 112, 202, 1)',
  success: 'rgba(39, 171, 110, 1)',
  warning: 'rgba(255, 180, 0, 1)',
};

export const QuickStartCard: FC<QuickStartCardProps> = (props) => {
  const { data, userRole, reloadData, fileSystemFileNames, objectStoreFileNames, handleToastOpen, handleToastClose } = props;
  const { cardTitle, cardIcon, cardBackgroundColor, cardBorderColor, cardImage, msgType, msgTitle, msgText, disabled = false, component, } = data;
  const navigate = useNavigate();
  const [currComponent, setCurrComponent] = useState('');
  const [showMsg, setShowMsg] = useState(false);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const handlePopoverOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handlePopoverClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);

  const handleClose = () => {
    setCurrComponent('no component');
  };

  return (
    <Box display="flex" flexDirection="column" margin="7px" padding="0px" width="100%">
      <div
        style={{
          height: '290px',
          borderRadius: '5px',
          backgroundColor: cardBackgroundColor,
          border: `3px solid ${cardBorderColor}`,
          cursor: !disabled && (userRole.includes('normal') && cardTitle !== 'CREATE A WORKFLOW') ? 'not-allowed' : 'pointer',
        }}
        onClick={() => {
          setCurrComponent(component);
          if (component === 'CreateJobDialog') {
            localStorage.removeItem('workflowFilterSearch');
            localStorage.removeItem('selectedWorkflowTab');
          }
          if (component === 'formatTapes') {
            localStorage.setItem('navigatedFrom', 'quickStart');
          }
        }}
        onMouseMove={() => setShowMsg(true)}
        onMouseLeave={() => setShowMsg(false)}
      // sx={{ cursor: !disabled && (userRole.includes('normal') && cardTitle !== 'CREATE A WORKFLOW') ? 'not-allowed' : 'pointer', background: cardBackgroundColor }}
      >
        <Box margin="15px" display="flex" flexDirection="column" gap="25px">
          <Box display="flex" justifyContent="space-between" height="50px">
            <Box>
              <Typography width="125px" color={(disabled || (userRole.includes('normal') && cardTitle !== 'CREATE A WORKFLOW')) ? 'rgba(126, 127, 134, 0.85)' : 'white'}>{cardTitle}</Typography>
            </Box>
            <Box display="flex" justifyContent="flex-end">
              <div
                aria-owns={open ? 'mouse-over-popover' : undefined}
                aria-haspopup="true"
                onMouseEnter={handlePopoverOpen}
                onMouseLeave={handlePopoverClose}
              >
                <Box
                  marginRight="8px"
                >
                  {/* {popoverIconSet[msgType]} */}
                  {/* <WarningPopover viewBox="0 0 62 62" sx={{ width: '62px', height: '62px' }} /> */}
                  {iconSet[msgType]}

                  {/* <MessageIcon sx={{ width: '42px', height: '42px', fill: popoverIconColor[msgType] }} /> */}
                </Box>
              </div>
            </Box>
          </Box>

          <Box display="flex" justifyContent="space-between" alignItems="center" m="0" p="0">
            <Box m="0" p="0">
              {cardImage}
            </Box>
            <Box display="flex" height="100px" alignItems="flex-end" m="0" p="0">
              <Typography fontSize="15px" sx={{ color: disabled ? 'darkgray' : 'white' }}>
                {(userRole.includes('admin') || cardTitle === 'CREATE A WORKFLOW') && 'Proceed ->'}
              </Typography>
            </Box>
          </Box>
        </Box>

        {
          (showMsg && userRole.includes('normal') && cardTitle !== 'CREATE A WORKFLOW')
          && (
            <div>
              <Typography padding="5px" bgcolor="rgba(0,0,0,0.2)" color="lightpink" fontSize="13px" width="100%">
                {`You are not authorized to ${component === 'formatTapes' ? 'format tapes' : 'connect'}. Please contact your admin.`}
              </Typography>
            </div>
          )
        }
      </div>
      <Popover
        id="mouse-over-popover"
        sx={{
          pointerEvents: 'none',
        }}
        open={open}
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        onClose={handlePopoverClose}
        disableRestoreFocus
      >
        <Box
          borderRadius="5px" display="flex" padding="10px" height="110px" maxWidth="432px" width="100%"
          style={{
            background: `linear-gradient(0deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.9)),${colorSet[msgType]}`
          }}
        >
          <Box
            marginRight="8px"
          >
            {iconSet[msgType]}
          </Box>
          <Box color="black">
            <Typography variant="h6">
              {msgTitle}
            </Typography>
            <Typography fontSize="14px">
              {msgText}
            </Typography>
          </Box>
        </Box>
      </Popover>

      {
        currComponent === 'AddFileSystemDialog' && userRole.includes('admin')
        && <AddEditFileSystemDialog isOpen={currComponent === 'AddFileSystemDialog'} fileNames={fileSystemFileNames} handleClose={handleClose} reloadData={reloadData} parentComponent="welcomeScreen" handleToastOpen={handleToastOpen} isGuideOpen={isGuideOpen} setIsGuideOpen={setIsGuideOpen} handleToastClose={handleToastClose} />
      }
      {
        currComponent === 'AddObjectStoreDialog' && userRole.includes('admin')
        && <AddEditObjectConfigDialog isGuideOpen={isGuideOpen} setIsGuideOpen={setIsGuideOpen} isOpen={currComponent === 'AddObjectStoreDialog'} fileNames={objectStoreFileNames} handleClose={handleClose} reloadData={reloadData} parentComponent="welcomeScreen" handleToastOpen={handleToastOpen} handleToastClose={handleToastClose} />
      }
      {
        currComponent === 'formatTapes' && userRole.includes('admin')
        && navigate('/dashboard/storage/tape/tape-devices', { state: { from: 'quickStart' } })
      }
      {
        currComponent === 'CreateJobDialog'
        && navigate('/dashboard/projects/create')
      }

    </Box>
  );
};

QuickStartCard.propTypes = {
  data: PropTypes.array,
  userRole: PropTypes.string,
  reloadData: PropTypes.func,
  fileSystemFileNames: PropTypes.array,
  objectStoreFileNames: PropTypes.array,
  handleToastOpen: PropTypes.func,
  handleToastClose: PropTypes.func
};
