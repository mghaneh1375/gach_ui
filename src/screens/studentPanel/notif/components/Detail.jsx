import React, {useState} from 'react';
import RenderHTML from 'react-native-render-html';
import {useEffectOnce} from 'usehooks-ts';
import {routes} from '@/api/apiRoutes';
import {generalRequest} from '@/api/utility.js';
import {systemFonts, tagsStyles} from '@/services/utility';
import {CommonWebBox, EqualTwoTextInputs, SimpleText} from '@/styles';
import {styles} from '@/styles/common/styles.js';
import AttachBox from '../../../panel/ticket/components/show/attachBox/AttachBox.jsx';
function Detail(props) {
  const [notif, setNotif] = useState();
  const fetchNotif = React.useCallback(() => {
    if (props.id === undefined) return;
    props.setLoading(true);
    Promise.all([
      generalRequest(
        routes.fetchNotif + props.id,
        'get',
        undefined,
        'data',
        props.token,
      ),
    ]).then(res => {
      if (res[0] === null) {
        props.setLoading(false);
        props.navigate('/');
        return;
      }
      if (!res[0].oldSeen) {
        Promise.all([
          generalRequest(
            routes.getMyAlerts,
            'get',
            undefined,
            'data',
            props.token,
          ),
        ]).then(res2 => {
          setNotif(res[0]);
          props.setLoading(false);
          if (res2[0] != null) props.updateAlerts(res2[0]);
          else props.updateAlerts([]);
        });
      } else {
        props.setLoading(false);
        setNotif(res[0]);
      }
    });
  }, [props]);
  useEffectOnce(() => {
    fetchNotif();
  }, [fetchNotif]);
  return (
    <CommonWebBox
      header={'نامه‌های من'}
      backBtn={true}
      onBackClick={() => props.setMode('list')}>
      {notif !== undefined && (
        <EqualTwoTextInputs>
          <SimpleText
            style={{
              ...styles.BlueBold,
            }}
            text={notif.title}
          />
          <SimpleText
            style={{
              ...styles.BlueBold,
            }}
            text={notif.createdAt}
          />
        </EqualTwoTextInputs>
      )}

      {notif !== undefined && (
        <RenderHTML
          source={{
            html: notif.desc,
          }}
          tagsStyles={tagsStyles}
          systemFonts={systemFonts}
        />
      )}
      {notif !== undefined && notif.attach !== undefined && (
        <AttachBox
          onClick={() => {
            window.open(notif.attach);
          }}
          filename={notif.attach}
        />
      )}
    </CommonWebBox>
  );
}
export default Detail;
