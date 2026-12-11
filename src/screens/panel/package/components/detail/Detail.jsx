import React, {useState} from 'react';
import {MyView} from '@/styles';
import {fetchPackageQuizzes} from '../utility';
import Add from './Add.jsx';
import Info from './Info.jsx';
import List from './List.jsx';
import {dispatchQuizzesContext, quizzesContext} from './Utility.jsx';
import AddOpenQuiz from './AddOpenQuiz.jsx';
function Detail(props) {
  const useGlobalState = () => [
    React.useContext(quizzesContext),
    React.useContext(dispatchQuizzesContext),
  ];
  const [state, dispatch] = useGlobalState();
  const [isWorking, setIsWorking] = useState(false);
  React.useEffect(() => {
    if (isWorking || state.quizzes !== undefined) return;
    if (props.package.quizzesDoc !== undefined) {
      dispatch({
        quizzes: props.package.quizzesDoc,
      });
      return;
    }
    setIsWorking(true);
    props.setLoading(true);
    Promise.all([fetchPackageQuizzes(props.token, props.package.id)]).then(
      res => {
        props.setLoading(false);
        if (res[0] === null) {
          props.setMode('list');
          return;
        }
        dispatch({
          quizzes: res[0],
        });
        props.package.quizzesDoc = res[0];
        props.setPackage(props.package);
        setIsWorking(false);
      },
    );
  }, [props, isWorking, dispatch, state.quizzes]);
  const [isFilterMenuActive, setIsFilterMenuActive] = useState(false);
  React.useEffect(() => {
    if (isFilterMenuActive) return;
    if (state.selectingQuiz) {
      props.showRightMenu();
      setIsFilterMenuActive(true);
    }
  }, [state.selectingQuiz, isFilterMenuActive, props]);
  return (
    <MyView>
      {state.selectingQuiz && (
        <>
          {state.showIryscQuizzes && (
            <Add
              setMode={props.setMode}
              token={props.token}
              setLoading={props.setLoading}
              package={props.package}
              setPackage={props.setPackage}
            />
          )}
          {!state.showIryscQuizzes && (
            <AddOpenQuiz
              setMode={props.setMode}
              token={props.token}
              setLoading={props.setLoading}
              package={props.package}
              setPackage={props.setPackage}
            />
          )}
        </>
      )}

      {!state.selectingQuiz && (
        <MyView>
          <Info
            isAdmin={true}
            setMode={props.setMode}
            package={props.package}
          />
          {state.quizzes !== undefined && (
            <List
              token={props.token}
              setLoading={props.setLoading}
              package={props.package}
              setPackage={props.setPackage}
            />
          )}
        </MyView>
      )}
    </MyView>
  );
}
export default Detail;
