import { styled, StyledComponentProps } from '@material-ui/core';
import { CSSProperties } from '@material-ui/core/styles/createMixins';

const ContainerDiv = styled('div')(
  () => ({
    width: '100%',
    backgroundColor: '#000000',
    borderRadius: '8px',
    boxShadow: '0px 0px 0px 1px #65676E',
    padding: '24px',
    display: 'flex',
    maxHeight: 'calc(100vh - 315px)',
    height: 'calc(100vh - 315px)',
    flexDirection: 'column',
    '&::-webkit-scrollbar': {
      width: 0
    },
    overflow: 'auto'
  })
);

interface ISdPageContainer extends StyledComponentProps {
  children: React.ReactNode,
  sx?: CSSProperties
}

export const SdPageContainer = (props: ISdPageContainer) => {
  const { children, sx } = props;

  return (
    <ContainerDiv sx={{ ...sx }}>
      {children}
    </ContainerDiv>
  );
};
