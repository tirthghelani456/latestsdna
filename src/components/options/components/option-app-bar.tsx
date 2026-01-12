// @ts-nocheck
import React, { useEffect, useState, useContext } from 'react';
import type { FC } from 'react';
import { AppBar, Box, Button, Typography } from '@material-ui/core';
import { KeyboardBackspace } from '@material-ui/icons';
import PropTypes from 'prop-types';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import { projectApi } from 'src/api/project';
import useToast from 'src/hooks/use-toast';
import { useRouterBlocker } from 'src/hooks/use-router-blocker';
import { ProjectContext } from 'src/contexts/project-context';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';

export const OptionAppBar: FC<any> = (props: any) => {
  const { header, backClickHandler, children = () => { } } = props;
  const [mirrorDeletesOpen, handleOpenMirrorDeletes, handleCloseMirrorDeletes] = useDialog();
  const [isRightSideDataModalOpen, handleOpenIsRightSideDataModal, handleCloseIsRightSideDataModal] = useDialog();

  const [isDisable, setIsDisable] = useState(true);
  const [isRightSideTableHasData, setIsRightSideTableHasData] = useState(false);
  const [isSaveChangesClicked, setIsSaveChangesClicked] = useState(false);
  const [jsonData, setJsonData] = useState(null);
  const [showJsonPyload, setShowJsonPayload] = useState(false);

  const { setIsTabChanged, routeBlocker } = useContext(ProjectContext);
  const { Toast, handleOpen } = useToast();

  const handleBack = () => {
    if (isDisable) {
      backClickHandler();
      setIsSaveChangesClicked(false);
    } else {
      handleOpenMirrorDeletes();
    }
  };

  const handleChange = async (data) => {
    if (showJsonPyload) {
      setJsonData(data);
    } else {
      try {
        const resp = await projectApi.updateProjectOption(data);
        handleOpen({
          status: resp?.success !== '0',
          message: resp.message
        });
        setTimeout(() => {
          backClickHandler(null, null, true);
        }, 1000);
      } catch (error) {
        console.error(error);
        handleOpen({
          status: false,
          message: error?.response?.data?.message
        });
      }
      setIsDisable(true);
    }
    setIsSaveChangesClicked(false);
  };

  useEffect(() => {
    window.isDisable = isDisable;
    window.currentActiveScreen = header;
  }, [isDisable, header]);

  const ConfirmationBlockerDialog = useRouterBlocker({ when: !routeBlocker ? !isDisable : false });

  useEffect(() => {
    if (!isDisable) {
      setIsTabChanged(true);
    } else {
      setIsTabChanged(false);
    }
  }, [isDisable]);

  useEffect(() => {
    if (routeBlocker) {
      setIsTabChanged(false);
    }
  }, [routeBlocker]);

  return (
    <>
      <Toast />
      <AppBar component="nav" position="sticky" sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', p: '24px 40px 24px', backgroundColor: '#000000' }}>
        <Typography color="primary.main" variant="h4">
          {header}
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'end', gap: '20px' }}>
          <Button variant="text" startIcon={<KeyboardBackspace />} onClick={handleBack} data-testid="backOption">Back to Options Summary</Button>
          {/* <Button disabled={isDisable} data-testid="saveOption" onClick={() => { setIsSaveChangesClicked(true); setIsDisable(true); if (isRightSideTableHasData) handleOpenIsRightSideDataModal(); }}>Save Changes</Button> */}
          <SdButtonGroup
            disabled={isDisable} data-testid="saveOption" onClick={() => { setIsSaveChangesClicked(true); setIsDisable(true); if (isRightSideTableHasData) handleOpenIsRightSideDataModal(); }}
            label="Save Changes"
            handleJsonClick={() => { setIsSaveChangesClicked(true); setShowJsonPayload(true); }}
          />
        </Box>
      </AppBar>
      {children({ setIsDisable, isSaveChangesClicked, handleChange, setIsRightSideTableHasData })}
      <ConfirmationDialog
        message="Are you sure you want to discard your changes?"
        onCancel={handleCloseMirrorDeletes}
        onConfirm={() => {
          handleCloseMirrorDeletes();
          backClickHandler();
          setIsDisable(!isDisable);
        }}
        open={mirrorDeletesOpen}
        cancelText="No"
        confirmText="Yes"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
      <ConfirmationDialog
        message="You must select at least one extension to continue."
        onCancel={() => {
          handleCloseIsRightSideDataModal();
          setIsSaveChangesClicked(false);
          setIsDisable(false);
        }}
        onConfirm={() => {
          handleCloseIsRightSideDataModal();
          setIsSaveChangesClicked(false);
          setIsDisable(!isDisable);
        }}
        open={isRightSideDataModalOpen}
        cancelText=""
        confirmText="Ok"
        cancelBtnColor=""
        cancelVariant=""
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
      <ConfirmationBlockerDialog />

      {showJsonPyload && (
        <SdShowJsonDialog
          open={showJsonPyload}
          handleClose={() => setShowJsonPayload(false)}
          data={[{ jsonData, url: '/wildfly/options/projectOptions', swaggerLink: '/wildfly/putWildflyOptionsProjectoptions' }]}
          handleToastOpen={handleOpen}
        />
      )}
    </>
  );
};

OptionAppBar.propTypes = {
  header: PropTypes.string,
  backClickHandler: PropTypes.func,
  children: PropTypes.object,
};

export interface OptionAppBarProps {
  header: string;
  backClickHandler: any,
  children?: any,
}
