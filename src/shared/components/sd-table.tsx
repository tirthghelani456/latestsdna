/* eslint-disable no-nested-ternary */
// @ts-nocheck
/* eslint-disable @typescript-eslint/no-unused-vars */
// import { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import { Box, IconButton, Typography } from '@material-ui/core';
import { DataGridPro, DataGridProProps, GridCallbackDetails, GridPagination, GridPaginationModel, GridRowIdGetter } from '@mui/x-data-grid-pro';
import FirstPageIcon from '@mui/icons-material/FirstPage';
import LastPageIcon from '@mui/icons-material/LastPage';
import KeyboardArrowLeft from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRight from '@mui/icons-material/KeyboardArrowRight';
import { useState } from 'react';
import { darkNeutral } from 'src/colors';
import { useSettings } from 'src/contexts/settings-context';

interface ISdTable extends DataGridProProps {
  rowSelectionBgColor?: string,
  rowUniqFieldName?: string,
  headerColor?: string,
  borderRadius?: string | number,
  isSelectedRowHighlight?: boolean,
  sdTableStyle?:any,
  noRowsOverlay?: any
  dataTestId?: any
}

interface DataGridProPaginationActionsProps {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (
    event: React.MouseEvent<HTMLButtonElement>,
    newPage: number,
  ) => void;
}

function TablePaginationActions(props: DataGridProPaginationActionsProps) {
  const theme = useTheme();
  const { count, page, rowsPerPage, onPageChange } = props;

  const handleFirstPageButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    onPageChange(event, 0);
  };

  const handleBackButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onPageChange(event, page - 1);
  };

  const handleNextButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onPageChange(event, page + 1);
  };

  const handleLastPageButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onPageChange(event, Math.max(0, Math.ceil(count / rowsPerPage) - 1));
  };

  return (
    <Box sx={{ flexShrink: 0, ml: 2.5 }}>
      <IconButton
        onClick={handleFirstPageButtonClick}
        disabled={page === 0}
        aria-label="first page"
      >
        {theme.direction === 'rtl' ? <LastPageIcon /> : <FirstPageIcon />}
      </IconButton>
      <IconButton
        onClick={handleBackButtonClick}
        disabled={page === 0}
        aria-label="previous page"
      >
        {theme.direction === 'rtl' ? <KeyboardArrowRight /> : <KeyboardArrowLeft />}
      </IconButton>
      <IconButton
        onClick={handleNextButtonClick}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label="next page"
      >
        {theme.direction === 'rtl' ? <KeyboardArrowLeft /> : <KeyboardArrowRight />}
      </IconButton>
      <IconButton
        onClick={handleLastPageButtonClick}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label="last page"
      >
        {theme.direction === 'rtl' ? <FirstPageIcon /> : <LastPageIcon />}
      </IconButton>
    </Box>
  );
}

export const CustomPagination = () => (
  <GridPagination
    sx={{
      backgroundColor: darkNeutral[200],
      minHeight: '40px'
    }}
    ActionsComponent={TablePaginationActions}
  />
);

