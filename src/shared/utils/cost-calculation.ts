export const calculationMap = {
  rawSizeTB: async (data, filters) => {
    if (+filters?.packageSize > 0) {
      return Math.max(+filters?.totalStorage) * (1 / +filters?.dnaFabricCompressionRatio);
    }
    return Math.max(+filters?.totalStorage);
  },
  rawFileCount: async (data, filters) => {
    if (+filters.fileCount > 0) {
      return +filters.fileCount;
    }
    return (+data?.rawSizeTB * 1024) / +filters.approxFileSize;
  },
  storage50TB: async (data) => {
    if (+data?.rawSizeTB < 50) {
      return +data?.rawSizeTB;
    }
    return 50;
  },
  storageNext450TB: async (data) => {
    if (+data?.rawSizeTB >= 500) {
      return 450;
    } if (+data?.rawSizeTB < 50) {
      return 0;
    } if (+data?.rawSizeTB < 500) {
      return +data?.rawSizeTB - 50;
    }
    return 0;
  },
  storageOver500TB: async (data) => (data?.rawSizeTB <= 500 ? 0 : data?.rawSizeTB - 500),
  rawSizeUploadedGB: async (data) => (+data?.rawSizeTB * 1024),
  rawSizeUploadedMB: async (data) => (+data?.rawSizeTB * 1024 * 1024),
  awsIntFreqTotal: async (data, filters) => (+data?.rawSizeTB * (filters.awsFreq / 100)),
  awsIntFreqStorage50TB: async (data) => (data?.awsIntFreqTotal < 50 ? data?.awsIntFreqTotal : 50),
  awsIntFreqStorageNext450TB: async (data) => {
    if (data?.awsIntFreqTotal >= 500) {
      return 450;
    } if (data?.awsIntFreqTotal < 50) {
      return 0;
    } if (data?.awsIntFreqTotal < 500) {
      return data?.awsIntFreqTotal - 50;
    }
    return 450; // default fallback
  },
  awsIntFreqStorageOver500TB: async (data) => (data?.awsIntFreqTotal <= 500 ? 0 : data?.awsIntFreqTotal - 500),
  totalPackedFilesUploaded: async (data, filters) => {
    if (+filters.packageSize === 0 || filters.approxFileSize > (+filters.packageSize)) {
      return data?.rawFileCount;
    }
    return (data?.rawFileCount * filters.approxFileSize) / (+filters.packageSize);
  },
  totalStorageOnlyCost: async (data, filters) => {
    let totalCost;

    if (['S3-STANDARD', 'BLOB-HOT-GRS', 'BLOB-HOT-LRS', 'BLOB-HOT-ZRS', 'BLOB-HOT-RA-GRS', 'BLOB-HOT-RA-GZRS', 'BLOB-HOT-GZRS'].includes(data?.tier)) {
      totalCost = (data?.storage50TB * 1024 * data?.storageCostFirst50TB)
          + (data?.storageNext450TB * 1024 * data?.storageCostNext450TB)
          + (data?.storageOver500TB * 1024 * data?.storageCostOver500TB);
    } else if (['S3-GLACIER', 'S3-GLACIERDEEPARCHIVE', 'S3-INFREQUENTACCESS', 'S3-GLACIER-INSTANT-RETRIEVAL', 'S3-ONEZONE', 'BLOB-ARCHIVE-GRS', 'BLOB-ARCHIVE-LRS',
      'BLOB-ARCHIVE-RA-GRS', 'BLOB-COOL-GRS', 'BLOB-COOL-LRS', 'BLOB-COOL-ZRS', 'BLOB-COOL-RA-GRS', 'BLOB-COOL-RA-GZRS', 'BLOB-COOL-GZRS', 'AZURE-FILESV2-PREMIUM-LRS',
      'AZURE-FILESV2-PREMIUM-ZRS', 'AZURE-FILESV2-COOL-GRS', 'AZURE-FILESV2-COOL-LRS', 'AZURE-FILESV2-COOL-ZRS', 'AZURE-FILESV2-COOL-GZRS', 'AZURE-FILESV2-HOT-GRS',
      'AZURE-FILESV2-HOT-LRS', 'AZURE-FILESV2-HOT-ZRS', 'AZURE-FILESV2-HOT-GZRS', 'AZURE-FILESV2-TRANSACTION-OPTIMIZED-GRS', 'AZURE-FILESV2-TRANSACTION-OPTIMIZED-LRS',
      'AZURE-FILESV2-TRANSACTION-OPTIMIZED-RA-GRS', 'AZURE-FILESV2-TRANSACTION-OPTIMIZED-ZRS', 'AZURE-FILESV2-TRANSACTION-OPTIMIZED-GZRS', 'LYVECLOUD-HOT', 'GOOGLE-CLOUD-ARCHIVE',
      'GOOGLE-CLOUD-COLDLINE', 'GOOGLE-CLOUD-DRA', 'GOOGLE-CLOUD-NEARLINE', 'GOOGLE-CLOUD-STANDARD', 'WASABI-HOT', 'BACKBLAZE-HOT', 'FRAMEIO-ACTIVE', 'FRAMEIO-ARCHIVE',
      'LUCIDLINK-ADV', 'LUCIDLINK-BASIC', 'AVID-EOD-NEXIS-HOT', 'NEB-FLEX', 'NEB-STANDARD'].includes(data?.tier)) {
      totalCost = data?.rawSizeUploadedGB * data?.storageCost;
    } else if (data?.tier === 'S3-INTELLIGENTTIERING') {
      totalCost = ((data?.awsIntFreqStorage50TB * 1024 * data?.storageCostFirst50TB)
          + (data?.awsIntFreqStorageNext450TB * 1024 * data?.storageCostNext450TB)
          + (data?.awsIntFreqStorageOver500TB * 1024 * data?.storageCostOver500TB))
          + ((filters.awsInfreq / 100) * data?.rawSizeUploadedGB * data?.storageCostAwsS3IntIa)
          + ((+filters.awsArchive / 100) * data?.rawSizeUploadedGB * data?.storageCostAwsS3IntAa)
          + ((+filters.awsDeepArchive / 100) * data?.rawSizeUploadedGB * data?.storageCostAwsS3IntDaa)
          + (data?.totalPackedFilesUploaded * data?.ioMonitorCost);
    } else {
      throw new Error('Unknown tier');
    }

    return totalCost;
  },
  writeCostForGbs: async (data) => data.rawSizeUploadedGB * data.dataWriteGbCost,
  totalBlocksUploaded: async (data, filters) => {
    if ((filters.approxFileSize * 1024) > filters.blockSize || (+filters.packageSize) > 0) {
      return data?.rawSizeUploadedMB / filters.blockSize;
    }
    return data?.rawFileCount;
  },
  writeCostForIos: async (data) => data?.totalBlocksUploaded * data?.ioWritePutCopyPostCost,
  rawSizeDownloadedGb: async (data, filters) => {
    const maxAccessPercentage = Math.max(filters.accessPercent);
    return (data.rawSizeUploadedGB * maxAccessPercentage) / 100;
  },
  rawSizeDownloadedMb: async (data, filters) => {
    const maxAccessPercentage = Math.max(filters.accessPercent);

    const result = (data?.rawSizeUploadedMB * maxAccessPercentage) / 100;
    return result;
  },
  rawSizeDownloadedTb: async (data, filters) => {
    const maxAccessPercentage = Math.max(filters.accessPercent);
    return (+data?.rawSizeTB * maxAccessPercentage) / 100;
  },
  totalBlocksDownloaded: async (data, filters) => {
    if ((filters.approxFileSize * 1024) > filters.blockSize || (+filters.packageSize) > 0) {
      return data?.rawSizeDownloadedMb / filters.blockSize;
    }
    return data?.rawFileCount * (filters.accessPercent / 100);
  },
  readCostForGbs: async (data, filters) => {
    const tierGroup1 = [
      'S3-STANDARD', 'S3-INFREQUENTACCESS', 'S3-ONEZONE', 'BLOB-HOT-GRS', 'BLOB-HOT-LRS',
      'BLOB-HOT-ZRS', 'BLOB-HOT-RA-GRS', 'BLOB-HOT-GZRS', 'BLOB-HOT-RA-GZRS',
      'BLOB-COOL-GRS', 'BLOB-COOL-LRS', 'BLOB-COOL-ZRS', 'BLOB-COOL-RA-GRS',
      'BLOB-COOL-RA-GZRS', 'BLOB-COOL-GZRS', 'AZURE-FILESV2-COOL-GRS', 'AZURE-FILESV2-COOL-LRS',
      'AZURE-FILESV2-COOL-ZRS', 'AZURE-FILESV2-COOL-GZRS', 'AZURE-FILESV2-HOT-GRS',
      'AZURE-FILESV2-HOT-LRS', 'AZURE-FILESV2-HOT-ZRS', 'AZURE-FILESV2-HOT-GZRS',
      'AZURE-FILESV2-TRANSACTION-OPTIMIZED-GRS', 'AZURE-FILESV2-TRANSACTION-OPTIMIZED-LRS',
      'AZURE-FILESV2-TRANSACTION-OPTIMIZED-RA-GRS', 'AZURE-FILESV2-TRANSACTION-OPTIMIZED-ZRS',
      'AZURE-FILESV2-TRANSACTION-OPTIMIZED-GZRS', 'GOOGLE-CLOUD-ARCHIVE', 'GOOGLE-CLOUD-COLDLINE',
      'GOOGLE-CLOUD-DRA', 'GOOGLE-CLOUD-NEARLINE', 'GOOGLE-CLOUD-STANDARD'
    ];

    const tierGroup2 = ['S3-INTELLIGENTTIERING', 'S3-GLACIER', 'S3-GLACIER-INSTANT-RETRIEVAL', 'S3-GLACIERDEEPARCHIVE'];
    const tierGroup3 = ['BLOB-ARCHIVE-GRS', 'BLOB-ARCHIVE-LRS', 'BLOB-ARCHIVE-RA-GRS'];

    if (tierGroup1.includes(data?.tier)) {
      return data?.rawSizeDownloadedGb * data?.dataRetrievalGbCost;
    } if (tierGroup2.includes(data?.tier) && data?.retrievalType === 'STANDARD') {
      return data?.rawSizeDownloadedGb * data?.dataRetrievalStandardGbCost;
    } if (data?.tier === 'S3-INTELLIGENTTIERING' && data?.retrievalType === 'EXPEDITED') {
      return data?.rawSizeDownloadedGb * (filters.awsArchive / 100) * data?.dataRetrievalExpeditedGbCost;
    } if (data?.tier === 'S3-GLACIER' && data?.retrievalType === 'EXPEDITED') {
      return data?.rawSizeDownloadedGb * data?.dataRetrievalExpeditedGbCost;
    } if ((data?.tier === 'S3-GLACIER' || data?.tier === 'S3-GLACIERDEEPARCHIVE') && data?.retrievalType === 'BULK') {
      return data?.rawSizeDownloadedGb * data?.dataRetrievalBulkGbCost;
    } if (tierGroup3.includes(data?.tier) && data?.retrievalType === 'NORMAL') {
      return data?.rawSizeDownloadedGb * data?.dataRetrievalGbCost;
    } if (tierGroup3.includes(data?.tier) && data?.retrievalType === 'HIGH-PRIORITY') {
      return data?.rawSizeDownloadedGb * data?.dataRetrievalExpeditedGbCost;
    }
    return 0;
  },
  packagedFileCount: async (data, filters) => {
    const maxApproxFileSize = Math.max(filters.approxFileSize); // Get max of Approx File Size
    const maxPackageSize = Math.max(+filters.packageSize); // Get max of Package Size

    if (maxPackageSize === 0 || maxApproxFileSize > maxPackageSize) {
      return data?.rawFileCount;
    }
    return (data?.rawFileCount * maxApproxFileSize) / maxPackageSize;
  },
  totalPackedFilesDownloaded: async (data, filters) => (data?.packagedFileCount * filters.accessPercent) / 100,
  readCostForIos: async (data, filters) => {
    let retrievalCost = 0;

    // Check for the common condition
    const commonTiers = [
      'S3-STANDARD', 'BLOB-COOL-GRS', 'BLOB-COOL-LRS', 'BLOB-COOL-ZRS', 'BLOB-COOL-RA-GRS',
      'BLOB-COOL-RA-GZRS', 'BLOB-COOL-GZRS', 'AZURE-FILESV2-COOL-GRS', 'AZURE-FILESV2-COOL-LRS',
      'AZURE-FILESV2-COOL-ZRS', 'AZURE-FILESV2-COOL-GZRS', 'AZURE-FILESV2-HOT-GRS', 'AZURE-FILESV2-HOT-LRS',
      'AZURE-FILESV2-HOT-ZRS', 'AZURE-FILESV2-HOT-GZRS', 'AZURE-FILESV2-TRANSACTION-OPTIMIZED-GRS',
      'AZURE-FILESV2-TRANSACTION-OPTIMIZED-LRS', 'AZURE-FILESV2-TRANSACTION-OPTIMIZED-RA-GRS',
      'AZURE-FILESV2-TRANSACTION-OPTIMIZED-ZRS', 'AZURE-FILESV2-TRANSACTION-OPTIMIZED-GZRS', 'GOOGLE-CLOUD-ARCHIVE',
      'GOOGLE-CLOUD-COLDLINE', 'GOOGLE-CLOUD-DRA', 'GOOGLE-CLOUD-NEARLINE', 'GOOGLE-CLOUD-STANDARD', 'BACKBLAZE-HOT'
    ];

    if (commonTiers.includes(data?.tier)) {
      retrievalCost = data?.totalBlocksDownloaded * data?.ioRetrievalGetSelectCost;
    } else if (data?.tier === 'S3-INTELLIGENTTIERING') {
      // Check for S3-INTELLIGENTTIERING
      if (data?.retrievalType === 'STANDARD') {
        retrievalCost = data?.totalBlocksDownloaded * data?.ioRetrievalGetSelectCost;
      } else if (data?.retrievalType === 'EXPEDITED') {
        retrievalCost = (data?.totalBlocksDownloaded * data?.ioRetrievalGetSelectCost)
            + (data?.totalPackedFilesDownloaded * (filters.awsArchive / 100) * data?.ioRetrievalExpeditedCost);
      }
    } else if (['S3-GLACIER', 'S3-GLACIER-INSTANT-RETRIEVAL', 'S3-GLACIERDEEPARCHIVE'].includes(data?.tier)) {
      // Check for S3-GLACIER and related retrieval types
      if (data?.retrievalType === 'STANDARD') {
        retrievalCost = data?.totalPackedFilesDownloaded * data?.ioRetrievalStandardCost;
      } else if (data?.retrievalType === 'EXPEDITED') {
        retrievalCost = data?.totalPackedFilesDownloaded * data?.ioRetrievalExpeditedCost;
      } else if (data?.retrievalType === 'BULK') {
        retrievalCost = data?.totalPackedFilesDownloaded * data?.ioRetrievalBulkCost;
      }
    } else if (['BLOB-HOT-GRS', 'BLOB-HOT-LRS', 'BLOB-HOT-ZRS', 'BLOB-HOT-RA-GRS', 'BLOB-HOT-GZRS', 'BLOB-HOT-RA-GZRS'].includes(data?.tier)) {
      // Check for BLOB-HOT and related retrieval types
      retrievalCost = data?.totalPackedFilesDownloaded * data?.ioRetrievalGetSelectCost;
    } else if (['BLOB-ARCHIVE-GRS', 'BLOB-ARCHIVE-LRS', 'BLOB-ARCHIVE-RA-GRS'].includes(data?.tier)) {
      // Check for BLOB-ARCHIVE and related retrieval types
      if (data?.retrievalType === 'NORMAL') {
        retrievalCost = data?.totalPackedFilesDownloaded * data?.ioRetrievalGetSelectCost;
      } else if (data?.retrievalType === 'HIGH-PRIORITY') {
        retrievalCost = data?.totalPackedFilesDownloaded * data?.ioRetrievalGetSelectHighPriorityCost;
      }
    }

    return retrievalCost;
  },
  awsEgressUpto1GB: async (data) => (+data?.rawSizeDownloadedTb <= 0.001 ? +data?.rawSizeDownloadedTb : 0.001),
  awsEgressNext9_99TB: async (data) => {
    if (+data?.rawSizeDownloadedTb >= 0.001 && +data?.rawSizeDownloadedTb <= 10) {
      return +data?.rawSizeDownloadedTb - 0.001;
    } if (+data?.rawSizeDownloadedTb < 0.001) {
      return 0;
    }
    return 9.999;
  },
  awsEgressNext40TB: async (data) => {
    if (data?.rawSizeDownloadedTb > 10 && data?.rawSizeDownloadedTb <= 50) {
      return data?.rawSizeDownloadedTb - 10;
    } if (data?.rawSizeDownloadedTb <= 10) {
      return 0;
    }
    return 40;
  },
  awsEgressNext100TB: async (data) => {
    if (data?.rawSizeDownloadedTb > 50 && data?.rawSizeDownloadedTb <= 150) {
      return data?.rawSizeDownloadedTb - 50;
    } if (data?.rawSizeDownloadedTb <= 50) {
      return 0;
    }
    return 100;
  },
  awsEgressOver150TB: async (data) => (+data?.rawSizeDownloadedTb > 150 ? +data?.rawSizeDownloadedTb - 150 : 0),
  azureEgressFirst100GB: async (data) => (+data?.rawSizeDownloadedTb <= 0.1 ? +data?.rawSizeDownloadedTb : 0.1),
  azureEgressNext10TB: async (data) => {
    if (+data?.rawSizeDownloadedTb >= 0.1 && +data?.rawSizeDownloadedTb <= 10.1) {
      return +data?.rawSizeDownloadedTb - 0.1;
    } if (+data?.rawSizeDownloadedTb < 0.1) {
      return 0;
    }
    return 10;
  },
  azureEgressNext40TB: async (data) => {
    if (+data?.rawSizeDownloadedTb > 10.1 && +data?.rawSizeDownloadedTb <= 50.1) {
      return +data?.rawSizeDownloadedTb - 10.1;
    } if (+data?.rawSizeDownloadedTb <= 10.1) {
      return 0;
    }
    return 40;
  },
  azureEgressNext100TB: async (data) => {
    if (+data?.rawSizeDownloadedTb > 50.1 && +data?.rawSizeDownloadedTb <= 150.1) {
      return +data?.rawSizeDownloadedTb - 50.1;
    } if (+data?.rawSizeDownloadedTb <= 50.1) {
      return 0;
    }
    return 100;
  },
  azureEgressNext350TB: async (data) => (+data?.rawSizeDownloadedTb > 150.1 ? +data?.rawSizeDownloadedTb - 150.1 : 0),
  egressCostForGb: async (data) => {
    if (data?.provider === 'AWS') {
      return (
        (data?.awsEgressUpto1GB * 1024 * data?.awsInternetEgressUpto1GB)
          + (data?.awsEgressNext9_99TB * 1024 * data?.awsInternetEgressNext9_99TB)
          + (data?.awsEgressNext40TB * 1024 * data?.awsInternetEgressNext40TB)
          + (data?.awsEgressNext100TB * 1024 * data?.awsInternetEgressNext100TB)
          + (data?.awsEgressOver150TB * 1024 * data?.awsInternetEgressNext500TB)
      );
    }

    if (data?.provider === 'Azure') {
      return (
        (data?.azureEgressFirst100GB * 1024 * data?.azureInternetEgressFirst100GB)
          + (data?.azureEgressNext10TB * 1024 * data?.azureInternetEgressNext10TB)
          + (data?.azureEgressNext40TB * 1024 * data?.azureInternetEgressNext40TB)
          + (data?.azureEgressNext100TB * 1024 * data?.azureInternetEgressNext100TB)
          + (data?.azureEgressNext350TB * 1024 * data?.azureInternetEgressNext350TB)
      );
    }

    if (data?.provider === 'Google') {
      return data?.rawSizeDownloadedGb * data?.googleInternetEgressWorldwide10plusTB;
    }

    if (data?.provider === 'Backblaze' || data?.provider === 'Avid-EOD-NEXIS') {
      return data?.rawSizeDownloadedGb * data?.internetEgressFlat;
    }

    return 0;
  },
  withEgress: async (data, filters) => {
    const baseCost = +data?.totalStorageOnlyCost + +data?.writeCostForGbs + +data?.writeCostForIos + +data?.readCostForGbs + +data?.readCostForIos + data?.egressCostForGb;
    const additionalCost = (+data?.totalStorageOnlyCost + +data?.readCostForGbs + +data?.readCostForIos + data?.egressCostForGb) * (+filters.numberOfMonths - 1);
    const totalCost = baseCost + additionalCost;

    const discountPercentage = {
      AWS: +filters?.awsDiscount,
      Azure: +filters?.azureDiscount,
      LyveCloud: +filters?.lyveDiscount,
      Google: +filters?.googleDiscount,
      Wasabi: +filters?.wasabiDiscount,
      Backblaze: +filters?.backblazeDiscount,
      FrameIO: +filters?.frameioDiscount,
      LucidLink: +filters?.lucidlinkDiscount,
      'Avid-EOD-NEXIS': +filters?.avidDiscount,
      'Symply-Nebula': +filters?.symplyNebulaDiscount
    }[data?.provider];

    return (totalCost * (100 - discountPercentage)) / 100;
  },
  withoutEgress: async (data, filters) => {
    const storageAndCosts = +data?.totalStorageOnlyCost + +data?.writeCostForGbs + +data?.writeCostForIos + +data?.readCostForGbs + +data?.readCostForIos;
    const totalCost = storageAndCosts + (+data?.totalStorageOnlyCost + +data?.readCostForGbs + +data?.readCostForIos) * (+filters.numberOfMonths - 1);

    const discountPercentage = {
      AWS: +filters?.awsDiscount,
      Azure: +filters?.azureDiscount,
      LyveCloud: +filters?.lyveDiscount,
      Google: +filters?.googleDiscount,
      Wasabi: +filters?.wasabiDiscount,
      Backblaze: +filters?.backblazeDiscount,
      FrameIO: +filters?.frameioDiscount,
      LucidLink: +filters?.lucidlinkDiscount,
      'Avid-EOD-NEXIS': +filters?.avidDiscount,
      'Symply-Nebula': +filters?.symplyNebulaDiscount
    }[data?.provider];

    const finalCost = (totalCost * (100 - discountPercentage)) / 100;
    return finalCost;
  },
  uploadMbBytes: async (data, filters) => {
    const temp = filters?.uploadBandwidth?.split(' ')[1] === 'Gbs' ? filters?.uploadBandwidth?.split(' ')[0] * 1000 : filters.uploadBandwidth?.split(' ')[0];
    return Math.max(+temp) / 8;
  },
  downloadMbBytes: async (data, filters) => {
    const temp = filters?.downloadBandwidth?.split(' ')[1] === 'Gbs' ? filters?.downloadBandwidth?.split(' ')[0] * 1000 : filters?.downloadBandwidth?.split(' ')[0];
    return Math.max(+temp) / 8;
  },
  timeToUpload: async (data) => (data?.rawSizeUploadedMB / data?.uploadMbBytes) / 3600,
  // eslint-disable-next-line arrow-body-style
  // timeToDownload: async (data) => {
  //   // Note : In tableau for Time to download "rawSizeUploadedMB" is taken but it is not fulfilling actual calculation.
  //   // We have used rawSizeDownloadedMb here
  //   return (data?.rawSizeDownloadedMb / data?.downloadMbBytes) / 3600;
  // },
  timeToDownloadPrediction: async (data) => (data?.rawSizeDownloadedMb / data?.downloadMbBytes) / 3600,
  replication: async (data) => (data?.provider === 'Azure' ? data?.rawSizeUploadedGB * data?.geoReplication : 0),
  totalCostWithoutEgressFirstMonth: async (data, filters) => {
    let cost;

    const discountPercentage = {
      AWS: +filters?.awsDiscount,
      Azure: +filters?.azureDiscount,
      LyveCloud: +filters?.lyveDiscount,
      Google: +filters?.googleDiscount,
      Wasabi: +filters?.wasabiDiscount,
      Backblaze: +filters?.backblazeDiscount,
      FrameIO: +filters?.frameioDiscount,
      LucidLink: +filters?.lucidlinkDiscount,
      'Avid-EOD-NEXIS': +filters?.avidDiscount,
      'Symply-Nebula': +filters?.symplyNebulaDiscount
    }[data?.provider];

    if (data?.provider === 'AWS' || data?.provider === 'Azure' || data?.provider === 'Google') {
      cost = ((data?.totalStorageOnlyCost + data?.writeCostForGbs + data?.writeCostForIos + data?.replication + data?.readCostForGbs + data?.readCostForIos)
          * (100 - discountPercentage)) / 100;
    } else if (['LyveCloud', 'Wasabi', 'Backblaze', 'FrameIO', 'LucidLink', 'Avid-EOD-NEXIS', 'Symply-Nebula'].includes(data?.provider)) {
      cost = (data?.totalStorageOnlyCost * (100 - discountPercentage)) / 100;
    } else {
      cost = 0;
    }

    return cost;
  },
  // converted into percentage as well
  storageCostPercent: async (data) => (data?.totalStorageOnlyCost / data?.totalCostWithoutEgressFirstMonth) * 100,
  totalWriteCost: async (data, filters) => {
    let discount = 0;

    if (data?.provider === 'AWS') {
      discount = +filters?.awsDiscount;
    } else if (data?.provider === 'Azure') {
      discount = +filters?.azureDiscount;
    } else if (data?.provider === 'Google') {
      discount = +filters?.googleDiscount;
    } else if (['Wasabi', 'LyveCloud', 'Backblaze', 'FrameIO', 'LucidLink', 'Avid-EOD', 'Symply-Nebula'].includes(data?.provider)) {
      return 0;
    }

    return ((data?.writeCostForGbs + data?.writeCostForIos) * (100 - discount)) / 100;
  },
  // converted into percentage as well
  writeCostPercent: async (data) => (data?.totalWriteCost / data?.totalCostWithoutEgressFirstMonth) * 100,
  totalReadCostWithoutEgress: async (data, filters) => {
    let discount = 0;

    if (data?.provider === 'AWS') {
      discount = +filters?.awsDiscount;
    } else if (data?.provider === 'Azure') {
      discount = +filters?.azureDiscount;
    } else if (data?.provider === 'Google') {
      discount = +filters?.googleDiscount;
    } else if (data?.provider === 'Backblaze') {
      discount = +filters?.backblazeDiscount;
    } else if (['Wasabi', 'LyveCloud', 'FrameIO', 'LucidLink', 'Avid-EOD-NEXIS', 'Symply-Nebula'].includes(data?.provider)) {
      return 0;
    }

    return ((data?.readCostForGbs + data?.readCostForIos) * (100 - discount)) / 100;
  },
  // converted into percentage as well
  readCostPercent: async (data) => (data?.totalReadCostWithoutEgress / data?.totalCostWithoutEgressFirstMonth) * 100,
  totalReadCostWithEgress: async (data, filters) => {
    let discount = 0;

    if (data?.provider === 'AWS') {
      discount = +filters?.awsDiscount;
    } else if (data?.provider === 'Azure') {
      discount = +filters?.azureDiscount;
    } else if (data?.provider === 'Google') {
      discount = +filters?.googleDiscount;
    } else if (data?.provider === 'Backblaze') {
      discount = +filters?.backblazeDiscount;
    } else if (['Wasabi', 'LyveCloud', 'FrameIO', 'LucidLink', 'Avid-EOD-NEXIS', 'Symply-Nebula'].includes(data?.provider)) {
      return 0;
    }

    const totalCost = ((data?.readCostForGbs + data?.readCostForIos + data?.egressCostForGb) * (100 - discount)) / 100;

    return totalCost;
  },
  totalCostWithEgressFirstMonth: async (data, filters) => {
    const discountPercentage = {
      AWS: +filters?.awsDiscount,
      Azure: +filters?.azureDiscount,
      LyveCloud: +filters?.lyveDiscount,
      Google: +filters?.googleDiscount,
      Wasabi: +filters?.wasabiDiscount,
      Backblaze: +filters?.backblazeDiscount,
      FrameIO: +filters?.frameioDiscount,
      LucidLink: +filters?.lucidlinkDiscount,
      'Avid-EOD-NEXIS': +filters?.avidDiscount,
      'Symply-Nebula': +filters?.symplyNebulaDiscount
    }[data?.provider];

    if (data?.provider === 'AWS' || data?.provider === 'Azure' || data?.provider === 'Google') {
      return ((data?.totalStorageOnlyCost + data?.writeCostForGbs + data?.writeCostForIos + data?.replication
          + data?.readCostForGbs + data?.readCostForIos + data?.egressCostForGb) * (100 - discountPercentage)) / 100;
    } if (data?.provider === 'LyveCloud' || data?.provider === 'Wasabi' || data?.provider === 'Symply-Nebula') {
      return (data?.totalStorageOnlyCost * (100 - discountPercentage)) / 100;
    } if (data?.provider === 'Backblaze' || data?.provider === 'FrameIO' || data?.provider === 'LucidLink' || data?.provider === 'Avid-EOD-NEXIS') {
      return ((data?.totalStorageOnlyCost + data?.egressCostForGb) * (100 - discountPercentage)) / 100;
    }

    return 0;
  },
  // converted into percentage as well
  readEgressCostPercent: async (data) => (data?.totalReadCostWithEgress / data?.totalCostWithEgressFirstMonth) * 100,
};

