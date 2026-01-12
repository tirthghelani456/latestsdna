/* eslint-disable no-nested-ternary */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable array-callback-return */
import styled from '@emotion/styled';
import { Box, Button, Checkbox, CircularProgress, FormControl, FormControlLabel, IconButton, Typography } from '@material-ui/core';
import { Delete } from '@material-ui/icons';
import { Radio, RadioGroup } from '@mui/material';
import { useEffect, useState } from 'react';
import { projectApi } from 'src/api/project';
import { darkBackground, darkPrimary, darkText, lightNeutral } from 'src/colors';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import useToast from 'src/hooks/use-toast';
import ImageSlideshow from './slideshow';

const Imagecontainer = styled('div')({
  backgroundColor: 'transparent',
  display: 'flex',
  zIndex: 1,
  position: 'absolute',
  justifyContent: 'space-between',
  height: '100px',
  width: '180px',
});

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

const Image = styled('img')({
  height: '100px',
  width: '180px',
  borderRadius: '8px',
  position: 'relative',
  objectFit: 'cover',
  '&:hover': {
    opacity: 0.2
  }
});

const ImageLogo = styled('img')({
  height: '100px',
  width: '180px',
  borderRadius: '8px',
  position: 'relative',
  objectFit: 'contain',
  '&:hover': {
    opacity: 0.2
  }
});

