/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useRef, useState } from 'react';
import { Box, Typography, Popper, IconButton, Button, ButtonGroup, Dialog, Card, CardMedia } from '@material-ui/core';
import CloseIcon from '@mui/icons-material/Close';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import ZoomOutMapIcon from '@mui/icons-material/ZoomOutMap';
import { Resizable } from 're-resizable';
import Draggable from 'react-draggable';
import DraggableBrowser from '../utils/dragabbleBrowser';

interface ISdPopperProps {
  open?: boolean,
  steps?:any,
  placement?: any,
  target?: any,
  handleClose?: () => void,
  totalSteps?: number,
  openStep?: number,
  confirmBtn?:boolean,
  skipBtn?: boolean,
  showSteps?: boolean,
  onSkip?: () => void,
  onConfirm?: () => void,
  resetSteps?: boolean,
  nextStep?: (step?: number) => void
  prevStep?: (step?: number) => void
  popperSx?: any,
  isDraggable?: boolean,
  handleToastOpen?: (result?: any) => void,
  defaultHeight?: number,
  handleToastClose?: () => void,
  parent?: string,
  isImageUp?:boolean,
  parentHeight?: string,
  parentWidth?: string,
}

interface ImageCard {
  url?: string;
  style?: any;
  openImage?: boolean;
}

