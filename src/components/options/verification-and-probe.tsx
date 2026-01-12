import PropTypes from 'prop-types';
import { useState, useEffect, useMemo, useContext } from 'react';
import { ScrollIntoSectionById } from 'src/utils/scroll-into-section-by-id';
import { ProjectContext } from 'src/contexts/project-context';
import ComputeChecksum from './components/verificationAndProbe/compute-checksum';
import ProbePercentage from './components/verificationAndProbe/probe-percentage';
import ReadBackVerificationPercentage from './components/verificationAndProbe/read-back-verification-percentage';
import RsyncChecksumVerification from './components/verificationAndProbe/rsync-checksum-verfication';

export const VerificationAndProbe = (props) => {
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

  const verificationAndProbe = useMemo(() => ({
    'compute-checksum-enabled': (item) => <ComputeChecksum {...item} />,
    'file-system-probe-percentage': (item) => <ProbePercentage {...item} />,
    'target-verification-files-percentage': (item) => <ReadBackVerificationPercentage {...item} />,
    'source-target-verify-rsync-checksum': (item) => <RsyncChecksumVerification {...item} />
  }), []);

  const findData = (key) => option.subOptions.find((i) => i.key === key);

  const checksumInput = useMemo(() => ({
    'compute-checksum-enabled': findData('compute-checksum-level'),
    'file-system-probe-percentage': {},
    'target-verification-files-percentage': {},
    'source-target-verify-rsync-checksum': {}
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
          const extraPayload = checksumInput[item.key];
          return (Object.keys(verificationAndProbe).includes(item.key) && isDisable && verificationAndProbe[item.key]({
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

VerificationAndProbe.propTypes = {
  option: PropTypes.any,
  selectedSectionId: PropTypes.string,
  setIsDisable: PropTypes.func,
  handleChange: PropTypes.func,
  isSaveChangesClicked: PropTypes.bool
};
