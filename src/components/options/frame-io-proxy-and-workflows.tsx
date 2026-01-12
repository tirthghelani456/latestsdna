import PropTypes from 'prop-types';
import { useState, useEffect, useMemo, useContext } from 'react';
import { ScrollIntoSectionById } from 'src/utils/scroll-into-section-by-id';
import { ProjectContext } from 'src/contexts/project-context';
import DownloadResolution from './components/frame.IOProxy&Workflows/download-resolution';
import UploadProxies from './components/frame.IOProxy&Workflows/upload-proxies';

export const FrameIoProxyAndWorkflows = (props) => {
  const { option, selectedSectionId, setIsDisable, isSaveChangesClicked, handleChange } = props;
  const [isNewChangesGet, setIsNewChangesGet] = useState([]);
  const { project } = useContext(ProjectContext);

  const [apiPayload, setApiPayload] = useState({
    jobGuid: project?.jobGuid,
    optionGroupingId: option.id,
    optionData: {}
  });
  useMemo(() => setIsDisable(false), []);
  useEffect(() => {
    if (isNewChangesGet.length && isNewChangesGet.some((i) => !i.value) && isNewChangesGet.filter((item) => Object.keys(item).includes('isDisable')).every((i) => i.isDisable)) {
      setIsDisable(false);
    } else {
      setIsDisable(true);
    }
  }, [isNewChangesGet]);

  const permissions = useMemo(() => ({
    'upload-frameio-proxies-enabled': (item) => <UploadProxies {...item} />,
    'download-frameio-resolution-enabled': (item) => <DownloadResolution {...item} />,
  }), []);

  const findData = (key) => option.subOptions.find((i) => i.key === key);

  const downloadResolution = (keys) => ({
    checkboxSelection: findData(keys[0]),
    resolutionDropdown: findData(keys[1]),
  });

  const uploadResolution = (keys) => ({
    targetDropdownlist: findData(keys[0]),
    frameIOPath: findData(keys[1]),
    frameIOAssetId: findData(keys[2]),
    isVideoEnable: findData(keys[3]),
    videoDirectory: findData(keys[4]),
    videoExtensions: findData(keys[5]),
    videoSize: findData(keys[6]),
    videoSizeUnit: findData(keys[7]),
    isPdfEnable: findData(keys[8]),
    pdfExtensions: findData(keys[9]),
    pdfSize: findData(keys[10]),
    pdfSizeUnit: findData(keys[11]),
    isImageEnable: findData(keys[12]),
    imageExtensions: findData(keys[13]),
    imageSize: findData(keys[14]),
    imageSizeUnit: findData(keys[15]),
    isPlaceholderEnable: findData(keys[16]),
    placeholderExtensions: findData(keys[17]),
    placeholderSize: findData(keys[18]),
    placeholderSizeUnit: findData(keys[19]),
    frameIoIpHostname: findData(keys[20]),
  });

  const frameIOFiled = useMemo(() => ({
    'upload-frameio-proxies-enabled': uploadResolution([
      'upload-frameio-proxy-target',
      'frameio-target-path',
      'frameio-target-asset-id',
      'upload-frameio-video-proxy',
      'upload-frameio-video-proxy-directory',
      'upload-frameio-video-proxy-extensions',
      'upload-frameio-video-proxy-size',
      'upload-frameio-video-proxy-size-units',
      'upload-frameio-pdf-proxy',
      'upload-frameio-pdf-extensions',
      'upload-frameio-pdf-proxy-size',
      'upload-frameio-pdf-proxy-size-units',
      'upload-frameio-image-proxy',
      'upload-frameio-image-extensions',
      'upload-frameio-image-size',
      'upload-frameio-image-size-units',
      'upload-frameio-placeholder-proxy',
      'upload-frameio-placeholder-extensions',
      'upload-frameio-placeholder-proxy-size',
      'upload-frameio-placeholder-proxy-size-units',
      'frameio-link-ip-port']),
    'download-frameio-resolution-enabled': downloadResolution(['download-frameio-original', 'download-frameio-resolution'])
  }), []);

  useEffect(() => {
    ScrollIntoSectionById(selectedSectionId);
  }, [selectedSectionId]);

  const getData = (payload) => {
    setApiPayload((pre) => ({ ...pre, optionData: { ...pre.optionData, ...payload } }));
  };
  useEffect(() => {
    if (Object.keys(apiPayload.optionData).length) {
      handleChange(apiPayload);
    }
  }, [apiPayload]);

  return (
    <>
      {
        option.subOptions.map((item) => {
          const disable = () => {
            if (item.subdisplay === '1') {
              return item.visible === 'true';
            }
            return false;
          };

          const isDisable = disable();
          const extraPayload = frameIOFiled[item.key];
          return (Object.keys(permissions).includes(item.key) && isDisable && permissions[item.key]({
            data: item,
            input: extraPayload,
            setIsNewChangesGet,
            isNewChangesGet,
            isSaveChangesClicked,
            getData
          }));
        })
      }
    </>
  );
};

FrameIoProxyAndWorkflows.propTypes = {
  option: PropTypes.any,
  selectedSectionId: PropTypes.string,
  setIsDisable: PropTypes.func,
  handleChange: PropTypes.func,
  isSaveChangesClicked: PropTypes.bool
};
