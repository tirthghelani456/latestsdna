/* eslint-disable prefer-destructuring */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Typography } from '@material-ui/core';
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { StorageService } from 'src/api/storage-service';
import { projectApi } from 'src/api/project';
import { ResourceUnavailable } from 'src/components/resource-unavailable';
import { QuickStartCard } from 'src/components/welcome/quick-start-card';
import useToast from 'src/hooks/use-toast';
import { FileSystemImage } from 'src/icons/fileSystemImage';
import { FileSystemImageDisabled } from 'src/icons/fileSystemImageDisabled';
import { FileSystemLogo } from 'src/icons/fileSystemLogo';
import { ObjectStoreImage } from 'src/icons/objectStoreImage';
import { ObjectStoreImageDisabled } from 'src/icons/objectStoreImageDisabled';
import { ObjectStoreLogo } from 'src/icons/objectStoreLogo';
import { WorkFlowImage } from 'src/icons/workflowImage';
import { WorkFlowLogo } from 'src/icons/workflowLogo';
import { TapeImage } from 'src/icons/tapeImage';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import { FormatTapeLogo } from 'src/icons/formatTapeLogo';
import { FormatTapeLogoDisabled } from 'src/icons/formatTapeLogoDisabled';
import { DashboardContainer } from './dashboard-layout';

