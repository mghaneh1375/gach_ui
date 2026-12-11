import {CommonWebBox, MyView} from '@/styles/CommonComponents.jsx';
import React, {useState} from 'react';
import {globalStateContext, dispatchStateContext} from '@/App.jsx';
import {generalRequest} from '@/api/utility';
import {routes} from '@/api/apiRoutes';
import CommonDataTable from '@/styles/common/CommonDataTable.jsx';
import columns from './tableStructure';
import Recp from '@/components/web/Recp.jsx';
import Pagination from '@/components/web/pagination/Pagination.jsx';
function History(props) {
  const useGlobalState = () => [
    React.useContext(globalStateContext),
    React.useContext(dispatchStateContext),
  ];
  const [state, dispatch] = useGlobalState();
  const [records, setRecords] = useState();
  const [pageIndex, setPageIndex] = useState(1);
  const [total, setTotal] = useState(0);
  React.useEffect(() => {
    let active = true;
    dispatch({loading: true});
    setRecords(undefined);
    generalRequest(
      routes.getMyRecps + '?pageIndex=' + pageIndex,
      'get',
      undefined,
      'data',
      state.token,
    ).then(result => {
      if (!active) return;
      dispatch({loading: false});
      if (result == null) return;
      setRecords(result.rows);
      setTotal(result.total);
    });
    return () => {
      active = false;
    };
  }, [pageIndex, state.token, dispatch]);
  const [showRecp, setShowRecp] = useState(false);
  const [recp, setRecp] = useState();
  const handleOp = idx => {
    setRecp(records[idx]);
  };
  React.useEffect(() => {
    if (recp !== undefined) setShowRecp(true);
  }, [recp]);
  React.useEffect(() => {
    if (!showRecp) setRecp(undefined);
  }, [showRecp]);
  return (
    <MyView>
      {showRecp && recp !== undefined && (
        <Recp
          setLoading={status =>
            dispatch({
              loading: status,
            })
          }
          onBackClick={() => setShowRecp(false)}
          user={state.user.user}
          recp={recp}
        />
      )}
      {!showRecp && (
        <CommonWebBox>
          {records !== undefined && (
            <CommonDataTable
              key={pageIndex}
              pagination={false}
              handleOp={handleOp}
              excel={false}
              data={records}
              columns={columns}
            />
          )}
          <Pagination
            perPage={20}
            totalCount={total}
            pageIndex={pageIndex}
            setPageIndex={setPageIndex}
          />
        </CommonWebBox>
      )}
    </MyView>
  );
}
export default History;
