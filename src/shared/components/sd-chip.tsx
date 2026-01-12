import { Chip, ChipProps } from '@material-ui/core';
import { lightNeutral } from 'src/colors';

interface ISdChipProps extends ChipProps {}

export const SdChip = (props: ISdChipProps) => <Chip size="small" sx={{ background: lightNeutral?.[800], fontSize: '12px', color: '#FFFFFFB2', mr: '12px' }} {...props} />;
