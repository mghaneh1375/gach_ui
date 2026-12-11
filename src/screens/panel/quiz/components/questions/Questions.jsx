import React, {useState} from 'react';
import {routes} from '@/api/apiRoutes';
import {CommonButton, CommonWebBox, MyView, SimpleText} from '@/styles';
import translator from '../../translator';
import commonTranslator from '@/translator/common';
import ExcelComma from '@/components/web/ExcelCommaInput.jsx';
import ConfirmationBatchOpPane from '@/components/web/ConfirmationBatchOpPane.jsx';
import {changeQuestionsArrangeInQuiz, getQuestions} from '../utility';
import Edit from './Edit.jsx';
import {dispatchQuizContext, quizContext} from '../Context.jsx';
import Card from './Card.jsx';
import {BASE_SITE_NAME} from '@/api/utility';
import {showSuccess} from '@/services/utility';
const Questions = props => {
  const useGlobalState = () => [
    React.useContext(quizContext),
    React.useContext(dispatchQuizContext),
  ];
  const [state, dispatch] = useGlobalState();
  const [isWorking, setIsWorking] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [reload, setReload] = useState(0);
  const [selectedQuestion, setSelectedQuestion] = useState();
  const [showEditPane, setShowEditPane] = useState(false);
  const [showRemovePane, setShowRemovePane] = useState(false);
  const toggleShowRemovePopUp = () => {
    setShowRemovePane(!showRemovePane);
  };
  const callRemoveAll = () => {
    setShowRemovePane(true);
  };
  const afterRemove = res => {
    toggleShowRemovePopUp();
    showSuccess(res.excepts);
    state.selectedQuiz.questions = state.selectedQuiz.questions.filter(
      element => {
        return res.doneIds.indexOf(element.id) === -1;
      },
    );
    dispatch({
      selectedQuiz: state.selectedQuiz,
      needUpdate: true,
      selectedIds: [],
    });
  };
  const refresh = result => {
    if (result.length > 0) {
      result.forEach(elem => {
        state.selectedQuiz.questions.push(elem);
      });
      dispatch({
        selectedQuiz: state.selectedQuiz,
        needUpdate: true,
      });
    }
  };
  const currentQuiz = React.useRef(state.selectedQuiz);
  currentQuiz.current = state.selectedQuiz;
  const quizId = state.selectedQuiz.id;
  const quizMode = state.selectedQuiz.generalMode;
  React.useEffect(() => {
    if (currentQuiz.current.questions !== undefined) {
      dispatch({selectedIds: []});
      return;
    }
    let active = true;
    setIsWorking(true);
    setLoadError(false);
    getQuestions(props.token, quizId, quizMode)
      .then(result => {
        if (!active) return;
        setIsWorking(false);
        if (result === null) {
          setLoadError(true);
          return;
        }
        dispatch({
          selectedQuiz: {...currentQuiz.current, questions: result},
          needUpdate: true,
          selectedIds: [],
        });
      })
      .catch(() => {
        if (active) {
          setIsWorking(false);
          setLoadError(true);
        }
      });
    return () => {
      active = false;
    };
  }, [props.token, quizId, quizMode, dispatch, reload]);
  const changeSort = React.useCallback(() => {
    props.setLoading(true);
    Promise.all([
      changeQuestionsArrangeInQuiz(
        state.selectedQuiz.id,
        state.selectedQuiz.generalMode,
        {
          questionIds: state.selectedQuiz.questions.map(elem => {
            return elem.id;
          }),
        },
        props.token,
      ),
    ]).then(res => {
      props.setLoading(false);
      if (res !== null) {
        if (state.selectedQuiz.answer_sheet !== undefined) {
          state.selectedQuiz.answer_sheet = undefined;
          dispatch({
            selectedQuiz: state.selectedQuiz,
            needUpdate: true,
          });
        }
      }
    });
  }, [props, state.selectedQuiz, dispatch]);
  React.useEffect(() => {
    if (selectedQuestion !== undefined) setShowEditPane(true);
  }, [selectedQuestion]);
  return (
    <MyView>
      {isWorking && <SimpleText text={'در حال دریافت سوالات...'} />}
      {loadError && (
        <CommonButton
          title={'تلاش دوباره'}
          onPress={() => setReload(value => value + 1)}
        />
      )}
      {showRemovePane && state.selectedIds !== undefined && (
        <ConfirmationBatchOpPane
          url={
            routes.removeQuestionFromQuiz +
            state.selectedQuiz.generalMode +
            '/' +
            state.selectedQuiz.id
          }
          afterFunc={afterRemove}
          setLoading={props.setLoading}
          token={props.token}
          expected={['doneIds', 'excepts']}
          data={{
            items: state.selectedIds.map(idx => {
              return state.selectedQuiz.questions[idx].id;
            }),
          }}
          toggleShowPopUp={toggleShowRemovePopUp}
        />
      )}
      {showEditPane && (
        <Edit
          setLoading={props.setLoading}
          token={props.token}
          setShowEditPane={setShowEditPane}
          quizId={state.selectedQuiz.id}
          quizGeneralMode={state.selectedQuiz.generalMode}
          question={selectedQuestion}
          afterFunc={(mark, canUpload = undefined) => {
            state.selectedQuiz.questions = state.selectedQuiz.questions.map(
              element => {
                if (element.id === selectedQuestion.id) {
                  const tmp = selectedQuestion;
                  tmp.mark = mark;
                  if (canUpload !== undefined) tmp.canUpload = canUpload;
                  return tmp;
                }
                return element;
              },
            );
            dispatch({
              selectedQuiz: state.selectedQuiz,
              needUpdate: true,
            });
            setShowEditPane(false);
            setSelectedQuestion(undefined);
          }}
        />
      )}

      {!showRemovePane && state.selectedQuiz.questions !== undefined && (
        <CommonWebBox
          backBtn={true}
          onBackClick={() => props.setMode('list')}
          header={translator.questions}>
          <MyView>
            <ExcelComma
              header={translator.questions}
              placeholder={translator.organizationId}
              help={translator.organizationIdHelp}
              helps={[
                {
                  link: BASE_SITE_NAME + 'assets/add_quesstion_to_quiz.xlsx',
                  text: 'دانلود فایل نمونه ',
                },
              ]}
              setLoading={props.setLoading}
              token={props.token}
              url={
                routes.addBatchQuestionsToQuiz +
                state.selectedQuiz.generalMode +
                '/' +
                state.selectedQuiz.id
              }
              uploadUrl={
                routes.addBatchQuestionsToQuiz +
                state.selectedQuiz.generalMode +
                '/' +
                state.selectedQuiz.id
              }
              afterAddingCallBack={refresh}
            />
            <CommonButton
              style={{
                alignSelf: 'center',
              }}
              onPress={() => changeSort()}
              title={translator.changeSort}
              theme={'dark'}
            />
            {state.selectedIds !== undefined &&
              state.selectedIds.length > 0 && (
                <CommonButton
                  onPress={() => callRemoveAll()}
                  title={
                    commonTranslator.deleteAll +
                    '(' +
                    state.selectedIds.length +
                    ')'
                  }
                />
              )}
            {state.selectedQuiz.questions !== undefined &&
              state.selectedQuiz.questions.map((element, index) => {
                return (
                  <Card
                    key={index}
                    idx={index}
                    setLoading={props.setLoading}
                    token={props.token}
                    question={element}
                    totalQuestions={state.selectedQuiz.questions.length}
                    setSelectedQuestion={setSelectedQuestion}
                  />
                );
              })}
          </MyView>
        </CommonWebBox>
      )}
    </MyView>
  );
};
export default Questions;
