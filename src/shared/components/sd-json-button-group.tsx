/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
import { ButtonGroup, Button, Tooltip, ButtonProps, CircularProgress } from '@material-ui/core';
import { darkPrimary } from 'src/colors';
import { GetJsonIcon } from 'src/icons/get-json';

interface ISdButtonGroupProps extends ButtonProps {
  disabled?: boolean,
  handleButtonClick?: () => void,
  handleJsonClick?: () => void,
  label?: string,
  variant?: 'text' | 'contained' | 'outlined',
  size?: 'small' | 'medium' | 'large',
  color?: any,
  parent?: string,
  loader?: boolean
}

const getColor = (color) => {
  switch (color) {
    case 'success':
      return '#27AB6E';
    case 'error':
      return '#F44336';
    case 'primary':
      return '#7B61FF';
    default:
      return color?.toString();
  }
};

export const SdButtonGroup = (props: ISdButtonGroupProps) => {
  const { disabled, handleJsonClick, label, variant = 'contained', size = 'medium', color, parent = '', loader = false, ...restProps } = props;

  return (
    <>
      <ButtonGroup
        sx={{
          '& .MuiButton-root:first-of-type': {
            borderRight: 'none',
          },
        }} variant="contained" aria-label="Basic button group"
      >
        <Button
          variant={variant}
          size={size}
          disabled={disabled}
          // color={color}
          style={{
            border: disabled && '1px solid rgba(126, 127, 134, 0.80)',
            backgroundColor: !disabled && variant === 'contained' && getColor(color),
            color: !disabled && variant !== 'contained' && getColor(color),
          }}
          startIcon={loader && <CircularProgress sx={{ color: darkPrimary.contrast }} size="1rem" />}
          {...restProps}
        >
          {label}
        </Button>
        <Button
          variant={variant === 'outlined' ? 'contained' : 'outlined'}
          // color={color}
          size={size} disabled={disabled} onClick={handleJsonClick}
          sx={{
            // borderLeft: 'none !important',
            borderTopLeftRadius: '0px',
            borderBottomLeftRadius: '0px',
            backgroundColor: variant === 'outlined' && !disabled && `${getColor(color)} !important`,
            borderColor: !disabled && `${getColor(color)} !important`,
            '&:hover': {
              backgroundColor: variant === 'outlined' && !disabled && `${getColor(color)} !important`,
              color: variant !== 'outlined' && !disabled && `${getColor(color)} !important`,
              borderColor: !disabled && `${getColor(color)} !important`
            }
          }}
        >
          <Tooltip title="Show JSON">
            <GetJsonIcon sx={{ fontSize: parent === 'projects' ? '20px' : '22px', 'svg path': { fill: disabled && 'grey' } }} />
          </Tooltip>
        </Button>

      </ButtonGroup>
    </>
  );
};
