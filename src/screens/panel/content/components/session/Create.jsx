import React, {useState} from 'react';
import {
  CommonButton,
  CommonRadioButton,
  CommonWebBox,
  EqualTwoTextInputs,
  MyView,
  PhoneView,
  SimpleText,
} from '@/styles';
import JustBottomBorderSelect from '@/styles/common/JustBottomBorderSelect.jsx';
import {statusKeyVals} from '../../../question/components/keyVals';
import Translator from '../../translate';
import commonTranslator from '@/translator/common';
import {CKEditor} from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import MyCustomUploadAdapterPlugin from '@/services/myUploadAdapter';
import JustBottomBorderTextInput from '@/styles/common/JustBottomBorderTextInput.jsx';
import {contentContext, dispatchContentContext} from '../Context.jsx';
import {
  addSession,
  copySession,
  removeSessionFile,
  updateSession,
} from '../utility';
import {styles} from '@/styles/common/styles';
import {FontIcon, SimpleFontIcon} from '@/styles/common/FontIcon.jsx';
import {useFilePicker} from 'use-file-picker';
import {
  faArrowLeft,
  faCopy,
  faPaperclip,
} from '@fortawesome/free-solid-svg-icons';
import AttachBox from '../../../ticket/components/show/attachBox/AttachBox.jsx';
import {routes} from '@/api/apiRoutes';
import axios from 'axios';
import {
  generalRequest,
  videoGeneralRequest,
  VIDEO_BASE_URL,
} from '@/api/utility';
import {CKEditorToolbar, showError, trueFalseValues} from '@/services/utility';
import vars from '@/styles/root';
function Create(props) {
  const useGlobalState = () => [
    React.useContext(contentContext),
    React.useContext(dispatchContentContext),
  ];
  const [state, dispatch] = useGlobalState();
  const [visibility, setVisibility] = useState(true);
  const [description, setDescription] = useState();
  const [title, setTitle] = useState();
  const [price, setPrice] = useState();
  const [duration, setDuration] = useState();
  const [priority, setPriority] = useState();
  const [hasExam, setHasExam] = useState(false);
  const [hasExternalLink, setHasExternalLink] = useState();
  const [externalLink, setExternalLink] = useState();
  const [examId, setExamId] = useState();
  const [examMinMark, setExamMinMark] = useState();
  const [video, setVideo] = useState();
  const [quizzes, setQuizzes] = useState();
  const [chapters, setChapters] = useState();
  const [chapter, setChapter] = useState();
  const [chapterDesc, setChapterDesc] = useState();
  const [isWorking, setIsWorking] = useState(false);
  const [uploadVideo, setUploadVideo] = useState(false);
  const [progress, setProgress] = useState(0);
  const chunkSize = 1048576;
  const [videoFileForShow, setVideoFileForShow] = useState();
  let videoFile;
  let sessionId;
  const getFileContext = () => {
    resetChunkProperties();
    const _totalCount =
      videoFile.size % chunkSize == 0
        ? videoFile.size / chunkSize
        : Math.floor(videoFile.size / chunkSize) + 1; // Total count of chunks will have been upload to finish the file

    getGrantForUpload(_totalCount);
  };
  const getGrantForUpload = _totalCount => {
    Promise.all([
      videoGeneralRequest(
        routes.setSessionVideo +
          state.selectedContent.id +
          '/' +
          sessionId +
          '/' +
          videoFile.size,
        'post',
        undefined,
        'filename',
        props.token,
      ),
    ]).then(res => {
      if (res[0] != null) {
        fileUpload(0, _totalCount, res[0], 0, chunkSize);
      }
    });
  };
  const resetChunkProperties = () => {
    setProgress(0);
  };
  const fileUpload = (
    counter,
    chunkCount,
    filename,
    beginingOfTheChunk,
    endOfTheChunk,
  ) => {
    if (counter <= chunkCount) {
      var chunk = videoFile.slice(beginingOfTheChunk, endOfTheChunk);
      uploadChunk(counter, chunkCount, filename, endOfTheChunk, chunk);
    }
  };
  const uploadChunk = async (
    counter,
    chunkCount,
    filename,
    endOfTheChunk,
    chunk,
  ) => {
    try {
      const response = await axios.post(
        VIDEO_BASE_URL + routes.sessionVideoChunkFile + filename,
        chunk,
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: 'Bearer ' + props.token,
          },
        },
      );
      const data = response.data;
      if (data.status === 'ok') {
        if (counter == chunkCount - 1) {
          console.log('Process is complete, counter', counter);
          await uploadCompleted();
        } else {
          var percentage = Math.ceil((counter / chunkCount) * 100);
          setProgress(percentage);
          fileUpload(
            counter + 1,
            chunkCount,
            filename,
            endOfTheChunk,
            endOfTheChunk + chunkSize,
          );
        }
      } else {
        console.log('Error Occurred:', data.errorMessage);
      }
    } catch (error) {
      console.log('error', error);
    }
  };
  const uploadCompleted = async () => {
    const response = await axios.post(
      VIDEO_BASE_URL +
        routes.completeUploadSessionVideo +
        state.selectedContent.id +
        '/' +
        sessionId,
      undefined,
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: 'Bearer ' + props.token,
        },
      },
    );
    const data = response.data;
    if (data.status == 'ok') {
      setProgress(100);
    }
  };
  const fetchQuizzes = React.useCallback(() => {
    if (isWorking || quizzes !== undefined) return;
    setIsWorking(true);
    props.setLoading(true);
    Promise.all([
      generalRequest(
        routes.getAllContentQuizzesDigest,
        'get',
        undefined,
        'data',
        props.token,
      ),
      generalRequest(
        routes.getChapters + state.selectedContent.id,
        'get',
        undefined,
        'data',
        props.token,
      ),
    ]).then(res => {
      if (!props.isInEditMode) props.setLoading(false);
      if (res[0] === null || res[1] === null) {
        props.setMode('list');
        props.setLoading(false);
        return;
      }
      setQuizzes(res[0]);
      setChapters(res[1]);
      if (!props.isInEditMode) setIsWorking(false);
      if (props.isInEditMode !== undefined && props.isInEditMode) {
        setVisibility(state.selectedSession.visibility);
        setDescription(state.selectedSession.description);
        setTitle(state.selectedSession.title);
        setPrice(
          state.selectedSession.price == -1 ? 0 : state.selectedSession.price,
        );
        setPriority(state.selectedSession.priority);
        setVideo(state.selectedSession.video);
        setDuration(state.selectedSession.duration);
        setHasExternalLink(state.selectedSession.hasExternalLink);
        if (state.selectedSession.hasExternalLink)
          setExternalLink(state.selectedSession.video);
        setChapter(state.selectedSession.chapter);
        setChapterDesc(state.selectedSession.chapterDesc);
        setHasExam(state.selectedSession.hasExam);
        if (state.selectedSession.hasExam) {
          setExamId(state.selectedSession.examId);
          setExamMinMark(
            state.selectedSession.minMark > 0
              ? state.selectedSession.minMark
              : 50,
          );
        }
        props.setLoading(false);
        setIsWorking(false);
      }
    });
  }, [
    isWorking,
    props,
    state.selectedSession,
    state.selectedContent.id,
    quizzes,
  ]);
  const removeUploadedVideo = async () => {
    props.setLoading(true);
    const res = await removeSessionFile(
      props.token,
      state.selectedContent.id,
      state.selectedSession.id,
    );
    props.setLoading(false);
    if (res === null) return;
    setVideo(undefined);
    state.selectedSession.video = undefined;
    dispatch({
      selectedSession: state.selectedSession,
      needUpdateSession: true,
    });
  };
  const [openFileSelector, {filesContent, remove}] = useFilePicker({
    maxFileSize: 200,
    accept: ['video/*'],
    readAs: 'ArrayBuffer',
    multiple: false,
  });
  React.useEffect(() => {
    fetchQuizzes();
  }, [state.selectedSession, fetchQuizzes]);
  React.useEffect(() => {
    if (videoFile !== undefined) {
      setUploadVideo(true);
    }
  }, [videoFile]);
  const [showCopyPane, setShowCopyPane] = useState(false);
  const [allContents, setAllContents] = useState();
  const fetchAllContents = React.useCallback(() => {
    if (isWorking || allContents !== undefined) return;
    setIsWorking(true);
    props.setLoading(true);
    Promise.all([
      generalRequest(
        routes.getAllCotents,
        'get',
        undefined,
        'data',
        props.token,
      ),
    ]).then(res => {
      props.setLoading(false);
      if (res[0] === null) {
        setAllContents(null);
        setShowCopyPane(false);
        return;
      }
      setAllContents(res[0]);
      setShowCopyPane(true);
      setIsWorking(false);
    });
  }, [isWorking, props, allContents]);
  React.useEffect(() => {
    if (!showCopyPane) return;
    fetchAllContents();
  }, [showCopyPane, fetchAllContents]);
  const [selectedContent, setSelectedContent] = useState();
  const [selectedSession, setSelectedSession] = useState();
  const [resetSession, setResetSession] = useState(false);
  const setWantedContent = item => {
    setSelectedContent(item);
    if (selectedSession !== undefined) {
      setSelectedSession(undefined);
      setResetSession(true);
    }
  };
  const setWantedSession = item => {
    setSelectedSession(item);
    setResetSession(false);
  };
  return (
    <CommonWebBox
      header={
        props.isInEditMode
          ? Translator.editSession + state.selectedSession.title
          : Translator.addNewSession
      }
      btn={
        <PhoneView
          style={{
            gap: 10,
            marginBottom: 10,
            text: 'center',
          }}>
          <FontIcon
            onPress={() => setShowCopyPane(true)}
            theme="rect"
            kind="normal"
            back={'yellow'}
            icon={faCopy}
          />

          <FontIcon
            onPress={() => {
              if (showCopyPane) setShowCopyPane(false);
              else {
                videoFileForShow === undefined
                  ? props.setMode('sessions')
                  : setVideoFileForShow(undefined);
              }
            }}
            theme="rect"
            kind="normal"
            icon={faArrowLeft}
          />
        </PhoneView>
      }>
      {videoFileForShow !== undefined && (
        <video controls src={videoFileForShow} />
      )}
      {!isWorking && showCopyPane && (
        <PhoneView
          style={{
            gap: 10,
          }}>
          <JustBottomBorderTextInput
            placeholder={commonTranslator.contents}
            subText={commonTranslator.contents}
            resultPane={true}
            setSelectedItem={setWantedContent}
            values={allContents}
            value={selectedContent !== undefined ? selectedContent.name : ''}
            reset={false}
          />

          <JustBottomBorderTextInput
            resultPane={true}
            placeholder={Translator.sessionsList}
            subText={Translator.sessionsList}
            setSelectedItem={setWantedSession}
            reset={resetSession}
            value={selectedSession !== undefined ? selectedSession.name : ''}
            values={
              selectedContent !== undefined ? selectedContent.sessions : []
            }
          />
        </PhoneView>
      )}
      {!isWorking && videoFileForShow === undefined && !showCopyPane && (
        <PhoneView
          style={{
            gap: 10,
          }}>
          <JustBottomBorderTextInput
            placeholder={Translator.sessionTitle}
            onChangeText={e => setTitle(e)}
            value={title}
            subText={Translator.sessionTitle}
          />

          <JustBottomBorderTextInput
            placeholder={Translator.price}
            onChangeText={e => setPrice(e)}
            value={price}
            justNum={true}
            subText={Translator.sessionPriceHelp}
          />

          <JustBottomBorderTextInput
            placeholder={Translator.priority}
            onChangeText={e => setPriority(e)}
            value={priority}
            justNum={true}
            subText={Translator.priority}
          />

          <JustBottomBorderSelect
            placeholder={commonTranslator.visibility}
            subText={commonTranslator.visibility}
            setter={setVisibility}
            values={statusKeyVals}
            value={statusKeyVals.find(elem => elem.id === visibility)}
          />

          {chapters !== undefined && (
            <JustBottomBorderTextInput
              resultPane={true}
              addNotFound={true}
              reset={false}
              value={chapter === undefined ? '' : chapter}
              placeholder={Translator.chapter}
              subText={Translator.chapter}
              setSelectedItem={item => {
                setChapter(item.name);
                const chapter = chapters.find(e => e.title === item.name);
                if (chapter !== undefined) setChapterDesc(chapter.desc);
              }}
              values={chapters.map(e => {
                return {
                  id: e.title,
                  name: e.title,
                };
              })}
            />
          )}

          <JustBottomBorderTextInput
            placeholder={Translator.chapterDesc}
            onChangeText={e => setChapterDesc(e)}
            value={chapterDesc}
            subText={Translator.chapterDesc}
            multiple={true}
          />

          <JustBottomBorderTextInput
            placeholder={Translator.sessionDuration}
            onChangeText={e => setDuration(e)}
            value={duration}
            justNum={true}
            subText={Translator.sessionDurationHelp}
          />

          <JustBottomBorderSelect
            placeholder={Translator.hasExam}
            subText={Translator.hasExam}
            setter={setHasExam}
            values={trueFalseValues}
            value={trueFalseValues.find(elem => elem.id === hasExam)}
          />

          {hasExam !== undefined && hasExam && (
            <JustBottomBorderTextInput
              placeholder={Translator.sessionExamMinMark}
              subText={Translator.sessionExamMinMarkHelp}
              onChangeText={e => setExamMinMark(e)}
              value={examMinMark}
              justNum={true}
            />
          )}

          {hasExam !== undefined && hasExam && quizzes !== undefined && (
            <JustBottomBorderTextInput
              resultPane={true}
              reset={false}
              value={
                examId === undefined
                  ? ''
                  : quizzes.filter(element => {
                      return element.id === examId;
                    })[0].name
              }
              placeholder={'آزمون مدنظر'}
              subText={'آزمون مدنظر'}
              setSelectedItem={item => setExamId(item.id)}
              values={quizzes}
            />
          )}
        </PhoneView>
      )}

      {videoFileForShow === undefined && !showCopyPane && (
        <CKEditor
          editor={ClassicEditor}
          config={{
            customValues: {
              token: props.token,
            },
            extraPlugins: [MyCustomUploadAdapterPlugin],
            placeholder: Translator.sessionDescription,
            ...CKEditorToolbar,
          }}
          data={description === undefined ? '' : description}
          onChange={(_, editor) => {
            setDescription(editor.getData());
          }}
        />
      )}

      {videoFileForShow === undefined && !showCopyPane && (
        <MyView>
          <CommonRadioButton
            color={vars.ORANGE}
            text={'آیا لینک جلسه را میخواهید وارد نمایید؟'}
            status={hasExternalLink ? 'checked' : 'unchecked'}
            onPress={() => {
              setHasExternalLink(!hasExternalLink);
            }}
          />
          {hasExternalLink && (
            <>
              <JustBottomBorderTextInput
                placeholder={'لینک ویدیو جلسه'}
                subText={'لینک ویدیو جلسه'}
                value={externalLink}
                onChangeText={e => setExternalLink(e)}
              />
            </>
          )}
          {!hasExternalLink && (
            <PhoneView
              style={{
                ...styles.gap15,
              }}>
              <SimpleText
                style={{
                  ...styles.alignSelfCenter,
                  ...styles.BlueBold,
                }}
                text={Translator.video}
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
                {video !== undefined && (
                  <AttachBox
                    onClick={() => setVideoFileForShow(video)}
                    filename={video}
                    removeAttach={async () => {
                      await removeUploadedVideo();
                    }}
                  />
                )}

                {filesContent && filesContent.length > 0 && (
                  <AttachBox
                    filename={filesContent[0].name}
                    removeAttach={() => {
                      remove(0);
                    }}
                  />
                )}
              </PhoneView>
            </PhoneView>
          )}
        </MyView>
      )}

      {uploadVideo && (
        <SimpleText
          style={{
            color: vars.DARK_BLUE,
            fontSize: 20,
            alignSelf: 'center',
          }}
          text={
            progress !== 100
              ? ' در حال بارگذاری فایل لطفا شکیبا باشید ' + progress + '%'
              : 'فایل با موفقیت آپلود شد'
          }
        />
      )}

      {(!uploadVideo || progress === 100) && videoFileForShow === undefined && (
        <EqualTwoTextInputs>
          <CommonButton
            onPress={() => props.setMode('sessions')}
            title={commonTranslator.back}
          />
          {!uploadVideo && (
            <CommonButton
              onPress={async () => {
                if (showCopyPane) {
                  if (selectedSession === undefined) {
                    showError('لطفا جلسه موردنظر خود را وارد نمایید');
                    return;
                  }
                  props.setLoading(true);
                  const res = await copySession(
                    props.token,
                    state.selectedContent.id,
                    selectedContent.id,
                    selectedSession.id,
                  );
                  props.setLoading(false);
                  if (res != null) {
                    const sessions = state.selectedContent.sessions;
                    sessions.push(res);
                    state.selectedContent.sessions = sessions;
                    dispatch({
                      selectedContent: state.selectedContent,
                      needUpdate: true,
                    });
                    props.setMode('sessions');
                  }
                  return;
                }
                if (
                  hasExternalLink &&
                  (externalLink === undefined || externalLink.length === 0)
                ) {
                  showError('لطفا لینک ویدیو جلسه را وارد نمایید');
                  return;
                }
                const parsedExamMinMark = Number(examMinMark);
                if (
                  hasExam &&
                  (examId === undefined ||
                    examMinMark === undefined ||
                    examMinMark === '' ||
                    !Number.isInteger(parsedExamMinMark) ||
                    parsedExamMinMark < 1 ||
                    parsedExamMinMark > 100)
                ) {
                  showError(
                    'لطفا آزمون و حداقل نمره قبولی بین ۱ تا ۱۰۰ را وارد نمایید',
                  );
                  return;
                }
                const data = {
                  visibility: visibility,
                  description: description,
                  priority: priority,
                  title: title,
                  duration: duration,
                  chapter: chapter,
                };
                if (price !== undefined) {
                  data.price = price;
                }
                if (chapterDesc !== undefined) {
                  data.chapterDesc = chapterDesc;
                }
                if (hasExam) {
                  data.examId = examId;
                  data.minMark = parsedExamMinMark;
                }
                if (hasExternalLink) {
                  data.hlsUrl = externalLink;
                }
                props.setLoading(true);
                const res = props.isInEditMode
                  ? await updateSession(
                      props.token,
                      data,
                      state.selectedContent.id,
                      state.selectedSession.id,
                    )
                  : await addSession(
                      props.token,
                      data,
                      state.selectedContent.id,
                    );
                props.setLoading(false);
                if (res != null) {
                  sessionId = props.isInEditMode
                    ? state.selectedSession.id
                    : res.id;
                  if (filesContent.length > 0 && !hasExternalLink) {
                    res.hasVideo = true;
                    setUploadVideo(true);
                    const buffer = filesContent[0].content;
                    videoFile = new Blob([
                      new Uint8Array(buffer, 0, buffer.length),
                    ]);
                    setTimeout(() => {
                      getFileContext();
                    }, 1000);
                  } else if (props.isInEditMode) {
                    if (hasExternalLink) {
                      res.video = externalLink;
                      res.externalLink = externalLink;
                      res.hasExternalLink = true;
                    } else res.video = state.selectedContent.video;
                    res.attaches = state.selectedContent.attaches;
                  }
                  let sessions = state.selectedContent.sessions;
                  if (props.isInEditMode) {
                    sessions = sessions.map(elem => {
                      if (elem.id === state.selectedSession.id) return res;
                      return elem;
                    });
                  } else sessions.push(res);
                  state.selectedContent.sessions = sessions;
                  dispatch({
                    selectedContent: state.selectedContent,
                    needUpdate: true,
                  });
                  if (filesContent.length === 0) props.setMode('sessions');
                }
              }}
              title={commonTranslator.confirm}
              theme="dark"
            />
          )}
        </EqualTwoTextInputs>
      )}
    </CommonWebBox>
  );
}
export default Create;
