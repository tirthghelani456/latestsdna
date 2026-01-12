/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, FormControl, Grid, MenuItem, Select, Typography } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { connectionIcons } from 'src/shared/utils/object-config-icons';

export const StepsForGuide = (
  tourProvider: string,
  setTourProvider: (id?: string) => void,
  providerList: any[],
) => {
  const [s3Config, setS3Config] = useState('Wasabi');
  const [currentProvider, setCurrentProvider] = useState('');

  const SelectConfigGuide = () => (
    <Box sx={{ minWidth: 120 }}>
      <FormControl fullWidth>
        <Select
          id="tour-config"
          value={tourProvider}
          onChange={(e) => {
            setTourProvider(e?.target?.value);
          }}
          sx={{ marginBottom: '15px' }}
          MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
        >
          {
                providerList.map((provider: any, index) => (
                  <MenuItem
                    data-testid={`objectProvider${index}`}
                    key={provider?.name}
                    value={provider?.name}
                  >
                    <Box display="flex" gap={2} alignItems="center">
                      {connectionIcons[provider?.name]}
                      {provider?.desc}
                    </Box>
                  </MenuItem>
                ))
              }
        </Select>
      </FormControl>
    </Box>
  );

  useEffect(() => {
    if (tourProvider?.length) {
      setCurrentProvider(providerList?.find((e) => e?.name === tourProvider)?.desc);
    }
  }, [tourProvider]);

  const s3CompatibleConfig = () => (
    <Box sx={{ minWidth: 120 }}>
      <FormControl fullWidth>
        <Select
          id="tour-config"
          value={s3Config}
          onChange={(e) => {
            setS3Config(e?.target?.value);
          }}
          sx={{ marginBottom: '15px' }}
        >
          <MenuItem key="wasabi" value="Wasabi">Wasabi</MenuItem>
        </Select>
      </FormControl>
    </Box>
  );

  switch (tourProvider) {
    case 'amazon':
      return [
        {
          step: 1,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login  to your AWS management console account.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/amazon-1.png',
        },
        {
          step: 2,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400, textAlign: 'justify' }}>
                On the top right corner, click on the account name and select “My Security Credentials” from the drop down menu.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/amazon-2.png',
        },
        {
          step: 3,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the “Access Keys” section and click on the “Create New Access Key” button.
              </Typography>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Note : AWS will generate a pair of access and secret keys. Download and save both keys.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/amazon-3.png',
        },
        {
          step: 4,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Note the text in the “Region last used section”. For example, it is “us-west-1” in the screenshot below.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/amazon-4.png',
        },
        {
          step: 5,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png',
        },
        {
          step: 6,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the “Storage” section, select “Remote” and click on the “Add Remote Config” button as shown in the screenshot below.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-config.png',
        },
        {
          step: 7,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the config name and select “AWS S3” from the provider dropdown menu as shown in the window.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/amazon-7.png',
        },
        {
          step: 8,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the Access key and Secret key from Step 4[1] [2].
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/amazon-8.png',
        },
        {
          step: 9,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the Region and the Location Constraint from Step 5.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/amazon-9.png',
        },
        {
          step: 10,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, add a bucket list in the “bucket_list” input to limit this configuration to the list of buckets provided.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/amazon-10.png',
        },
        {
          step: 11,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, assign the configuration to a set of users or groups.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/user-group-access.png',
        },
        {
          step: 12,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button to save your configuration.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/amazon-12.png',
        },
        {
          step: 13,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                The new AWS S3 config will be added.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/amazon-13.png',
        },
      ];

    case 'azure-blob':
      return [
        {
          step: 1,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your Azure account web portal.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/azure-1.png',
        },
        {
          step: 2,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400, textAlign: 'justify' }}>
                Click on your storage account. For example, it is “fabricautomation” in this example.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/azure-2.png',
        },
        {
          step: 3,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on “Access Keys” and note the value in the “Key” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/azure-3.png',
        },
        {
          step: 4,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Shared access signature”.
              </Typography>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Note : Check the “Service”, “Container” and “Remote” boxes.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/azure-4.png',
        },
        {
          step: 5,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Generate SAS and connection string” button.
              </Typography>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Note the generated SAS and connection string.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/azure-5.png',
        },
        {
          step: 6,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png',
        },
        {
          step: 7,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the “Storage” section, select “Remote” and click on the “Add Remote Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-config.png',
        },
        {
          step: 8,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the cloud config name and select “Microsoft Azure” from the provider dropdown menu.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/azure-8.png',
        },
        {
          step: 9,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the storage account name in the “account” field. For example, it is fabricautomation from Step 2.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/azure-9.png',
        },
        {
          step: 10,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the “key” value from Step 3.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/azure-10.png',
        },
        {
          step: 11,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the “sas_url” and “AZConnectString” value from Step 7.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/azure-11.png',
        },
        {
          step: 12,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, add a bucket list in the “bucket_list” input to limit this configuration to the list of buckets provided.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/azure-12.png',
        },
        {
          step: 13,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, assign the configuration to a set of users or groups.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/user-group-access.png',
        },
        {
          step: 14,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button to save your configuration.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/azure-14.png',
        },
        {
          step: 15,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                The new Microsoft Azure config will be added.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/azure-15.png',
        },
      ];

    case 's3-compatible':
      return [
        {
          step: 1,
          title: `Set up Remote Config for ${currentProvider} ${s3Config}`,
          content: (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>{SelectConfigGuide()}</Grid>
                <Grid item xs={6}>{s3CompatibleConfig()}</Grid>
              </Grid>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your Wasabi account web portal.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/s3-wasabi-1.png',
        },
        {
          step: 2,
          title: `Set up Remote Config for ${currentProvider} ${s3Config}`,
          content: (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>{SelectConfigGuide()}</Grid>
                <Grid item xs={6}>{s3CompatibleConfig()}</Grid>
              </Grid>
              <Typography sx={{ fontSize: '14px', fontWeight: 400, textAlign: 'justify' }}>
                Click on the “Access keys”.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/s3-wasabi-2.png',
        },
        {
          step: 3,
          title: `Set up Remote Config for ${currentProvider} ${s3Config}`,
          content: (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>{SelectConfigGuide()}</Grid>
                <Grid item xs={6}>{s3CompatibleConfig()}</Grid>
              </Grid>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Create Access Key” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/s3-wasabi-3.png',
        },
        {
          step: 4,
          title: `Set up Remote Config for ${currentProvider} ${s3Config}`,
          content: (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>{SelectConfigGuide()}</Grid>
                <Grid item xs={6}>{s3CompatibleConfig()}</Grid>
              </Grid>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Wasabi will generate a pair of access and secret keys. Download and save both keys.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/s3-wasabi-4.png',
        },
        {
          step: 5,
          title: `Set up Remote Config for ${currentProvider} ${s3Config}`,
          content: (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>{SelectConfigGuide()}</Grid>
                <Grid item xs={6}>{s3CompatibleConfig()}</Grid>
              </Grid>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png',
        },
        {
          step: 6,
          title: `Set up Remote Config for ${currentProvider} ${s3Config}`,
          content: (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>{SelectConfigGuide()}</Grid>
                <Grid item xs={6}>{s3CompatibleConfig()}</Grid>
              </Grid>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the “Storage” section, select “Remote” and click on the “Add Remote Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-config.png',
        },
        {
          step: 7,
          title: `Set up Remote Config for ${currentProvider} ${s3Config}`,
          content: (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>{SelectConfigGuide()}</Grid>
                <Grid item xs={6}>{s3CompatibleConfig()}</Grid>
              </Grid>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the cloud config name and select “S3 Compatible” from the provider dropdown menu.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/s3-wasabi-7.png',
        },
        {
          step: 8,
          title: `Set up Remote Config for ${currentProvider} ${s3Config}`,
          content: (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>{SelectConfigGuide()}</Grid>
                <Grid item xs={6}>{s3CompatibleConfig()}</Grid>
              </Grid>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the “access_key_id” and  “secret_access_key” values from Step 3.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/s3-wasabi-8.png',
        },
        {
          step: 9,
          title: `Set up Remote Config for ${currentProvider} ${s3Config}`,
          content: (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>{SelectConfigGuide()}</Grid>
                <Grid item xs={6}>{s3CompatibleConfig()}</Grid>
              </Grid>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the “endpoint” URL link address specific to your  bucket  region. For example, it is
                {' '}
                <Link style={{ color: '#7B61FF' }} to="#"> http://s3.us-west-1.wasabisys.com </Link>
                {' '}
                for the bucket region in us-west-1.
                Here is  the link to Wasabi Service  URLs for different  regions.
                <Link
                  style={{ color: '#7B61FF' }}
                  to="//wasabi-support.zendesk.com/hc/en-us/articles/360015106031-What-are-the-service-URLs-for-Wasabi-s-different-regions-"
                  target="_blank"
                >
                  https://wasabi-support.zendesk.com/hc/en-us/articles/360015106031-What-are-the-service-URLs-for-Wasabi-s-different-regions-
                </Link>
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/s3-wasabi-9.png',
        },
        {
          step: 10,
          title: `Set up Remote Config for ${currentProvider} ${s3Config}`,
          content: (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>{SelectConfigGuide()}</Grid>
                <Grid item xs={6}>{s3CompatibleConfig()}</Grid>
              </Grid>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, add a bucket list in the “bucket_list” input to limit this configuration to the list of buckets provided.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/s3-wasabi-10.png',
        },
        {
          step: 11,
          title: `Set up Remote Config for ${currentProvider} ${s3Config}`,
          content: (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>{SelectConfigGuide()}</Grid>
                <Grid item xs={6}>{s3CompatibleConfig()}</Grid>
              </Grid>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, assign the configuration to a set of users or groups.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/user-group-access.png',
        },
        {
          step: 12,
          title: `Set up Remote Config for ${currentProvider} ${s3Config}`,
          content: (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>{SelectConfigGuide()}</Grid>
                <Grid item xs={6}>{s3CompatibleConfig()}</Grid>
              </Grid>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button to save your configuration.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/s3-wasabi-12.png',
        },
        {
          step: 13,
          title: `Set up Remote Config for ${currentProvider} ${s3Config}`,
          content: (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>{SelectConfigGuide()}</Grid>
                <Grid item xs={6}>{s3CompatibleConfig()}</Grid>
              </Grid>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                The new Wasabi (S3 Compatible) cloud config is now added.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/s3-wasabi-13.png',
        },
      ];

    case 'backblaze-B2':
      return [
        {
          step: 1,
          title: `Set up Remote Config for ${currentProvider} (B2)`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to the backblaze account portal.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/backblaze-1.png',
        },
        {
          step: 2,
          title: `Set up Remote Config for ${currentProvider} (B2)`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400, textAlign: 'justify' }}>
                Click on the “Application keys”.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/backblaze-2.png',
        },
        {
          step: 3,
          title: `Set up Remote Config for ${currentProvider} (B2)`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Generate New Master Application Key” button. Save the generated master key.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/backblaze-4.png',
        },
        {
          step: 4,
          title: `Set up Remote Config for ${currentProvider} (B2)`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on  the “Add a New Application Key” button. Save the generated application key.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/backblaze-4.png',
        },
        {
          step: 5,
          title: `Set up Remote Config for ${currentProvider} (B2)`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png',
        },
        {
          step: 6,
          title: `Set up Remote Config for ${currentProvider} (B2)`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the “Storage” section, select “Remote” and click on the “Add Remote Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-config.png',
        },
        {
          step: 7,
          title: `Set up Remote Config for ${currentProvider} (B2)`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the cloud config name and select “Backblaze B2” from the provider dropdown menu as shown in the window.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/backblaze-7.png',
        },
        {
          step: 8,
          title: `Set up Remote Config for ${currentProvider} (B2)`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the value in the “account” field from Step 4.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/backblaze-8.png',
        },
        {
          step: 9,
          title: `Set up Remote Config for ${currentProvider} (B2)`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the value in the “key” field from Step 3.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/backblaze-9.png',
        },
        {
          step: 10,
          title: `Set up Remote Config for ${currentProvider} (B2)`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, add a bucket list in the “bucket_list” input to limit this configuration to the list of buckets provided.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/backblaze-10.png',
        },
        {
          step: 11,
          title: `Set up Remote Config for ${currentProvider} (B2)`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, assign the configuration to a set of users or groups.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/user-group-access.png',
        },
        {
          step: 12,
          title: `Set up Remote Config for ${currentProvider} (B2)`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button to save your configuration.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/backblaze-12.png',
        },
        {
          step: 13,
          title: `Set up Remote Config for ${currentProvider} (B2)`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                The new Backblaze B2 config is now added.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/backblaze-13.png',
        },
      ];

    case 'google-cloud':
      return [
        {
          step: 1,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to the google cloud web console.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleCloud-1.png',
        },
        {
          step: 2,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400, textAlign: 'justify' }}>
                Select your “project” from the drop down menu.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleCloud-2.png',
        },
        {
          step: 3,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Note the Project number.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleCloud-3.png',
        },
        {
          step: 4,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                To  generate the google cloud token, you will need the rclone application installed on the Mac or Windows machine.
                <br />
                <br />
                Why do I need to install rclone? Under the hood, DNAfabric utilizes rclone to scan your cloud bucket. This requires rclone to authenticate against your cloud account. To do the authentication you will need rclone on any system to generate the key. Follow the steps below.
                <br />
                <br />
                Click here to install rclone on various operating systems.
                <br />
                <Link
                  to="//rclone.org/install/"
                  target="_blank"
                  style={{ color: '#7B61FF' }}
                >
                  https://rclone.org/install/
                </Link>
              </Typography>
            </Box>
          ),
        },
        {
          step: 5,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Follow the instructions in the link below to generate the token using rclone.
                <br />
                <Link
                  to="//rclone.org/googlecloudstorage/"
                  style={{ color: '#7B61FF' }}
                  target="_blank"
                >
                  https://rclone.org/googlecloudstorage/
                </Link>
              </Typography>
              <Typography sx={{ fontSize: '14px', fontWeight: 400, marginTop: '15px' }}>
                Note the token generated from above.
              </Typography>
            </Box>
          ),
        },
        {
          step: 6,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png',
        },
        {
          step: 7,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the “Storage” section, select “Remote” and click on the “Add Remote Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-config.png',
        },
        {
          step: 8,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the cloud config name and select “Google Cloud” from the provider dropdown as shown in the window.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleCloud-8.png',
        },
        {
          step: 9,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the value in the “project_number” from Step 3.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleCloud-9.png',
        },
        {
          step: 10,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the value from Step 6 in the “token” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleCloud-10.png',
        },
        {
          step: 11,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, add a bucket list in the “bucket_list” input to limit this configuration to the list of buckets provided.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleCloud-11.png',
        },
        {
          step: 12,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, assign the configuration to a set of users or groups.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/user-group-access.png',
        },
        {
          step: 13,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleCloud-13.png',
        },
        {
          step: 14,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                The new Google Cloud config is now added.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleCloud-14.png',
        },
      ];

    case 'dropbox':
      return [
        {
          step: 1,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                To generate the dropbox key, you will need rclone installed on the Mac or Windows machine.
                <br />
                <br />
                Why do I need to install rclone? Under the hood, DNAfabric utilizes rclone to scan your cloud bucket. This requires rclone to authenticate against your cloud account. To do the authentication you will need rclone on any system to generate the key. Follow the steps below.
                <br />
                <br />
                Click here to install rclone on various operating systems.
                <br />
                <Link
                  to="//rclone.org/install/"
                  target="_blank"
                  style={{ color: '#7B61FF' }}
                >
                  https://rclone.org/install/
                </Link>
              </Typography>
              <Typography sx={{ fontSize: '14px', fontWeight: 400, textAlign: 'justify' }}>
                Open the terminal application on mac/windows  and run the following command.
                <p style={{ color: 'orange' }}>rclone authorize dropbox</p>
              </Typography>
            </Box>
          ),
        },
        {
          step: 2,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the  dropbox user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/dropBox-2.png',
        },
        {
          step: 3,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the  “Allow” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/dropBox-3.png',
        },
        {
          step: 4,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                A Success message will be displayed on the screen.
              </Typography>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Note : Switch to the terminal window.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/dropBox-4.png',
        },
        {
          step: 5,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Note the access key generated.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/dropBox-5.png',
        },
        {
          step: 6,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png',
        },
        {
          step: 7,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the “Storage” section, select “Remote” and click on the “Add Remote Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-config.png',
        },
        {
          step: 8,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the cloud config name and select “Dropbox” from the provider dropdown as shown in the window.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/dropbox-8.png',
        },
        {
          step: 9,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the value from Step 7 in the “token” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/dropbox-9.png',
        },
        {
          step: 10,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, add a bucket list in the “bucket_list” input to limit this configuration to the list of buckets provided.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/dropbox-10.png',
        },
        {
          step: 11,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, assign the configuration to a set of users or groups.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/user-group-access.png',
        },
        {
          step: 12,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/dropbox-12.png',
        },
        {
          step: 13,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                The new Dropbox cloud config is now added.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/dropbox-13.png',
        },
      ];

    case 'box':
      return [
        {
          step: 1,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                To generate the Box access key, you will need rclone installed on a Mac or Windows machine.
                <br />
                <br />
                Why do I need to install rclone? Under the hood, DNAfabric utilizes rclone to scan your cloud bucket. This requires rclone to authenticate against your cloud account. To do the authentication you will need rclone on any system to generate the key. Follow the steps below.
                <br />
                <br />
                Click here to install rclone on various operating systems.
                <br />
                <Link
                  to="//rclone.org/install/"
                  target="_blank"
                  style={{ color: '#7B61FF' }}
                >
                  https://rclone.org/install/
                </Link>
              </Typography>
            </Box>
          ),
        },
        {
          step: 2,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400, textAlign: 'justify' }}>
                Open the terminal application on mac/windows  and run the following command.
                <p style={{ color: 'orange' }}>rclone authorize box</p>
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/box-2.png',
        },
        {
          step: 3,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the Box user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/box-3.png',
        },
        {
          step: 4,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Grant access to Box” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/box-4.png',
        },
        {
          step: 5,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                A Success message will be displayed on the window.
              </Typography>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Note : Switch to the terminal window.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/dropBox-5.png',
        },
        {
          step: 6,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Note the access key generated.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/box-6.png',
        },
        {
          step: 7,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png',
        },
        {
          step: 8,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the “Storage” section, select “Remote” and click on the “Add Remote Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-config.png',
        },
        {
          step: 9,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the cloud config name and select Box from the provider dropdown menu as shown in the window.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/box-9.png',
        },
        {
          step: 10,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the value from Step 7 in the “token” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/box-10.png',
        },
        {
          step: 11,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, add a bucket list in the “bucket_list” input to limit this configuration to the list of buckets provided.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/box-11.png',
        },
        {
          step: 12,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, assign the configuration to a set of users or groups.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/user-group-access.png',
        },
        {
          step: 13,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/box-13.png',
        },
        {
          step: 14,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                The new Box cloud config is now added.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/box-14.png',
        },
      ];

    case 'google-drive':
      return [
        {
          step: 1,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your Google Drive user account.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleCloud-1.png',
        },
        {
          step: 2,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400, textAlign: 'justify' }}>
                Go to your folder location.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleDrive-2.png',
        },
        {
          step: 3,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Note the folder id displayed on the window.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleDrive-3.png',
        },
        {
          step: 4,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                To generate the google drive access token, you will need rclone installed on a Mac or Windows machine.
                <br />
                <br />
                Why do I need to install rclone? Under the hood, DNAfabric utilizes rclone to scan your cloud bucket. This requires rclone to authenticate against your cloud account. To do the authentication you will need rclone on any system to generate the key. Follow the steps below.
                <br />
                <br />
                Click here to install rclone on various operating systems.
                <br />
                <Link
                  to="//rclone.org/install/"
                  target="_blank"
                  style={{ color: '#7B61FF' }}
                >
                  https://rclone.org/install/
                </Link>
              </Typography>
            </Box>
          ),
        },
        {
          step: 5,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Use the link below to generate the access token for google drive cloud.
                <br />
                <Link
                  to="//rclone.org/drive/"
                  target="_blank"
                  style={{ color: '#7B61FF' }}
                >
                  https://rclone.org/drive/
                </Link>
              </Typography>
            </Box>
          ),
        },
        {
          step: 6,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Note the token generated from Step 5.
              </Typography>
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Note : On the terminal screen, type “d” to delete the config and then type “q” to quit the rclone application.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleDrive-6.png',
        },
        {
          step: 7,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png',
        },
        {
          step: 8,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the “Storage” section, select “Remote” and click on the “Add Remote Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-config.png',
        },
        {
          step: 9,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the cloud config name and select “Google Drive” from the provider dropdown menu as shown in the window.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleDrive-9.png',
        },
        {
          step: 10,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the value from Step 3 in the “root_folder_id” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleDrive-10.png',
        },
        {
          step: 11,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the value from Step 6 in the “token” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleDrive-11.png',
        },
        {
          step: 12,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, add a bucket list in the “bucket_list” input to limit this configuration to the list of buckets provided.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleDrive-12.png',
        },
        {
          step: 13,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, assign the configuration to a set of users or groups.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/user-group-access.png',
        },
        {
          step: 14,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleDrive-14.png',
        },
        {
          step: 15,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                The new Google Drive config is now added.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/googleDrive-15.png',
        },
      ];

    case 'avideod':
      return [
        {
          step: 1,
          title: `Set up Remote Config for ${currentProvider}/File Catalyst`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                To add a new Avid EOD/FileCatalyst config, you will need to install the Filecatalyst transfer agent application on the Datamanager ( MacOS or Linux ) machine that will be transferring data to and from the FileCatalyst server.
              </Typography>
            </Box>
          ),
        },
        {
          step: 2,
          title: `Set up Remote Config for ${currentProvider}/File Catalyst`,
          content: (
            <Box>
              {SelectConfigGuide()}
              The installation instructions for the filecatalyst transfer agent application are listed below.
              <br />
              <br />
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Linux Install:
                <br />
                Download the installer tar file from the link below.
                <br />
                <Link
                  to="//filecatalyst.software/direct.html"
                  target="_blank"
                  style={{ color: '#7B61FF' }}
                >
                  https://filecatalyst.software/direct.html
                </Link>
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/avidEod-2.png',
        },
        {
          step: 3,
          title: `Set up Remote Config for ${currentProvider}/File Catalyst`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Copy the
                {' '}
                <em>fc_transferagent.tar.gz</em>
                {' '}
                file onto the linux Datamanager machine.
                <br />
                Follow the link for the instructions to install.
                <br />
                <Link
                  to="//filecatalyst.software/public/filecatalyst/Direct/3.8.8.56/documentation/transferagent/install-linux.html"
                  target="_blank"
                  style={{ color: '#7B61FF' }}
                >
                  https://filecatalyst.software/public/filecatalyst/Direct/3.8.8.56/
                  documentation/transferagent/install-linux.html
                </Link>
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/avidEod-3.png',
        },
        {
          step: 4,
          title: `Set up Remote Config for ${currentProvider}/File Catalyst`,
          content: (
            <Box>
              {SelectConfigGuide()}
              MacOS Install:
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Download the installer pkg file from the link below.
                <br />
                <Link
                  to="//filecatalyst.software/direct.html"
                  target="_blank"
                  style={{ color: '#7B61FF' }}
                >
                  https://filecatalyst.software/direct.html
                </Link>
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/avidEod-4.png',
        },
        {
          step: 5,
          title: `Set up Remote Config for ${currentProvider}/File Catalyst`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Copy the
                {' '}
                <em>FileCatalystTransferAgent.pkg</em>
                {' '}
                file onto the mac datamanager machine.
                <br />
                Follow the link for the instructions to install.
                <br />
                <Link
                  to="//filecatalyst.software/public/filecatalyst/Direct/3.8.8.56/documentation/transferagent/install-mac.html"
                  target="_blank"
                  style={{ color: '#7B61FF' }}
                >
                  https://filecatalyst.software/public/filecatalyst/Direct/3.8.8.56/
                  documentation/transferagent/install-mac.html
                </Link>
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/avidEod-5.png',
        },
        {
          step: 6,
          title: `Set up Remote Config for ${currentProvider}/File Catalyst`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png',
        },
        {
          step: 7,
          title: `Set up Remote Config for ${currentProvider}/File Catalyst`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the “Storage” section, select “Remote” and click on the “Add Remote Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-config.png',
        },
        {
          step: 8,
          title: `Set up Remote Config for ${currentProvider}/File Catalyst`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the cloud config name and select “AvidEOD” from the provider dropdown menu as shown in the window.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/avidEod-8.png',
        },
        {
          step: 9,
          title: `Set up Remote Config for ${currentProvider}/File Catalyst`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the hostname / ip address of the Avid EOD/FileCatalyst server in the “server_ip” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/avidEod-9.png',
        },
        {
          step: 10,
          title: `Set up Remote Config for ${currentProvider}/File Catalyst`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the port number configured for the Avid EOD/FileCatalyst server in the “server_port” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/avidEod-10.png',
        },
        {
          step: 11,
          title: `Set up Remote Config for ${currentProvider}/File Catalyst`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the  user credentials to connect to the Avid EOD/FileCatalyst server in the “username” and “password” fields.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/avidEod-11.png',
        },
        {
          step: 12,
          title: `Set up Remote Config for ${currentProvider}/File Catalyst`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, assign the configuration to a set of users or groups.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/user-group-access.png',
        },
        {
          step: 13,
          title: `Set up Remote Config for ${currentProvider}/File Catalyst`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/avidEod-13.png',
        },
        {
          step: 14,
          title: `Set up Remote Config for ${currentProvider}/File Catalyst`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                The new Avid EOD config is now added.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/avidEod-14.png',
        },
      ];

    case 'filecatalyst':
      return [
        {
          step: 1,
          title: `Set up Remote Config for Avid EOD/${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                To add a new Avid EOD/FileCatalyst config, you will need to install the Filecatalyst transfer agent application on the Datamanager ( MacOS or Linux ) machine that will be transferring data to and from the FileCatalyst server.
              </Typography>
            </Box>
          ),
        },
        {
          step: 2,
          title: `Set up Remote Config for Avid EOD/${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              The installation instructions for the filecatalyst transfer agent application are listed below.
              <br />
              <br />
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Linux Install:
                <br />
                Download the installer tar file from the link below.
                <br />
                <Link
                  to="//filecatalyst.software/direct.html"
                  target="_blank"
                  style={{ color: '#7B61FF' }}
                >
                  https://filecatalyst.software/direct.html
                </Link>
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/avidEod-2.png',
        },
        {
          step: 3,
          title: `Set up Remote Config for Avid EOD/${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Copy the
                {' '}
                <em>fc_transferagent.tar.gz</em>
                {' '}
                file onto the linux Datamanager machine.
                <br />
                Follow the link for the instructions to install.
                <br />
                <Link
                  to="//filecatalyst.software/public/filecatalyst/Direct/3.8.8.56/documentation/transferagent/install-linux.html"
                  target="_blank"
                  style={{ color: '#7B61FF' }}
                >
                  https://filecatalyst.software/public/filecatalyst/Direct/3.8.8.56/
                  documentation/transferagent/install-linux.html
                </Link>
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/avidEod-3.png',
        },
        {
          step: 4,
          title: `Set up Remote Config for Avid EOD/${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              MacOS Install:
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Download the installer pkg file from the link below.
                <br />
                <Link
                  to="//filecatalyst.software/direct.html"
                  target="_blank"
                  style={{ color: '#7B61FF' }}
                >
                  https://filecatalyst.software/direct.html
                </Link>
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/avidEod-4.png',
        },
        {
          step: 5,
          title: `Set up Remote Config for Avid EOD/${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Copy the
                {' '}
                <em>FileCatalystTransferAgent.pkg</em>
                {' '}
                file onto the mac datamanager machine.
                <br />
                Follow the link for the instructions to install.
                <br />
                <Link
                  to="//filecatalyst.software/public/filecatalyst/Direct/3.8.8.56/documentation/transferagent/install-mac.html"
                  target="_blank"
                  style={{ color: '#7B61FF' }}
                >
                  https://filecatalyst.software/public/filecatalyst/Direct/3.8.8.56/
                  documentation/transferagent/install-mac.html
                </Link>
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/avidEod-5.png',
        },
        {
          step: 6,
          title: `Set up Remote Config for Avid EOD/${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png',
        },
        {
          step: 7,
          title: `Set up Remote Config for Avid EOD/${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the “Storage” section, select “Remote” and click on the “Add Remote Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-config.png',
        },
        {
          step: 8,
          title: `Set up Remote Config for Avid EOD/${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the cloud config name and select “File Catalyst” from the provider dropdown menu as shown in the window.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/filecatalyst-8.png',
        },
        {
          step: 9,
          title: `Set up Remote Config for Avid EOD/${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the hostname / ip address of the Avid EOD/FileCatalyst server in the “server_ip” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/filecatalyst-9.png',
        },
        {
          step: 10,
          title: `Set up Remote Config for Avid EOD/${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the port number configured for the Avid EOD/FileCatalyst server in the “server_port” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/filecatalyst-10.png',
        },
        {
          step: 11,
          title: `Set up Remote Config for Avid EOD/${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the  user credentials to connect to the Avid EOD/FileCatalyst server in the “username” and “password” fields.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/filecatalyst-11.png',
        },
        {
          step: 12,
          title: `Set up Remote Config for Avid EOD/${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, assign the configuration to a set of users or groups.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/user-group-access.png',
        },
        {
          step: 13,
          title: `Set up Remote Config for Avid EOD/${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/filecatalyst-13.png',
        },
        {
          step: 14,
          title: `Set up Remote Config for Avid EOD/${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                The new File catalyst config is now added.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/filecatalyst-14.png',
        },
      ];

    case 'frameio':
      return [
        {
          step: 1,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your frame.io account.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/frameio-1.png',
        },
        {
          step: 2,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Select the project name and save the project id highlighted in the screenshot below.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/frameio-2.png',
        },
        {
          step: 3,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the account menu dropdown and select “Apps and Integrations” option.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/frameio-3.png',
        },
        {
          step: 4,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Tokens” highlighted in the screenshot below.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/frameio-4.png',
        },
        {
          step: 5,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Generate a Token” highlighted in the screenshot below. Download and save the token.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/frameio-5.png',
        },
        {
          step: 6,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png',
        },
        {
          step: 7,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the “Storage” section, select “Remote” and click on the “Add Remote Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-config.png',
        },
        {
          step: 8,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the cloud config name and select “Frame.io” from the provider dropdown menu as shown in the window.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/frameio-8.png',
        },
        {
          step: 9,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the “project_name” and “project_id” from Step 2.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/frameio-9.png',
        },
        {
          step: 10,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter “FrameIODevKey” from Step 5.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/frameio-10.png',
        },
        {
          step: 11,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, assign the configuration to a set of users or groups.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/user-group-access.png',
        },
        {
          step: 12,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/frameio-12.png',
        },
        {
          step: 13,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                The new Frame.io config is now added successfully.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/frameio-13.png',
        }
      ];

    case 'wan':
      return [
        {
          step: 1,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Download serve.dat and move.dat from the Data Expedition website using the link below.
                <br />
                <Link
                  style={{ color: '#7B61FF' }}
                  to="//www.dataexpedition.com/expedat/Docs/Setup/choosing.html"
                  target="_blank"
                >
                  https://www.dataexpedition.com/expedat/Docs/Setup/choosing.html
                </Link>
              </Typography>
            </Box>
          ),
        },
        {
          step: 2,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Install serve.dat  on the target machine and move.dat on the client using the link below.
                <br />
                <Link
                  style={{ color: '#7B61FF' }}
                  to="//www.dataexpedition.com/expedat/Docs/Setup/others.html"
                  target="_blank"
                >
                  https://www.dataexpedition.com/expedat/Docs/Setup/others.html
                </Link>
              </Typography>
            </Box>
          ),
        },
        {
          step: 3,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Run the following command on the dnafabric client machine to add ssh keys.
              </Typography>
              <p style={{ color: 'white', fontWeight: 'bold', fontSize: '14px' }}>{'/opt/sdna/bin/generate_keys_wan.sh <username of the target machine>@<ip address of the target machine>'}</p>
            </Box>
          ),
          imgPath: '/static/user-guide-images/wan-3.png',
        },
        {
          step: 4,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Run the following command on the  dnafabric client machine running move.dat application.
                <p style={{ color: 'white', fontSize: '14px' }}>{'movedat -p 8080 -A <username>:<password>@<ip address of the server machine>:'}</p>
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/wan-4.png',
        },
        {
          step: 5,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png',
        },
        {
          step: 6,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the “Storage” section, select “Remote” and click on the “Add Remote Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-config.png',
        },
        {
          step: 7,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the config name and select “WAN/UDP” from the provider dropdown menu as shown in the window
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/wan-7.png',
        },
        {
          step: 8,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the “username” of the target machine where server.dat is installed from Step 2.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/wan-8.png',
        },
        {
          step: 9,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the target  folder path in the “default_path” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/wan-8.png',
        },
        {
          step: 10,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the ip address of the target machine in the “ip_address” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/wan-8.png',
        },
        {
          step: 11,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the “port” number where the serve.dat is running on the target machine. Default value is 8080.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/wan-8.png',
        },
        {
          step: 12,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” as highlighted in the screenshot below.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/wan-12.png',
        },
        {
          step: 13,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                The new WAN/UDP config is now added successfully.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/wan-13.png',
        },
      ];

    case 'onedrive':
      return [
        {
          step: 1,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                To generate the one drive key, you will need rclone installed on the Mac or Windows machine.
                <br />
                <span style={{ fontWeight: 'bold' }}>Why do I need to install rclone?</span>
                Under the hood, DNAfabric utilizes rclone to scan your cloud bucket. This requires rclone to authenticate against your cloud account. To do the authentication you will need rclone on any system to generate the key. Follow the steps below.
                <br />
                Click here to install rclone on various operating systems
                <Link
                  style={{ color: '#7B61FF' }}
                  to="//rclone.org/install/"
                  target="_blank"
                >
                  https://rclone.org/install/
                </Link>
              </Typography>
            </Box>
          ),
        },
        {
          step: 2,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Open the terminal application on mac/windows and run the following command.
                <br />
                <p style={{ color: 'orange' }}>rclone authorize onedrive</p>
              </Typography>
            </Box>
          ),
        },
        {
          step: 3,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the onedrive user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/onedrive-3.png',
        },
        {
          step: 4,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the  “Continue” button to authorize rclone.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/onedrive-4.png',
        },
        {
          step: 5,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                A Success message will be displayed on the screen.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/onedrive-5.png',
        },
        {
          step: 6,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Switch to the terminal window.
                <br />
                Note the access key generated.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/onedrive-6.png',
        },
        {
          step: 7,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your onedrive account.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/onedrive-3.png',
        },
        {
          step: 8,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Note the id displayed in the web address bar.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/onedrive-8.png',
        },
        {
          step: 9,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png',
        },
        {
          step: 10,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the “Storage” section, select “Remote” and click on the “Add Remote Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-config.png',
        },
        {
          step: 11,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the cloud config name and select “Microsoft OneDrive” from the provider dropdown as shown in the window.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/onedrive-11.png',
        },
        {
          step: 12,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the value from Step 6 in the “token” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/onedrive-12.png',
        },
        {
          step: 13,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the value from Step 8 in the “drive_id” field.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/onedrive-12.png',
        },
        {
          step: 14,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, add a bucket list in the “bucket_list” input to limit this configuration to the list of buckets provided.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/onedrive-14.png',
        },
        {
          step: 15,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Optionally, assign the configuration to a set of users or groups.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/user-group-access.png',
        },
        {
          step: 16,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/onedrive-16.png',
        },
        {
          step: 17,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                The new Microsoft OneDrive cloud config is now added.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/onedrive-17.png',
        }
      ];

    case 'archiware':
      return [
        {
          step: 1,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to the archiware web console.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/archiware-1.png',
        },
        {
          step: 2,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                {`Go to the Archive ${'>'}${'>'} Clients section and copy the client name.`}
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/archiware-2.png',
        },
        {
          step: 3,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                If there are no clients listed, please click on the  “New” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/archiware-3.png',
        },
        {
          step: 4,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the Client Name, IP Address, Port Number, User name / Password and click on the “Apply” button.
              </Typography>
              <br />
              <Typography sx={{ fontSize: '14px', fontWeight: 600 }}>
                Note:  The default port number is 20000. The default admin credentials are admin / admin. The IP address is for the DNAfabric host machine where the archiware client is installed.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/archiware-4.png',
        },
        {
          step: 5,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Login to your DNAfabric web management console using the admin user credentials.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/login.png',
        },
        {
          step: 6,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Go to the “Storage” section, select “Remote” and click on the “Add Remote Config” button.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/add-config.png',
        },
        {
          step: 7,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the cloud config name and select “Archiware” from the provider dropdown menu as shown in the window.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/archiware-7.png',
        },
        {
          step: 8,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the IP address of the Archiware P5 server from Step 1.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/archiware-8.png',
        },
        {
          step: 9,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the Port Number and admin credentials of the Archiware server.
              </Typography>
              <br />
              <Typography sx={{ fontSize: '14px', fontWeight: 600 }}>
                Note: Default Port Number is 8000.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/archiware-9.png',
        },
        {
          step: 10,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the folder path for the cache which is accessible on the DNAfabric server.
              </Typography>
              <br />
              <Typography sx={{ fontSize: '14px', fontWeight: 600 }}>
                Note: The path always begins with “/host_dir”.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/archiware-10.png',
        },
        {
          step: 11,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Enter the client machine name saved from Step 2.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/archiware-11.png',
        },
        {
          step: 12,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Click on the “Add Config” button to save your configuration.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/archiware-12.png',
        },
        {
          step: 13,
          title: `Set up Remote Config for ${currentProvider}`,
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                The new Archiware config is now added.
              </Typography>
            </Box>
          ),
          imgPath: '/static/user-guide-images/archiware-13.png',
        },
      ];

    case '':
      return [
        {
          title: 'Please select provider',
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                {/* Please select provider from list. */}
              </Typography>
            </Box>
          ),
          step: 1,
        }
      ];

    default:
      return [
        {
          title: 'No help available for this provider',
          content: (
            <Box>
              {SelectConfigGuide()}
              <Typography sx={{ fontSize: '14px', fontWeight: 400 }}>
                Please select another provider from list.
              </Typography>
            </Box>
          ),
          step: 1,
        }
      ];
  }
};
