import { GoogleVision } from '../../icons/googleVisionIcon';
import { GenericProvider } from '../../icons/generic-provider';
import { LyveCloudIcon } from '../../icons/lyveCloud';
import { SymplyNebulaIcon } from '../../icons/symplyNebula';
import { LucidLink } from '../../icons/lucid-link';
import { S3 } from '../../icons/s3';
import { GoogleCloud } from '../../icons/google-cloud';
import { BlackBlaze } from '../../icons/black-blaze';
import { Azure } from '../../icons/azure';
import { Avid } from '../../icons/avid';
import { FrameIO } from '../../icons/frameIo';
import { Aws } from '../../icons/aws';
import { FrameIOV4 } from '../../icons/frameIoV4';
import { Mediasilo } from '../../icons/mediasilo';
import { ProjectiveIO } from '../../icons/projectiveIo';
import { Trint } from '../../icons/trint';
import { TwelveLabs } from '../../icons/twelvelabs';
import { AxelAI } from '../../icons/axel-ai';
import { OverCasthqIcon } from '../../icons/overCasthqIcon';
import { AltoIcon } from '../../icons/alto-icon';
import { Wan } from '../../icons/wan';
import { BoxIcon } from '../../icons/box-icon';
import { DropBox } from '../../icons/drop-box';
import { GoogleDrive } from '../../icons/google-drive';
import { OneDrive } from '../../icons/one-drive';
import { FileCatalyst } from '../../icons/filecatalyst';
import { LtoTape } from '../../icons/lto-tape';
import { BlackPearl } from '../../icons/black-pearl';
import { Atempo } from '../../icons/atempo';
import { Archiware } from '../../icons/archiware';
import { Diva } from '../../icons/diva';
import { Xendata } from '../../icons/xendata';
import { Mediator } from '../../icons/mediator';
import { SFTP } from '../../icons/sftp';
import { Brandfolder } from '../../icons/brandfolder';
import { IconikIcon } from '../../icons/iconik-icon';
import { TessactIcon } from '../../icons/tessact';
import { MomentsLab } from '../../icons/moments-lab-icon';
import { RubicX } from '../../icons/rubicx';

export const getConnectionIcon = (connectionName) => {
  switch (connectionName) {
    case 'AWS':
      return <Aws />;
    case 'Google':
      return <GoogleCloud />;
    case 'Google Cloud Storage':
      return <GoogleCloud />;
    case 'Backblaze':
      return <BlackBlaze />;
    case 'Azure Blob':
      return <Azure />;
    case 'Azure':
      return <Azure />;
    case 'azure_video_indexer':
      return <Azure />;
    case 'AZUREVI':
      return <Azure />;
    case 'FrameIO':
      return <FrameIO />;
    case 'LucidLink':
      return <LucidLink />;
    case 'LyveCloud':
      return <LyveCloudIcon />;
    case 'Symply-Nebula':
      return <SymplyNebulaIcon />;
    case 'Wasabi':
      return <S3 />;
    case 'Avid-EOD-NEXIS':
      return <Avid />;
    case 'frameio_v4':
      return <FrameIOV4 />;
    case 'mediasilo':
      return <Mediasilo />;
    case 'strawberry':
      return <ProjectiveIO />;
    case 'trint':
      return <Trint />;
    case 'twelvelabs':
      return <TwelveLabs />;
    case 'S3':
      return <S3 />;
    case 'B2':
      return <BlackBlaze />;
    case 'AzureBlob':
      return <Azure />;
    case 'WAN':
      return <Wan />;
    case 'AvidEOD':
      return <Avid />;
    case 'Box':
    case 'box_v4':
      return <BoxIcon />;
    case 'Dropbox':
      return <DropBox />;
    case 'GoogleDrive':
      return <GoogleDrive />;
    case 'OneDrive':
      return <OneDrive />;
    case 'FileCatalyst':
      return <FileCatalyst />;
    case 'LTO':
      return <LtoTape />;
    case 'BlackPearl':
      return <BlackPearl />;
    case 'Atempo':
      return <Atempo />;
    case 'Archiware':
      return <Archiware />;
    case 'Diva':
      return <Diva />;
    case 'Xendata':
      return <Xendata />;
    case 'Mediator':
      return <Mediator />;
    case 'SFTP':
      return <SFTP />;
    case 'Brandfolder':
      return <Brandfolder />;
    case 'Iconik':
      return <IconikIcon />;
    case 'Tessact':
      return <TessactIcon />;
    case 'tessact':
      return <TessactIcon />;
    case 'OverCasthq':
      return <OverCasthqIcon />;
    case 'overcasthq':
      return <OverCasthqIcon />;
    case 'Alto':
      return <AltoIcon />;
    case 'FrameIO v2':
      return <FrameIO />;
    case 'AxelAI':
      return <AxelAI />;
    case 's3':
      return <S3 />;
    case 'b2':
      return <BlackBlaze />;
    case 'azureblob':
      return <Azure />;
    case 'AZURE':
      return <Azure />;
    case 'drive':
      return <GoogleDrive />;
    case 'googledrive':
      return <GoogleDrive />;
    case 'frameio_v2':
      return <FrameIO />;
    case 'momentslab':
      return <MomentsLab />;
    case 'rubicx':
      return <RubicX />;
    case 'google_vision':
      return <GoogleVision />;
    case 'azure_vision':
      return <Azure />;
    default:
      return <GenericProvider />;
  }
};
