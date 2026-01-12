import { useContext, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { ScrollIntoSectionById } from 'src/utils/scroll-into-section-by-id';
import { ProjectContext } from 'src/contexts/project-context';
import Logging from './components/logginAndNotification/logging';
import EmailNotification from './components/logginAndNotification/email-notification';
import Scripting from './components/logginAndNotification/scripting';
import AllowLogCleanup from './components/logginAndNotification/allow-log-cleanup';
import ExportActivityCSV from './components/logginAndNotification/export-activity-csv';

export const LoggingNotification = (props: any) => {
  const { option, selectedSectionId, setIsDisable, isSaveChangesClicked, handleChange } = props;

  const [isNewChangesGet, setIsNewChangesGet] = useState([]);
  const { project } = useContext(ProjectContext);

  const [apiPayload, setApiPayload] = useState({
    jobGuid: project?.jobGuid,
    optionGroupingId: option.id,
    optionData: {}
  });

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

  const loggingNotification = useMemo(() => ({
    'is-job-logging-enabled': (item) => <Logging {...item} />,
    'job-option-email-notification-enabled': (item) => <EmailNotification {...item} />,
    'scripting-folder': (item) => <Scripting {...item} />,
    'activity-csv-settings': (item) => <ExportActivityCSV {...item} />,
    'enable-clear-details': (item) => <AllowLogCleanup {...item} />
  }), []);

  const findData = (key) => option.subOptions.find((i) => i.key === key);
  useMemo(() => setIsDisable(false), []);
  const emailData = (keys) => ({
    emailDropDown: findData(keys[0]),
    input: findData(keys[1]),
  });

  const loggingNotificationInput = useMemo(() => ({
    'is-job-logging-enabled': findData('log-days-retained'),
    'job-option-email-notification-enabled': emailData(['job-option-email-notification-type', 'job-option-email-notification-addresses']),
    'scripting-folder': {},
    'enable-clear-details': {},
    'activity-csv-settings': findData('activity-csv-settings')?.setting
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
          const extraPayload = loggingNotificationInput[item.key];
          return (Object.keys(loggingNotification).includes(item.key) && isDisable && loggingNotification[item.key]({
            data: item,
            input: extraPayload,
            isNewChangesGet,
            setIsNewChangesGet,
            getData,
            isSaveChangesClicked,
          }));
        })
      }
    </>
  );
};

LoggingNotification.propTypes = {
  option: PropTypes.any,
  selectedSectionId: PropTypes.string,
};
