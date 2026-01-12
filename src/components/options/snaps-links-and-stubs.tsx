import PropTypes from 'prop-types';
import { useContext, useEffect, useMemo, useState } from 'react';
import { ScrollIntoSectionById } from 'src/utils/scroll-into-section-by-id';
import { ProjectContext } from 'src/contexts/project-context';
import CreateSoftHardLinks from './components/snapsLinksAndStubs/create-soft-hard-links';
import CreateHtmlStubLinks from './components/snapsLinksAndStubs/create-html-stub-links';
import FullFileSnapshots from './components/snapsLinksAndStubs/full-file-snapshots';
import IsilonSnapshots from './components/snapsLinksAndStubs/isilon-snapshots';

export const SnapsLinksAndStubs = (props) => {
  const { option, selectedSectionId, setIsDisable, isSaveChangesClicked, handleChange, isTransferEnable, isMirrorDeleteEnable, optionsMenus } = props;

  const [isNewChangesGet, setIsNewChangesGet] = useState([]);
  const { project } = useContext(ProjectContext);

  const [apiPayload, setApiPayload] = useState({
    jobGuid: project?.jobGuid,
    optionGroupingId: option.id,
    optionData: {}
  });
  useMemo(() => setIsDisable(false), []);
  useEffect(() => {
    ScrollIntoSectionById(selectedSectionId);
  }, [selectedSectionId]);

  useEffect(() => {
    if (isNewChangesGet.length && isNewChangesGet.some((i) => !i.value) && isNewChangesGet.filter((item) => Object.keys(item).includes('isDisable')).every((i) => i.isDisable)) {
      setIsDisable(false);
    } else {
      setIsDisable(true);
    }
  }, [isNewChangesGet]);

  const snapsLinksAndStubs = useMemo(() => ({
    'job-option-link-creation-enabled': (item) => <CreateSoftHardLinks {...item} />,
    'create-hyperlink-enabled': (item) => <CreateHtmlStubLinks {...item} />,
    'isilon-target-snapshots': (item) => <IsilonSnapshots {...item} />,
    'target-snapshots': (item) => <FullFileSnapshots {...item} optionsMenus={optionsMenus} />,
  }), []);

  const findData = (key) => option.subOptions.find((i) => i.key === key);

  const snapsFiled = (keys) => ({
    proxiesCheckbox: findData(keys[0]),
    linkTypeDropdown: findData(keys[1]),
    sourceDir: findData(keys[2]),
    filterInput: findData(keys[3]),
  });

  const stubFiled = (keys) => ({
    hyperLinkIpPort: findData(keys[0]),
    stubLinkRetentionEnabled: findData(keys[1]),
    stubLinkRetentionDays: findData(keys[2]),
  });

  const snapsLinksAndStubsFiled = useMemo(() => ({
    'job-option-link-creation-enabled': snapsFiled(['job-option-link-create-proxies', 'job-option-link-creation-type', 'job-option-link-source-dir', 'job-option-link-filter']),
    'create-hyperlink-enabled': stubFiled(['create-hyperlink-ip-port', 'stub-link-retention-enabled', 'stub-link-retention-days']),
    'target-snapshots': findData('target-snapshots-to-keep'),
    'isilon-target-snapshots': {}
  }), []);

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
          const extraPayload = snapsLinksAndStubsFiled[item.key];
          return (Object.keys(snapsLinksAndStubs).includes(item.key) && isDisable && snapsLinksAndStubs[item.key]({
            data: item,
            input: extraPayload,
            setIsNewChangesGet,
            isNewChangesGet,
            isSaveChangesClicked,
            getData,
            isTransferEnable,
            isMirrorDeleteEnable
          }));
        })
      }
    </>
  );
};

SnapsLinksAndStubs.propTypes = {
  option: PropTypes.any,
  selectedSectionId: PropTypes.string,
  setIsDisable: PropTypes.func,
  handleChange: PropTypes.func,
  isSaveChangesClicked: PropTypes.bool,
  isTransferEnable: PropTypes.bool,
  isMirrorDeleteEnable: PropTypes.func,
  optionsMenus: PropTypes.any
};
