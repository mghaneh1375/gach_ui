import React from 'react';
import {
  BigBoldBlueText,
  CommonRadioButton,
  MyView,
  PhoneView,
  SimpleText,
} from '../../../../../../styles/Common.jsx';
import {questionContext, dispatchQuestionContext} from '../Context.jsx';
import {styles} from '../../../../../../styles/common/styles.js';
function Type(props) {
  const useGlobalState = () => [
    React.useContext(questionContext),
    React.useContext(dispatchQuestionContext),
  ];
  const [state, dispatch] = useGlobalState();
  const filter = type => {
    let newShowTest = state.showTest;
    let newShowShortAnswer = state.showShortAnswer;
    let newShowMultiSentence = state.showMultiSentence;
    let newShowTashrihi = state.showTashrihi;
    if (type === 'test') {
      dispatch({
        showTest: !state.showTest,
      });
      newShowTest = !newShowTest;
    } else if (type === 'short_answer') {
      dispatch({
        showShortAnswer: !state.showShortAnswer,
      });
      newShowShortAnswer = !newShowShortAnswer;
    } else if (type === 'multi_sentence') {
      dispatch({
        showMultiSentence: !state.showMultiSentence,
      });
      newShowMultiSentence = !newShowMultiSentence;
    } else {
      dispatch({
        showTashrihi: !state.showTashrihi,
      });
      newShowTashrihi = !newShowTashrihi;
    }
    props.localFilter(
      state.showEasy,
      state.showMid,
      state.showHard,
      newShowTest,
      newShowShortAnswer,
      newShowMultiSentence,
      newShowTashrihi,
      state.authors,
    );
  };
  return (
    <MyView>
      <BigBoldBlueText text={'نوع سوال'} />
      <PhoneView
        style={{
          gap: 50,
        }}>
        <PhoneView
          style={{
            ...styles.minWidth200,
            ...styles.alignItemsCenter,
          }}>
          <CommonRadioButton
            value="test"
            status={state.showTest ? 'checked' : 'unchecked'}
            onPress={() => filter('test')}
            text={''}
          />
          <MyView>
            <SimpleText text={'نمایش سوالات تستی'} />
            <SimpleText
              style={{
                fontSize: 11,
              }}
              text={'تعداد سوالات موجود: ' + state.total_test}
            />
          </MyView>
        </PhoneView>

        <PhoneView
          style={{
            ...styles.minWidth200,
            ...styles.alignItemsCenter,
          }}>
          <CommonRadioButton
            value="short_answer"
            status={state.showShortAnswer ? 'checked' : 'unchecked'}
            onPress={() => filter('short_answer')}
            text={''}
          />
          <MyView>
            <SimpleText text={'نمایش سوالات کوتاه پاسخ: '} />
            <SimpleText
              style={{
                fontSize: 11,
              }}
              text={'تعداد سوالات موجود: ' + state.total_short_answer}
            />
          </MyView>
        </PhoneView>

        <PhoneView
          style={{
            ...styles.minWidth200,
            ...styles.alignItemsCenter,
          }}>
          <CommonRadioButton
            value="multi_sentence"
            status={state.showMultiSentence ? 'checked' : 'unchecked'}
            onPress={() => filter('multi_sentence')}
            text={''}
          />
          <MyView>
            <SimpleText text={'نمایش سوالات چندگزاره ای'} />
            <SimpleText
              style={{
                fontSize: 11,
              }}
              text={'تعداد سوالات موجود: ' + state.total_multi_sentence}
            />
          </MyView>
        </PhoneView>

        <PhoneView
          style={{
            ...styles.minWidth200,
            ...styles.alignItemsCenter,
          }}>
          <CommonRadioButton
            value="tashrihi"
            status={state.showTashrihi ? 'checked' : 'unchecked'}
            onPress={() => filter('tashrihi')}
            text={''}
          />
          <MyView>
            <SimpleText text={'نمایش سوالات تشریحی'} />
            <SimpleText
              style={{
                fontSize: 11,
              }}
              text={'تعداد سوالات موجود: ' + state.total_tashrihi}
            />
          </MyView>
        </PhoneView>
      </PhoneView>
    </MyView>
  );
}
export default Type;
