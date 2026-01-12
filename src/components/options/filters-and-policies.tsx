import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { ScrollIntoSectionById } from 'src/utils/scroll-into-section-by-id';
import { ProjectContext } from 'src/contexts/project-context';
import JobPolicies from './components/filterAndPolicy/job-policies';
import JobFilters from './components/filterAndPolicy/job-filters';

export const FiltersAndPolicies = (props: any) => {
  const { option, selectedSectionId, setIsDisable, isSaveChangesClicked, handleChange, setIsRightSideTableHasData } = props;

  const filter = option.subOptions.filter((item) => item.key === 'job-filters');
  const policy = option.subOptions.filter((item) => item.key === 'job-policies');
  const policyInput = option.subOptions.filter((item) => item.key === 'job-policies');

  const findFilterData = option.subOptions.find((item) => item.key === 'job-filters');
  const findPolicyData = option.subOptions.find((item) => item.key === 'job-policies');
  const [isNewChangesGet, setIsNewChangesGet] = useState([]);
  const { project } = useContext(ProjectContext);

  const [apiPayload, setApiPayload] = useState({
    jobGuid: project?.jobGuid,
    optionGroupingId: option.id,
    optionData: {
      filterType: findFilterData?.filtersetting ?? '',
      filters: findFilterData?.['job-filter'] ?? [],
      jobPolicyMatchType: policy[0]?.constraints ?? '',
      jobPolicies: findPolicyData?.['job-policy'] ?? []
    }
  });

  useMemo(() => setIsDisable(false), []);
  useEffect(() => {
    ScrollIntoSectionById(selectedSectionId);
  }, [selectedSectionId]);

  useEffect(() => {
    if (isNewChangesGet.length && isNewChangesGet.some((i) => !i.value)) {
      setIsDisable(false);
    } else {
      setIsDisable(true);
    }
  }, [isNewChangesGet]);

  const filterAndPolicy = useMemo(() => ({
    'job-filters': (item) => <JobFilters {...item} />,
    'job-policies': (item) => <JobPolicies {...item} />
  }), []);

  const isInitial = useRef(false);
  const getData = (payload) => {
    setApiPayload((pre) => ({ ...pre, optionData: { ...pre.optionData, ...payload } }));
    isInitial.current = true;
  };
  useEffect(() => {
    if (isInitial.current && Object.keys(apiPayload.optionData).length) {
      handleChange(apiPayload);
    }
  }, [apiPayload]);

  return (
    <>
      {
        filter.concat(policy).map((item) => {
          const disable = () => {
            if (item.subdisplay === '1') {
              return item.visible === 'true';
            }
            return false;
          };

          const isDisable = disable();

          return (Object.keys(filterAndPolicy).includes(item.key) && isDisable && filterAndPolicy[item.key]({
            data: item,
            policyInput,
            setIsNewChangesGet,
            isNewChangesGet,
            getData,
            isSaveChangesClicked,
            setIsRightSideTableHasData,
          }));
        })
      }
    </>
  );
};

FiltersAndPolicies.propTypes = {
  option: PropTypes.any,
  selectedSectionId: PropTypes.string,
  setIsRightSideTableHasData: PropTypes.func
};
