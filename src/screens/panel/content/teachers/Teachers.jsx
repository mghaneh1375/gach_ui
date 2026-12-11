import {useEffectOnce} from 'usehooks-ts';
import {dispatchStateContext, globalStateContext} from '@/App.jsx';
import {CommonWebBox} from '@/styles/CommonComponents.jsx';
import React, {useState} from 'react';
import {generalRequest} from '@/api/utility.js';
import {routes} from '@/api/apiRoutes';
import Teacher from './Teacher.jsx';
import {useNavigate} from 'react-router';
function Teachers() {
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState();
  const useGlobalState = () => [
    React.useContext(globalStateContext),
    React.useContext(dispatchStateContext),
  ];
  const fetchData = React.useCallback(() => {
    dispatch({
      loading: true,
    });
    Promise.all([
      generalRequest(
        routes.distinctTeachersContentsForAdmin,
        'get',
        undefined,
        'data',
        state.token,
      ),
    ]).then(res => {
      dispatch({
        loading: false,
      });
      if (res[0] == null) navigate('/');
      setTeachers(res[0]);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, dispatch]);
  useEffectOnce(() => {
    fetchData();
  });
  const [state, dispatch] = useGlobalState();
  const setLoading = new_statue => {
    dispatch({
      loading: new_statue,
    });
  };
  return (
    <CommonWebBox>
      {teachers &&
        teachers.map((e, index) => {
          return (
            <Teacher
              key={index}
              token={state.token}
              name={e.teacher}
              nid={e.nid}
              pic={e.pic}
              id={e.id}
              bio={e.bio}
              birthDay={e.birthDay}
              isInPhone={state.isInPhone}
              setLoading={setLoading}
            />
          );
        })}
    </CommonWebBox>
  );
}
export default Teachers;
