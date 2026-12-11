import React, {useState} from 'react';
import {PhoneView, MyView} from '@/styles';
import JustBottomBorderDatePicker from '@/styles/common/JustBottomBorderDatePicker.jsx';
import JustBottomBorderTextInput from '@/styles/common/JustBottomBorderTextInput.jsx';
import translator from '../../translator';
import {changeText} from '@/services/utility';
const QuizRegistryInfo = props => {
  const [start, setStart] = useState();
  const [end, setEnd] = useState();
  React.useEffect(() => {
    setStart(props.start);
  }, [props.start]);
  React.useEffect(() => {
    setEnd(props.end);
  }, [props.end]);
  return (
    <MyView>
      <PhoneView
        style={{
          gap: 10,
          marginBottom: 10,
        }}>
        <JustBottomBorderTextInput
          placeholder={translator.price}
          subText={translator.price}
          value={props.price}
          onChangeText={text => changeText(text, props.setPrice)}
          justNum={true}
        />
        {props.quizGeneralMode !== 'open' && (
          <JustBottomBorderTextInput
            placeholder={translator.ranking}
            subText={translator.ranking}
            value={props.ranking}
            onChangeText={text => changeText(text, props.setRanking)}
            justNum={true}
          />
        )}
        {props.quizGeneralMode !== 'open' &&
          props.setCapacity !== undefined && (
            <JustBottomBorderTextInput
              subText={translator.capacity}
              placeholder={translator.capacity}
              value={props.capacity}
              onChangeText={text => changeText(text, props.setCapacity)}
              justNum={true}
            />
          )}

        {start !== undefined &&
          end !== undefined &&
          props.quizGeneralMode !== 'open' && (
            <>
              <JustBottomBorderDatePicker
                placeholder={translator.startRegistryDate}
                subText={translator.startRegistryDate}
                value={start}
                setter={props.setStart}
              />
              <JustBottomBorderDatePicker
                placeholder={translator.endRegistryDate}
                subText={translator.endRegistryDate}
                value={end}
                setter={props.setEnd}
              />
            </>
          )}
      </PhoneView>
    </MyView>
  );
};
export default QuizRegistryInfo;
