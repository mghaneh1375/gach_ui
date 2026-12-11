import {routes} from '@/api/apiRoutes';
import {generalRequest} from '@/api/utility';
import MyCustomUploadAdapterPlugin from '@/services/myUploadAdapter';
import {CKEditorToolbar, showSuccess} from '@/services/utility';
import {
  CommonButton,
  EqualTwoTextInputs,
  MyView,
  PhoneView,
  SimpleFontIcon,
} from '@/styles';
import {CommonDatePicker} from '@/styles/common/CommonDatePicker';
import {FontIcon} from '@/styles/common/FontIcon.jsx';
import JustBottomBorderTextInput from '@/styles/common/JustBottomBorderTextInput.jsx';
import {styles} from '@/styles/common/styles';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import {CKEditor} from '@ckeditor/ckeditor5-react';
import {
  faAngleDown,
  faAngleUp,
  faEdit,
} from '@fortawesome/free-solid-svg-icons';
import {useState} from 'react';
import commonTranslator from '@/translator/common';
import UploadFile from '@/components/web/UploadFile';
import {Image} from 'react-native';

function Teacher(props) {
  const [name, setName] = useState(props.name);
  const [nid, setNid] = useState(props.nid);
  const [bio, setBio] = useState(props.bio);
  const [pic, setPic] = useState(props.pic);
  const [birthDay, setBirthDay] = useState(props.birthDay);
  const [showUploadPane, setShowUploadPane] = useState(false);

  const [isCollapse, setIsCollapse] = useState(true);
  return (
    <>
      <MyView style={{gap: '20px'}}>
        <EqualTwoTextInputs>
          <PhoneView
            style={{
              ...styles.gap10,
              width: props.isInPhone ? '100%' : '1200px',
            }}>
            {pic && (
              <Image
                source={pic}
                style={{
                  width: 50,
                }}
              />
            )}
            <JustBottomBorderTextInput
              value={name}
              onChangeText={e => setName(e)}
            />
            <JustBottomBorderTextInput
              placeholder={'کدملی دبیر در سایت آیریسک (اختیاری)'}
              subText={'کدملی دبیر در سایت آیریسک (اختیاری)'}
              value={nid}
              onChangeText={e => setNid(e)}
            />
          </PhoneView>
          <SimpleFontIcon
            style={{cursor: 'pointer'}}
            kind={'normal'}
            onPress={() => setIsCollapse(!isCollapse)}
            icon={isCollapse ? faAngleDown : faAngleUp}
          />
        </EqualTwoTextInputs>

        {!isCollapse && (
          <>
            <CKEditor
              editor={ClassicEditor}
              config={{
                customValues: {
                  token: props.token,
                },
                extraPlugins: [MyCustomUploadAdapterPlugin],
                placeholder: 'متن  درباره استاد(اختیاری)',
                ...CKEditorToolbar,
              }}
              data={bio === undefined ? '' : bio}
              onReady={editor => {
                CKEditor = editor;
              }}
              onChange={(_, editor) => {
                setBio(editor.getData());
              }}
            />
            <PhoneView>
              {birthDay !== undefined && (
                <CommonDatePicker
                  parentStyle={{
                    marginTop: 10,
                  }}
                  isHalf={true}
                  justDate={true}
                  placeholder={commonTranslator.birthDay}
                  value={birthDay}
                  setter={setBirthDay}
                  subText={
                    commonTranslator.birthDay +
                    ' - ' +
                    commonTranslator.optional
                  }
                />
              )}
              <CommonButton
                theme={'dark'}
                onPress={() => setShowUploadPane(true)}
                title={'بارگذاری تصویر دلخواه'}
                style={{
                  justifyContent: 'center',
                }}
              />
            </PhoneView>
            <FontIcon
              icon={faEdit}
              theme={'orangeRed'}
              kind={'normal'}
              onPress={async () => {
                props.setLoading(true);
                const data = {
                  oldName: props.name,
                  newName: name,
                };
                if (nid !== undefined && nid !== null && nid.length > 0)
                  data.NID = nid;
                if (bio !== undefined) data.bio = bio;
                if (birthDay !== undefined) data.birthDay = birthDay;
                const res = await generalRequest(
                  routes.changeTeacherName,
                  'post',
                  data,
                  undefined,
                  props.token,
                );
                props.setLoading(false);
                if (res != null) showSuccess();
              }}
            />
          </>
        )}
      </MyView>
      {showUploadPane && (
        <UploadFile
          accept={['image/*']}
          url={routes.setTeacherPic(props.id)}
          expectedRes={'filename'}
          token={props.token}
          setResult={e => {
            setPic(e);
            setShowUploadPane(false);
          }}
          multi={false}
          maxFileSize={1}
          toggleShow={() => setShowUploadPane(false)}
        />
      )}
    </>
  );
}
export default Teacher;
