import InlineQuizRating from './InlineQuizRating.jsx';
import React, {useState} from 'react';
import {CommonWebBox, MyView, PhoneView, SimpleText} from '@/styles';
import Card from '../../../../panel/quiz/components/card/Card.jsx';
import {
  quizContext,
  dispatchQuizContext,
} from '../../../../panel/quiz/components/Context.jsx';
import Ops from './Ops.jsx';
import {fetchMyQuizze} from './utility';
import commonTranslator from '@/translator/common.js';
import ProgressCard from '../../../myOffs/progressCard/ProgressCard.jsx';
import {styles} from '@/styles/common/styles.js';
import vars from '@/styles/root';
function List(props) {
  const useGlobalState = () => [
    React.useContext(quizContext),
    React.useContext(dispatchQuizContext),
  ];
  const [state, dispatch] = useGlobalState();
  const [isWorking, setIsWorking] = useState(false);
  const [quizzes, setQuizzes] = useState();
  const [showOpPane, setShowOpPane] = useState(false);
  const [mode, setMode] = useState();
  React.useEffect(() => {
    setMode(props.status);
  }, [props.status]);
  React.useEffect(() => {
    if (isWorking) return;
    if (state.quizzes !== undefined) {
      setQuizzes(state.quizzes);
      return;
    }
    setIsWorking(true);
    props.setLoading(true);
    Promise.all([fetchMyQuizze(props.token)]).then(res => {
      props.setLoading(false);
      if (res[0] === null) {
        props.navigate('/');
        return;
      }
      dispatch({
        quizzes: res[0],
      });
      setQuizzes(res[0]);
      setIsWorking(false);
    });
  }, [props, dispatch, state.quizzes, isWorking]);
  const openOpBox = quiz => {
    dispatch({
      selectedQuiz: quiz,
    });
    setShowOpPane(true);
  };
  return (
    <MyView>
      {showOpPane && (
        <Ops
          setWantedQuizId={props.setWantedQuizId}
          setWantedQuizMode={props.setWantedQuizMode}
          setRecp={props.setRecp}
          setLoading={props.setLoading}
          token={props.token}
          setMode={props.setMode}
          user={props.user}
          navigate={props.navigate}
          toggleShowPopUp={() => setShowOpPane(false)}
        />
      )}
      {quizzes !== undefined && quizzes.length > 0 && (
        <MyView>
          <PhoneView
            style={{
              ...styles.alignSelfCenter,
              ...styles.marginTop20,
            }}>
            <ProgressCard
              header={'آزمونهای گذشته'}
              theme={vars.ORANGE}
              color={mode === 'generalRanking' ? vars.WHITE : vars.DARK_BLUE}
              width={250}
              percent={mode === 'passed' ? '90%' : '10%'}
              onPress={() => {
                if (mode === 'passed') return;
                setMode('passed');
              }}
              style={{
                ...styles.cursor_pointer,
              }}
            />
            <ProgressCard
              header={'آزمونهای پیش رو'}
              theme={vars.ORANGE_RED}
              color={mode === 'quizRanking' ? vars.WHITE : vars.DARK_BLUE}
              width={250}
              percent={mode === 'future' ? '90%' : '10%'}
              onPress={() => {
                if (mode === 'future') return;
                setMode('future');
              }}
              style={{
                ...styles.cursor_pointer,
              }}
            />
            <ProgressCard
              header={'همه آزمونها'}
              theme={vars.DARK_BLUE}
              color={mode === 'all' ? vars.WHITE : vars.DARK_BLUE}
              width={250}
              percent={mode === 'all' ? '90%' : '10%'}
              onPress={() => {
                if (mode === 'all') return;
                setMode('all');
              }}
              style={{
                ...styles.cursor_pointer,
              }}
            />
          </PhoneView>
          <PhoneView
            style={{
              gap: 15,
              padding: 15,
            }}>
            {quizzes !== undefined &&
              mode !== undefined &&
              quizzes.map((quiz, index) => {
                if (
                  mode === 'all' ||
                  (mode === 'passed' && quiz.status === 'finished') ||
                  (mode === 'future' && quiz.status !== 'finished')
                )
                  return (
                    <MyView key={quiz.generalMode + ':' + quiz.id}>
                      <Card
                        quizOp={() =>
                          quiz.status !== 'inProgress' &&
                          quiz.status !== 'continue'
                            ? openOpBox(quiz)
                            : quiz.pdfQuiz
                            ? props.navigate('/startQuiz/pdf/' + quiz.id)
                            : props.navigate(
                                '/startQuiz/' +
                                  quiz.generalMode +
                                  '/' +
                                  quiz.id,
                              )
                        }
                        ticketHref={
                          '/ticket/quiz/' +
                          quiz.title +
                          '/' +
                          quiz.generalMode +
                          '_' +
                          quiz.id
                        }
                        isStudent={
                          props.user.accesses.indexOf('student') !== -1
                        }
                        onClick={() => {}}
                        quiz={quiz}
                        afterQuiz={true}
                        key={index}
                        additionalComponent={
                          props.user.accesses.includes('student') &&
                        (quiz.isOwner === undefined || quiz.isOwner) &&
                        ['irysc', 'open', 'onlineStanding', 'escape'].includes(
                          quiz.generalMode,
                        ) && (
                          <InlineQuizRating
                            quiz={quiz}
                            token={props.token}
                            onSaved={updated => {
                              const next = quizzes.map(item =>
                                item.id === updated.id &&
                                item.generalMode === updated.generalMode
                                  ? updated
                                  : item,
                              );
                              setQuizzes(next);
                              dispatch({
                                quizzes: next,
                                ...(state.selectedQuiz?.id === updated.id
                                  ? {selectedQuiz: updated}
                                  : {}),
                              });
                            }}
                          />
                        )
                        }
                      />

                    </MyView>
                  );
              })}
          </PhoneView>
        </MyView>
      )}
      {quizzes !== undefined && quizzes.length === 0 && (
        <CommonWebBox
          header={''}
          addBtn={true}
          onAddClick={() => (window.location.href = '/buy')}>
          <SimpleText text={commonTranslator.noQuiz} />
        </CommonWebBox>
      )}
    </MyView>
  );
}
export default List;
