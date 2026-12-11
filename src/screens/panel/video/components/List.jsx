import {routes} from '@/api/apiRoutes';
import {generalRequest} from '@/api/utility.js';
import Pagination from '@/components/web/pagination/Pagination.jsx';
import {allTrueFalseValues, showSuccess} from '@/services/utility';
import {CommonWebBox, PhoneView, SimpleText} from '@/styles';
import CommonDataTable from '@/styles/common/CommonDataTable.jsx';
import JustBottomBorderSelect from '@/styles/common/JustBottomBorderSelect.jsx';
import React, {useCallback, useEffect, useState} from 'react';
import {useNavigate} from 'react-router';
import columns from './columns';
import {dispatchVideoContext, videoContext} from './Context.jsx';
import Ops from './Ops.jsx';
import translator from './translator';
import JustBottomBorderTextInput from '@/styles/common/JustBottomBorderTextInput';

function List(props) {
  const navigate = useNavigate();
  const [showOpPopUp, setShowOpPopUp] = useState(false);
  const [selectedId, setSelectedId] = useState();
  const [videos, setVideos] = useState();
  const [perPage, setPerPage] = useState();
  const useGlobalState = () => [
    React.useContext(videoContext),
    React.useContext(dispatchVideoContext),
  ];
  const [state, dispatch] = useGlobalState();
  const [totalSize, setTotalSize] = useState();
  const [filter, setFilter] = useState({
    pageIndex: 1,
    orderBy: 'DATE',
    visibility: 'all',
    special: 'all',
    tag: 'all',
    author: 'all',
  });
  const toggleShowOpPopUp = () => {
    setShowOpPopUp(!showOpPopUp);
  };
  const handleOp = (_, row) => {
    dispatch({
      selectedVideo: row,
    });
    setSelectedId(row.id);
    toggleShowOpPopUp();
  };

  const fetchTags = useCallback(() => {
    Promise.all([
      generalRequest(
        routes.distinctTags,
        'get',
        undefined,
        'data',
        props.token,
      ),
      generalRequest(
        routes.distinctAuthors,
        'get',
        undefined,
        'data',
        props.token,
      ),
    ]).then(res => {
      if (res[0]) {
        dispatch({
          tags: res[0].map(e => ({id: e, title: e})),
          authors: res[1].map(e => ({id: e, title: e})),
        });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = React.useCallback(() => {
    const requestBody = {};
    requestBody.pageIndex = filter.pageIndex - 1;
    requestBody.orderBy = filter.orderBy;
    requestBody.needTotalSize = totalSize === undefined;
    if (filter.title && filter.title.length > 2)
      requestBody.title = filter.title;
    if (filter.visibility !== undefined && filter.visibility !== 'all')
      requestBody.visibility = filter.visibility;
    if (filter.special !== undefined && filter.special !== 'all')
      requestBody.special = filter.special;
    if (filter.tag && filter.tag !== 'all') requestBody.tag = filter.tag;
    if (filter.author && filter.author !== 'all')
      requestBody.author = filter.author;
    props.setLoading(true);
    Promise.all([
      generalRequest(
        routes.videosList,
        'post',
        requestBody,
        ['data', 'perPage', 'totalCount'],
        props.token,
      ),
    ]).then(res => {
      props.setLoading(false);
      if (res[0] == null) navigate('/');
      if (totalSize === undefined) setTotalSize(res[0].totalCount);
      setVideos(res[0].data);
      setPerPage(res[0].perPage);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalSize, filter]);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  useEffect(() => {
    if (state.tags === undefined) fetchTags();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.tags]);

  const [title, setTitle] = useState();
  const [timer, setTimer] = useState();

  useEffect(() => {
    if (title === undefined) return;
    if (timer !== undefined) {
      clearTimeout(timer);
    }

    const timer = setTimeout(() => {
      setFilter(prevValues => ({
        ...prevValues,
        title: title,
      }));
      setTotalSize(undefined);
    }, 500);

    setTimer(timer);

    return () => {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title]);

  return (
    <CommonWebBox
      header={translator.videos}
      addBtn={true}
      onAddClick={() => props.setMode('create')}>
      {showOpPopUp && (
        <Ops
          id={selectedId}
          toggleShowPopUp={() => toggleShowOpPopUp()}
          token={props.token}
          setLoading={props.setLoading}
          setMode={props.setMode}
          onRemove={() => {
            setVideos(videos.filter(e => e.id !== selectedId));
            toggleShowOpPopUp();
            showSuccess();
          }}
        />
      )}
      {videos && (
        <>
          <PhoneView style={{gap: '10px'}}>
            <JustBottomBorderTextInput
              placeholder={translator.title}
              subText={translator.title}
              value={title}
              onChangeText={e => setTitle(e)}
            />
            <JustBottomBorderSelect
              values={allTrueFalseValues}
              setter={e => {
                setFilter(prevValues => ({
                  ...prevValues,
                  visibility: e,
                }));
                setTotalSize(undefined);
              }}
              value={allTrueFalseValues.find(e => e.id === filter.visibility)}
              placeholder={translator.visibility}
              subText={translator.visibility}
            />
            <JustBottomBorderSelect
              values={allTrueFalseValues}
              setter={e => {
                setFilter(prevValues => ({
                  ...prevValues,
                  special: e,
                }));
                setTotalSize(undefined);
              }}
              value={allTrueFalseValues.find(e => e.id === filter.special)}
              placeholder={translator.special}
              subText={translator.special}
            />
            {state.tags && (
              <JustBottomBorderSelect
                values={[
                  ...state.tags.map(e => ({id: e.id, item: e.title})),
                  ...[{id: 'all', item: 'همه'}],
                ]}
                setter={e => {
                  setFilter(prevValues => ({
                    ...prevValues,
                    tag: e,
                  }));
                  setTotalSize(undefined);
                }}
                value={
                  filter.tag === 'all'
                    ? {id: 'all', item: 'همه'}
                    : state.tags.find(e => e.id === filter.tag)
                }
                placeholder={translator.tag}
                subText={translator.tag}
              />
            )}
            {state.authors && (
              <JustBottomBorderSelect
                values={[
                  ...state.authors.map(e => ({id: e.id, item: e.title})),
                  ...[{id: 'all', item: 'همه'}],
                ]}
                setter={e => {
                  setFilter(prevValues => ({
                    ...prevValues,
                    author: e,
                  }));
                  setTotalSize(undefined);
                }}
                value={
                  filter.author === 'all'
                    ? {id: 'all', item: 'همه'}
                    : state.authors.find(e => e.id === filter.author)
                }
                placeholder={translator.author}
                subText={translator.author}
              />
            )}
          </PhoneView>
          {totalSize && (
            <PhoneView style={{justifyContent: 'center'}}>
              <SimpleText text={`تعداد کل رکوردها: ${totalSize}`} />
            </PhoneView>
          )}
          <CommonDataTable
            columns={columns}
            data={videos}
            handleOp={handleOp}
            excel={false}
            pagination={false}
          />
          {perPage && totalSize && (
            <Pagination
              perPage={perPage}
              totalCount={totalSize}
              pageIndex={filter.pageIndex}
              setPageIndex={pI =>
                setFilter(prevValues => ({
                  ...prevValues,
                  pageIndex: pI,
                }))
              }
            />
          )}
        </>
      )}
    </CommonWebBox>
  );
}
export default List;
