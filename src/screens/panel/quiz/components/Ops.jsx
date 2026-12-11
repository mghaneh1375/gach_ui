import {CommonButton, SimpleText, PhoneView} from '@/styles';
import {LargePopUp} from '@/styles/common/PopUp.jsx';
import translator from '../translator';
import commonTranslator from '@/translator/common';
import {BASE_SITE_NAME, CV_BASE_URL, generalRequest} from '@/api/utility';
import {routes} from '@/api/apiRoutes';
import {
  createTaraz,
  finalizeQuizResult,
  generateQuestionPDF,
  transferToOpenQuiz,
} from './utility';
import {dispatchQuizContext, quizContext} from './Context.jsx';
import React, {useState} from 'react';
import Translate from '../../../studentPanel/runQuiz/translate';
import {showSuccess} from '@/services/utility';
import UploadFile from '../../../../components/web/UploadFile.jsx';
const Ops = props => {
  const useGlobalState = () => [
    React.useContext(quizContext),
    React.useContext(dispatchQuizContext),
  ];
  const [state, dispatch] = useGlobalState();
  const timerVar = React.useRef();
  const [showUploadPane, setShowUploadPane] = useState(false);
  const [showLogPane, setShowLogPane] = useState(false);
  const downloadAnswerSheet = async () => {
    props.setLoading(true);
    const res = await generalRequest(
      CV_BASE_URL + 'generateTashrihiAnswerSheet/' + state.selectedQuiz.id,
      'post',
      {
        mode: 1,
      },
      'data',
      props.token,
    );
    props.setLoading(false);
    if (res != null) {
      fetch(res, {
        method: 'GET',
      })
        .then(response => response.blob())
        .then(blob => {
          // Create blob link to download
          const url = window.URL.createObjectURL(new Blob([blob]));
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', 'پاسخنامه.pdf');
          document.body.appendChild(link);
          link.click();
          link.parentNode.removeChild(link);
        });
    }
  };
  const toggleVisibility = () => {
    props.setLoading(true);
    Promise.all([
      generalRequest(
        routes.editQuiz +
          state.selectedQuiz.generalMode +
          '/' +
          state.selectedQuiz.id,
        'post',
        {
          visibility: !state.selectedQuiz.visibility,
        },
        undefined,
        props.token,
      ),
    ]).then(res => {
      props.setLoading(false);
      if (res[0] != null) {
        dispatch({
          savedQuiz: {id: state.selectedQuiz.id, generalMode: state.selectedQuiz.generalMode, visibility: !state.selectedQuiz.visibility},
        });
      }
    });
  };
  const transferToOpenQuizLocal = async () => {
    props.setLoading(true);
    await transferToOpenQuiz(state.selectedQuiz.id, props.token);
    props.setLoading(false);
  };
  const createTarazLocal = async () => {
    props.setLoading(true);
    const result = await createTaraz(
      state.selectedQuiz.id,
      state.selectedQuiz.generalMode,
      props.token,
    );
    if (result !== null) {
      const quiz = {
        ...state.selectedQuiz,
        reportEpoch: (state.selectedQuiz.reportEpoch || 0) + 1,
      };
      [
        'allKarname',
        'ranking',
        'answer_sheet',
        'answer_sheets',
        'cityReport',
        'stateReport',
        'genderReport',
        'schoolReport',
        'participantReport',
        'karnameReport',
        'A1Report',
      ].forEach(key => delete quiz[key]);
      dispatch({selectedQuiz: quiz, needUpdate: true});
    }
    props.setLoading(false);
  };
  const changeMode = newMode => {
    if (
      newMode === 'update' &&
      state.selectedQuiz.showResultsAfterCorrection === undefined
    ) {
      props.setLoading(true);
      Promise.all([
        generalRequest(
          routes.fetchQuiz +
            state.selectedQuiz.generalMode +
            '/' +
            state.selectedQuiz.id,
          'get',
          undefined,
          'data',
          props.token,
        ),
      ]).then(res => {
        props.setLoading(false);
        if (res[0] != null) {
          dispatch({
            selectedQuiz: res[0],
            needUpdate: true,
          });
          props.setMode(newMode);
          props.toggleShowPopUp();
        }
      });
    } else {
      props.setMode(newMode);
      props.toggleShowPopUp();
    }
  };
  const timer = React.useCallback(() => {
    if (state.selectedQuiz.cropped) return;
    timerVar.current = setTimeout(() => {
      props.setLoading(true);
      Promise.all([
        generalRequest(
          routes.getLogs +
            state.selectedQuiz.generalMode +
            '/' +
            state.selectedQuiz.id,
          'get',
          undefined,
          'data',
          props.token,
        ),
      ]).then(res => {
        props.setLoading(false);
        if (res[0] != null) {
          dispatch({
            selectedQuiz: {...state.selectedQuiz, logs: res[0].logs, cropped: res[0].cropped},
            needUpdate: true,
          });
        }
        if (res[0] == null || res[0].cropped) {
          clearTimeout(timerVar.current);
          return;
        }
        timer();
      });
    }, 10000);
  }, [dispatch, props, state.selectedQuiz]);
  React.useEffect(() => {
    if (showLogPane) timer();
    return () => clearTimeout(timerVar.current);
  }, [showLogPane, timer]);
  return (
    <>
      {!showUploadPane && (
        <LargePopUp
          title={state.selectedQuiz.title}
          toggleShowPopUp={props.toggleShowPopUp}>
          <PhoneView>
            <CommonButton
              onPress={() => changeMode('update')}
              dir={'rtl'}
              theme={'transparent'}
              title={translator.seeInfo}
            />

            {props.isContent && (
              <>
                {state.selectedQuiz.pdfQuiz && (
                  <CommonButton
                    dir={'rtl'}
                    theme={'transparent'}
                    title={translator.manageQuestions}
                    onPress={() => changeMode('pdfQuestion')}
                  />
                )}
                {(state.selectedQuiz.pdfQuiz === undefined ||
                  !state.selectedQuiz.pdfQuiz) && (
                  <CommonButton
                    dir={'rtl'}
                    onPress={() => changeMode('question')}
                    theme={'transparent'}
                    title={translator.editQuestions}
                  />
                )}

                {(state.selectedQuiz.mode !== 'tashrihi' ||
                  state.selectedQuiz.startRegistry !== undefined) &&
                  (state.selectedQuiz.generalMode === 'irysc' ||
                    state.selectedQuiz.generalMode === 'open' ||
                    state.selectedQuiz.generalMode === 'onlineStanding') && (
                    <CommonButton
                      dir={'rtl'}
                      theme={'transparent'}
                      onPress={() => toggleVisibility()}
                      title={
                        state.selectedQuiz.visibility
                          ? commonTranslator.toHide
                          : commonTranslator.toShow
                      }
                    />
                  )}
                {props.isAdmin &&
                  (state.selectedQuiz.generalMode === 'irysc' ||
                    state.selectedQuiz.generalMode === 'open') && (
                    <CommonButton
                      onPress={() => props.setMode('copy')}
                      dir={'rtl'}
                      theme={'transparent'}
                      title={translator.copy}
                    />
                  )}

                {props.isAdmin &&
                  state.selectedQuiz.generalMode !== 'onlineStanding' &&
                  state.selectedQuiz.generalMode !== 'escape' && (
                    <CommonButton
                      onPress={() => createTarazLocal()}
                      dir={'rtl'}
                      theme={'transparent'}
                      title={translator.createTaraz}
                    />
                  )}

                {props.isAdmin &&
                  state.selectedQuiz.generalMode === 'escape' && (
                    <CommonButton
                      onPress={() => props.setMode('gifts')}
                      dir={'rtl'}
                      theme={'transparent'}
                      title={translator.selectGifts}
                    />
                  )}
                {props.isAdmin &&
                  state.selectedQuiz.reportStatus === 'ready' &&
                  (state.selectedQuiz.generalMode === 'irysc' ||
                    state.selectedQuiz.generalMode === 'escape') && (
                    <CommonButton
                      dir={'rtl'}
                      theme={'transparent'}
                      title={translator.gift}
                      onPress={() =>
                        finalizeQuizResult(
                          state.selectedQuiz.id,
                          state.selectedQuiz.generalMode,
                          props.token,
                        )
                      }
                    />
                  )}

                {state.selectedQuiz.generalMode === 'irysc' &&
                  (state.selectedQuiz.pdfQuiz === undefined ||
                    !state.selectedQuiz.pdfQuiz) &&
                  state.selectedQuiz.mode !== 'tashrihi' && (
                    <CommonButton
                      dir={'rtl'}
                      theme={'transparent'}
                      title={translator.transferToOpenQuiz}
                      onPress={() => transferToOpenQuizLocal()}
                    />
                  )}
                {state.selectedQuiz.reportStatus === 'ready' && (
                  <CommonButton
                    onPress={() => props.setMode('ranking')}
                    dir={'rtl'}
                    theme={'transparent'}
                    title={translator.seeRanking}
                  />
                )}
                {state.selectedQuiz.generalMode === 'onlineStanding' &&
                  state.selectedQuiz.status === 'finished' && (
                    <CommonButton
                      onPress={() =>
                        props.navigate(
                          '/ranking/onlineStanding/' +
                            state.selectedQuiz.id +
                            '/' +
                            state.selectedQuiz.title,
                        )
                      }
                      dir={'rtl'}
                      theme={'transparent'}
                      title={commonTranslator.report}
                    />
                  )}
                {state.selectedQuiz.generalMode !== 'onlineStanding' &&
                  state.selectedQuiz.generalMode !== 'escape' && (
                    <CommonButton
                      onPress={() => props.setMode('report')}
                      dir={'rtl'}
                      theme={'transparent'}
                      title={commonTranslator.report}
                    />
                  )}
                {(state.selectedQuiz.launchMode === 'physical' ||
                  state.selectedQuiz.launchMode === 'hybrid') &&
                  state.selectedQuiz.mode === 'regular' && (
                    <CommonButton
                      dir={'rtl'}
                      theme={'transparent'}
                      onPress={() => props.setMode('CV')}
                      title={translator.correntAnswerSheets}
                    />
                  )}
                {state.selectedQuiz.mode === 'tashrihi' && (
                  <CommonButton
                    dir={'rtl'}
                    theme={'transparent'}
                    onPress={async () => {
                      props.setLoading(true);
                      await generateQuestionPDF(
                        state.selectedQuiz.id,
                        state.selectedQuiz.generalMode,
                        props.token,
                      );
                      props.setLoading(false);
                    }}
                    title={translator.generateQuestionPDF}
                  />
                )}
                {state.selectedQuiz.mode !== 'tashrihi' &&
                  (state.selectedQuiz.pdfQuiz === undefined ||
                    !state.selectedQuiz.pdfQuiz) &&
                  state.selectedQuiz.generalMode !== 'escape' && (
                    <CommonButton
                      title={translator.keySheet}
                      dir={'rtl'}
                      theme={'transparent'}
                      onPress={() => props.setMode('key')}
                    />
                  )}
                {state.selectedQuiz.pdfQuiz && (
                  <CommonButton
                    title={translator.keySheet}
                    dir={'rtl'}
                    theme={'transparent'}
                    onPress={() => props.setMode('pdfKey')}
                  />
                )}
                {state.selectedQuiz.mode === 'tashrihi' && (
                  <CommonButton
                    title={translator.correctors}
                    dir={'rtl'}
                    theme={'transparent'}
                    onPress={() => props.setMode('correctors')}
                  />
                )}
                {state.selectedQuiz.mode === 'tashrihi' &&
                  state.selectedQuiz.isQRNeeded !== undefined &&
                  state.selectedQuiz.isQRNeeded && (
                    <CommonButton
                      title="نمایش لاگ\u200cها"
                      dir={'rtl'}
                      theme={'transparent'}
                      onPress={() => setShowLogPane(true)}
                    />
                  )}
                {state.selectedQuiz.mode === 'tashrihi' &&
                  state.selectedQuiz.isQRNeeded && (
                    <CommonButton
                      title={'دانلود پاسخ برگ'}
                      dir={'rtl'}
                      theme={'transparent'}
                      onPress={() => downloadAnswerSheet()}
                    />
                  )}
                {state.selectedQuiz.mode === 'tashrihi' &&
                  state.selectedQuiz.isQRNeeded && (
                    <CommonButton
                      title={'آپلود پاسخ برگها'}
                      dir={'rtl'}
                      theme={'transparent'}
                      onPress={() => setShowUploadPane(true)}
                    />
                  )}
                {(state.selectedQuiz.mode !== 'tashrihi' ||
                  state.selectedQuiz.startRegistry !== undefined) && (
                  <CommonButton
                    title={translator.copyLink}
                    dir={'rtl'}
                    theme={'transparent'}
                    onPress={() => {
                      if (state.selectedQuiz.generalMode === 'onlineStanding')
                        navigator.clipboard.writeText(
                          BASE_SITE_NAME +
                            'onlineStandingQuizRegistration/' +
                            state.selectedQuiz.id,
                        );
                      else
                        navigator.clipboard.writeText(
                          BASE_SITE_NAME +
                            'buy/quiz/' +
                            state.selectedQuiz.title.replaceAll(' ', '_'),
                        );
                      showSuccess('لینک کپی شد!');
                    }}
                  />
                )}
              </>
            )}

            {props.isEditor && (
              <CommonButton
                dir={'rtl'}
                theme={'transparent'}
                onPress={() => changeMode('student')}
                title={translator.studentsList}
              />
            )}

            {(state.selectedQuiz.mode !== 'tashrihi' ||
              state.selectedQuiz.startRegistry !== undefined) && (
              <CommonButton
                dir={'rtl'}
                theme={'transparent'}
                onPress={() =>
                  window.open(
                    '/reviewQuiz/' +
                      (state.selectedQuiz.pdfQuiz
                        ? 'pdf'
                        : state.selectedQuiz.generalMode) +
                      '/' +
                      state.selectedQuiz.id,
                    '_blank',
                  )
                }
                title={Translate.review}
              />
            )}
          </PhoneView>
        </LargePopUp>
      )}
      {showLogPane && (
        <LargePopUp
          title={'لاگ\u200cها'}
          toggleShowPopUp={() => setShowLogPane(false)}>
          {state.selectedQuiz.logs === undefined && (
            <SimpleText text={'در حال گرفتن داده\u200cها'} />
          )}
          {state.selectedQuiz.logs !== undefined && (
            <SimpleText text={state.selectedQuiz.logs} />
          )}
        </LargePopUp>
      )}
      {showUploadPane && (
        <UploadFile
          url={
            CV_BASE_URL + 'uploadTashrihiAnswerSheets/' + state.selectedQuiz.id
          }
          token={props.token}
          maxFileSize={20}
          accept={['.pdf']}
          toggleShow={() => setShowUploadPane(false)}
          title={'آپلود پاسخ برگها'}
          multi={false}
          setResult={res => {
            if (res) {
              dispatch({
                selectedQuiz: {...state.selectedQuiz, logs: undefined, cropped: false},
              });
              showSuccess();
              setShowUploadPane(false);
              setShowLogPane(true);
            }
          }}
        />
      )}
    </>
  );
};
export default Ops;
