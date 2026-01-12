/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, FormControl, MenuItem, Select, Typography } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { connectionIcons } from 'src/shared/utils/file-system-connnection-icons';

export const StepsForFileSystemGuide = (connectionList: any[], existingConnection: string, setResetSteps: any) => {
  const [tourValues, setTourValues] = useState({
    connection: 'select'
  });
  const [selectedVendor, setSelectedVendor] = useState('');

  useEffect(() => {
    if (existingConnection?.length) {
      setTourValues((prev) => ({ ...prev, connection: existingConnection }));
    } else {
      setTourValues((prev) => ({ ...prev, connection: 'select' }));
    }
  }, [existingConnection]);

  useEffect(() => {
    if (tourValues?.connection?.length) {
      if (tourValues?.connection === 'select') {
        setSelectedVendor('select');
      } else {
        setSelectedVendor(connectionList?.find((e) => e?.name === tourValues?.connection)?.vendor);
      }
    }
  }, [tourValues?.connection]);

  useEffect(() => {
    setResetSteps(true);
    setTimeout(() => {
      setResetSteps(false);
    }, 3000);
  }, [tourValues?.connection]);

  const SelectConfigGuide = () => (
    <Box sx={{ minWidth: 120 }}>
      <FormControl fullWidth>
        <Select
          id="tour-config"
          value={tourValues?.connection}
          onChange={(e) => {
            setTourValues((prev) => ({ ...prev, connection: e?.target?.value }));
          }}
          sx={{ marginBottom: '15px' }}
        >
          <MenuItem disabled value="select">Select Connection</MenuItem>
          {
            connectionList.map((connection, index) => {
              const { name } = connection;
              return (
                <MenuItem key={`connection-${name}-${index.toString()}-key`} value={name}>
                  {' '}
                  <Box display="flex" alignItems="center" gap={2}>
                    {connectionIcons[connection?.name]}
                    {name}
                  </Box>
                </MenuItem>
              );
            })
          }
        </Select>
      </FormControl>
    </Box>
  );

  switch (selectedVendor) {
    case 'select':
      return [
        {
          title: 'Please select connection',
          content: (
            <Box>
              {SelectConfigGuide()}
              {/* <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Please select connection from list.
              </Typography> */}
            </Box>
          ),
          step: 1,
        }
      ];

    case 'avid':
      return [
        {
          step: 1,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Download and install avid nexis client manager on the DNA Fabric server.
                <br />
                <br />
                Here is the link to install nexis client manager on linux operating system.
                <br />
                <Link to="//resources.avid.com/SupportFiles/attach/AvidNEXIS/AvidNEXIS_ClientManagerGuide_v2023.3.0.pdf" style={{ color: '#7B61FF' }} target="_blank">
                  https://resources.avid.com/SupportFiles/attach/AvidNEXIS/
                  AvidNEXIS_ClientManagerGuide_v2023.3.0.pdf
                </Link>
              </Typography>
            </Box>
          )
        },
        {
          step: 2,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400, textAlign: 'justify' }}>
                Open the terminal session on the DNA Fabric Server and edit the /etc/hosts file using vi command as shown below.
                <p style={{ color: 'orange' }}>vi /etc/hosts</p>
              </Typography>
            </Box>
          )
        },
        {
          step: 3,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Press i key to enter into the insert mode and add the ip address and the nexis name at the end of the file as shown in the screenshot below.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-avid-3.png'
        },
        {
          step: 4,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Save the file by pressing Press Esc to enter Command mode, and then type :wq to write and quit the file.
              </Typography>
            </Box>
          )
        },
        {
          step: 5,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Open the AvidRegistry file under /etc folder location using the vi command as shown below.
                <p style={{ color: 'orange' }}>vi /etc/AvidRegistry</p>
              </Typography>
            </Box>
          )
        },
        {
          step: 6,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Press i key to enter in the insert mode and remove the # at the start of the highlighted line below.
              </Typography>
            </Box>
          )
        },
        {
          step: 7,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Replace the ip addresses at the end of the line with the nexis ip address as shown in the screenshot below.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-avid-7.png'
        },
        {
          step: 8,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png'
        },
        {
          step: 9,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the Storage section, select “File System” and click on the “Add File System” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-fs-config.png'
        },
        {
          step: 10,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                {`Enter the config name and select “${tourValues?.connection}” from the provider dropdown menu as shown in the window.`}
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-avid-10.png'
        },
        {
          step: 11,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the nexis name in the “Hostname” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-avid-11.png'
        },
        {
          step: 12,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the user credentials in the Username and Password fields.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-avid-12.png'
        },
        {
          step: 13,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the folder path in the “Base Mount” field where you would like the workspaces mounted.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-avid-13.png'
        },
        {
          step: 14,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the nexis administrator user credentials in the “Admin Username” and “Admin Password” fields.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-avid-14.png'
        },
        {
          step: 15,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-avid-15.png'
        },
        {
          step: 16,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                {`The new ${tourValues?.connection} filesystem config is now added.`}
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-avid-16.png'
        },
      ];

    case 'smb':
      return [
        {
          step: 1,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png'
        },
        {
          step: 2,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400, textAlign: 'justify' }}>
                Go to the Storage section, select “File System” and click on the “Add File System” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-fs-config.png'
        },
        {
          step: 3,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                {`Enter the config name and select “${tourValues?.connection}” from the provider dropdown menu as shown in the window.`}
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-smb-3.png'
        },
        {
          step: 4,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the hostname or ip address of the storage server in the “Hostname” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-smb-4.png'
        },
        {
          step: 5,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the user credentials in the “Username” and “Password” fields.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-smb-5.png'
        },
        {
          step: 6,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the folder path in the “Base Mount” field where you would like the workspaces mounted.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-smb-6.png'
        },
        {
          step: 7,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-smb-7.png'
        },
        {
          step: 8,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                {`The new ${tourValues?.connection} filesystem config is now added.`}
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-smb-8.png'
        },
      ];

    case 'nfs':
      return [
        {
          step: 1,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png'
        },
        {
          step: 2,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400, textAlign: 'justify' }}>
                Go to the Storage section, select “File System” and click on the “Add File System” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-fs-config.png'
        },
        {
          step: 3,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                {`Enter the config name and select “${tourValues?.connection}” from the provider dropdown menu as shown in the window.`}
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-nfs-3.png'
        },
        {
          step: 4,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the hostname or ip address of the storage server in the “Hostname” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-nfs-4.png'
        },
        {
          step: 5,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the user credentials in the “Username” and “Password” fields.
                <p style={{ color: 'orange' }}>{`Note: The Username and Password fields are optional for the ${tourValues?.connection} configuration.`}</p>
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-nfs-5.png'
        },
        {
          step: 6,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the folder path in the “Base Mount” field where you would like the workspaces mounted.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-nfs-6.png'
        },
        {
          step: 7,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-nfs-7.png'
        },
        {
          step: 8,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                {`The new ${tourValues?.connection} filesystem config is now added.`}
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-nfs-8.png'
        },
      ];

    case 'lucid':
      return [
        {
          step: 1,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                To add a new LucidLink config, you will need to install the LucidLink client application on the Linux Datamanager machine that will be transferring data to and from the LucidLink server.
              </Typography>
            </Box>
          ),
        },
        {
          step: 2,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400, textAlign: 'justify' }}>
                Open the terminal application on the dnafabric linux datamanger machine and run the following command to download the rpm file.
                <br />
                <br />
                <p style={{ color: 'orange' }}>wget https://www.lucidlink.com/download/latest/lin64-rpm/stable/ -O lucidinstaller.rpm</p>
              </Typography>
            </Box>
          ),
        },
        {
          step: 3,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Run the following command to install the LuciLink client application.
                <br />
                <br />
                <p style={{ color: 'orange' }}>yum install lucidinstaller.rpm</p>
              </Typography>
            </Box>
          ),
        },
        {
          step: 4,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png'
        },
        {
          step: 5,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the  Storage section, select “File System” and click on the “Add File System” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-fs-config.png'
        },
        {
          step: 6,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the config name and select “Lucid Link” from the provider dropdown menu as shown in the window.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-lucid-6.png'
        },
        {
          step: 7,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter 127.0.0.1 in the “Hostname” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-lucid-7.png'
        },
        {
          step: 8,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the user credentials in the “Username” and “Password” fields.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-lucid-8.png'
        },
        {
          step: 9,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the folder path in the “Base Mount” field where you would like the workspaces mounted.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-lucid-9.png'
        },
        {
          step: 10,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “+” icon to enter the lucidlink filespace name.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-lucid-10.png'
        },
        {
          step: 11,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the filespace.domain name and click on the “Add” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-lucid-11.png'
        },
        {
          step: 12,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-lucid-12.png'
        },
        {
          step: 13,
          title: `Set up Config for ${tourValues?.connection}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                The new Lucid Link filesystem config is now added.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/fs-lucid-13.png'
        },
      ];

    default:
      return [
        {
          title: 'No help available for this connection',
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Please select another connection from list.
              </Typography>
            </Box>
          ),
          step: 1,
        }
      ];
  }
};
