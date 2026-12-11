import {useFilePicker} from 'use-file-picker';
import {PhoneView, SimpleText} from '@/styles';
import {SimpleFontIcon} from '@/styles/common/FontIcon.jsx';
import AttachBox from '../../../ticket/components/show/attachBox/AttachBox.jsx';
import {faPaperclip} from '@fortawesome/free-solid-svg-icons';
import {styles} from '@/styles/common/styles.js';
import React from 'react';
export default function Excel({setFilesContent}) {
  const [openFileSelector, {filesContent, remove}] = useFilePicker({
    maxFileSize: 6,
    accept: ['.xlsx', '.xlx'],
    readAs: 'ArrayBuffer',
    multiple: false,
  });
  const removeAttach = index => {
    remove(index);
  };
  React.useEffect(() => {
    setFilesContent(filesContent);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filesContent]);
  return (
    <PhoneView
      style={{
        ...styles.gap15,
      }}>
      <SimpleText
        style={{
          ...styles.alignSelfCenter,
          ...styles.BlueBold,
        }}
        text={'فایل اکسل لیست دریافت کنندگان'}
      />
      <SimpleFontIcon
        onPress={() => openFileSelector()}
        kind={'normal'}
        icon={faPaperclip}
      />

      <PhoneView
        style={{
          marginTop: 20,
        }}>
        {filesContent !== undefined &&
          filesContent.length > 0 &&
          filesContent.map((elem, index) => {
            return (
              <AttachBox
                key={index}
                filename={elem.name}
                fileContent={elem.content}
                removeAttach={() => {
                  removeAttach(index);
                }}
              />
            );
          })}
      </PhoneView>
    </PhoneView>
  );
}
