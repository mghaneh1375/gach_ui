import React, {useState} from 'react';
import {convertTimestamp} from '../../../../../../services/utility';
import {CommonButton, CommonWebBox, PhoneView, MyView} from '@/styles';
import JustBottomBorderDatePicker from '../../../../../../styles/common/JustBottomBorderDatePicker.jsx';
import JustBottomBorderTextInput from '../../../../../../styles/common/JustBottomBorderTextInput.jsx';
import {styles} from '../../../../../../styles/common/styles';
import commonTranslator from '../../../../../../translator/common';
import {createTransaction} from '../../list/utility';
import Translate from '../../translator';
function CreateTransaction(props) {
  const [amount, setAmount] = useState();
  const [date, setDate] = useState();
  const [description, setDescription] = useState();
  return (
    <CommonWebBox
      header={commonTranslator.desc}
      backBtn={true}
      onBackClick={() => props.setMode('show')}>
      <MyView>
        <PhoneView
          style={{
            ...styles.gap15,
          }}>
          <JustBottomBorderTextInput
            placeholder={Translate.amount}
            subText={Translate.amount}
            value={amount}
            justNum={true}
            onChangeText={text => setAmount(text)}
          />
          <JustBottomBorderDatePicker
            placeholder={commonTranslator.date}
            subText={commonTranslator.date}
            value={date}
            setter={setDate}
          />
          <JustBottomBorderTextInput
            placeholder={commonTranslator.desc}
            value={description}
            subText={
              commonTranslator.desc + ':' + ' ' + commonTranslator.notNecessary
            }
            onChangeText={text => setDescription(text)}
          />
        </PhoneView>
        <CommonButton
          onPress={async () => {
            props.setLoading(true);
            const data = {
              pay: amount,
              payAt: date,
              description: description,
            };
            const res = await createTransaction(
              props.author.id,
              data,
              props.token,
            );
            props.setLoading(false);
            if (res !== null) {
              data.id = res.id;
              data.payAt = convertTimestamp(data.payAt);
              props.author.transactions.push(data);
              props.author.sumPayment = res.sumPayment;
              props.author.lastTransaction = res.lastTransaction;
              props.updateAuthor(props.author);
              props.setMode('show');
            }
          }}
          title={commonTranslator.confirm}
        />
      </MyView>
    </CommonWebBox>
  );
}
export default CreateTransaction;
