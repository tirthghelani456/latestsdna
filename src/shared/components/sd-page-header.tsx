import { Box, IconButton, Typography } from '@material-ui/core';
import { Info } from '@material-ui/icons';
import { Helmet } from 'react-helmet-async';

interface ISdPageHeader {
  header: string | React.ReactElement,
  headerAction?: string | React.ReactElement,
  subHeader?: string | React.ReactElement,
  subHeaderAction?: string | React.ReactElement,
  padding?: string,
  isInfoIcon?: boolean,
  handleClick?: () => void;
}

export const SdPageHeader = (props: ISdPageHeader) => {
  const { header, headerAction, subHeader, subHeaderAction, padding = '20px 24px', isInfoIcon = false, handleClick } = props;
  return (
    <>
      <Helmet>
        <title>
          {header}
          {' '}
          | DNAfabric
        </title>
      </Helmet>

      <Box sx={{ p: padding, width: '100%' }}>
        <Box
          sx={{
            alignItems: 'center',
            display: 'flex',
            justifyContent: 'space-between'
          }}
        >
          <Box sx={{ display: 'flex' }}>
            <Typography
              color="textPrimary"
              variant="h4"
            >
              {header}
            </Typography>
            {isInfoIcon && (
            <Box sx={{ display: 'flex', alignItems: 'center', ml: '10px' }}>
              {' '}
              <IconButton
                color="primary"
                onClick={handleClick}
                sx={{ padding: '0px' }}
              >
                <Info />
              </IconButton>
            </Box>
            )}
          </Box>

          {
            headerAction && (
              <>
                {headerAction}
              </>
            )
          }
        </Box>

        {
          (subHeader || subHeaderAction) && (
            <Box
              sx={{
                alignItems: 'center',
                display: 'flex',
                justifyContent: 'space-between'
              }}
            >
              {
                subHeader && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'text.secondary' }}>
                    {subHeader}
                  </Box>
                )
              }

              {subHeaderAction}
            </Box>
          )
        }
      </Box>
    </>
  );
};