export const SdTable = (props: ISdTable) => {
  const { rowSelectionBgColor = '', headerColor, density, rowUniqFieldName, borderRadius, isSelectedRowHighlight = true, rows = [], paginationModel = null, pageSizeOptions, onPaginationModelChange = null, onRowDoubleClick, onRowClick, sdTableStyle, noRowsOverlay, dataTestId, ...restProps } = props;
  const [page, setPage] = useState(0);
  const { settings, saveSettings } = useSettings();
  const dataGridProps = rows ? { rows } : { rows: [] };

  const handlePageSizeChange = (model: GridPaginationModel, details: GridCallbackDetails): void => {
    saveSettings({
      ...settings,
      pageSize: model.pageSize
    });

    if (paginationModel === null) {
      // if (model.pageSize !== settings.pageSize) {
      //   saveSettings({
      //     ...settings,
      //     pageSize: model.pageSize
      //   });
      // }

      if (page !== model.page) {
        setPage(() => model.page);
      }
    }

    if (onPaginationModelChange) {
      onPaginationModelChange(model, details);
    }
  };

  return (
    <DataGridPro
      key={rows ? rows.length : 0}
      data-testid={dataTestId}
      getRowId={(row: GridRowIdGetter) => row?.[rowUniqFieldName]}
      paginationModel={paginationModel || { page, pageSize: settings.pageSize }}
      pageSizeOptions={pageSizeOptions || [25, 50, 100, 250, 500, 1000]}
      onPaginationModelChange={handlePageSizeChange}
      checkboxSelection
      autoHeight
      // headerHeight={(density === 'compact' ? 36 : 44)}
      rowHeight={(density === 'compact' ? 36 : 44)}
      pagination
      slotProps={{
        pagination: {
          SelectProps: {
            inputProps: {
              sx: {
                paddingBottom: '4px'
              }
            }
          }
        }
      }}
      onRowDoubleClick={onRowDoubleClick}
      onRowClick={onRowClick}
      sx={{
        borderRadius: borderRadius || '6px',
        borderColor: darkNeutral[200],
        backgroundColor: darkNeutral[100],
        overflow: 'hidden',
        '& .MuiDataGrid-columnHeaders': {
          borderRadius: '0px',
          // borderTopLeftRadius: borderRadius || '6px',
          // borderTopRightRadius: borderRadius || '6px',
          backgroundColor: headerColor || darkNeutral[200],
          '& .MuiDataGrid-columnSeparator': {
            visibility: 'hidden'
          },
          '& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': {
            outline: 'none'
          },
          '& .spacer-column-header': {
            '& .MuiDataGrid-columnSeparator': {
              visibility: 'hidden',
            },
          }
        },
        '& .MuiDataGrid-pinnedColumnHeaders': { '& .MuiDataGrid-columnHeader': { backgroundColor: headerColor || darkNeutral[200] } },
        '& .MuiDataGrid-pinnedColumns': { backgroundColor: darkNeutral[100], backgroundImage: 'none', borderRight: '1px solid #2A2F3C', boxShadow: '2px 0px 4px 0px #000000CC' },
        '& .MuiDataGrid-footerContainer': {
          backgroundColor: darkNeutral[200],
          minHeight: '40px'
        },
        '& .rowHighlighted': {
          backgroundColor: '#392772 !important',
        },
        '& .danger-row': {
          backgroundColor: '#EC4C4780 !important',
          pointerEvents: 'none',
          opacity: 0.5,
        },
        '& .unread': {
          backgroundColor: '#273142 !important',
        },
        '& .noRowHighlight': {
          backgroundColor: '#00488C !important',
        },
        '& .MuiDataGrid-row': {
          backgroundColor: darkNeutral[100],
          borderBottom: '1px solid',
          borderColor: darkNeutral[200],
          '&.Mui-selected': {
            '& .MuiDataGrid-cell': rowSelectionBgColor ? ({ backgroundColor: rowSelectionBgColor, }) : (isSelectedRowHighlight ? {
              backgroundColor: '#323669',
            } : {
              backgroundColor: darkNeutral[100],
            })
          },
          '&:hover': {
            borderColor: 'transparent',
            backgroundColor: darkNeutral[100],
            boxShadow: 'inset 2px 2px #7b61ff, inset -2px -2px #7b61ff',
          },
          '& .MuiDataGrid-cell': {
            fontWeight: '300',
            borderColor: darkNeutral[200],
            '&:focus, &:focus-within': {
              outline: 'none'
            },
            '& .MuiSvgIcon-root': {
              cursor: 'pointer'
            }
          },
          '& .MuiDataGrid-cell--editing': {
            // borderColor: darkPrimary.main,
            boxShadow: 'inset 2px 2px #7b61ff, inset -2px -2px #7b61ff',
          },
        },
        '& .MuiDataGrid-row:hover': {
          cursor: (typeof onRowDoubleClick !== 'undefined' || typeof onRowClick !== 'undefined') ? 'pointer' : 'inherit'
        },
        ...sdTableStyle
      }}
      {...dataGridProps}
      {...restProps}
    />
  );
};
