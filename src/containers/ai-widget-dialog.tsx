/* eslint-disable react/prop-types */
import React from 'react';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Box, Dialog, DialogContent, DialogTitle, IconButton, Typography } from '@material-ui/core';
import { Resizable } from 're-resizable';
import DraggableBrowser from 'src/shared/utils/dragabbleBrowser';
import CloseIcon from '@mui/icons-material/Close';
// import { X as XIcon } from '../icons/x';

export const AiWidgetDialog = (props) => {
  const { open, handleClose, widgetData } = props;

  const getWidgetData = (data) => {
    const key = Object.keys(data)[0];
    const embedURL = data[key]?.embedURL;
    return embedURL;
  };
  return (
    <Dialog open={open} onClose={handleClose} PaperComponent={DraggableBrowser} PaperProps={{ style: { overflow: 'visible', backgroundColor: '#1E212A', border: '1px solid black' } }} hideBackdrop>
      <Resizable
        defaultSize={{ width: 900, height: 700, }}
        minWidth={500}
        minHeight={400}
        enable={{ top: false, right: false, bottom: false, left: false, topRight: true, bottomRight: true, bottomLeft: true, topLeft: true }}
        style={{ backgroundColor: 'white', borderRadius: 8, border: '2px solid #7B61FF', boxShadow: '0 0 10px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
      >
        <Box id="draggableDialog" style={{ cursor: 'move', height: '66px', backgroundColor: '#1E212A' }}>
          <IconButton
            aria-label="close"
            onClick={handleClose}
            sx={{ position: 'absolute', right: 0, top: 0, color: (theme) => theme.palette.grey[500] }}
          >
            <CloseIcon />
          </IconButton>
          <DialogTitle sx={{ alignItems: 'center', justifyContent: 'space-between', display: 'flex', cursor: 'move', backgroundColor: '#1E212A' }}>
            <Typography sx={{ cursor: 'default', fontSize: '24px', fontWeight: '600' }}>AI Widget</Typography>
            {/* <IconButton onClick={handleClose} size="small">
            <XIcon fontSize="small" sx={{ color: 'text.primary' }} />
            </IconButton> */}
          </DialogTitle>
        </Box>

        <DialogContent sx={{ flexGrow: 1, p: 0, height: '100%', overflow: 'hidden', backgroundColor: '#1E212A', pt: 1 }}>
          <iframe
            title="Box Embed"
            src={getWidgetData(widgetData)}
            width="100%"
            height="100%"
            frameBorder="0"
            allowFullScreen
          />
        </DialogContent>
      </Resizable>
    </Dialog>
  );
};
