import styled from '@emotion/styled';
import {
  Box, Button, Typography,
} from '@material-ui/core';
import { useEffect, useState } from 'react';
import { SdInput } from 'src/shared/components/sd-input';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import { projectApi } from 'src/api/project';
import useToast from 'src/hooks/use-toast';
import { darkPrimary, darkText } from 'src/colors';
import { SubmitCostAnalysis } from './submit-cost-analysis';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    // padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

export const BaseURLs = () => {
  const [url, setUrl] = useState('');
  const [initialUrl, setInitialUrl] = useState('');
  const [frameIoUrl, setFrameIoUrl] = useState('');
  const [initialFrameIoUrl, setInitialFrameIoUrl] = useState('');
  const [isOpenCostAnalysis, setIsOpenCostAnalysis] = useState(false);
  const { Toast, handleOpen: handleToastOpen } = useToast();

  const handleCostClose = () => {
    setIsOpenCostAnalysis(false);
  };

  const getCloudCostBaseUrl = async () => {
    try {
      const resp = await projectApi.getSystemSetting('cloudCost');
      setUrl(resp?.systemSettings?.settings?.baseURL);
      setInitialUrl(resp?.systemSettings?.settings?.baseURL);
    } catch (error) {
      console.log(error);
      handleToastOpen({
        status: false,
        message: error.data.message
      });
    }
  };

  const postCloudCostBaseUrl = async () => {
    const payload = {
      settings: {
        baseURL: url,
      }
    };

    try {
      const resp = await projectApi.updateSystemSetting('cloudCost', payload);
      await getCloudCostBaseUrl();
      handleToastOpen({
        status: true,
        message: resp?.message
      });
    } catch (error) {
      console.log(error);
    }
  };

  const getFrameIoBaseUrl = async () => {
    try {
      const resp = await projectApi.getSystemSetting('frame.io');
      setFrameIoUrl(resp?.systemSettings?.settings?.baseURL);
      setInitialFrameIoUrl(resp?.systemSettings?.settings?.baseURL);
    } catch (error) {
      console.log(error);
      handleToastOpen({
        status: false,
        message: error.data.message
      });
    }
  };

  const postFrameIoBaseUrl = async () => {
    const payload = {
      settings: {
        baseURL: frameIoUrl,
      }
    };

    try {
      const resp = await projectApi.updateSystemSetting('frame.io', payload);
      await getFrameIoBaseUrl();
      handleToastOpen({
        status: true,
        message: resp?.message
      });
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getCloudCostBaseUrl();
    getFrameIoBaseUrl();
  }, []);

  return (
    <>
      <Toast />
      <SdPageHeader
        header="Base URLs"
      />
      <SdPageContainer
        sx={{
          display: 'flex',
          flexDirection: 'column',
          padding: '0px',
          maxHeight: 'calc(100vh - 160px)',
          height: 'calc(100vh - 160px)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            overflow: 'auto',
            padding: '30px 40px 50px 40px',
            gap: '20px',
          }}
        >
          <Box
            sx={{
              position: 'sticky',
              top: 0,
              background: 'black',
              zIndex: '1',
              // p: '24px 24px 15px 24px',
            }}
          >
            <Typography variant="h5" color={darkPrimary.main}>FrameIO Base URL</Typography>
          </Box>
          <Box
            display="flex" alignItems="center" gap={3}
            sx={{

              // p: '0px 24px 24px 24px',
              width: '100%' }}
          >
            <Typography variant="subtitle2">URL: </Typography>
            <Box sx={{ width: '60%' }}>
              <SdInput
                variant="outlined"
                placeholder="Enter FrameIO Base URL"
                value={frameIoUrl}
                onChange={(e) => setFrameIoUrl(e.target.value)}
                size="small"
              />
            </Box>
            <Button size="medium" onClick={() => postFrameIoBaseUrl()} disabled={initialFrameIoUrl === frameIoUrl}>
              Save
            </Button>
          </Box>
        </Box>
        <SectionDiv />

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            overflow: 'auto',
            padding: '50px 40px 30px 40px',
            gap: '20px',
          }}
        >
          <Box
            sx={{
              position: 'sticky',
              top: 0,
              background: 'black',
              zIndex: '1',
              // p: '50px 40px 50px 40px',
            }}
          >
            <Typography variant="h5" color={darkPrimary.main}>Cost Analysis Base URL</Typography>
          </Box>
          <Box
            display="flex" alignItems="center" gap={3} sx={{
              //  p: '0px 24px 15px 24px',
              width: '100%' }}
          >
            <Typography variant="subtitle2">URL: </Typography>
            <Box sx={{ width: '60%' }}>
              <SdInput
                variant="outlined"
                placeholder="Enter Tableau Base URL"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                size="small"
              />
            </Box>
            <Button size="medium" onClick={() => postCloudCostBaseUrl()} disabled={initialUrl === url}>
              Save
            </Button>
          </Box>
        </Box>
        <Box
          sx={{
            background: 'black',
            p: '0px 40px 30px 40px',
            display: 'flex',
            flexDirection: 'column',
            gap: '32px'
          }}
        >
          <Box>
            <Typography variant="h6">On-demand cost analysis tool</Typography>
            <Typography variant="body2" color={darkText.secondary}>Test drive the cost analysis tool by clicking below</Typography>
          </Box>
          <Box sx={{
            background: 'black',
          }}
          >
            <Button size="small" onClick={() => setIsOpenCostAnalysis(true)}>
              Cost Analysis Tool
            </Button>
          </Box>
        </Box>

        {isOpenCostAnalysis && (
        <SubmitCostAnalysis url={url} isCostAnalysis={isOpenCostAnalysis} handleCostClose={handleCostClose} isCost />
        )}
      </SdPageContainer>
    </>
  );
};
