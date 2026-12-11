import React, {useEffect, useMemo, useRef, useState} from 'react';
import {CommonButton, MyView, SimpleText} from '@/styles';
import Pagination from '@/components/web/pagination/Pagination.jsx';
import {generalRequest} from '@/api/utility';
import {routes} from '@/api/apiRoutes';
import {quizContext, dispatchQuizContext} from '../Context.jsx';
import columns, {
  columnsForTashtihi,
  columnsForQRTashtihi,
} from './tableStructure';

const pageSize = 20;
const resourceFields = [
  'students',
  'questions',
  'answer_sheet',
  'answer_sheets',
  'allKarname',
  'ranking',
];
function PagedParticipants(props) {
  const state = React.useContext(quizContext);
  const dispatch = React.useContext(dispatchQuizContext);
  const quiz = state.selectedQuiz;
  const currentQuiz = useRef(quiz);
  currentQuiz.current = quiz;
  const [pageIndex, setPageIndex] = useState(1);
  const [ratedOnly, setRatedOnly] = useState(false);
  const [reload, setReload] = useState(0);
  const [page, setPage] = useState({rows: [], total: 0});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [details, setDetails] = useState({});
  const [localState, setLocalState] = useState({});
  const [exportError, setExportError] = useState(false);
  const [exporting, setExporting] = useState(false);
  const rows = useRef(page.rows);
  rows.current = page.rows;
  useEffect(() => {
    const quiz = currentQuiz.current;
    let active = true;
    setLoading(true);
    setError(false);
    const query =
      '?pageIndex=' +
      pageIndex +
      '&pageSize=' +
      pageSize +
      (ratedOnly ? '&justRated=true' : '');
    generalRequest(
      routes.getParticipants + quiz.generalMode + '/' + quiz.id + query,
      'get',
      undefined,
      'data',
      props.token,
    )
      .then(result => {
        if (!active) return;
        setLoading(false);
        if (result === null) {
          setError(true);
          return;
        }
        if (
          !result.rows.length &&
          pageIndex > 1 &&
          result.total <= (pageIndex - 1) * pageSize
        ) {
          setPageIndex(Math.max(1, Math.ceil(result.total / pageSize)));
          return;
        }
        setPage(result);
        dispatch({
          selectedQuiz: {
            ...quiz,
            studentsCount: result.registered ?? result.total,
          },
          needUpdate: true,
        });
      })
      .catch(() => {
        if (active) {
          setLoading(false);
          setError(true);
        }
      });
    return () => {
      active = false;
    };
  }, [
    quiz.id,
    quiz.generalMode,
    props.token,
    pageIndex,
    ratedOnly,
    reload,
    dispatch,
  ]);

  const selectedQuiz = useMemo(
    () => ({
      ...quiz,
      ...details,
      students: page.rows,
      studentsCount: page.registered ?? quiz.studentsCount ?? page.total,
    }),
    [quiz, details, page],
  );
  const localDispatch = update => {
    const {selectedQuiz: changed, ...rest} = update;
    setLocalState(value => ({...value, ...rest}));
    if (!changed) return;
    const next = {...changed};
    delete next.students;
    setDetails(next);
    if (changed.students !== rows.current) setReload(value => value + 1);
    const summary = {...changed};
    resourceFields.forEach(field => delete summary[field]);
    summary.studentsCount = page.registered ?? quiz.studentsCount ?? page.total;
    dispatch({selectedQuiz: summary, needUpdate: true});
  };
  const download = async () => {
    setExporting(true);
    setExportError(false);
    try {
      const result = await generalRequest(
        routes.getParticipants + quiz.generalMode + '/' + quiz.id,
        'get',
        undefined,
        'students',
        props.token,
      );
      if (result === null) {
        setExportError(true);
        return;
      }
      const fields =
        quiz.mode === 'tashrihi'
          ? quiz.isQRNeeded
            ? columnsForQRTashtihi
            : columnsForTashtihi
          : columns;
      const escape = value => {
        let text = String(value ?? '');
        if (/^[=+@\-\t\r]/.test(text)) text = "'" + text;
        return '"' + text.replace(/"/g, '""') + '"';
      };
      const text = [
        fields.map(field => escape(field.name)).join(','),
        ...result.map(row =>
          fields.map(field => escape(field.selector(row))).join(','),
        ),
      ].join('\r\n');
      const url = URL.createObjectURL(
        new window.Blob(['\uFEFF' + text], {type: 'text/csv;charset=utf-8'}),
      );
      const link = document.createElement('a');
      link.href = url;
      link.download = 'participants.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch (failure) {
      setExportError(true);
    } finally {
      setExporting(false);
    }
  };
  const Content = props.component;
  return (
    <MyView>
      {loading && <SimpleText text={'در حال دریافت شرکت‌کنندگان...'} />}
      {error && (
        <CommonButton
          title={'تلاش دوباره'}
          onPress={() => setReload(value => value + 1)}
        />
      )}

      {exportError && (
        <SimpleText text={'دریافت خروجی ناموفق بود. دوباره تلاش کنید.'} />
      )}
      <quizContext.Provider value={{...state, ...localState, selectedQuiz}}>
        <dispatchQuizContext.Provider value={localDispatch}>
          <Content
            {...props}
            paged={true}
            onRateFilter={value => {
              setRatedOnly(value);
              setPageIndex(1);
            }}
          />
        </dispatchQuizContext.Provider>
      </quizContext.Provider>
      <Pagination
        perPage={pageSize}
        totalCount={page.total}
        pageIndex={pageIndex}
        setPageIndex={setPageIndex}
      />
      <CommonButton
        title={
          exporting ? 'در حال دریافت خروجی...' : 'دریافت خروجی همه شرکت‌کنندگان'
        }
        onPress={() => {
          if (!exporting) download();
        }}
      />
    </MyView>
  );
}
export default PagedParticipants;
