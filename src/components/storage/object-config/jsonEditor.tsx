/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Slide,
  DialogContent,
  Button,
  Box,
  CircularProgress,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import { useNavigate } from 'react-router-dom';
import { projectApi } from 'src/api/project';
import AceEditor from 'react-ace';

import 'ace-builds/src-noconflict/mode-json';
import 'ace-builds/src-noconflict/theme-monokai';
import 'ace-builds/src-noconflict/ext-language_tools';

import useToast from 'src/hooks/use-toast';
import DownloadIcon from '@mui/icons-material/Download';

const Transition = React.forwardRef((props: any, ref: any) => (
  <Slide direction="up" ref={ref} {...props} />
));

export const JsonEditorDialog = () => {
  const navigate = useNavigate();
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [open, setopen] = useState(true);
  const [data, setData] = useState<object>({ });
  const [error, setError] = useState('');
  const [loading, setloading] = useState(true);
  const [editorText, setEditorText] = useState(JSON.stringify(data, null, 2));
  const jsonVal = sessionStorage.getItem('JSONData') ? JSON.parse(sessionStorage.getItem('JSONData')) : {};

  const handleCloseDialog = () => {
    navigate('/dashboard/storage/object');
  };

  const validateJSON = (value: any) => {
    try {
      JSON.stringify(value, null, 2);
      setError('');
      return true;
    } catch (err) {
      setError('Invalid JSON format');
      return false;
    }
  };

  const getJSONData = async (fileType, config, provider) => {
    try {
      const result = await projectApi?.getDownloadConfigJSON(fileType, config, provider);
      setloading(false);
      setData(result);
      setEditorText(JSON.stringify(result, null, 2));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (Object.keys(jsonVal || {})?.length > 0) {
      getJSONData(jsonVal?.fileType, jsonVal?.config, jsonVal?.provide);
    }
  }, []);

  const handleSave = async () => {
    if (!validateJSON(data)) return;

    const formData = new FormData();
    const blob = new Blob([JSON.stringify(data)], {
      type: 'application/json',
    });

    formData.append('file', blob, 'data.json');
    formData.append('configName', jsonVal?.config);
    try {
      const result = await projectApi.GetUploadConfigJSON(formData);
      handleToastOpen({ status: true, message: result?.message });
      handleCloseDialog();
    } catch (err) {
      handleToastOpen({ status: false, message: err?.data?.message });
      console.error(err);
    }
  };

  const handleDownload = () => {
    if (!validateJSON(data)) return;
    const jsonString = JSON.stringify(data, null, 2);
    const timestamp = Date.now();
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `${jsonVal?.config}-${timestamp}.json`;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Toast />
      <Dialog
        fullScreen
        open={open}
        onClose={handleCloseDialog}
        TransitionComponent={Transition}
        disableEnforceFocus
        disableRestoreFocus
        disableAutoFocus
        hideBackdrop
        container={document.body}
      >
        {/* TOP BAR */}
        <AppBar sx={{ position: 'relative', background: '#111' }}>
          <Toolbar>
            <Typography sx={{ flex: 1 }} variant="h6">
              JSON Editor
            </Typography>

            <Button onClick={handleSave} disabled={error?.length > 0} sx={{ mr: 2 }} variant="outlined" startIcon={<FileUploadIcon />} component="label">Upload</Button>
            {/* SAVE BUTTON */}
            <Button onClick={handleDownload} disabled={error?.length > 0} sx={{ mr: 2 }} variant="outlined" startIcon={<DownloadIcon />} component="label">Download</Button>
            {/* <Button
              color="inherit"
              disabled={error?.length > 0}
              startIcon={<DownloadIcon />}
              onClick={handleDownload}
              sx={{ mr: 2 }}
            >
              Download
            </Button>
            <Button
              color="inherit"
              disabled={error?.length > 0}
              startIcon={<FileUploadIcon />}
              onClick={handleSave}
              sx={{ mr: 2 }}
            >
              Upload
            </Button> */}

            {/* CLOSE BUTTON */}
            <IconButton edge="end" color="inherit" onClick={handleCloseDialog}>
              <CloseIcon />
            </IconButton>
          </Toolbar>
        </AppBar>

        {/* CONTENT */}
        <DialogContent
          dividers
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            background: '#1e1e1e',
          }}
        >
          {/* ERROR MESSAGE */}
          {error && (
          <Box
            sx={{
              background: '#ff4444',
              color: 'white',
              padding: '8px 12px',
              borderRadius: '4px',
              mb: 1,
            }}
          >
            {error}
          </Box>
          )}

          {/* JSON VIEW EDITOR */}
          {loading ? (
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
              }}
            >
              <CircularProgress size={60} />
            </Box>
          ) : (
            <div
              style={{
                flex: 1,
                overflow: 'auto',
                padding: '20px',
              }}
            >
              <AceEditor
                mode="json"
                theme="monokai"
                name="jsonEditor"
                width="100%"
                height="100%"
                fontSize={16}
                value={editorText}
                onChange={(value: string) => {
                  setEditorText(value);

                  try {
                    const parsed = JSON.parse(value);
                    setError('');
                    setData(parsed);
                  } catch (err) {
                    setError('Invalid JSON format');
                  }
                }}
                editorProps={{ $blockScrolling: true }}
                setOptions={{
                  useWorker: false,
                  showLineNumbers: true,
                  tabSize: 2,
                  wrap: true,
                  showPrintMargin: false,
                  enableBasicAutocompletion: true,
                  enableLiveAutocompletion: true,
                  enableSnippets: true,
                }}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
