import React, {useState} from 'react';
import {getDevice} from '@/services/utility';
import {PhoneView} from '@/styles';
import {styles} from '@/styles/common/styles';
import Translate from '../../translate';
import Choice from './Choice.jsx';
function MultiChoice(props) {
  const [choices, setChoices] = useState();
  const device = getDevice();
  const isInPhone = device.indexOf('WebPort') !== -1;
  const buildChoices = React.useCallback(() => {
    const tmp = [];
    for (let i = 1; i <= props.choicesCount; i++) {
      tmp.push({
        text: Translate.choice + i,
        selected: props.selected == i,
        idx: i,
      });
    }
    setChoices(tmp);
  }, [props.choicesCount, props.selected]);
  React.useEffect(() => {
    buildChoices();
  }, [props.choicesCount, props.selected, buildChoices]);
  const onChange = idx => {
    if (props.onChange === undefined) return;
    props.onChange(idx);
  };
  return (
    <PhoneView
      style={
        isInPhone
          ? {
              ...styles.gap10,
            }
          : {
              ...styles.gap50,
            }
      }>
      {choices !== undefined &&
        choices.map((elem, index) => {
          return (
            <Choice
              idx={elem.idx}
              key={index}
              onChange={props.onChange === undefined ? undefined : onChange}
              text={elem.text}
              isSelected={elem.selected}
            />
          );
        })}
    </PhoneView>
  );
}
export default MultiChoice;
