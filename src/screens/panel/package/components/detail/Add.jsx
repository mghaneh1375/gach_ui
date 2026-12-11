import React, {useState} from 'react';
import {routes} from '@/api/apiRoutes';
import Quizzes from '@/components/web/Quizzes.jsx';
import {CommonButton, EqualTwoTextInputs, FontIcon, PhoneView} from '@/styles';
import {addQuizzesToPackage} from '../utility';
import Translate from '../../translate';
import commonTranslator from '@/translator/common';
import {showSuccess} from '@/services/utility';
import {dispatchQuizzesContext, quizzesContext} from './Utility.jsx';
import {generalRequest} from '@/api/utility';
import JustBottomBorderTextInput from '@/styles/common/JustBottomBorderTextInput';
import {faAngleLeft} from '@fortawesome/free-solid-svg-icons';
function Add(props) {
  const [selectedQuizzes, setSelectedQuizzes] = useState([]);
  const [isWorking, setIsWorking] = useState(false);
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
        routes.fetchIRYSCRegistrableQuizzes,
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
                routes.fetchIRYSCRegistrableQuizzes +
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
export default Add;
