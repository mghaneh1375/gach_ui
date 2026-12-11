import {routes} from '@/api/apiRoutes';
import {fileRequest, generalRequest} from '@/api/utility';
import RadioButtonYesOrNo from '@/components/web/RadioButtonYesOrNo.jsx';
import MyCustomUploadAdapterPlugin from '@/services/myUploadAdapter';
import {
  CKEditorToolbar,
  showError,
  showSuccess,
  trueFalseValues,
} from '@/services/utility';
import {CommonButton, CommonWebBox, PhoneView, SimpleText} from '@/styles';
import JustBottomBorderSelect from '@/styles/common/JustBottomBorderSelect.jsx';
import JustBottomBorderTextInput from '@/styles/common/JustBottomBorderTextInput.jsx';
import {styles} from '@/styles/common/styles';
import commonTranslator from '@/translator/common';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import {CKEditor} from '@ckeditor/ckeditor5-react';
import React, {useState} from 'react';
import {dispatchVideoContext, videoContext} from './Context.jsx';
import translator from './translator';
import VideoFile from './VideoFile.jsx';
import VideoPic from './VideoPic.jsx';

const CHUNK_SIZE = 1024 * 1024;

function Create(props) {
  const useGlobalState = () => [
    React.useContext(videoContext),
    React.useContext(dispatchVideoContext),
  ];
  const [state, dispatch] = useGlobalState();
  const [progress, setProgress] = useState();
  const [formData, setFormData] = useState({
    title: props.updateMode ? state.selectedVideo.title : undefined,
    slug: props.updateMode ? state.selectedVideo.slug : undefined,
    author: props.updateMode ? state.selectedVideo.author : undefined,
    tags: props.updateMode ? state.selectedVideo.tags : undefined,
    caption: props.updateMode ? state.selectedVideo.caption : undefined,
    priority: props.updateMode ? state.selectedVideo.priority : 50,
    link:
      props.updateMode &&
      state.selectedVideo.link.indexOf('https://v1.irysc.com') === -1
        ? state.selectedVideo.link
        : undefined,
    visibility: props.updateMode ? state.selectedVideo.visibility : true,
    special: props.updateMode ? state.selectedVideo.special : false,
  });

  const [videoFile, setVideoFile] = useState();
  const [picFile, setPicFile] = useState();
  const [extractPicWithFFMPEG, setExtractPicWithFFMPEG] = useState('yes');

  async function uploadFile(videoId) {
    if (!videoFile) {
      props.setMode('list');
      showSuccess();
      return;
    }
    fetch(videoFile.content).then(async res => {
      try {
        const file = await res.blob();
        const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

        setProgress(5);

        for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
          const start = chunkIndex * CHUNK_SIZE;
          const end = Math.min(start + CHUNK_SIZE, file.size);
          const chunk = file.slice(start, end);

          const form = new FormData();
          form.append('file', chunk);
          form.append('chunkIndex', chunkIndex);

          await fileRequest(
            routes.uploadVideo(videoId),
            'post',
            form,
            undefined,
            props.token,
          );

          setProgress(5 + Math.round(((chunkIndex + 1) * 95.0) / totalChunks));
        }

        await generalRequest(
          routes.setVideo(videoId),
          'post',
          {
            totalChunks: totalChunks,
            visibility: formData.visibility,
          },
          undefined,
          props.token,
        );

        setProgress(100);
        showSuccess();
        window.location.reload();
      } catch (err) {
        console.error('UPLOAD ERROR:', err);
      }
    });
  }

  return (
    <CommonWebBox
      header={
        props.updateMode
          ? translator.edit(state.selectedVideo.title)
          : translator.add
      }
      onBackClick={() => props.setMode('list')}
      backBtn={true}>
      <PhoneView
        style={{
          ...styles.gap10,
        }}>
        <JustBottomBorderTextInput
          placeholder={translator.title}
          subText={translator.title}
          value={formData.title}
          onChangeText={e =>
            setFormData(prevValues => ({
              ...prevValues,
              title: e,
            }))
          }
        />
        <JustBottomBorderTextInput
          placeholder={translator.slug}
          subText={translator.slug}
          value={formData.slug}
          onChangeText={e =>
            setFormData(prevValues => ({
              ...prevValues,
              slug: e,
            }))
          }
        />
        <JustBottomBorderTextInput
          placeholder={translator.priority}
          subText={translator.priority}
          value={formData.priority}
          onChangeText={e =>
            setFormData(prevValues => ({
              ...prevValues,
              priority: e,
            }))
          }
          justNum={true}
        />
        <JustBottomBorderSelect
          values={trueFalseValues}
          setter={e => {
            setFormData(prevValues => ({
              ...prevValues,
              visibility: e,
            }));
          }}
          value={trueFalseValues.find(e => e.id === formData.visibility)}
          placeholder={commonTranslator.visibility}
          subText={commonTranslator.visibility}
        />
        <JustBottomBorderSelect
          values={trueFalseValues}
          setter={e => {
            setFormData(prevValues => ({
              ...prevValues,
              special: e,
            }));
          }}
          value={trueFalseValues.find(e => e.id === formData.special)}
          placeholder={translator.special}
          subText={translator.special}
        />
        <JustBottomBorderTextInput
          multi={true}
          addNotFound={true}
          resultPane={true}
          setSelectedItem={items => {
            if (items === undefined || items.length === 0) return;
            setFormData(prevValues => ({
              ...prevValues,
              tags: items.map(elem => {
                return elem.title ?? elem.name;
              }),
            }));

            if (items.length > 0) {
              const tmp = state.tags;
              items.forEach(itr => {
                if (state.tags.find(elem => elem.id === itr.id) === undefined) {
                  tmp.push(itr);
                }
              });
              dispatch({
                tags: tmp,
              });
            }
          }}
          values={state.tags}
          value={formData.tags?.map(elem => {
            return {
              id: elem,
              title: elem,
            };
          })}
          reset={false}
          placeholder={translator.tag}
          subText={translator.tag}
        />
        <JustBottomBorderTextInput
          multi={true}
          addNotFound={true}
          resultPane={true}
          setSelectedItem={items => {
            if (items === undefined || items.length === 0) return;
            setFormData(prevValues => ({
              ...prevValues,
              author: items.map(elem => {
                return elem.title ?? elem.name;
              }),
            }));

            if (items.length > 0) {
              const tmp = state.authors;
              items.forEach(itr => {
                if (
                  state.authors.find(elem => elem.id === itr.id) === undefined
                ) {
                  tmp.push(itr);
                }
              });

              dispatch({
                authors: tmp,
              });
            }
          }}
          values={state.authors}
          value={formData.author?.map(elem => {
            return {
              id: elem,
              title: elem,
            };
          })}
          reset={false}
          placeholder={translator.author}
          subText={translator.author}
        />
      </PhoneView>
      <RadioButtonYesOrNo
        selected={extractPicWithFFMPEG}
        setSelected={setExtractPicWithFFMPEG}
        label={translator.extractPicWithFFMPEG}
      />
      <PhoneView
        style={{
          gap: '10px',
        }}>
        <SimpleText text={translator.pic} />
        <VideoPic
          img={props.updateMode ? state.selectedVideo.pic : undefined}
          onChange={
            extractPicWithFFMPEG === 'yes' ? undefined : img => setPicFile(img)
          }
        />
      </PhoneView>
      {props.updateMode && (
        <a target="_blank" href={state.selectedVideo.link}>
          لینک ویدیو بارگذاری شده
        </a>
      )}
      <PhoneView
        style={{
          gap: '10px',
        }}>
        <SimpleText text={translator.video} />
        <VideoFile onChange={f => setVideoFile(f)} />
      </PhoneView>
      <CKEditor
        editor={ClassicEditor}
        config={{
          customValues: {
            token: props.token,
          },
          extraPlugins: [MyCustomUploadAdapterPlugin],
          placeholder: translator.caption,
          ...CKEditorToolbar,
        }}
        data={formData.caption === undefined ? '' : formData.caption}
        onChange={(_, editor) => {
          setFormData(prevValues => ({
            ...prevValues,
            caption: editor.getData(),
          }));
        }}
      />
      <PhoneView>
        {progress && <SimpleText style={{fontSize: '20px'}} text={progress} />}
        {progress === undefined && (
          <CommonButton
            onPress={async () => {
              if (formData.title?.length === 0 || formData.slug?.length === 0) {
                showError('لطفا تمام موارد را وارد نمایید');
                return;
              }
              props.setLoading(true);
              Promise.all([
                picFile
                  ? fetch(picFile.content).then(res => res.blob())
                  : async () => {
                      return 0;
                    },
              ])
                .then(async res => {
                  const data = new FormData();
                  if (picFile) data.append('image', res[0], picFile.name);
                  // if (videoFile) data.append('video', res[1], videoFile.name);

                  data.append('form', JSON.stringify(formData));
                  const response = await fileRequest(
                    props.updateMode
                      ? routes.updateVideo(state.selectedVideo.id)
                      : routes.createVideo,
                    props.updateMode ? 'put' : 'post',
                    data,
                    'data',
                    props.token,
                  );

                  props.setLoading(false);

                  if (response != null) {
                    uploadFile(response.id);
                  }
                })
                .catch(() => props.setLoading(false));
            }}
            theme={'dark'}
            title={'ذخیره'}
          />
        )}
      </PhoneView>
    </CommonWebBox>
  );
}
export default Create;
