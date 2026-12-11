import React, {useRef, useState} from 'react';
import {changeText, formatPrice, showError} from '@/services/utility';
import {
  CommonButton,
  CommonWebBox,
  MyView,
  SimpleText,
} from '@/styles/CommonComponents.jsx';
import {CommonTextInput} from '@/styles/common/CommonTextInput.jsx';
import {styles} from '@/styles/common/styles';
import Translate from './translate';
import {chargeAccout} from './utility';
function AccountCharge(props) {
  const [refId, setRefId] = useState();
  const [amount, setAmount] = useState();
  const charge = async () => {
    if (amount === undefined) {
      showError('لطفا مبلغ موردنظر خود را وارد نمایید.');
      return;
    }
    props.setLoading(true);
    const res = await chargeAccout(amount, props.token);
    props.setLoading(false);
    if (res !== null && res.action === 'pay') setRefId(res.refId);
  };
  const ref = useRef();
  React.useEffect(() => {
    if (refId === undefined) return;
    ref.current.submit();
  }, [refId]);
  return (
    <CommonWebBox
      width={390}
      header={Translate.accountIncrease}
      childStyle={{
        paddingLeft: 25,
      }}>
      <SimpleText
        style={{
          ...styles.colorRed,
          ...styles.fontSize13,
          ...styles.FontWeight600,
        }}
        text={'1 تا 2 میلیون تومان واریز: 50 هزار تومان شارژ بیشتر'}
      />
      <SimpleText
        style={{
          ...styles.colorRed,
          ...styles.fontSize13,
          ...styles.FontWeight600,
        }}
        text={'2 تا 4 میلیون تومان واریز: 100 هزار تومان شارژ بیشتر'}
      />
      <SimpleText
        style={{
          ...styles.colorRed,
          ...styles.fontSize13,
          ...styles.FontWeight600,
        }}
        text={'بیشتر از 4 میلیون تومان واریز: 200 هزار تومان شارژ بیشتر'}
      />
      <SimpleText
        style={{
          ...styles.colorOrange,
          ...styles.fontSize15,
          ...styles.FontWeight600,
        }}
        text={
          Translate.accountBalance +
          ' ' +
          formatPrice(props.user.user.money) +
          ' ' +
          Translate.toman
        }
      />
      <MyView
        style={{
          ...styles.marginRight25,
        }}>
        <SimpleText
          style={{
            ...styles.BlueBold,
            ...styles.fontSize17,
          }}
          text={Translate.money}
        />
        <CommonTextInput
          placeHolder={Translate.moneyEnter}
          subText={Translate.moneyUnit}
          subTextTwo={Translate.moneyStr}
          justNum={true}
          value={amount}
          onChangeText={e => changeText(e, setAmount)}
        />
      </MyView>
      <CommonButton
        title={Translate.moneyPort}
        theme={'dark'}
        onPress={() => charge()}
      />
      {refId !== undefined && (
        <form
          ref={ref}
          action="https://bpm.shaparak.ir/pgwchannel/startpay.mellat"
          method="post">
          <input type={'hidden'} value={refId} name="RefId" />
        </form>
      )}
    </CommonWebBox>
  );
}
export default AccountCharge;