export const SdPopper = (props: ISdPopperProps) => {
  const { open,
    steps,
    placement,
    target,
    handleClose,
    totalSteps,
    openStep,
    confirmBtn,
    skipBtn,
    showSteps,
    onSkip = () => {},
    onConfirm = () => {},
    resetSteps,
    nextStep = () => {},
    prevStep = () => {},
    popperSx,
    isDraggable = false,
    handleToastOpen = () => {},
    defaultHeight = 300,
    handleToastClose = () => {},
    parent = '',
    isImageUp = false,
    parentHeight = '200px',
    parentWidth = '500px'
  } = props;

  const [currentStep, setCurrentStep] = useState(openStep || 1);
  const id = 'tour-component';
  const guideSize = JSON.parse(localStorage.getItem('guideSize'));
  const isDontShow = JSON.parse(localStorage.getItem('dontShowToast'));

  // const id = open ? 'simple-popper' : undefined;
  const step = steps?.[currentStep - 1];
  const [currImgPath, setCurrImgPath] = useState({
    loading: true,
    path: ''
  });
  const [width, setWidth] = useState<number>(800);
  const [guideWidth, setGuideWidth] = useState<number>(Number(guideSize?.width) || 400);
  const [guideHeight, setGuideHeight] = useState<number>(Number(guideSize?.height) || defaultHeight);

  //   setTimeout(() => {
  //     setCurrentStep((pre) => pre + 1);
  //   }, 2000);

  const boxRef = useRef(null);

  const closeImageDialog = () => {
    setCurrImgPath((prev) => ({ ...prev, path: '' }));
  };

  const handleClick = (url: any) => {
    setCurrImgPath((prev) => ({ ...prev, path: url }));
  };

  const handleResize = (e, direction, ref, size) => {
    setWidth(width + size?.width);
  };

  const handleGuideResize = (e, direction, ref, size) => {
    const boxHeight = boxRef.current?.state?.height;
    const boxWidth = boxRef.current?.state?.width;
    setGuideHeight(guideHeight + size?.height);
    setGuideWidth(guideWidth + size?.width);
  };

  useEffect(() => {
    if (resetSteps) {
      setCurrentStep(1);
    }
  }, [resetSteps]);

  useEffect(() => {
    if (!isDontShow?.includes(parent) && open && steps?.length > 0) {
      handleToastOpen({
        status: true,
        message: 'Note: You can drag and scale the setup guide window.',
        autoHide: 'no',
        parent
      });
      if (isDraggable) { localStorage.setItem('guideSize', JSON.stringify({ height: guideHeight, width: guideWidth })); }
    }
  }, []);

  const ImageCard = ({ url, style, openImage } : ImageCard) => (
    <Card
      style={{
        ...style,
        display: 'flex',
        flexDirection: 'row-reverse'
      }}
      id="draggableDialog"
    >
      {
          !openImage
            ? (
              <IconButton sx={{ position: 'absolute' }} onClick={() => handleClick(url)}>
                <ZoomOutMapIcon sx={{ color: '#506176' }} />
              </IconButton>
            ) : (
              <IconButton sx={{ position: 'absolute' }} onClick={closeImageDialog}>
                <CloseIcon sx={{ color: '#506176' }} />
              </IconButton>
            )
        }
      <CardMedia
        component="img"
        style={{
          objectFit: !openImage ? 'cover' : 'fill',
          // maxHeight: 930
        }}
        image={url}
        alt="Image"
      />
    </Card>
  );

  const TourComponent = () => (
    <Box
      sx={{
        // ...step?.style,
        // height: 'fit-content',
        padding: '0px 24px',
        borderRadius: '4px',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 10001,
        width: '100%',
        height: '100%',
        cursor: 'move',
        overflow: 'auto',
        justifyContent: 'space-between'
        // maxHeight: '900px'
      }}
      onClick={(e) => e.stopPropagation()}
      id="draggableGuide"
    >
      <Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: step?.title?.length ? 'space-between' : 'flex-end',
            height: '30px',
            position: 'sticky',
            top: 0,
            backgroundColor: 'black',
            padding: '30px 0px 20px',
            zIndex: 1
          }}
        >
          {step?.title && <Typography sx={{ fontSize: '18px', fontWeight: 600 }}>{step?.title?.length ? step?.title : ''}</Typography>}
          <IconButton onClick={() => { handleClose(); handleToastClose(); if (isDraggable) { localStorage.setItem('guideSize', JSON.stringify({ height: guideHeight, width: guideWidth })); } }}>
            <CloseIcon sx={{ color: '#506176' }} />
          </IconButton>
        </Box>
        {isImageUp ? (
          <>
            {step?.imgPath
          && (
            <Box margin="15px 2px">
              <ImageCard url={step?.imgPath} openImage={false} style={{ minHeight: '300px', position: 'relative' }} />
            </Box>
          )}
            <Box marginTop="10px">{step?.content}</Box>
          </>
        ) : (
          <>
            <Box marginTop="10px">{step?.content}</Box>
            {step?.imgPath
          && (
          <Box margin="15px 2px">
            <ImageCard url={step?.imgPath} openImage={false} style={{ minHeight: '300px', position: 'relative' }} />
          </Box>
          )}
          </>
        )}
      </Box>
      <Box sx={{
        padding: '10px 0px',
        display: 'flex',
        justifyContent: showSteps ? 'center' : 'space-between',
        flexDirection: 'row-reverse',
        position: 'sticky',
        bottom: 0,
        zIndex: 1,
        backgroundColor: 'black',
        border: '2px solid black'
      }}
      >
        {
          confirmBtn
            ? <Button onClick={() => { onConfirm(); handleClose(); }} variant="text" sx={{ padding: '0px' }}>Ok</Button>
            : ''
          }
        <ButtonGroup sx={{ width: '152px' }}>
          <Button variant="text" sx={{ '&.Mui-disabled': { border: 'none' } }} disabled={currentStep === 1} onClick={() => { setCurrentStep((pre) => pre - 1); prevStep(currentStep - 1); }}>
            {currentStep > 1 && (
              <NavigateBeforeIcon color="primary" />
            )}
          </Button>
          {showSteps && (
            <Typography sx={{
              fontSize: '13px',
              fontWeight: 700,
              color: '#506176',
              display: 'flex',
              alignItems: 'center',
              paddingTop: '2px',
              justifyContent: 'center',
            }}
            >
              {currentStep}
              {' '}
              /
              {' '}
              {steps?.length}
            </Typography>
          )}
          <Button variant="text" sx={{ '&.Mui-disabled': { border: 'none' } }} disabled={currentStep === steps?.length} onClick={() => { setCurrentStep((pre) => pre + 1); nextStep(currentStep + 1); }}>
            {currentStep !== steps?.length && (
              <NavigateNextIcon color="primary" />
            )}
          </Button>
        </ButtonGroup>
        {
          skipBtn
            ? <Button onClick={() => { onSkip(); handleClose(); }} variant="text" sx={{ padding: '0px' }}>Don&apos;t Show Again</Button>
            : ''
          }
      </Box>
    </Box>
  );

  return (
    <>
      {isDraggable ? (
        <Resizable
          ref={boxRef}
          style={{ width: guideWidth, height: guideHeight || 'fit-content', maxHeight: 650, margin: 0, padding: 0, zIndex: 1 }}
          minWidth={600}
          maxWidth={900}
          maxHeight={650}
          minHeight={250}
          defaultSize={{ width: guideWidth, height: guideHeight }}
          enable={{ bottomRight: true, topRight: true, topLeft: true, bottomLeft: true }}
          onResizeStop={handleGuideResize}
        >
          <Box
            sx={{
            // minHeight: 'fit-content',
              height: '100%',
              maxHeight: '900px',
              maxWidth: '900px',
              minWidth: '500px',
              border: '2px solid #7B61FF',
              borderRadius: '6px',
              backgroundColor: 'black'
            }}
          >
            <TourComponent />
          </Box>
        </Resizable>
      )
        : (
          <Box
            sx={{
            // minHeight: 'fit-content',
              height: parentHeight,
              width: parentWidth,
              border: '2px solid #7B61FF',
              borderRadius: '6px',
              backgroundColor: 'black'
            }}
          >
            <TourComponent />
          </Box>
        )}

      { currImgPath?.path?.length
        ? (
          <Dialog
            PaperProps={{
              sx: {
                padding: '10px !important',
              },
            }}
            maxWidth="xl"
            PaperComponent={DraggableBrowser}
            open={Boolean(currImgPath?.path?.length)}
            onClose={closeImageDialog}
          >
            <Resizable
              style={{ width, margin: 0, padding: 0 }}
              minWidth={700}
              maxWidth={1500}
              defaultSize={{ width: '', height: '100%' }}
              enable={{ bottomRight: true, topRight: true, topLeft: true, bottomLeft: true }}
              onResizeStop={handleResize}
            >
              <Box>
                <ImageCard
                  url={currImgPath?.path}
                  openImage
                />
              </Box>
            </Resizable>
          </Dialog>
        ) : '' }
    </>
  );
};
