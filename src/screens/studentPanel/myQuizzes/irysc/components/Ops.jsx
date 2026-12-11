import {showError} from '@/services/utility.js';
import React from 'react';
import {CommonButton, PhoneView} from '@/styles';
import {LargePopUp} from '@/styles/common/PopUp.jsx';
import {
  quizContext,
  dispatchQuizContext,
} from '../../../../panel/quiz/components/Context.jsx';
import {getRanking} from '../../../../panel/quiz/components/utility';
import Translate from '../../translate';
import {getMyAnswerSheet, getRecpForQuiz} from './utility';
import translator from '../../../../panel/quiz/translator';
import commonTranslator from '@/translator/common.js';
function Ops(props) {
  const useGlobalState = () => [
    React.useContext(quizContext),
    React.useContext(dispatchQuizContext),
  ];
  const [state, dispatch] = useGlobalState();
  const prepareShowAnswerSheet = async () => {
    if (state.selectedQuiz.mode === 'tashrihi') {
      props.navigate(
        '/showAnswerSheet/' +
          state.selectedQuiz.generalMode +
          '/' +
          state.selectedQuiz.id +
          '/student/' +
          props.user.user.id,
      );
      return;
    }
    if (state.selectedQuiz.answer_sheet !== undefined) {
      dispatch({
        showAnswers: true,
        showStdAnswers: true,
        allowChangeStdAns: false,
        allowChangeAns: false,
        wanted_answer_sheet: state.selectedQuiz.answer_sheet,
      });
      props.toggleShowPopUp();
      props.setMode('answerSheet');
      return;
    }
    props.setLoading(true);
    let res;
    try {
      res = await getMyAnswerSheet(
        state.selectedQuiz.id,
        state.selectedQuiz.generalMode,
        props.token,
      );
    } catch (failure) {
      showError(commonTranslator.opErr);
    } finally {
      props.setLoading(false);
    }
    if (res == null) return;
    state.selectedQuiz.answer_sheet = res;
    dispatch({
      showAnswers: true,
      showStdAnswers: true,
      allowChangeStdAns: false,
      allowChangeAns: false,
      wanted_answer_sheet: res,
      selectedQuiz: state.selectedQuiz,
      needUpdate: true,
    });
    props.toggleShowPopUp();
    props.setMode('answerSheet');
  };
  const prepareShowRanking = async () => {
    if (state.selectedQuiz.ranking !== undefined) {
      props.toggleShowPopUp();
      props.setMode('ranking');
      return;
    }
    props.setLoading(true);
    const res = await getRanking(
      state.selectedQuiz.id,
      state.selectedQuiz.generalMode,
      state.selectedQuiz.generalMode === 'open' ? props.token : undefined,
    );
    props.setLoading(false);
    if (res == null) return;
    state.selectedQuiz.ranking = res;
    dispatch({
      selectedQuiz: state.selectedQuiz,
      needUpdate: true,
    });
    props.toggleShowPopUp();
    props.setMode('ranking');
  };
  const prepareShowResult = async () => {
    dispatch({
      selectedStudentId: props.user.user.id,
    });
    props.toggleShowPopUp();
    props.setMode('result');
  };
  const getRecp = async () => {
    if (state.selectedQuiz.recp !== undefined) {
      props.setRecp(state.selectedQuiz.recp);
      props.toggleShowPopUp();
      props.setMode('recp');
      return;
    }
    props.setLoading(true);
    const res = await getRecpForQuiz(
      state.selectedQuiz.id,
      state.selectedQuiz.generalMode,
      props.token,
    );
    props.setLoading(false);
    if (res == null) return;
    state.selectedQuiz.recp = res;
    dispatch({
      selectedQuiz: state.selectedQuiz,
      needUpdate: true,
    });
    props.toggleShowPopUp();
    props.setRecp(res);
  };
  const prepareReview = () => {
    props.navigate(
      '/reviewQuiz/' +
        (state.selectedQuiz.pdfQuiz ? 'pdf' : state.selectedQuiz.generalMode) +
        '/' +
        state.selectedQuiz.id,
    );
  };
  return (
    <LargePopUp toggleShowPopUp={props.toggleShowPopUp}>
      <>
        {props.user.accesses.indexOf('student') !== -1 && (
          <PhoneView
            style={{
              gap: 10,
            }}>
            {state.selectedQuiz.status === 'finished' &&
              state.selectedQuiz.generalMode !== 'onlineStanding' &&
              state.selectedQuiz.generalMode !== 'escape' && (
                <>
                  <CommonButton
                    onPress={() => prepareShowResult()}
                    title={Translate.result}
                    theme={'transparent'}
                  />
                  <CommonButton
                    onPress={() => prepareShowAnswerSheet()}
                    title={Translate.answerSheet}
                    theme={'transparent'}
                  />
                </>
              )}

            {state.selectedQuiz.status === 'finished' &&
              state.selectedQuiz.generalMode !== 'onlineStanding' && (
                <CommonButton
                  onPress={() => prepareShowRanking()}
                  title={Translate.ranking}
                  theme={'transparent'}
                />
              )}

            {state.selectedQuiz.status === 'finished' &&
              state.selectedQuiz.generalMode === 'onlineStanding' && (
                <CommonButton
                  onPress={() =>
                    props.navigate(
                      '/ranking/onlineStanding/' +
                        state.selectedQuiz.id +
                        '/' +
                        state.selectedQuiz.title,
                    )
                  }
                  title={Translate.ranking}
                  theme={'transparent'}
                />
              )}

            {state.selectedQuiz.generalMode === 'onlineStanding' &&
              state.selectedQuiz.status !== 'finished' && (
                <CommonButton
                  onPress={() =>
                    window.open(
                      'onlineStandingQuizRegistration/' + state.selectedQuiz.id,
                    )
                  }
                  title={'جزئیات آزمون'}
                  theme={'transparent'}
                />
              )}

            {(state.selectedQuiz.isOwner === undefined ||
              state.selectedQuiz.isOwner) && (
              <>
                <CommonButton
                  onPress={() => getRecp()}
                  title={Translate.recp}
                  theme={'transparent'}
                />
              </>
            )}

            {state.selectedQuiz.status === 'finished' &&
              (state.selectedQuiz.isQRNeeded === undefined ||
                !state.selectedQuiz.isQRNeeded) && (
                <CommonButton
                  onPress={() => prepareReview()}
                  title={Translate.review}
                  theme={'transparent'}
                />
              )}
          </PhoneView>
        )}
        {props.user.accesses.indexOf('student') === -1 && (
          <PhoneView
            style={{
              gap: 10,
            }}>
            <CommonButton
              dir={'rtl'}
              theme={'transparent'}
              onPress={() => {
                props.setWantedQuizId(state.selectedQuiz.id);
                props.setWantedQuizMode(state.selectedQuiz.generalMode);
                props.setMode('students');
              }}
              title={translator.studentsList}
            />

            {state.selectedQuiz.reportStatus === 'ready' && (
              // <CommonButton
              //   onPress={() => props.setMode('ranking')}
              //   dir={'rtl'}
              //   theme={'transparent'}
              //   title={translator.seeRanking}
              // />
              <CommonButton
                onPress={() => prepareShowRanking()}
                title={Translate.ranking}
                theme={'transparent'}
              />
            )}

            {state.selectedQuiz.reportStatus === 'ready' && (
              <CommonButton
                onPress={() => props.setMode('report')}
                dir={'rtl'}
                theme={'transparent'}
                title={commonTranslator.report}
              />
            )}
          </PhoneView>
        )}
      </>
    </LargePopUp>
  );
}
export default Ops;
