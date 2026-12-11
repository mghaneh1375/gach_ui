import React from 'react';

const defaultGlobalState = {
  packages: undefined,
  tags: undefined,
  selectedQuiz: undefined,
  quizzes: undefined,
  needUpdate: false,
  needSorting: false,
};

export const quizContext = React.createContext(defaultGlobalState);
export const dispatchQuizContext = React.createContext(undefined);

const detailFields = ['questions', 'students', 'answer_sheet', 'answer_sheets', 'allKarname', 'ranking',
  'cityReport', 'stateReport', 'genderReport', 'schoolReport', 'participantReport', 'karnameReport', 'A1Report'];

export const quizReducer = (state, action) => {
  const {savedQuiz, ...changes} = typeof action === 'function' ? action(state) : action;
  const next = {...state, ...changes};
  if (changes.selectedQuiz) next.selectedQuiz = {...changes.selectedQuiz};
  if (savedQuiz) {
    const summary = {...savedQuiz};
    detailFields.forEach(key => delete summary[key]);
    const sameQuiz = quiz => quiz?.id === summary.id &&
      (!quiz.generalMode || !summary.generalMode || quiz.generalMode === summary.generalMode);
    next.quizzes = next.quizzes?.map(quiz => sameQuiz(quiz) ? {...quiz, ...summary} : quiz);
    if (sameQuiz(next.selectedQuiz)) next.selectedQuiz = {...next.selectedQuiz, ...summary};
    next.needUpdate = false;
  }
  if (next.needUpdate && next.selectedQuiz && next.quizzes) {
    const summary = {...next.selectedQuiz};
    detailFields.forEach(key => delete summary[key]);
    next.quizzes = next.quizzes.map(quiz => quiz.id === summary.id &&
      (!quiz.generalMode || !summary.generalMode || quiz.generalMode === summary.generalMode)
      ? {...quiz, ...summary} : quiz);
    next.needUpdate = false;
  }
  return next;
};

export const QuizProvider = ({children}) => {
  const [state, dispatch] = React.useReducer(
    quizReducer,
    defaultGlobalState,
  );

  React.useEffect(() => {
    if (!state.needSorting) return;
    const questions = state.selectedQuiz?.questions;
    const question = questions?.find(item => item.id === state.selectedQuestionId);
    if (!question) { dispatch({needSorting: false}); return; }
    const oldNo = question.no;
    const newNo = state.newWantedNo;
    const reordered = questions.map(item => {
      if (item.id === question.id) return {...item, no: newNo};
      if (oldNo < newNo && item.no > oldNo && item.no <= newNo) return {...item, no: item.no - 1};
      if (oldNo > newNo && item.no < oldNo && item.no >= newNo) return {...item, no: item.no + 1};
      return item;
    }).sort((a, b) => a.no - b.no);
    dispatch({needSorting: false, selectedQuiz: {...state.selectedQuiz, questions: reordered}, needUpdate: true});
  }, [state.needSorting, state.selectedQuestionId, state.selectedQuiz, state.newWantedNo]);

  return (
    <quizContext.Provider value={state}>
      <dispatchQuizContext.Provider value={dispatch}>
        {children}
      </dispatchQuizContext.Provider>
    </quizContext.Provider>
  );
};
