import {routes} from '@/api/apiRoutes';
import {generalRequest} from '@/api/utility';
import MyLineChart from '@/components/web/chart/MyLineChart';
import {
  convertJalaliDateToTimestamp,
  convertTimestampToJustDate,
  getWidthHeight,
} from '@/services/utility';
import {CommonWebBox, PhoneView} from '@/styles';
import JustBottomBorderDatePicker from '@/styles/common/JustBottomBorderDatePicker';
import vars from '@/styles/root';
import React, {useCallback, useEffect, useState} from 'react';
import {globalStateContext, dispatchStateContext} from '@/App.jsx';

const MAX_BUCKET_COUNT = 10;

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
  const [stats, setStats] = useState();
  const [from, setFrom] = useState(Date.now() - 2592000000);
  const [to, setTo] = useState();
  const [availableData, setAvailableData] = useState();

  const fetchStats = useCallback(() => {
    const params = new URLSearchParams();
    if (from !== undefined) params.append('from', from);
    if (to !== undefined) params.append('to', to);
    setLoading(true);
    Promise.all([
      generalRequest(
        routes.videosTotalStats(params.toString()),
        'get',
        undefined,
        'data',
        state.token,
      ),
    ])
      .then(res => {
        if (res[0]) setData(res[0]);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.token, from, to]);

  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to]);

  useEffect(() => {
    if (!data) return;
    setAvailableData(data);
  }, [data]);

  useEffect(() => {
    if (!availableData) return;

    const timestamps = [
      ...new Set(
        availableData.map(item =>
          convertJalaliDateToTimestamp(item.createdAt.split('-')[0].trim()),
        ),
      ),
    ].sort((a, b) => a - b);

    const minTime = timestamps[0];
    const maxTime = timestamps[timestamps.length - 1];
    const range = maxTime - minTime;

    const bucketCount = Math.min(MAX_BUCKET_COUNT, timestamps.length);
    const bucketSize = range / bucketCount;
    const buckets = Array.from({length: bucketCount}, (_, i) => ({
      start: new Date(minTime + i * bucketSize),
      end: new Date(minTime + (i + 1) * bucketSize),
      count: 0,
    }));

    availableData.forEach(item => {
      const tmp = item.createdAt.split('-')[0].trim();
      const time = convertJalaliDateToTimestamp(tmp);

      const index =
        bucketSize === 0
          ? 0
          : Math.min(
              Math.floor((time - minTime) / bucketSize),
              bucketCount - 1,
            );

      buckets[index].count += 1;
    });

    setStats(buckets);
  }, [availableData]);

  return (
    <>
      <CommonWebBox header={'آمار بازدید'}>
        <PhoneView style={{gap: 10}}>
          <JustBottomBorderDatePicker
            value={from}
            setter={e => setFrom(e)}
            placeholder={'از'}
            subText={'از'}
          />
          <JustBottomBorderDatePicker
            value={to}
            setter={e => setTo(e)}
            placeholder={'تا'}
            subText={'تا'}
          />
        </PhoneView>
        {stats && (
          <MyLineChart
            labels={stats.map(
              e =>
                convertTimestampToJustDate(e.start) +
                ' - ' +
                convertTimestampToJustDate(e.end),
            )}
            data={stats.map(e => e.count)}
            width={getWidthHeight()[0] - vars.RIGHT_MENU_WIDTH - 50}
            height={800}
          />
        )}
      </CommonWebBox>
    </>
  );
}

export default TotalStats;
