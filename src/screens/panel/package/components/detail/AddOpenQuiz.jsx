import {routes} from '@/api/apiRoutes';
import {generalRequest} from '@/api/utility';
import Quizzes from '@/components/web/Quizzes.jsx';
import {showSuccess} from '@/services/utility';
import {CommonButton, EqualTwoTextInputs, FontIcon, PhoneView} from '@/styles';
import JustBottomBorderTextInput from '@/styles/common/JustBottomBorderTextInput';
import commonTranslator from '@/translator/common';
import {faAngleLeft} from '@fortawesome/free-solid-svg-icons';
import React, {useState} from 'react';
import Translate from '../../translate';
import {addQuizzesToPackage} from '../utility';
import {dispatchQuizzesContext, quizzesContext} from './Utility.jsx';
function AddOpenQuiz(props) {
  const [selectedQuizzes, setSelectedQuizzes] = useState([]);
  const [isWorking, setIsWorking] = useState(false);
  // const [pageIndex, setPageIndex] = useState(1);
  // const pageSize = useMemo(() => 20, []);

  const useGlobalState = () => [
    React.useContext(quizzesContext),
    React.useContext(dispatchQuizzesContext),
  ];
  const [state, dispatch] = useGlobalState();
  const [key, setKey] = useState();
  React.useEffect(() => {
    if (isWorking || state.allItems !== undefined) return;
    setIsWorking(true);
    props.setLoading(true);
    Promise.all([
      generalRequest(
        routes.fetchOpenQuizzes,
        // +
        //   '?pageIndex=' +
        //   pageIndex +
        //   '&pageSize=' +
        //   pageSize,
        'get',
        undefined,
        'data',
        props.token,
      ),
    ]).then(res => {
      props.setLoading(false);
      if (res[0] === null) {
        props.setMode('list');
        return;
      }
      const filtersTmp = res[0].tags.map((elem, index) => {
        return {
          label: elem,
          index: index,
        };
      });
      dispatch({
        allItems: res[0].items,
        filters: {
          items: filtersTmp,
          onChangeFilter: selectedIndices => {
            dispatch({
              checkedFilterIndices: selectedIndices,
              needUpdateFilters: true,
            });
          },
        },
      });
      setIsWorking(false);
    });
  }, [props, isWorking, state, dispatch]);
  if (state.selectableQuizzes === undefined) return <></>;
  return (
    <>
      <EqualTwoTextInputs style={{margin: '20px'}}>
        <PhoneView>
          <JustBottomBorderTextInput
            placeholder={'نام آزمون'}
            subText={'نام آزمون'}
            value={key}
            onChangeText={e => setKey(e)}
          />
          <CommonButton
            onPress={async () => {
              props.setLoading(true);
              const res = await generalRequest(
                routes.fetchOpenQuizzes +
                  (key === null || key === undefined || key.length === 0
                    ? ''
                    : `?key=${key}`),
                'get',
                undefined,
                'data',
                props.token,
              );
              props.setLoading(false);
              const filtersTmp = res.tags.map((elem, index) => {
                return {
                  label: elem,
                  index: index,
                };
              });
              dispatch({
                allItems: res.items,
                filters: {
                  items: filtersTmp,
                  onChangeFilter: selectedIndices => {
                    dispatch({
                      checkedFilterIndices: selectedIndices,
                      needUpdateFilters: true,
                    });
                  },
                },
              });
            }}
            title={'جستجو'}
          />
        </PhoneView>
        <FontIcon
          icon={faAngleLeft}
          theme={'rect'}
          kind={'normal'}
          parentStyle={{
            alignSelf: 'flex-end',
            margin: 20,
          }}
          onPress={() => {
            dispatch({
              selectingQuiz: false,
            });
          }}
        />
      </EqualTwoTextInputs>
      <Quizzes
        quizzes={state.selectableQuizzes}
        setSelectedQuizzes={setSelectedQuizzes}>
        <CommonButton
          style={{
            alignSelf: 'flex-end',
          }}
          title={Translate.addToPackage}
          theme={'dark'}
          onPress={async () => {
            props.setLoading(true);
            const res = await addQuizzesToPackage(
              props.package.id,
              selectedQuizzes,
              props.token,
            );
            props.setLoading(false);
            if (res !== null) {
              showSuccess(commonTranslator.success);
              dispatch({
                quizzes: res,
                selectingQuiz: false,
              });
              props.package.quizzesDoc = res;
              props.package.quizzes = res.length;
              props.setPackage(props.package);
              dispatch({
                selectableQuizzes: state.selectableQuizzes.map(elem => {
                  elem.isSelected = false;
                  return elem;
                }),
              });
              setSelectedQuizzes([]);
            }
          }}
        />
      </Quizzes>
    </>
  );
}
export default AddOpenQuiz;
