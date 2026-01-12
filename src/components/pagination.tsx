import type { FC } from 'react';
import PropTypes from 'prop-types';
import {
  IconButton, Typography
} from '@material-ui/core';
import { styled } from '@material-ui/core/styles';
import { ChevronLeft as ChevronLeftIcon } from '../icons/chevron-left';
import { ChevronRight as ChevronRightIcon } from '../icons/chevron-right';

interface PaginationProps {
  disabled: boolean;
  onPageChange: (newPage: number) => void;
  page: number;
  rowsCount: number;
  pageSize: number;
}

const PaginationRoot = styled('div')(
  (({ theme }) => ({
    display: 'flex',
    padding: theme.spacing(0),
    justifyContent: 'flex-end'
  }))
);

export const Pagination: FC<PaginationProps> = (props) => {
  const {
    disabled,
    onPageChange,
    page,
    rowsCount,
    pageSize,
    ...other
  } = props;
  // NOTE: Usually, this should be received from the server
  const pagesCount = Math.ceil(rowsCount / pageSize);
  const isFirstPage = page === 1;
  const isLastPage = page >= pagesCount;

  const handlePreviousPage = () => {
    onPageChange?.(page - 1);
  };

  const handleNextPage = () => {
    onPageChange?.(page + 1);
  };

  return (
    <PaginationRoot {...other}>
      {pagesCount > 0 && (
        <Typography
          sx={{
            alignItems: 'center',
            display: 'flex'
          }}
          variant="body2"
          whiteSpace="nowrap"
        >
          {' '}
          <Typography
            color="textPrimary"
            component="span"
            sx={{ mx: 1 }}
            variant="subtitle2"
          >
            {page}
          </Typography>
          of
          {' '}
          <Typography
            color="textPrimary"
            component="span"
            sx={{ ml: 1 }}
            variant="subtitle2"
          >
            {pagesCount}
          </Typography>
        </Typography>
      )}
      <IconButton
        disabled={isFirstPage || disabled}
        onClick={handlePreviousPage}
      >
        <ChevronLeftIcon sx={{ color: (theme) => (!isFirstPage ? `${theme.palette.primary.main}` : '') }} />
      </IconButton>
      <IconButton
        disabled={isLastPage || disabled}
        onClick={handleNextPage}
      >
        <ChevronRightIcon sx={{ color: (theme) => (!isLastPage ? `${theme.palette.primary.main}` : '') }} />
      </IconButton>
    </PaginationRoot>
  );
};

Pagination.defaultProps = {
  disabled: false,
  page: 1,
  rowsCount: 1
};

Pagination.propTypes = {
  disabled: PropTypes.bool,
  onPageChange: PropTypes.func,
  page: PropTypes.number,
  rowsCount: PropTypes.number,
  pageSize: PropTypes.number
};
