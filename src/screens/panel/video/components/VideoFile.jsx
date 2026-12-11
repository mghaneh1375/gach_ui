import {PhoneView} from '@/styles';
import {SimpleFontIcon} from '@/styles/common/FontIcon.jsx';
import {faPaperclip} from '@fortawesome/free-solid-svg-icons';
import {useEffect} from 'react';
import {useFilePicker} from 'use-file-picker';
import AttachBox from '../../ticket/components/show/attachBox/AttachBox';

function VideoFile(props) {
  const [openFileSelector, {filesContent}] = useFilePicker({
    maxFileSize: 200,
    accept: ['video/*'],
    readAs: 'DataURL',
    multiple: false,
  });
  useEffect(() => {
    if (filesContent && filesContent.length > 0 && filesContent[0])
      props.onChange(filesContent[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filesContent]);
  return (
    <>
      {props.onChange && (
        <SimpleFontIcon
          onPress={() => openFileSelector()}
          kind={'normal'}
          icon={faPaperclip}
        />
      )}
      {filesContent !== undefined && filesContent.length > 0 && (
        <PhoneView
          style={{
            marginTop: 20,
          }}>
          <AttachBox
            filename={filesContent[0].name}
            fileContent={filesContent[0].content}
          />
        </PhoneView>
      )}
    </>
  );
}
export default VideoFile;
