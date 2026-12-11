import React from 'react';
import {CommonWebBox} from '@/styles';
import ChangePass from '../../../general/profile/components/ChangePass.jsx';
import {usersContext} from './Context.jsx';
function ChangePassByAdmin(props) {
  const useGlobalState = () => [React.useContext(usersContext)];
  const [state] = useGlobalState();
  return (
    <CommonWebBox
      header={'تغییر رمزعبور'}
      backBtn={true}
      onBackClick={() => props.setMode('list')}>
      {(props.wantedUserId !== undefined ||
        state.selectedUser !== undefined) && (
        <ChangePass
          setLoading={props.setLoading}
          setMode={props.setMode}
          token={props.token}
          userId={
            props.wantedUserId !== undefined
              ? props.wantedUserId
              : state.selectedUser.id
          }
        />
      )}
    </CommonWebBox>
  );
}
export default ChangePassByAdmin;
