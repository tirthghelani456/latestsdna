/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState } from 'react';
import {
  Box,
  FormControl,
  FormControlLabel,
  Slide,
  easing,
  Zoom,
  Tooltip
} from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import AddCircleOutline from '@mui/icons-material/AddCircleOutline';
import { ConfirmationDialog } from '../../components/confirmation-dialog';

function TransitionSlide(props) {
  return <Slide easing={{ enter: easing.sharp, exit: easing.easeOut }} direction="left" {...props} />;
}

function TransitionZoom(props) {
  return <Zoom style={{ transformOrigin: 'bottom right' }} timeout="1" {...props} />;
}

function TransitionZoomCenter(props) {
  return <Zoom style={{ transformOrigin: 'center' }} timeout="1" {...props} />;
}

const blankColorTag = {
  label: '',
  colorCode: '#FF0000'
};

const colorArray = [
  ['#1A2733', '#223548', '#354A5F', '#475E75', '#5B738B', '#8396A8', '#A9B4BE', '#D5DADD'],
  ['#71014B', '#9B015D', '#BA066C', '#DF1278', '#FA4F96', '#FE83AE', '#FEADC8', '#FECBDA'],
  ['#510080', '#7800A4', '#A110C2', '#CC00DC', '#F31DED', '#F65AF2', '#FF8AF0', '#FFAFED'],
  ['#1C0C6E', '#2C13AD', '#470CED', '#5D36FF', '#7858FF', '#9B76FF', '#B894FF', '#D3B6FF'],
  ['#002A86', '#0040B0', '#0057D2', '#0070F2', '#1B90FF', '#4DB1FF', '#89D1FF', '#A6DFFF'],
  ['#02414C', '#035663', '#046C7A', '#07838F', '#049F9A', '#00CEAC', '#2CE0BF', '#64EDD2'],
  ['#164323', '#1E592F', '#256F3A', '#188918', '#36A41D', '#5DC122', '#97DD40', '#BDE986'],
  ['#6D1900', '#8D2A00', '#A93E00', '#C35500', '#E76500', '#FFB300', '#FFC933', '#FFDF72'],
  ['#5A0404', '#840606', '#AA0808', '#D20A0A', '#EE3939', '#FF5C77', '#FF8CB2', '#FFB2D2'],

];
export const ColorPicker = ({ open = false, colorTags, setColorTags, setColorPicker, colorIndex, handleUpdateMetadata }) => {
  const handleLabelChange = (ind, strValue) => {
    const newArr = colorTags.map((tag, i) => {
      if (i === ind) {
        return { ...tag, label: strValue };
      }
      return tag;
    });
    setColorTags(newArr);
  };

  const handleColorChange = (colorCode = '#FF0000') => {
    const newArr = colorTags.map((tag, i) => {
      if (i === colorIndex) {
        return { ...tag, colorCode };
      }
      return tag;
    });
    setColorTags(newArr);
  };

  return (
    <Box>
      {/* Color Picker Dialog */}
      <ConfirmationDialog
        aria-labelledby="alert-dialog-slide-title"
        aria-describedby="alert-dialog-slide-description"
        TransitionComponent={TransitionZoomCenter}
        message=""
        title="Edit a color label"
        open={open}
        onCancel={() => setColorPicker(false)}
        onConfirm={() => {
          handleUpdateMetadata();
          setColorPicker(false);
        }}
        confirmText="Ok"
        cancelText="Cancel"
        cancelVariant="text"
        extensionField={(
          <Box onClick={() => { }}>
            <FormControlLabel
              label="Name: "
              labelPlacement="start"
              sx={{
                ml: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                cursor: 'default',
                justifyContent: 'space-between',
                alignItems: 'start',
                flexDirection: 'row-reverse',
              }}
              control={(
                <FormControl sx={{ flexGrow: 1, ml: '74px' }} variant="outlined">
                  <SdInput
                    name="name"
                    value={colorTags[colorIndex]?.label}
                    placeholder="Enter field name"
                    variant="outlined"
                    onChange={(e) => handleLabelChange(colorIndex, e.target.value)}
                    size="small"
                  />
                  <Box marginTop="30px">
                    {
                      colorArray.map((row) => (
                        <div style={{
                          display: 'flex'
                        }}
                        >
                          {
                            row.map((cc) => (
                              <Box
                                sx={{
                                  width: '30px',
                                  height: '30px',
                                  backgroundColor: cc,
                                  margin: '5px',
                                  padding: '5px',
                                  cursor: 'pointer',
                                  borderRadius: '5px',
                                  border: `2px solid ${colorTags[colorIndex]?.colorCode === cc ? 'white' : 'transparent'}`,
                                  transform: colorTags[colorIndex]?.colorCode === cc ? 'scale(1.2)' : 'scale(1)',
                                  transition: 'all 0.2s ease-in-out',
                                  '&:hover': {
                                    transform: colorTags[colorIndex]?.colorCode === cc ? 'scale(1.2)' : 'scale(0.9)',
                                  }
                                }}
                                onClick={() => handleColorChange(cc)}
                              />
                            ))
                          }
                        </div>
                      ))
                    }
                  </Box>
                </FormControl>
              )}
            />

          </Box>
        )}
      />
    </Box>
  );
};