export const WelcomeScreen = () => {
  const navigate = useNavigate();
  const userRole = localStorage.getItem('userRole').toLowerCase();
  const [totalFileSystem, setTotalFileSystem] = useState(0);
  const [totalObjectStore, setTotalObjectStore] = useState(0);
  const [totalFormattedTapes, setTotalFormattedTapes] = useState(0);
  const [totaljobs, setTotalJobs] = useState(0);
  const [objectStoreFileNames, setObjectStoreFileNames] = useState([]);
  const [fileSystemFileNames, setFileSystemFileNames] = useState([]);
  const [workflowDisabled, setworkflowDisabled] = useState(true);
  const { Toast, handleOpen: handleToastOpen, handleToastClose } = useToast();
  const [isLoading, setIsloading] = useState(true);

  const loadDetails = useCallback(async () => {
    setIsloading(true);

    // API : FILE SYSTEM
    try {
      const result = await StorageService.getFsCount();
      setTotalFileSystem(result.fsCount);
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.message
      });
    }

    // API : OBJECT STORE
    try {
      const result = await StorageService.getObjConfigCount();
      if (result?.success === '1') {
        setTotalObjectStore(result.objectConfigCount);
      } else {
        handleToastOpen({
          status: true,
          message: result.message
        });
      }

      if (userRole.includes('admin')) {
        const result1 = await StorageService.getObjectConfigsList();
        setObjectStoreFileNames(result1.map((itm) => itm.name.toLowerCase()));
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }

    // API : TOTAL WORKFLOW
    try {
      const result = await projectApi.getProjects({ jobType: 'All Jobs' });
      setTotalJobs(result?.projectsCount);
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.message
      });
    }

    // API : TAPE COUNT
    try {
      const result = await StorageService.getTapeList({
        clientNameFilter: '',
        tapeGeneration: '',
        tapeArchiveInput: '',
        tapeFilterType: 'ALL',
        isShowVerifiedTapes: '',
        tapeFilterInput: '',
        isShowOnlineTapes: '',
        isShowImportedTapes: ''
      });
      const blankTapes = result?.result?.filter((e) => e?.totalBytes === e?.availableBytes);
      setTotalFormattedTapes(blankTapes?.length);
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.message,
      });
    }

    setIsloading(false);
  }, []);

  useEffect(() => {
    loadDetails();
  }, []);

  const getWorkflowMsgText = (totalFS, totalOS, totalTapes) => {
    let counter = 0;
    const tempArr = [];
    let finalStr = '';
    if (totalFS > 0) {
      tempArr.push('file-system');
      counter += 1;
    }
    if (totalOS > 0) {
      tempArr.push('object');
      counter += 1;
    }
    if (totalTapes > 0) {
      tempArr.push('tape');
      counter += 1;
    }

    if (counter === 1) {
      finalStr = tempArr[0];
    }

    if (counter === 2) {
      finalStr = tempArr.join(' and ');
    }
    if (counter === 3) {
      finalStr = `${tempArr[0]}, ${tempArr[1]} and ${tempArr[2]}`;
    }

    if (totalFS === 0 && totalOS === 0 && totalTapes === 0) {
      return (
        <span>
          Without any connected file systems, remote
          stores or tapes, you cannot create workflows. Add a file-system or an remote store to create your first workflow.
        </span>
      );
    }

    if (totalFS > 0 || totalOS > 0 || totalTapes > 0) {
      return (
        <span>
          {`You have connected ${totalFS > 0 ? totalFS : '0'} file-system(s), ${totalOS > 0 ? totalOS : '0'} remote store(s) and ${totalTapes > 0 ? totalTapes : '0'} tape(s). You can create ${finalStr} workflows.`}
        </span>
      );
    }

    return 'Add a File System, Remote Store or Tape before creating a workflow.';
  };

  useEffect(() => {
    if (totalFileSystem > 0 || totalObjectStore > 0) {
      setworkflowDisabled(false);
    }
  }, [totalFileSystem, totalObjectStore]);

  const createMsgText = (card) => {
    if (card === 'FS' && totalFileSystem === 0) {
      return (
        <>
          <span>
            {'Without any connected file-systems, you will be limited to the workflows you can create. '}
            {userRole.includes('admin') ? (
              <>
                Click on
                <span style={{ color: '#C23869' }}>
                  <b> “Connect a File-System” </b>
                </span>
                to add a file-system.
              </>
            ) : ' Please contact your admin to connect a file-system.'}
          </span>
        </>
      );
    }

    if (card === 'OS' && totalObjectStore === 0) {
      return (
        <>
          <span>
            {'Without any connected remote stores, you will be limited to the workflows you can create. '}
            {userRole.includes('admin') ? (
              <>
                Click on
                <span style={{ color: '#2F9BFF' }}>
                  <b> “Connect a Remote Store” </b>
                </span>
                to add an remote store.
              </>
            ) : ' Please contact your admin to connect a remote store.'}
          </span>
        </>
      );
    }

    if (card === 'TAPES' && totalFormattedTapes === 0) {
      return (
        <>
          <span>
            {'Without any formatted LTFS tapes, you will be limited to the workflows you can create. '}
            {userRole.includes('admin') ? (
              <>
                Click on
                <span style={{ color: '#ce6a31' }}>
                  <b> “Format Tapes” </b>
                </span>
                to format one or more tapes.
              </>
            ) : ' Please contact your admin to connect a remote store.'}
          </span>
        </>
      );
    }

    if (totalFileSystem > 0) {
      return (
        <>
          <span>
            Click on the
          </span>
          <span style={{ color: '#169C4B' }}>
            <b> “Create a Workflow” </b>
          </span>
          <span>
            button to the far right to create workflows.
          </span>
        </>
      );
    }

    return '';
  };

  const cards = [
    {
      cardTitle: 'CONNECT A FILE SYSTEM',
      cardIcon: <FileSystemLogo viewBox="0 0 54 55" sx={{ width: '54px', height: '55px' }} />,
      cardBackgroundColor: '#1B1B23',
      cardBorderColor: userRole.includes('admin') ? '#C23869' : '#2A2F3C',
      cardImage: userRole.includes('admin') ? <FileSystemImage viewBox="0 0 100 100" sx={{ width: '100px', height: '100px' }} />
        : <FileSystemImageDisabled viewBox="0 0 100 100" sx={{ width: '100px', height: '100px' }} />,
      msgType: totalFileSystem > 0 ? 'success' : 'error',
      msgTitle: totalFileSystem > 0 ? `YOU HAVE CONNECTED ${totalFileSystem} FILE-SYSTEM(S)` : 'YOU HAVE NO CONNECTED FILE-SYSTEMS',
      msgText: createMsgText('FS'),
      component: 'AddFileSystemDialog'
    },
    {
      cardTitle: 'CONNECT A REMOTE STORE',
      cardIcon: <ObjectStoreLogo viewBox="0 0 54 55" sx={{ width: '54px', height: '55px' }} />,
      cardBackgroundColor: '#1B1B23',
      cardBorderColor: userRole.includes('admin') ? '#2F9BFF' : '#2A2F3C',
      cardImage: userRole.includes('admin') ? <ObjectStoreImage viewBox="0 0 100 100" sx={{ width: '100px', height: '100px' }} />
        : <ObjectStoreImageDisabled viewBox="0 0 100 100" sx={{ width: '100px', height: '100px' }} />,
      msgType: totalObjectStore > 0 ? 'success' : 'error',
      msgTitle: totalObjectStore > 0 ? `YOU HAVE CONNECTED ${totalObjectStore} REMOTE STORE(S)` : 'YOU HAVE NO CONNECTED REMOTE STORES',
      msgText: createMsgText('OS'),
      component: 'AddObjectStoreDialog'
    },
    {
      cardTitle: 'FORMAT TAPES',
      // cardIcon: <FormatTapeLogo viewBox="0 0 54 55" sx={{ width: '54px', height: '55px' }} />,
      cardBackgroundColor: '#1B1B23',
      cardBorderColor: userRole.includes('admin') ? '#CE6A31' : '#2A2F3C',
      cardImage: userRole.includes('admin') ? <FormatTapeLogo viewBox="0 0 100 100" sx={{ width: '100px', height: '100px' }} />
        : <FormatTapeLogoDisabled viewBox="0 0 100 100" sx={{ width: '100px', height: '100px' }} />,
      msgType: totalFormattedTapes > 0 ? 'success' : 'error',
      msgTitle: totalFormattedTapes > 0 ? `YOU HAVE ${totalFormattedTapes} BLANK FORMATTED TAPE(S)` : 'YOU HAVE NO BLANK FORMATTED TAPES',
      msgText: createMsgText('TAPES'),
      component: 'formatTapes',
    },
    {
      cardTitle: 'CREATE A WORKFLOW',
      cardIcon: <WorkFlowLogo viewBox="0 0 54 55" sx={{ width: '54px', height: '55px' }} />,
      cardBackgroundColor: '#1B1B23',
      cardBorderColor: '#169C4B',
      cardImage: <WorkFlowImage viewBox="0 0 100 100" sx={{ width: '100px', height: '100px' }} />,
      msgType: (totalFileSystem > 0 && totalObjectStore > 0 && totaljobs > 0) ? 'success' : 'warning',
      msgTitle: (totaljobs > 0) ? `YOU HAVE ${totaljobs} WORKFLOW(S)` : 'YOU HAVE NO WORKFLOWS',
      msgText: getWorkflowMsgText(totalFileSystem, totalObjectStore, totalFormattedTapes),
      disabled: workflowDisabled,
      component: 'CreateJobDialog'
    }
  ];
  return (
    <>
      <Toast />
      <SdPageHeader
        header="Quick Start"
      />

      <SdPageContainer sx={{ display: 'flex', flexDirection: 'row', padding: '0px', maxHeight: 'calc(100vh - 160px)', height: 'calc(100vh - 160px)' }}>
        {
          isLoading ? (
            <ResourceUnavailable sx={{ width: '100%' }} />
          )
            : (
              <Box width="100%" height="100%" display="grid" gridTemplateColumns="1fr 1fr 1fr 1fr" bgcolor="black" padding="7px" sx={{ overflowY: 'scroll', display: 'flex', justifyContent: 'space-between' }}>
                {
                  cards.length > 0 && cards.map((cardDetail) => (
                    <QuickStartCard
                      data={cardDetail}
                      userRole={userRole}
                      objectStoreFileNames={objectStoreFileNames}
                      fileSystemFileNames={fileSystemFileNames}
                      reloadData={loadDetails}
                      handleToastOpen={handleToastOpen}
                      handleToastClose={handleToastClose}
                    />
                  ))
                }
              </Box>
            )
        }
      </SdPageContainer>
    </>
  );
};
