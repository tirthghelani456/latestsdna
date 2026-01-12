import { useEffect, useState, useMemo, useContext } from 'react';
import PropTypes from 'prop-types';
import { ScrollIntoSectionById } from 'src/utils/scroll-into-section-by-id';
import { ProjectContext } from 'src/contexts/project-context';
import PreservePermissions from './components/permissions/preserve-permissions';
import LocalMachineUser from './components/permissions/local-machine-user';
import Ownership from './components/permissions/ownership';

export const Permissions = (props) => {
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

  const permissions = useMemo(() => ({
    'permissions-enabled': (item) => <PreservePermissions {...item} />,
    'run-as-user': (item) => <LocalMachineUser {...item} />,
    'sdna-owner': (item) => <Ownership {...item} />,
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
          return (Object.keys(permissions).includes(item.key) && isDisable && permissions[item.key]({
            data: item,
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

Permissions.propTypes = {
  option: PropTypes.any,
  selectedSectionId: PropTypes.string,
  setIsDisable: PropTypes.func,
  handleChange: PropTypes.func,
  isSaveChangesClicked: PropTypes.bool
};
