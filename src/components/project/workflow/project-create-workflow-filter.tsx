/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from 'react';
import { Box, debounce, IconButton, List, ListItemButton, TextField, Typography } from '@material-ui/core';
import { Close, Search } from '@material-ui/icons';
import { useMounted } from 'src/hooks/use-mounted';
import { SdInput } from 'src/shared/components/sd-input';
import { darkPrimary } from 'src/colors';

interface IProjectCreateWorkflowFilter {
  setTag: (tag) => void,
  selectedTag: any,
  tagList: any
}

const allTag = {
  id: -1,
  value: 'All tags',
};

export const ProjectCreateWorkflowFilter = (props: IProjectCreateWorkflowFilter) => {
  const { setTag, selectedTag, tagList } = props;

  const mounted = useMounted();
  const [tags, setTags] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [searchValue, setSearchValue] = useState(localStorage.getItem('workflowFilterSearch') || '');

  // useEffect(() => {
  //   setTags(tagList);
  // }, [tagList]);

  const handleListItemClick = (index: number, tag: any) => {
    setTag(tag);
    setSelectedIndex(index);
  };

  const optionSearchOnChange = debounce((val) => {
    const tagsList = tagList.map((tag: any) => ({ ...tag, isHide: (val ? !tag.value.toLowerCase().includes(val.toLowerCase()) : false) }));
    setTags(() => tagsList);
  }, 300);

  const searchAndSetValue = (search) => {
    setSearchValue(() => search);
    localStorage.setItem('workflowFilterSearch', search);
    // optionSearchOnChange(search);
  };

  useEffect(() => {
    optionSearchOnChange(searchValue);
  }, [searchValue, tagList]);

  return (
    <Box sx={{ flex: '0 0 276px', height: '100%', backgroundColor: 'background.paper' }}>
      <Typography variant="h6" sx={{ p: '16px 24px' }}>Filter by</Typography>

      <SdInput
        placeholder="Search..."
        variant="outlined"
        size="small"
        value={searchValue}
        onChange={(event) => searchAndSetValue(event.target.value)}
        InputProps={{
          sx: { borderRadius: '0px' },
          startAdornment: <Search fontSize="small" sx={{ color: 'text.secondary', mr: 1 }} />,
          endAdornment: searchValue && (
            <IconButton sx={{ p: 0 }} onClick={() => searchAndSetValue('')}>
              <Close fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
            </IconButton>
          )
        }}
      />

      <List
        disablePadding sx={{ mt: '8px',
          maxHeight: 'calc(100vh - 305px)',
          overflow: 'auto',
          p: '4px 18px',
          height: '100%' }}
      >
        {
          [allTag, ...tags].map((tag, index) => (
            <ListItemButton
              data-testid={`wfListItem${index}`}
              key={`${index.toString()}${tag.id}key`}
              selected={selectedTag.value === tag.value}
              sx={{
                m: '0px',
                py: '2px',
                fontSize: '12px',
                minHeight: '20px',
                display: tag?.isHide ? 'none' : 'block',
                ...((selectedTag.value === tag.value) && {
                  outline: `2px solid ${darkPrimary.main}`,
                }),
              }}
              onClick={() => handleListItemClick(index, tag)}
            >
              {tag.value}
            </ListItemButton>
          ))
        }
      </List>
    </Box>
  );
};
