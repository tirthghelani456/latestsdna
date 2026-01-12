import PropTypes from 'prop-types';
import { useState, useEffect, useMemo, useContext } from 'react';
import { ScrollIntoSectionById } from 'src/utils/scroll-into-section-by-id';
import { ProjectContext } from 'src/contexts/project-context';
import AILink from './components/ai-link/ai-link';
import AIProxy from './components/ai-link/ai-proxy';
import AIExport from './components/ai-link/ai-export';

export const AILinking = (props) => {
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
    'ai-link-enabled': (item) => <AILink {...item} />,
    'ai-export-enabled': (item) => <AIExport {...item} />,
    'ai-proxy-store-enabled': (item) => <AIProxy {...item} />,
  }), []);

  const findData = (key) => option.subOptions.find((i) => i.key === key);

  const aiLinkFields = (keys) => ({
    isAiLinkEnabled: findData(keys[0]),
    aiLinkConfig: findData(keys[1]),
    aiLinkBucket: findData(keys[2]),
    targetPath: findData(keys[3]),
    ipHostname: findData(keys[4]),
    videoExtensions: findData(keys[5]),
    videoDirectory: findData(keys[6]),
    videoSize: findData(keys[7]),
    videoSizeUnit: findData(keys[8]),
    proxyMode: findData(keys[9]),
    threadCount: findData(keys[10]),
    aiLinkProxyType: findData(keys[11]),
    aiExportEnabled: findData(keys[12]),
    aiExportPrompt: findData(keys[13])
  });

  const aiProxyFields = (keys) => ({
    aiProxyStoreEnabled: findData(keys[0]),
    aiProxyStoreUrl: findData(keys[1]),
  });

  const aiExportFields = (keys) => ({
    aiExportEnabled: findData(keys[0]),
    aiExportStoreUrl: findData(keys[1]),
  });

  const aiLinkFiled = useMemo(() => ({
    'ai-link-enabled': aiLinkFields([
      'ai-link-enabled',
      'ai-link-config-name',
      'ai-link-target-bucket',
      'ai-link-target-path',
      'ai-link-ip-controller',
      'ai-link-video-extensions',
      'ai-link-proxy-directory',
      'ai-link-limit-size',
      'ai-link-limit-size-units',
      'ai-link-proxy-mode',
      'ai-link-thread-count',
      'ai-link-proxy-type',
      'ai-export-enabled',
      'ai-export-prompt',
    ]),
    'ai-proxy-store-enabled': aiProxyFields([
      'ai-proxy-store-enabled',
      'ai-proxy-store-url'
    ]),
    'ai-export-enabled': aiExportFields([
      'ai-export-enabled',
      'ai-export-store-url'
    ])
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
          const extraPayload = aiLinkFiled[item.key];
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

AILinking.propTypes = {
  option: PropTypes.any,
  selectedSectionId: PropTypes.string,
  setIsDisable: PropTypes.func,
  handleChange: PropTypes.func,
  isSaveChangesClicked: PropTypes.bool
};
