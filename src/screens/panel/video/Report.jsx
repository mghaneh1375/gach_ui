import {routes} from '@/api/apiRoutes';
import {generalRequest} from '@/api/utility';
import {dispatchStateContext, globalStateContext} from '@/App.jsx';
import {CommonWebBox, PhoneView} from '@/styles';
import React, {useCallback, useEffect, useState} from 'react';
import Titr from '../quiz/components/Titr';
import VideoCard from '@/screens/panel/video/components/Card.jsx';
import {Translate} from '../dashboard/components/translate';

function TotalStats() {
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

  const [data, setData] = useState();

  const fetchReport = useCallback(() => {
    setLoading(true);
    Promise.all([
      generalRequest(routes.videoReport, 'get', undefined, 'data', state.token),
    ])
      .then(res => {
        if (res[0]) setData(res[0]);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.token]);

  useEffect(() => {
    fetchReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <CommonWebBox header={'گزارش مدیریتی'}>
        {data && (
          <>
            {data.mostSeenVideos && data.mostSeenVideos.length > 0 && (
              <>
                <Titr title={Translate.mostSeenVideos} />
                <PhoneView style={{gap: 10}}>
                  {data.mostSeenVideos.map((e, index) => (
                    <VideoCard
                      key={index}
                      isInPhone={state.isInPhone}
                      tutorial={e}
                    />
                  ))}
                </PhoneView>
              </>
            )}
            {data.topVideos && data.topVideos.length > 0 && (
              <>
                <Titr title={Translate.topVideos} />
                <PhoneView style={{gap: 10}}>
                  {data.topVideos.map((e, index) => (
                    <VideoCard
                      key={index}
                      isInPhone={state.isInPhone}
                      tutorial={e}
                    />
                  ))}
                </PhoneView>
              </>
            )}
            {data.mostSeenVideosInLastWeek &&
              data.mostSeenVideosInLastWeek.length > 0 && (
                <>
                  <Titr title={Translate.mostSeenVideosInLastWeek} />
                  <PhoneView style={{gap: 10}}>
                    {data.mostSeenVideosInLastWeek.map((e, index) => (
                      <VideoCard
                        key={index}
                        isInPhone={state.isInPhone}
                        tutorial={e}
                      />
                    ))}
                  </PhoneView>
                </>
              )}
          </>
        )}
      </CommonWebBox>
    </>
  );
}

export default TotalStats;
