export const duplicationTypeInfo = {
  checksum: [
    'Checksum based duplicate analysis is a simple MD5 based duplicate check. The file contents are hashed with MD5 and the results are compared. Files with the same MD5 checksum are considered as duplicates.',
    'Analysis using checksums is good for scenarios where the exact same data is duplicated multiple times or filename changes have occurred on the same data.',
    'This method is not suited for determining media duplicates and revisions which result in the same media file being exported or re-rendered multiple times with small changes. As a result, their checksums will not be the same.'
  ],
  'fuzzy-file-name': [
    'Fuzzy filename searches utilize a fuzzy matching algorithm across all file names.',
    'The algorithm works by first creating a sorted list of all files by filename.',
    'The list is then scanned starting with the first file. The first and second file are compared utilizing the Jaro Winkler fuzzy matching algorithm (https://en.wikipedia.org/wiki/Jaro%E2%80%93Winkler_distance). The algorithm also takes an input which is the weighted distance defining how precise the user wishes the matching to be. For example if you want more exact matches, select a number closer to 10.',
    'If the first and second file lie within the weighted distance threshold specified, it is counted as a duplicate and added to a duplicate grouping with a unique identifier. The scan then moves onto comparing the second and third file. If the check for these two files also lies within the threshold, it is also added to the same grouping. The grouping is reset and a new grouping is created when a pair of files are compared and do not pass the check of being in the threshold.',
    'This method is useful for catching media files that are duplicates but have slightly different version names or differently spelt names. Thus, it is useful in scanning active storage, archives etc. and locating for duplicate exported media with different versions as they often have the same names but with _v1, _v2 etc added. Or they can also identify media exported multiple times with mis-spelt names.',
    'NOTE: Since this list is sorted alphabetically first, this algorithm may be ineffective in matching similar file names that have completely different characters in the beginning.'
  ],
  'fuzzy-clip-name': [
    'Fuzzy clipname is very similar to the Fuzzy Filename search (refer to the Fuzzy Filename description for more information). However, the difference is that the fuzzy duplicate check is performed against the extracted clip name.',
    'Clip names are often stamped in the metadata of a file. This is especially useful for Avid MXF files. These files do not have meaningful file names but rather rely on clip names. Performing a duplicate analysis on clipnames is especially useful for these workflows.',
    'For fuzzy clip name matching, the source project must have the "Extract camera/application metadata" option enabled.',
  ]
};
