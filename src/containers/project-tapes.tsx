import { FC } from 'react';
import { TapeSelectionStep } from 'src/components/project/create/components/tape-selection';
import { SdPageContainer } from 'src/shared/components/sd-page-container';

export const ProjectTapes: FC = () => {
  console.log('---- tappee');

  return (
    <SdPageContainer>
      <TapeSelectionStep type="editside" />
    </SdPageContainer>
  );
};
