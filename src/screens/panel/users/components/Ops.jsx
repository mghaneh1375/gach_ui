import React from 'react';
import {CommonButton, PhoneView, MyView} from '@/styles';
import {LargePopUp} from '@/styles/common/PopUp.jsx';
import commonTranslator from '@/translator/common';
import {generateTempCode, login, toggleStatus} from './utility';
import {usersContext, dispatchUsersContext} from './Context.jsx';
import {isUserAdvisor, showSuccess} from '@/services/utility';
function Ops(props) {
  const useGlobalState = () => [
    React.useContext(usersContext),
    React.useContext(dispatchUsersContext),
  ];
  const [state, dispatch] = useGlobalState();
  const isAdvisor = isUserAdvisor(state.selectedUser);
  return (
    <MyView>
      <LargePopUp
        title={commonTranslator.opMenu}
        toggleShowPopUp={props.toggleShowPopUp}>
        <PhoneView>
          <CommonButton
            title={commonTranslator.seeInfo}
            onPress={() => window.open('/profile/' + state.selectedUser.id)}
            theme={'transparent'}
          />
          <CommonButton
            title={commonTranslator.entrance}
            onPress={async () => {
              const res = await login(
                props.setLoading,
                props.token,
                state.selectedUser.id,
              );
              if (res) {
                props.toggleShowPopUp();
                window.location.href = '/';
              }
            }}
            theme={'transparent'}
          />
          <CommonButton
            title={commonTranslator.tempCode}
            onPress={async () => {
              const res = await generateTempCode(
                props.setLoading,
                props.token,
                state.selectedUser.id,
              );
              if (res !== undefined && res !== null) {
                navigator.clipboard.writeText(res);
                showSuccess('کد موقت کپی شد!');
              }
            }}
            theme={'transparent'}
          />
          <CommonButton
            onPress={() => props.changeMode('changeLevel')}
            theme={'transparent'}
            title={commonTranslator.changeLevel}
          />
          <CommonButton
            onPress={() => {
              toggleStatus(
                props.setLoading,
                props.token,
                state.selectedUser.id,
                res => {
                  if (res !== null) {
                    state.selectedUser.status = res;
                    dispatch({
                      needUpdate: true,
                    });
                    props.toggleShowPopUp();
                  }
                },
              );
            }}
            theme={'transparent'}
            title={commonTranslator.changeStatus}
          />
          <CommonButton
            theme={'transparent'}
            onPress={() => props.changeMode('changePass')}
            title={commonTranslator.changePassword}
          />
          <CommonButton
            theme={'transparent'}
            onPress={() => props.changeMode('chargeAccount')}
            title={'شارژ حساب'}
          />
          {isAdvisor && (
            <>
              <CommonButton
                theme={'transparent'}
                title={'مدیریت برچسب\u200Cهای مخصوص تدریس'}
                onPress={() => props.changeMode('teachTags')}
              />
              <CommonButton
                theme={'transparent'}
                title={'مدیریت برچسب\u200Cهای مخصوص مشاوره'}
                onPress={() => props.changeMode('advisorTags')}
              />
              <CommonButton
                theme={'transparent'}
                title={'تعیین درصد تسویه'}
                onPress={() => props.changeMode('setIRYSCPercent')}
              />
              <CommonButton
                theme={'transparent'}
                title={'تعیین اولویت نمایش'}
                onPress={() => props.changeMode('setPriority')}
              />
              <CommonButton
                theme={'transparent'}
                title={'مشاهده تراکنش ها'}
                onPress={() => props.changeMode('transactions')}
              />
              <CommonButton
                theme={'transparent'}
                title={'مشاهده صفحه مشاور'}
                onPress={() =>
                  window.open(
                    '/admin/advisor-full-info/' + state.selectedUser.id,
                    '_blank',
                  )
                }
              />
            </>
          )}
          {!isAdvisor && (
            <CommonButton
              theme={'transparent'}
              onPress={() =>
                window.open(
                  '/studentEducationalHistory/' + state.selectedUser.id,
                  '_blank',
                )
              }
              title={commonTranslator.educationalHistory}
            />
          )}
        </PhoneView>
      </LargePopUp>
    </MyView>
  );
}
export default Ops;