export const titleCardCalculationMap = (filters, name) => {
  const rawSizeTB = +filters?.packageSize > 0 ? Math.max(+filters?.totalStorage) * (1 / +filters?.dnaFabricCompressionRatio) : Math.max(+filters?.totalStorage);

  if (name === 'rawFileCount') {
    if (+filters.fileCount > 0) {
      return +filters.fileCount;
    }
    return (+rawSizeTB * 1024) / +filters.approxFileSize;
  }

  if (name === 'timeToUpload') {
    const temp = filters?.downloadBandwidth?.split(' ')[1] === 'Gbs' ? +filters?.downloadBandwidth?.split(' ')[0] * 1000 : +filters?.downloadBandwidth?.split(' ')[0];
    return (+((+rawSizeTB * 1024 * 1024) * 1024 * 1024) / (Math.max(temp) / 8)) / 3600;
  }

  if (name === 'timeToDownloadPrediction') {
    const rawSizeDownloadedMb = ((+rawSizeTB * 1024 * 1024) * (Math.max(filters.accessPercent))) / 100;
    const downloadMbBytes = Math.max(filters?.downloadBandwidth?.split(' ')[1] === 'Gbs' ? filters?.downloadBandwidth?.split(' ')[0] * 1000 : filters?.downloadBandwidth?.split(' ')[0]) / 8;
    return (+rawSizeDownloadedMb / +downloadMbBytes) / 3600;
  }

  return '-';
};