export const Personalization = () => {
  const [browsedImages, setBrowsedImages] = useState([]);
  const [defaultImages, setDefaultImages] = useState([]);
  const [defaultLogos, setDefaultLogos] = useState([]);
  const [selectedImage, setSelectedImage] = useState([]);
  const [selectedLogo, setSelectedLogo] = useState<any>('');
  const [browsedLogos, setBrowsedLogos] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isApiHasData, setIsApiHasData] = useState(null);
  const [isLoading, setIsLoading] = useState('');
  const { Toast, handleOpen: handleToastOpen } = useToast();

  const handleLogo = (item) => {
    setSelectedLogo(item);
  };

  const defaultImagesFromPublic = ['/static/login-screen-splash-banner-image-1.png', '/static/login-screen-splash-banner-image-2.png', '/static/login-screen-splash-banner-image-3.png'];
  const defaultLogoFromPublic = ['/static/login-screen-splash-banner-logo.png'];

  async function fetchBlobFromUrl(url) {
    const response = await fetch(url);
    const blob = await response.blob();
    return blob;
  }

  async function convertPathsToBlobFiles(paths: string[]): Promise<File[]> {
    const blobPromises = paths.map(fetchBlobFromUrl);
    const blobs = await Promise.all(blobPromises);

    // Create File objects from Blob objects
    const files = blobs.map((blob: Blob, index: number) => new File([blob], `file${index}.png`));

    return files;
  }

  // const origin = 'http://192.168.3.105';

  const getLoginPersonalize = async () => {
    try {
      const res = await projectApi.getLoginPersonalize();
      setIsApiHasData(res?.result);
      if (res?.result) {
        const backgroundImageList = res?.result?.backgroundImages?.list;
        const defaultImageList = res?.result?.backgroundImages?.default;
        const selectedList = res?.result?.backgroundImages?.selected;
        const logoList = res?.result?.logo?.list;
        const defaultLogo = res?.result?.logo?.default;
        setDefaultImages([...defaultImageList]);
        setBrowsedImages([...defaultImageList, ...backgroundImageList]);
        setSelectedImage([...selectedList]);
        setDefaultLogos([...defaultLogo]);
        setSelectedLogo(res?.result?.logo?.selected);
        setBrowsedLogos([...defaultLogo, ...logoList]);
      } else {
        convertPathsToBlobFiles(defaultImagesFromPublic)
          .then((files) => {
            setBrowsedImages(files);
            setDefaultImages(files);
            setSelectedImage([files[0]]);
          })
          .catch((error) => {
            console.error('Error converting paths to files:', error);
          });

        convertPathsToBlobFiles(defaultLogoFromPublic)
          .then((files) => {
            setBrowsedLogos(files);
            setDefaultLogos(files);
            setSelectedLogo(files[0]);
          })
          .catch((error) => {
            console.error('Error converting paths to files:', error);
          });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const uploadDefaultImageLogo = async () => {
    const formdata = new FormData();
    browsedImages.map((item, index) => {
      if (index === 0) {
        formdata.append('selectedBackgroundImagesBinary', item);
      } else {
        formdata.append('listOfBackgroundImagesBinary', item);
      }
    });
    browsedLogos?.map((item) => {
      formdata.append('selectedLogoBinary', item);
    });

    try {
      await projectApi?.uploadDefaultImageLogo(formdata);
      getLoginPersonalize();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getLoginPersonalize();
  }, []);

  useEffect(() => {
    if ((isApiHasData === null) && browsedImages?.length && browsedLogos?.length) uploadDefaultImageLogo();
  }, [browsedImages, browsedLogos, isApiHasData]);

  const deleteImagesApi = async (deletedRecord) => {
    const payload = {
      backgroundImage: deletedRecord
    };

    try {
      const res = await projectApi.deleteLoginPersonalize(payload);
      handleToastOpen({
        status: true,
        message: res?.message
      });
    } catch (error) {
      console.log(error);
    }
  };

  const deleteLogoAPI = async (deletedRecord) => {
    const payload = {
      logo: deletedRecord
    };

    try {
      const res = await projectApi.deleteLoginPersonalize(payload);
      handleToastOpen({
        status: true,
        message: res?.message
      });
    } catch (error) {
      console.log(error);
    }
  };

  const deleteImage = (i) => {
    const selectedFiltered = selectedImage?.filter((item) => item !== i);
    setSelectedImage([...selectedFiltered]);
    if (typeof i === 'string') {
      deleteImagesApi(i);
      const data = browsedImages?.filter((e, index) => e !== i);
      setBrowsedImages([...data]);
    }
  };

  const deleteLogo = (i) => {
    if (selectedLogo === i) {
      setSelectedLogo(browsedLogos[0]);
    }
    if (typeof i === 'string') {
      deleteLogoAPI(i);
      const data = browsedLogos?.filter((item, index) => item !== i);
      setBrowsedLogos([...data]);
    }
  };

  const saveLoginPersonalize = async (data, type) => {
    setIsLoading(type);
    const formdata = new FormData();
    if (type === 'image') {
      data?.map((item) => {
        formdata.append('listOfBackgroundImagesBinary', item);
      });
    } else {
      data?.map((item) => {
        formdata.append('listOfLogosBinary', item);
      });
    }

    try {
      const res = await projectApi.saveLoginPersonalize(formdata);
      setIsLoading('');
      handleToastOpen({
        status: true,
        message: res?.message
      });
      getLoginPersonalize();
    } catch (error) {
      console.log(error);
    }
  };

  // const arraysAreEqual = (arr1, arr2) => {
  //   // Check if arrays have the same length
  //   if (arr1.length !== arr2.length) {
  //     return false;
  //   }

  //   // Sort both arrays
  //   const sortedArr1 = arr1.slice().sort();
  //   const sortedArr2 = arr2.slice().sort();

  //   // Compare each element of the sorted arrays
  //   for (let i = 0; i < sortedArr1.length; i++) {
  //     if (sortedArr1[i] !== sortedArr2[i]) {
  //       return false;
  //     }
  //   }

  //   // If all elements are the same, return true
  //   return true;
  // };

  // useEffect(() => {
  //   arraysAreEqual(selectedImage, defaultSelectedImage);
  // }, [selectedImage, defaultSelectedImage]);

  const handleCheckbox = (data) => {
    if (typeof data === 'string') {
      const temp1 = selectedImage?.findIndex((e) => e === data);
      if (temp1 !== -1) {
        const temp = selectedImage?.filter((e) => e !== data);
        setSelectedImage([...temp]);
      } else {
        setSelectedImage([...selectedImage, data]);
      }
    }
  };

  useEffect(() => {
    const intervalId = setInterval(() => {
      // Update the current index to show the next image
      setCurrentIndex((prevIndex) => (prevIndex + 1) % selectedImage.length);
    }, 3000);

    // Cleanup the interval on component unmount
    return () => clearInterval(intervalId);
  }, [currentIndex, selectedImage.length, 3000]);

  const saveLoginPerferences = async () => {
    const payload = {
      ...(selectedImage?.length && { listOfBackgroundImagesPath: selectedImage }),
      ...(selectedLogo?.length && { logoImagePath: selectedLogo })
    };

    if (!selectedImage?.length || !selectedLogo?.length) {
      handleToastOpen({
        status: false,
        message: (!selectedLogo?.length && !selectedImage?.length) ? 'Please select an image and logo' : (!selectedLogo?.length ? 'Please select a logo' : (!selectedImage?.length && 'Please select an image'))
      });
    } else {
      try {
        const res = await projectApi.saveLoginPreferences(payload);
        handleToastOpen({
          status: true,
          message: res?.message
        });
      } catch (error) {
        console.log(error);
      }
    }
  };

  const handleDrop = (e, type) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files) as File[];
    const imageFiles = files.filter((file) => file.type.startsWith('image/'));
    const data = [];
    Array.from(imageFiles).forEach((image) => {
      data.push(image);
    });
    saveLoginPersonalize(data, type);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  return (
    <>
      <Toast />
      <SdPageHeader
        header="Personalize your login screen"
        subHeader="A personalized background applies to your current DNAfabric login window. "
        subHeaderAction={(
          <>
            <Button
              variant="contained"
              size="small"
              // disabled
              onClick={saveLoginPerferences}
            >
              Save Preferences
            </Button>
          </>
        )}
      />
      <SdPageContainer
        sx={{
          display: 'flex',
          flexDirection: 'row',
          padding: '0px',
          maxHeight: 'calc(100vh - 160px)',
          height: 'calc(100vh - 160px)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            overflow: 'auto',
            padding: '0px 20px 0px 20px',
            gap: '10px',
          }}
        >
          <Box
            sx={{
              // position: 'sticky',
              // top: 0,
              // background: 'black',
              // zIndex: '1',
              p: '30px 24px 15px 24px',
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap'
            }}
          >
            <Box mb="40px" flex={1}>
              <Typography variant="subtitle2">Login screen preview</Typography>
              <Box mt="15px" display="flex" height="250px" width="420px" border={`1px solid ${darkBackground.dark}`} borderRadius="8px">
                <Box
                  width="40%"
                >
                  {/* {
                  selectedImage?.length
                    ? selectedImage?.map((item, index) => (
                      <img
                        // eslint-disable-next-line react/no-array-index-key
                        key={index}
                        className={`slide ${index === currentIndex ? 'fade-in' : 'fade-out'}`}
                        src={typeof item === 'string' ? `${window.location.origin.concat(item?.replace(/ /g, '%20'))}` : URL?.createObjectURL(item)}
                        alt="The current file"
                        style={{
                          height: '100%',
                          width: '100%',
                          borderRadius: '8px 0px 0px 8px',
                        }}
                      />
                    )) : ''
                } */}
                  {
                  selectedImage?.length > 0 && (
                    <ImageSlideshow images={selectedImage} logo={selectedLogo} interval={3000} />
                  )
                }
                </Box>
                <Box width="60%">
                  <img
                    src="/static/desktopLogin.png"
                    alt="The current file"
                    style={{
                      height: '100%',
                      width: '100%',
                      borderRadius: '0px 8px 8px 0px',
                    }}
                  />
                </Box>
              </Box>
            </Box>
            <Box flex={2}>
              <Box>
                <Typography variant="h4">Select image</Typography>
                <Typography variant="body2" sx={{ mt: '10px', color: darkText.secondary }}>
                  You can choose one or more images as a background slider.
                </Typography>
                <Box display="flex" gap="80px" mt="20px" height="200px">
                  <Box>
                    <Button
                      component="label"
                      variant="outlined"
                      sx={{
                        height: '100px',
                        width: '180px',
                        borderRadius: '8px',
                        border: `1px dashed ${lightNeutral[300]}`,
                        '&:hover': {
                          border: `1px dashed ${lightNeutral[300]}`,
                          borderRadius: '8px',
                        },
                      }}
                      onDragOver={(e) => handleDragOver(e)}
                      onDrop={(e) => handleDrop(e, 'image')}
                    >
                      {(isLoading?.length && isLoading === 'image') ? <CircularProgress /> : (
                        <>
                          <Box display="flex" flexDirection="column" alignItems="center" gap={2}>
                            <Typography variant="body2" sx={{ color: darkPrimary.main }}>
                              Browse
                            </Typography>
                            <Typography variant="caption">or drop images to upload</Typography>
                          </Box>
                          <VisuallyHiddenInput
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(e) => {
                              const file = e.target.files[0];
                              if (file && !file.type.startsWith('image/')) {
                                handleToastOpen({
                                  status: false,
                                  message: 'Please select an image file.'
                                });
                                e.target.value = ''; // Clear the file input
                              } else if (e.target.files.length !== 0) {
                                const data = [];
                                Array.from(e.target.files).forEach((image) => {
                                  data.push(image);
                                });
                                saveLoginPersonalize(data, 'image');
                                // setBrowsedImages([
                                //   ...browsedImages, ...data
                                // ]);
                              }
                            }}
                          />
                        </>
                      )}
                    </Button>
                  </Box>
                  <Box display="flex" gap={2} flexWrap="wrap" height="250px" overflow="auto" width="100%">
                    {browsedImages?.length
                      ? browsedImages?.map((item, index) => (
                        <Box
                          sx={{
                            borderRadius: '8px',
                            '&:hover': {
                              opacity: 0.5,
                              cursor: 'pointer'
                            },
                            position: 'relative',
                            height: '100px',
                            width: '180px',
                          }}
                        >
                          <Imagecontainer>
                            <IconButton sx={{ display: 'flex', alignItems: 'baseline' }}>
                              <Checkbox
                                name={item}
                                onChange={() => handleCheckbox(item)}
                                checked={selectedImage?.includes(item)}
                              />
                            </IconButton>
                            {
                              !defaultImages?.includes(item) && (
                              <IconButton sx={{ display: 'flex', alignItems: 'flex-end' }}>
                                <Delete onClick={() => deleteImage(item)} />
                              </IconButton>
                              )
                            }
                          </Imagecontainer>
                          <Image
                            // src={typeof item === 'string' ? `${window.location.origin.concat(item?.replace(/ /g, '%20'))}` : URL?.createObjectURL(item)}
                            src={typeof item === 'string' ? `${window.location.origin.concat(item?.replace(/ /g, '%20'))}` : URL?.createObjectURL(item)}
                            alt="The current file"
                          />
                        </Box>
                      ))
                      : ''}
                  </Box>
                </Box>
              </Box>
              <Box sx={{ mt: '80px' }}>
                <Typography variant="h4">Upload Your Logo</Typography>
                <Typography variant="body2" sx={{ mt: '10px', color: darkText.secondary }}>
                  Logo should be with transparent background.
                </Typography>
                <Box display="flex" gap="80px" mt="20px" height="200px">
                  <Box>
                    <Button
                      component="label"
                      variant="outlined"
                      sx={{
                        height: '100px',
                        width: '180px',
                        borderRadius: '8px',
                        border: `1px dashed ${lightNeutral[300]}`,
                        '&:hover': {
                          border: `1px dashed ${lightNeutral[300]}`,
                          borderRadius: '8px',
                        },
                      }}
                      onDragOver={(e) => handleDragOver(e)}
                      onDrop={(e) => handleDrop(e, 'logo')}
                    >
                      {(isLoading?.length && isLoading === 'logo') ? <CircularProgress /> : (
                        <>
                          <Box display="flex" flexDirection="column" alignItems="center" gap={2}>
                            <Typography variant="body2" sx={{ color: darkPrimary.main }}>
                              Browse
                            </Typography>
                            <Typography variant="caption">or drop images to upload</Typography>
                          </Box>
                          <VisuallyHiddenInput
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(e) => {
                              const file = e.target.files[0];
                              if (file && !file.type.startsWith('image/')) {
                                handleToastOpen({
                                  status: false,
                                  message: 'Please select an image file.'
                                });
                                e.target.value = ''; // Clear the file input
                              } else if (e.target.files.length !== 0) {
                                const data = [];
                                Array.from(e.target.files).forEach((image) => {
                                  data.push(image);
                                });
                                // setBrowsedLogos([
                                //   ...browsedLogos, ...data
                                // ]);
                                saveLoginPersonalize(data, 'logo');
                              }
                            }}
                          />
                        </>
                      )}
                    </Button>
                  </Box>

                  <Box display="flex" gap={2} flexWrap="wrap" height="250px" overflow="auto" width="100%">
                    {browsedLogos?.length
                      ? browsedLogos?.map((item, index) => (
                        <Box
                          sx={{
                            height: '100px',
                            width: '180px',
                            borderRadius: '8px',
                            '&:hover': {
                              opacity: 0.5,
                              cursor: 'pointer'
                            },
                            position: 'relative'
                          }}
                        >
                          <Imagecontainer>
                            <IconButton sx={{ display: 'flex', alignItems: 'baseline' }}>
                              <FormControl>
                                <RadioGroup
                                  name="image-selection"
                                  value={selectedLogo}
                                  onChange={(e) => handleLogo(item)}
                                >
                                  <FormControlLabel
                                    value={item}
                                    control={<Radio />}
                                    label=""
                                  />
                                </RadioGroup>
                              </FormControl>
                            </IconButton>
                            {
                              !defaultLogos?.includes(item) && (
                              <IconButton sx={{ display: 'flex', alignItems: 'flex-end' }} onClick={() => deleteLogo(item)}>
                                <Delete />
                              </IconButton>
                              )
                            }
                          </Imagecontainer>
                          <ImageLogo
                            src={typeof item === 'string' ? `${window.location.origin.concat(item?.replace(/ /g, '%20'))}` : URL?.createObjectURL(item)}
                            alt="The current file"
                          />
                        </Box>
                      ))
                      : ''}
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </SdPageContainer>
    </>
  );
};
