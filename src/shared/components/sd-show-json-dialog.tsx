/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import { Box, Button, Dialog, DialogActions, DialogContent, Divider, IconButton, Typography } from '@material-ui/core';
import { ContentCopy, OpenInBrowser } from '@material-ui/icons';

export const SdShowJsonDialog = (props) => {
  const {
    open,
    handleClose,
    data = [], // Array of { urlHeader, url, jsonHeader, jsonData }
    handleToastOpen
  } = props;
  const baseUrl = `${window.location.protocol}//${window.location.host}`;
  const link = 'https://app.swaggerhub.com/apis/bigscal-11d/storage-dna_with_all_example/2.0.0#';

  const copyContentToClipboard = async (json, isUrl = false) => {
    const content = isUrl ? json : JSON.stringify(json, null, 2);
    try {
      await navigator.clipboard.writeText(content);
      handleToastOpen({
        status: true,
        message: 'Copied',
      });
    } catch (err) {
      console.error('Failed to copy: ', err);
      handleToastOpen({
        status: false,
        message: 'Failed to copy',
      });
    }
  };

  const renderHeaderAndJson = (item, i) => (
    <Box key={item?.url} sx={{ mb: '16px' }}>
      {/* URL Section */}
      <Typography variant="h5" sx={{ mb: '8px' }}>{item?.urlHeader || 'Submission URL'}</Typography>
      <Box
        sx={{
          border: '1px solid #65676E',
          borderRadius: '6px',
          backgroundColor: '#1e212a',
          position: 'relative',
        }}
      >
        <Box sx={{ padding: '24px 16px', overflow: 'auto', mr: '44px' }}>
          <Typography variant="body2" sx={{ textWrap: 'nowrap', width: '100%' }}>{`${baseUrl}${item?.url}`}</Typography>
        </Box>
        <IconButton
          sx={{ backgroundColor: '#1e212a', right: '4px', top: '4px', position: 'absolute' }}
          onClick={() => copyContentToClipboard(`${baseUrl}${item?.url}`, true)}
        >
          <ContentCopy />
        </IconButton>
      </Box>

      {/* JSON Section */}
      {item?.jsonData && (
      <>
        <Typography variant="h5" sx={{ mb: '8px', mt: '20px' }}>{item?.jsonHeader || 'Requested API Payload'}</Typography>
        <Box
          sx={{
            border: '1px solid #65676E',
            borderRadius: '6px',
            backgroundColor: '#1e212a',
            position: 'relative', // Relative to position the IconButton
            maxHeight: '410px',
          }}
        >
          <Box sx={{ padding: '24px', maxHeight: '400px', overflow: 'auto' }}>
            <Typography variant="body2" component="pre">
              {JSON.stringify(item?.jsonData, null, 2)}
            </Typography>
          </Box>
          <IconButton
            sx={{
              backgroundColor: '#1e212a',
              right: '6px',
              top: '6px',
              zIndex: 1,
              position: 'absolute',
            }}
            onClick={() => copyContentToClipboard(item?.jsonData, false)}
          >
            <ContentCopy />
          </IconButton>
        </Box>
      </>
      )}

      {/* queryParams Section */}
      {item?.queryParams && (
      <>
        <Typography variant="h5" sx={{ mb: '8px', mt: '20px' }}>{item?.queryParamHeader || 'Requested API Query Params'}</Typography>
        <Box
          sx={{
            border: '1px solid #65676E',
            borderRadius: '6px',
            backgroundColor: '#1e212a',
            position: 'relative', // Relative to position the IconButton
            maxHeight: '410px',
          }}
        >
          <Box sx={{ padding: '24px', maxHeight: '400px', overflow: 'auto' }}>
            <Typography variant="body2" component="pre">
              {JSON.stringify(item?.queryParams, null, 2)}
            </Typography>
          </Box>
          <IconButton
            sx={{
              backgroundColor: '#1e212a',
              right: '6px',
              top: '6px',
              zIndex: 1,
              position: 'absolute',
            }}
            onClick={() => copyContentToClipboard(item?.queryParams, false)}
          >
            <ContentCopy />
          </IconButton>
        </Box>
      </>
      )}

      {/* Response Section */}
      {(Array.isArray(item?.response) ? item?.response?.length > 0 : Object.keys(item?.response || {})?.length > 0) && (
      <>
        <Typography variant="h5" sx={{ mb: '8px', mt: '20px' }}>{item?.jsonHeader || 'Requested API Response'}</Typography>
        <Box
          sx={{
            border: '1px solid #65676E',
            borderRadius: '6px',
            backgroundColor: '#1e212a',
            position: 'relative', // Relative to position the IconButton
            maxHeight: '410px',
          }}
        >
          <Box sx={{ padding: '24px', maxHeight: '400px', overflow: 'auto' }}>
            <Typography variant="body2" component="pre">
              {JSON.stringify(item?.response, null, 2)}
            </Typography>
          </Box>
          <IconButton
            sx={{
              backgroundColor: '#1e212a',
              right: '6px',
              top: '6px',
              zIndex: 1,
              position: 'absolute',
            }}
            onClick={() => copyContentToClipboard(item?.response, false)}
          >
            <ContentCopy />
          </IconButton>
        </Box>
      </>
      )}

      {/* swaggerLink Section */}
      {/* {item?.swaggerLink && (
      <>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h5" sx={{ mb: '8px', mt: '20px' }}>Swagger URL</Typography>
          <IconButton
            sx={{ pb: 0 }}
            onClick={() => window.open(`${link}${item?.swaggerLink}`, '_blank')}
          >
            <OpenInBrowser />
          </IconButton>
        </Box>
        <Box
          sx={{
            border: '1px solid #65676E',
            borderRadius: '6px',
            backgroundColor: '#1e212a',
            position: 'relative',
          }}
        >
          <Box sx={{ padding: '24px 16px', overflow: 'auto', mr: '44px' }}>
            <Typography variant="body2" sx={{ textWrap: 'nowrap', width: '100%' }}>{`${link}${item?.swaggerLink}`}</Typography>
          </Box>
          <IconButton
            sx={{ backgroundColor: '#1e212a', right: '4px', top: '4px', position: 'absolute' }}
            onClick={() => copyContentToClipboard(`${link}${item?.swaggerLink}`, true)}
          >
            <ContentCopy />
          </IconButton>
        </Box>
      </>
      )} */}

      {data?.length > 1 && i !== data?.length - 1 && (
        <Divider sx={{ mt: '24px', borderColor: '#65676E' }} />
      )}
    </Box>
  );

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      PaperProps={{ sx: { maxWidth: '750px', width: '750px', maxHeight: '840px' } }}
    >
      <DialogContent
        style={{
          padding: '32px 32px 8px 32px',
          display: 'flex',
          flexDirection: 'column',
          // gap: '24px',
        }}
      >
        {data?.map((item, index) => renderHeaderAndJson(item, index))}
      </DialogContent>
      <DialogActions>
        <Button variant="text" onClick={handleClose}>
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );
};
