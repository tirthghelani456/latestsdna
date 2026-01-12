import PropTypes from 'prop-types';
import { useEffect, useState, useMemo, useContext } from 'react';
import { ScrollIntoSectionById } from 'src/utils/scroll-into-section-by-id';
import { ProjectContext } from 'src/contexts/project-context';
import NexisWorkspaceMatching from './components/volumeAndManagement/nexis-workspace-matching';
import SetObjectTier from './components/volumeAndManagement/set-object-tier';
import StorageAnalytics from './components/volumeAndManagement/storage-analytics';
import TargetMounted from './components/volumeAndManagement/target-mounted';

export const VolumeAndManagement = (props) => {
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
    ScrollIntoSectionById(selectedSectionId);
  }, [selectedSectionId]);

  useEffect(() => {
    if (isNewChangesGet.length && isNewChangesGet.some((i) => !i.value) && isNewChangesGet.filter((item) => Object.keys(item).includes('isDisable')).every((i) => i.isDisable)) {
      setIsDisable(false);
    } else {
      setIsDisable(true);
    }
  }, [isNewChangesGet]);

  const volumeAndManagement = useMemo(() => ({
    'check-target-mount': (item) => <TargetMounted {...item} />,
    'nexis-matching-enabled': (item) => <NexisWorkspaceMatching {...item} />,
    'set-tier-enabled': (item) => <SetObjectTier {...item} />,
    'storage-analytics-enabled': (item) => <StorageAnalytics {...item} />,
  }), []);

  const findData = (key) => option.subOptions.find((i) => i.key === key);

  const nexisFiled = (keys) => ({
    infoInput: findData(keys[0]),
    createCheckbox: findData(keys[1]),
  });

  const volumeManagementFiled = useMemo(() => ({
    'check-target-mount': {},
    'nexis-matching-enabled': nexisFiled(['nexis-connection-info', 'nexis-create-workspace-enabled']),
    'set-tier-enabled': findData('set-tier-value'),
    'storage-analytics-enabled': {}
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
          const extraPayload = volumeManagementFiled[item.key];
          return (Object.keys(volumeAndManagement).includes(item.key) && isDisable && volumeAndManagement[item.key]({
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

VolumeAndManagement.propTypes = {
  option: PropTypes.any,
  selectedSectionId: PropTypes.string,
  setIsDisable: PropTypes.func,
  handleChange: PropTypes.func,
  isSaveChangesClicked: PropTypes.bool
};
