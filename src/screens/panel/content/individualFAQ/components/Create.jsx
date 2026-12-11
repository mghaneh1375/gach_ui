import {CommonWebBox} from '@/styles';
import Translator from '../../translate';
import {
  contentContext,
  dispatchContentContext,
} from '../../components/Context.jsx';
import React from 'react';
import Card from './Card.jsx';
function Create(props) {
  const useGlobalState = () => [
    React.useContext(contentContext),
    React.useContext(dispatchContentContext),
  ];
  const [state, dispatch] = useGlobalState();
  return (
    <CommonWebBox
      header={Translator.manageFAQ}
      backBtn={true}
      onBackClick={() => props.setMode('list')}>
      <Card
        token={props.token}
        setLoading={props.setLoading}
        onAdd={data => {
          const tmp = state.allFaq;
          tmp.push(data);
          dispatch({
            allFaq: tmp,
          });
          props.setMode('list');
        }}
        id={props.packageId}
        elem={undefined}
      />
    </CommonWebBox>
  );
}
export default Create;
