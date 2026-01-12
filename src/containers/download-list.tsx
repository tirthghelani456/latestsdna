/* eslint-disable @typescript-eslint/no-unused-vars */
import { FC, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Button, IconButton, Menu, MenuItem, Tooltip } from '@material-ui/core';
import type { ButtonProps } from '@material-ui/core';
import { GetJsonIcon } from 'src/icons/get-json';
import { darkPrimary } from 'src/colors';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import useToast from 'src/hooks/use-toast';
import { usePopover } from '../hooks/use-popover';
import { ChevronDown as ChevronDownIcon } from '../icons/chevron-down';

interface DownloadListProps extends ButtonProps {
  onArchive: () => void;
  onDelete: () => void;
  jobRunLogsDetail: Object;
}

const getLabel = (key) => {
  switch (key) {
    case 'transferred':
      return 'Success';
    case 'issues':
      return 'Issues';
    case 'probe':
      return 'Probe';
    case 'duplicates':
      return 'Duplicate Analysis';
    case 'storage':
      return 'Storage Analysis';
    case 'detailed':
      return 'Detailed Log';
    case 'deleted':
      return 'Deleted';
    case 'clientlog':
      return 'Client Log';
    case 'sourceverify':
      return 'Source Verification';
    case 'illegal':
      return 'Illegal Chars';
    case 'scanning':
      return 'Dry run';
    case 'properties':
      return 'Properties';
    case 'ailink':
      return 'AI.Link';
    default:
      return key;
  }
};

export const DownloadList: FC<DownloadListProps> = (props) => {
  const { jobRunLogsDetail } = props;
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [anchorRef, open, handleOpen, handleClose] = usePopover();
  const [downloadFileJsonPyload, setDownloadFileJsonPayload] = useState('');
  const [menuList, setMenuList] = useState([]);

  useEffect(() => {
    if (jobRunLogsDetail && Object.keys(jobRunLogsDetail).length) {
      const data = Object.keys(jobRunLogsDetail)?.map((e) => ({ ...jobRunLogsDetail[e], url: jobRunLogsDetail[e]?.downloadURL, item: e, label: getLabel(e) }))?.filter((e) => e?.success);
      setMenuList(data);
    } else {
      setMenuList([]);
    }
  }, [jobRunLogsDetail]);

  const handleDownloadFile = (url) => {
    const fileExt = url.slice(-3);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${window.location.origin}${url}`);
    xhr.setRequestHeader('X-Server-Select', 'wildfly');
    xhr.responseType = 'blob';
    const formData = new FormData(this);
    xhr.send(formData);

    // eslint-disable-next-line func-names
    xhr.onload = function () {
      if (xhr.status === 200) {
        const link = document.createElement('a');
        const file = new Blob([xhr.response], { type: fileExt === 'zip' ? 'application/zip' : 'text/json' });
        link.href = URL.createObjectURL(file);
        // link.href = URL.createObjectURL(file);
        link.download = `Job History File ${new Date().toLocaleString()}.${fileExt}`;
        link.click();
        URL.revokeObjectURL(link.href);
      }
    };
  };
  return (
    <>
      <Toast />
      <Button
        // size="small"
        endIcon={<ChevronDownIcon />}
        onClick={handleOpen}
        ref={anchorRef}
        sx={{ minWidth: 156 }}
      >
        Download List
      </Button>
      <Menu
        anchorEl={anchorRef.current}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        open={open}
        onClose={handleClose}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
      >
        { !menuList?.length && (
          <MenuItem
            disabled
            sx={{ minWidth: 156 }}
          >
            Not Available
          </MenuItem>
        )}

        {
            menuList.map((menu) => (
              <MenuItem
                key={menu?.item}
                onClick={() => { handleDownloadFile(menu?.url); }}
                sx={{ minWidth: 156, justifyContent: 'space-between', gap: '10px' }}
              >
                {menu?.label}
                <Tooltip title="Show JSON">
                  <IconButton size="small" onClick={(event) => { event.stopPropagation(); setDownloadFileJsonPayload(menu?.url); }}>
                    <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
                  </IconButton>
                </Tooltip>
              </MenuItem>
            ))
          }
      </Menu>
      {!!downloadFileJsonPyload?.length && (
      <SdShowJsonDialog
        open={downloadFileJsonPyload?.length > 0}
        handleClose={() => setDownloadFileJsonPayload('')}
        handleToastOpen={handleToastOpen}
        data={[
          {
            url: downloadFileJsonPyload,
          }
        ]}
      />
      )}
    </>
  );
};

DownloadList.propTypes = {
  jobRunLogsDetail: PropTypes.object
};
