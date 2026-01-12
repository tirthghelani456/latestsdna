import styled from '@emotion/styled';
import { Button } from '@material-ui/core';
import { darkPrimary } from 'src/colors';

export const SdButton = styled(Button)({
  backgroundColor: darkPrimary.main,
  color: 'white',
  borderRadius: '6px',
  fontSize: '13px',
  height: 'max-content',
  '&:hover': {
    backgroundColor: darkPrimary.main,
  },
});

export const SdOutlinedButton = styled(SdButton)({
  backgroundColor: 'transparent',
  color: darkPrimary.main,
  border: '1px solid rgba(101, 143, 254, 0.5)',
  '&:hover': {
    backgroundColor: 'transparent',
  },
});

export const SdTextButton = styled(SdOutlinedButton)({
  backgroundColor: 'transparent',
  color: darkPrimary.main,
  border: '0px solid',
});
