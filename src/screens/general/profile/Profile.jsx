import React, {useState} from 'react';
import {CommonWebBox, PhoneView} from '@/styles/CommonComponents.jsx';
import UpdateInfo from './components/UpdateInfo.jsx';
import {globalStateContext, dispatchStateContext} from '@/App.jsx';
import {getDevice, getWidthHeight} from '@/services/utility';
import {Device} from '@/models/device';
const Profile = props => {
  const [user, setUser] = useState(undefined);
  const isApp = getDevice().indexOf(Device.App) !== -1;
  React.useEffect(() => {
    if (props.user === null) {
      // navigate(isApp ? 'Home' : '/');
      return;
    }
    setUser(props.user.user);
  }, [props.user, props.navigate, isApp]);
  const useGlobalState = () => [
    React.useContext(globalStateContext),
    React.useContext(dispatchStateContext),
  ];
  const [state, dispatch] = useGlobalState();
  const setLoading = status => {
    dispatch({
      loading: status,
    });
  };
  const [showChangePassModal, setshowChangePassModal] = useState(false);
  const toggleChangePassModal = () => {
    setshowChangePassModal(!showChangePassModal);
  };
  const boxWidth = getWidthHeight()[0] - 20;
  return (
    <PhoneView>
      {/* {showChangePassModal && (
        <ChangePass toggleModal={toggleChangePassModal} />
       )} */}
      {user !== undefined && (
        <CommonWebBox
          width={boxWidth}
          child={
            <UpdateInfo
              token={props.token}
              user={user}
              setLoading={setLoading}
            />
          }
        />
      )}
      {/* <CommonWebBox width={boxWidth} child={<UpdatePic />} />
       <CommonWebBox width={boxWidth} child={<UpdateUsername />} />
       <CommonWebBox width={boxWidth} child={<UpdatePassword />} /> */}
    </PhoneView>
  );
};
export default Profile;
