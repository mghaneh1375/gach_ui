import React, {useState} from 'react';
import {useParams} from 'react-router';
import {
  CommonButton,
  CommonRadioButton,
  CommonWebBox,
  MyView,
  PhoneView,
} from '@/styles/CommonComponents.jsx';
import Splash from './components/Splash.jsx';
import {dispatchStateContext} from '@/App.jsx';
import {DoQuizProvider} from './components/Context.jsx';
import Quiz from './components/Quiz.jsx';
import Filter from './components/Filter.jsx';
import vars from '@/styles/root';
import {useEffectOnce} from 'usehooks-ts';
import {faClose} from '@fortawesome/free-solid-svg-icons';
import {FontIcon} from '@/styles/common/FontIcon.jsx';
import {Image} from 'react-native';
import {
  getDevice,
  getWidthHeight,
  showError,
  showSuccess,
} from '@/services/utility';
import PhoneFilter from './components/PhoneFilter.jsx';
import Submits from './components/Submits.jsx';
import {LargePopUp} from '@/styles/common/PopUp.jsx';
import commonTranslator from '@/translator/common.js';
import {generalRequest} from '@/api/utility.js';
import {routes} from '@/api/apiRoutes';
import {styles} from '@/styles/common/styles.js';
import JustBottomBorderTextInput from '@/styles/common/JustBottomBorderTextInput.jsx';
function RunQuiz(props) {
  const useGlobalState = () => [React.useContext(dispatchStateContext)];
  const [dispatch] = useGlobalState();
  const params = useParams();
  const [mode, setMode] = useState();
  const getParams = React.useCallback(() => {
    if (
      params.quizMode === undefined ||
      params.quizId === undefined ||
      props.token === undefined ||
      props.token === null ||
      props.token === ''
    ) {
      props.navigate('/');
      return;
    }
    setMode('splash');
  }, [params, props]);
  React.useEffect(() => {
    dispatch({
      isRightMenuVisible: false,
    });
  }, [dispatch]);
  useEffectOnce(() => {
    getParams();
  });
  const setLoading = status => {
    dispatch({
      loading: status,
    });
  };
  const setLoadingWithText = status => {
    dispatch({
      loading: status,
      loadingText: 'در حال ذخیره کردن پاسخ\u200cها. لطفا شکیبا باشید.',
    });
  };
  const [oldMode, setOldMode] = useState();
  const [selectedAttach, setSelectedAttach] = useState();
  const [showReportPane, setShowReportPane] = useState(false);
  const [questionId, setQuestionId] = useState();
  const [tags, setTags] = useState();
  const device = getDevice();
  const isInPhone = device.indexOf('WebPort') !== -1;
  const [isWorking, setIsWorking] = useState(false);
  const fetchTags = React.useCallback(() => {
    if (tags !== undefined || isWorking) return;
    setIsWorking(true);
    dispatch({
      loading: true,
    });
    Promise.all([
      generalRequest(
        routes.getVisibleQuestionReportTags,
        'get',
        undefined,
        'data',
        props.token,
      ),
    ]).then(res => {
      if (res[0] == null) {
        setTags(null);
        showError('خطایی در انجام عملیات موردنظر رخ داده است');
        return;
      }
      setTags(res[0]);
      setIsWorking(false);
      dispatch({
        loading: false,
      });
    });
  }, [dispatch, isWorking, tags, props.token]);
  React.useEffect(() => {
    if (showReportPane) {
      fetchTags();
    } else {
      setSelectedQuestionReportTag(undefined);
      setQuestionReportDesc('');
      setQuestionId(undefined);
    }
  }, [showReportPane, fetchTags]);
  const [selectedQuestionReportTag, setSelectedQuestionReportTag] = useState();
  const [questionReportDesc, setQuestionReportDesc] = useState();
  return (
    <MyView
      style={
        isInPhone
          ? {
              marginBottom: 20,
            }
          : {}
      }>
      <DoQuizProvider>
        {showReportPane && tags !== undefined && (
          <LargePopUp
            title={commonTranslator.questionReport}
            btns={
              <CommonButton
                theme={'dark'}
                title={commonTranslator.confirm}
                onPress={async () => {
                  if (
                    selectedQuestionReportTag === undefined ||
                    (selectedQuestionReportTag.canHasDesc &&
                      (questionReportDesc === undefined ||
                        questionReportDesc.length === 0))
                  ) {
                    showError(commonTranslator.pleaseFillAllFields);
                    return;
                  }
                  setIsWorking(true);
                  const res = await generalRequest(
                    routes.storeQuestionReport +
                      selectedQuestionReportTag.id +
                      '/' +
                      questionId,
                    'post',
                    selectedQuestionReportTag.canHasDesc &&
                      questionReportDesc !== undefined
                      ? {
                          desc: questionReportDesc,
                        }
                      : undefined,
                    undefined,
                    props.token,
                  );
                  setIsWorking(false);
                  if (res !== null) {
                    showSuccess();
                    setShowReportPane(false);
                  }
                }}
              />
            }
            toggleShowPopUp={() => setShowReportPane(false)}>
            <PhoneView
              style={{
                ...styles.gap10,
              }}>
              {tags.map((elem, index) => {
                return (
                  <CommonRadioButton
                    status={
                      selectedQuestionReportTag !== undefined &&
                      selectedQuestionReportTag.id === elem.id
                        ? 'checked'
                        : 'unchecked'
                    }
                    onPress={() => setSelectedQuestionReportTag(elem)}
                    text={elem.label}
                    key={index}
                  />
                );
              })}
            </PhoneView>
            {selectedQuestionReportTag !== undefined &&
              selectedQuestionReportTag.canHasDesc && (
                <JustBottomBorderTextInput
                  placeholder={commonTranslator.desc}
                  subText={
                    commonTranslator.desc
                    // commonTranslator.col +
                    // commonTranslator.optional
                  }
                  onChangeText={e => setQuestionReportDesc(e)}
                  multiline={true}
                />
              )}
          </LargePopUp>
        )}
        {isInPhone && mode !== undefined && mode === 'doQuiz' && (
          <PhoneFilter mode={mode} isInReviewMode={props.isInReviewMode} />
        )}
        <PhoneView>
          {mode !== undefined && mode === 'attach' && (
            <MyView
              style={{
                width: '100%',
                height: '100%',
                position: 'fixed',
                left: 0,
                top: 0,
                zIndex: 20,
                backgroundColor: vars.darkTransparent,
              }}>
              <CommonWebBox
                header={''}
                btn={
                  <FontIcon icon={faClose} onPress={() => setMode(oldMode)} />
                }
                style={{
                  margin: 20,
                  padding: 5,
                }}>
                <Image
                  resizeMode="contain"
                  style={{
                    width: getWidthHeight()[0] - 40,
                    height: getWidthHeight()[1] - 100,
                    borderRadius: 5,
                  }}
                  source={selectedAttach}
                />
              </CommonWebBox>
            </MyView>
          )}
          {mode !== undefined && (!isInPhone || mode === 'doQuiz') && (
            <Filter
              isInReviewMode={props.isInReviewMode}
              mode={mode}
              setMode={m => {
                setOldMode(mode);
                setMode(m);
              }}
              setQuestionId={setQuestionId}
              setShowReportPane={setShowReportPane}
              setSelectedAttach={setSelectedAttach}
              token={props.token}
            />
          )}
          <MyView
            style={
              isInPhone
                ? {
                    width: '100%',
                  }
                : {
                    width: vars.LEFT_SECTION_WIDTH,
                  }
            }>
            {mode !== undefined && mode === 'splash' && (
              <Splash
                setLoadingWithText={setLoadingWithText}
                isInReviewMode={props.isInReviewMode}
                token={props.token}
                quizId={params.quizId}
                quizGeneralMode={params.quizMode}
                sessionId={params.sessionId}
                navigate={props.navigate}
                setLoading={setLoading}
                setMode={m => {
                  setOldMode(mode);
                  setMode(m);
                }}
                setSelectedAttach={setSelectedAttach}
                onBack={() =>
                  props.user.accesses.indexOf('school') !== -1
                    ? (window.location.href = '/mySchoolQuizzes')
                    : props.user.accesses.indexOf('student') !== -1
                    ? params.quizMode === 'custom'
                      ? (window.location.href = '/myCustomQuizzes')
                      : params.quizMode === 'school'
                      ? (window.location.href = '/dashboard')
                      : params.quizMode === 'content'
                      ? props.navigate(-1)
                      : (window.location.href = '/myIRYSCQuizzes')
                    : params.quizMode === 'open'
                    ? (window.location.href = '/quiz/open')
                    : params.quizMode === 'content'
                    ? props.navigate(-1)
                    : (window.location.href = '/quiz/list')
                }
              />
            )}
            {mode !== undefined && mode === 'submits' && (
              <Submits setLoading={setLoading} />
            )}
            {mode !== undefined && mode === 'doQuiz' && (
              <Quiz
                isInReviewMode={props.isInReviewMode}
                onBack={() =>
                  props.user.accesses.indexOf('school') !== -1
                    ? '/mySchoolQuizzes'
                    : props.user.accesses.indexOf('student') !== -1
                    ? params.quizMode === 'custom'
                      ? (window.location.href = '/myCustomQuizzes')
                      : params.quizMode === 'content'
                      ? props.navigate(-1)
                      : params.quizMode === 'school'
                      ? (window.location.href = '/dashboard')
                      : (window.location.href = '/myIRYSCQuizzes')
                    : (window.location.href = '/quiz/list')
                }
              />
            )}
          </MyView>
        </PhoneView>
      </DoQuizProvider>
    </MyView>
  );
}
export default RunQuiz;
