import { Box, Typography } from '@material-ui/core';
import { WarningSharp } from '@material-ui/icons';
import { useCallback, useEffect, useState } from 'react';
import { StorageService } from 'src/api/storage-service';
import { darkBackground, darkSecondary } from 'src/colors';
import { Clients } from 'src/icons/clients';

interface IMountedShares {
  fileSystem: any,
  clientMachine: string,
  reloadMountShare:boolean
}

export const MountedShares = (props: IMountedShares) => {
  const { fileSystem, clientMachine, reloadMountShare } = props;

  const [mountedShares, setMountedShares] = useState([]);

  const getFileSystemMountedShares = useCallback(async (configName: string, basePath: string) => {
    const result = await StorageService.getFileSystemMountedShares(clientMachine, configName, basePath);
    setMountedShares(() => result);
  }, [clientMachine]);

  useEffect(() => {
    if (fileSystem?.name) {
      getFileSystemMountedShares(fileSystem?.name, fileSystem?.base);
    }

    return setMountedShares(() => []);
  }, [fileSystem?.name, reloadMountShare]);

  return (
    <Box height="100%" sx={{ display: 'flex', minWidth: '276px', flexDirection: 'column', backgroundColor: darkBackground.paper }}>
      <Typography sx={{ display: 'flex', justifyContent: 'start', alignItems: 'center', lineHeight: 'unset', p: '6px 24px', backgroundColor: `${darkSecondary.main}80` }} variant="subtitle1">
        Mounted Shares
      </Typography>

      {
        fileSystem?.name ? (
          <>
            <Box sx={{ display: 'flex', flexDirection: 'column', p: '6px 24px', borderBottom: '1px solid', borderColor: darkBackground.dark }}>
              <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle2">{fileSystem?.name}</Typography>
                {
                  fileSystem?.mountStatus?.toLowerCase()?.includes('issues found') ? (
                    <WarningSharp fontSize="small" color="warning" />
                  ) : (
                    <Clients fontSize="small" viewBox="0 0 20 20" />
                  )
                }
              </Box>

              <Typography
                variant="subtitle2"
                fontWeight={300}
                color={fileSystem?.mountStatus?.toLowerCase()?.includes('issues found') && 'warning.main'}
              >
                {fileSystem?.mountStatus?.toLowerCase()?.replace('(issues found)', '')?.trim()}
              </Typography>
            </Box>

            {
              mountedShares.length > 0 && (
                <Box sx={{ display: 'flex', flexDirection: 'column', p: '2px 24px', overflowY: 'scroll' }}>
                  <Typography sx={{ color: darkSecondary.dark, fontSize: '12px', fontWeight: '400', lineHeight: 'unset' }}>Share Name</Typography>

                  {
                    mountedShares.map((share, index) => <Typography key={`${share?.name}-${index.toString()}`} sx={{ fontSize: '12px', fontWeight: '400', lineHeight: 'unset' }}>{share?.name}</Typography>)
                  }
                </Box>
              )
            }
          </>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', p: '6px 24px' }}>
            <Typography variant="subtitle2">Please select file system</Typography>
          </Box>
        )
      }
    </Box>
  );
};
