import styled from '@emotion/styled';
import { Box } from '@material-ui/core';

export const BoxStyle = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  padding: '20px 24px',
  gap: '20px',
  flex: 1,
  overflow: 'hidden',
}));

export const BoxStyleSecond = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  gap: '16px',
  flexWrap: 'wrap'
}));
