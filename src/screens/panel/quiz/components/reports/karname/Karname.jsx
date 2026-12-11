import React, {useState, useRef} from 'react';
import {
  CommonButton,
  SimpleText,
  BigBoldBlueTextInline,
  CommonWebBox,
  EqualTwoTextInputs,
  PhoneView,
  MyView,
  MyViewWithRef,
} from '@/styles';
import CommonDataTable from '../../../../../../styles/common/CommonDataTable.jsx';
import {quizContext, dispatchQuizContext} from '../../Context.jsx';
import {fetchStudentAnswerSheet, getKarname} from '../../utility';
import {
  lessonCols,
  lessonColsCustomQuiz,
  lessonColsTashrihi,
  subjectCols,
  subjectColsCustomQuiz,
  subjectColsTashrihi,
} from './lessonTableStructure';
import {
  lessonRankingCols,
  subjectRankingCols,
  totalRankCols,
} from './lessonRankingTableStructure';
import generalStatTableStructure from './generalStatTableStructure';
import commonTranslator from '../../../../../../translator/common.js';
import {jsPDF} from 'jspdf';
import {toPng} from 'html-to-image';
import {
  VictoryLine,
  VictoryTheme,
  VictoryChart,
  VictoryAxis,
  VictoryLegend,
} from 'victory-native';
import AnswerSheet from '../../answerSheet/AnswerSheet.jsx';
import StudentCard from '../../../../../../components/web/StudentCard.jsx';
import CopyBox from '@/components/CopyBox.jsx';
import {BASE_SITE_NAME} from '../../../../../../api/utility.js';
import {getDevice, showError} from '../../../../../../services/utility';
import {getMyAnswerSheet} from '../../../../../studentPanel/myQuizzes/irysc/components/utility';
import {styleCard100Percent} from '../../../../package/card/style';
function Karname(props) {
  const useGlobalState = () => [
    React.useContext(quizContext),
    React.useContext(dispatchQuizContext),
  ];
  const [state, dispatch] = useGlobalState();
  const quizId = props.quizId || state.selectedQuiz?.id;
  const quizMode =
    props.generalQuizMode || props.quizMode || state.selectedQuiz?.generalMode;
  const studentId = props.studentId || state.selectedStudentId;
  const selectedQuiz =
    state.selectedQuiz?.id === quizId
      ? state.selectedQuiz
      : {id: quizId, generalMode: quizMode};
  const resourceKey = [
    quizMode,
    quizId,
    studentId,
    props.token,
    state.selectedQuiz?.reportEpoch,
  ].join(':');
  const [reportData, setReportData] = useState();
  const karname =
    reportData?.key === resourceKey ? reportData.value : undefined;
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState(false);
  const [reload, setReload] = useState(0);
  const [showAnswerKey, setShowAnswerKey] = useState();
  const [answerData, setAnswerData] = useState();
  const answerSheet =
    answerData?.key === resourceKey ? answerData.value : undefined;
  const showAnswerSheet = showAnswerKey === resourceKey;
  const [answerLoading, setAnswerLoading] = useState(false);
  const [answerError, setAnswerError] = useState(false);
  const [answerRetry, setAnswerRetry] = useState(0);
  const [printRequested, setPrintRequested] = useState(false);
  const canLoadAnswers = props.user !== null && props.user !== undefined;
  const studentAccess = props.user?.accesses?.includes('student');
  const activeKey = useRef(resourceKey);
  activeKey.current = resourceKey;
  React.useEffect(() => {
    if (!quizId || !quizMode || !studentId) return;
    let active = true;
    setReportLoading(true);
    setPrintRequested(false);
    setReportError(false);
    getKarname(props.token, studentId, quizId, quizMode)
      .then(result => {
        if (!active) return;
        setReportLoading(false);
        if (result == null) setReportError(true);
        else setReportData({key: resourceKey, value: result});
      })
      .catch(() => {
        if (active) {
          setReportLoading(false);
          setReportError(true);
        }
      });
    return () => {
      active = false;
    };
  }, [quizId, quizMode, studentId, props.token, resourceKey, reload]);
  React.useEffect(() => {
    if (!showAnswerSheet || !canLoadAnswers || answerSheet !== undefined)
      return;
    let active = true;
    setAnswerLoading(true);
    setAnswerError(false);
    const request = studentAccess
      ? getMyAnswerSheet(quizId, quizMode, props.token)
      : fetchStudentAnswerSheet(quizId, quizMode, studentId, props.token);
    request
      .then(result => {
        if (!active) return;
        setAnswerLoading(false);
        if (result == null) {
          setAnswerError(true);
          setPrintRequested(false);
        } else setAnswerData({key: resourceKey, value: result});
      })
      .catch(() => {
        if (active) {
          setAnswerLoading(false);
          setAnswerError(true);
          setPrintRequested(false);
        }
      });
    return () => {
      active = false;
    };
  }, [
    showAnswerSheet,
    canLoadAnswers,
    quizId,
    quizMode,
    studentId,
    props.token,
    resourceKey,
    answerRetry,
    answerSheet,
    studentAccess,
  ]);
  const ref = useRef();
  const ref2 = useRef();
  const ref3 = useRef();
  const [pdf, setPdf] = useState(new jsPDF('p', 'pt', 'a4'));
  const callToPng = async (filled, counter, currentRef) => {
    await toPng(currentRef, {
      cacheBust: true,
    })
      .then(async dataUrl => {
        const imgProps = pdf.getImageProperties(dataUrl);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        let y = 0;
        if (filled + pdfHeight + 50 > 822) {
          pdf.addPage();
          filled = 0;
          y = 0;
        } else {
          y = filled + 50;
        }
        pdf.addImage(dataUrl, 'PNG', 0, y, pdfWidth, pdfHeight);
        if (counter === 0) callToPng(filled + pdfHeight, 1, ref2.current);
        else if (counter === 1) callToPng(filled + pdfHeight, 2, ref3.current);
        else if (counter === 2) {
          await pdf.save('download.pdf');
          props.setLoading(false);
          setPdf(undefined);
        }
      })
      .catch(err => {
        console.log(err);
        showError(commonTranslator.err);
        props.setLoading(false);
      });
  };
  const print = () => {
    if (pdf === undefined) return;
    if (canLoadAnswers && (answerSheet === undefined || !showAnswerSheet)) {
      setPrintRequested(true);
      setShowAnswerKey(resourceKey);
      return;
    }
    props.setLoading(true);
    if (
      ref.current === null ||
      ref.current === undefined ||
      ref2.current === null ||
      ref2.current === undefined ||
      ref3.current === null ||
      ref3.current === undefined
    ) {
      props.setLoading(false);
      showError('عملیات موردنظر با خطا رو به رو شده است.');
      return;
    }
    callToPng(0, 0, ref.current);
  };
  const printCurrent = useRef(print);
  printCurrent.current = print;
  React.useEffect(() => {
    if (!printRequested || answerSheet === undefined) return;
    setPrintRequested(false);
    const key = resourceKey;
    requestAnimationFrame(() => {
      if (activeKey.current === key) printCurrent.current();
    });
  }, [printRequested, answerSheet, resourceKey]);
  const [conditionalRowStyles, setConditionalRowStyles] = useState();
  React.useEffect(() => {
    if (karname === undefined || karname.conditions === undefined) return;
    const conditions = karname.conditions.map(elem => {
      return {
        when: row => row.taraz <= elem.max && row.taraz >= elem.min,
        style: {
          backgroundColor: elem.color,
        },
      };
    });
    setConditionalRowStyles(conditions);
  }, [karname]);
  const isInPhone = getDevice().indexOf('WebPort') !== -1;
  return (
    <MyView>
      {reportLoading && <SimpleText text={'در حال دریافت کارنامه...'} />}
      {reportError && (
        <CommonButton
          title={'تلاش دوباره برای دریافت کارنامه'}
          onPress={() => setReload(value => value + 1)}
        />
      )}
      <CommonWebBox
        header={
          karname !== undefined
            ? 'کارنامه آزمون ' + karname.quizName
            : 'کارنامه آزمون '
        }
        backBtn={true}
        onBackClick={() =>
          props.onBackClick !== undefined
            ? props.onBackClick()
            : props.setMode('ranking')
        }>
        <EqualTwoTextInputs>
          {karname !== undefined && props.generalQuizMode === undefined && (
            <StudentCard width={200} std={karname} />
          )}
          {karname !== undefined && !isInPhone && (
            <PhoneView style={{alignItems: 'end'}}>
              {pdf !== undefined && props.generalQuizMode === undefined && (
                <CommonButton
                  theme={'dark'}
                  onPress={() => print()}
                  title={commonTranslator.print}
                />
              )}
              {studentId !== undefined &&
                selectedQuiz.generalMode !== 'open' &&
                selectedQuiz.generalMode !== 'school' &&
                selectedQuiz.generalMode !== 'content' &&
                props.generalQuizMode === undefined && (
                  <CopyBox
                    title={commonTranslator.copyLink}
                    url={
                      BASE_SITE_NAME +
                      'result/' +
                      selectedQuiz.generalMode +
                      '/' +
                      selectedQuiz.id +
                      '/' +
                      studentId
                    }
                  />
                )}
            </PhoneView>
          )}
        </EqualTwoTextInputs>
      </CommonWebBox>

      <MyViewWithRef ref={ref}>
        <PhoneView>
          <CommonWebBox
            width={isInPhone ? '100%' : '50%'}
            style={{
              paddingLeft: 5,
              paddingTop: 10,
              paddingBottom: 10,
              paddingRight: 5,
              ...styleCard100Percent,
            }}>
            <EqualTwoTextInputs>
              <BigBoldBlueTextInline
                style={{
                  alignSelf: 'center',
                }}
                text={'جدول شماره 1 - نتایج دروس'}
              />
              {/* <SimpleFontIcon
                kind={'normal'}
                onPress={() => setShowLessonChart(!showLessonChart)}
                icon={showLessonChart ? faAngleUp : faAngleDown}
               /> */}
            </EqualTwoTextInputs>
            {karname !== undefined && (
              <MyView>
                {karname !== undefined && (
                  <CommonDataTable
                    columns={
                      props.generalQuizMode === undefined
                        ? selectedQuiz.mode === 'tashrihi'
                          ? lessonColsTashrihi
                          : lessonCols
                        : lessonColsCustomQuiz
                    }
                    data={karname.lessons}
                    show_row_no={false}
                    pagination={false}
                    groupOps={[]}
                    excel={false}
                    conditionalRowStyles={conditionalRowStyles}
                  />
                )}
              </MyView>
            )}
          </CommonWebBox>
          {props.generalQuizMode === undefined && (
            <CommonWebBox
              width={isInPhone ? '100%' : '45%'}
              style={{
                paddingLeft: 5,
                paddingTop: 10,
                paddingBottom: 10,
                paddingRight: 5,
                ...styleCard100Percent,
              }}>
              <EqualTwoTextInputs>
                <BigBoldBlueTextInline
                  style={{
                    alignSelf: 'center',
                  }}
                  text={'جدول شماره 2 - نتایج آماری دروس'}
                />
              </EqualTwoTextInputs>
              <MyView>
                {karname !== undefined && (
                  <CommonDataTable
                    columns={generalStatTableStructure}
                    data={karname.lessons}
                    show_row_no={false}
                    pagination={false}
                    excel={false}
                    groupOps={[]}
                  />
                )}
              </MyView>
            </CommonWebBox>
          )}

          <CommonWebBox
            width={isInPhone ? '100%' : '55%'}
            style={{
              paddingLeft: 5,
              paddingTop: 10,
              paddingBottom: 10,
              paddingRight: 5,
              ...styleCard100Percent,
            }}>
            <EqualTwoTextInputs>
              <BigBoldBlueTextInline
                style={{
                  alignSelf: 'center',
                }}
                text={
                  props.generalQuizMode === undefined
                    ? 'جدول شماره 3 - نتایج حیطه\u200cها'
                    : 'جدول شماره 2 - نتایج حیطه\u200cها'
                }
              />
              {/* <SimpleFontIcon
                kind={'normal'}
                onPress={() => setShowSubjectChart(!showSubjectChart)}
                icon={showSubjectChart ? faAngleUp : faAngleDown}
               /> */}
            </EqualTwoTextInputs>
            <MyView>
              {karname !== undefined && (
                <CommonDataTable
                  columns={
                    props.generalQuizMode === undefined
                      ? selectedQuiz.mode === 'tashrihi'
                        ? subjectColsTashrihi
                        : subjectCols
                      : subjectColsCustomQuiz
                  }
                  show_row_no={false}
                  pagination={false}
                  groupOps={[]}
                  data={karname.subjects}
                  excel={false}
                  conditionalRowStyles={conditionalRowStyles}
                />
              )}
            </MyView>
          </CommonWebBox>

          {props.generalQuizMode === undefined && (
            <CommonWebBox
              width={isInPhone ? '100%' : '45%'}
              style={{
                paddingLeft: 5,
                paddingTop: 10,
                paddingBottom: 10,
                paddingRight: 5,
                ...styleCard100Percent,
              }}>
              <EqualTwoTextInputs>
                <BigBoldBlueTextInline
                  style={{
                    alignSelf: 'center',
                  }}
                  text={'جدول شماره 4 - نتایج آماری حیطه\u200cها'}
                />
              </EqualTwoTextInputs>
              <MyView>
                {karname !== undefined && (
                  <CommonDataTable
                    columns={generalStatTableStructure}
                    show_row_no={false}
                    pagination={false}
                    excel={false}
                    groupOps={[]}
                    data={karname.subjects}
                  />
                )}
              </MyView>
            </CommonWebBox>
          )}

          {props.generalQuizMode === undefined && !isInPhone && 1 === 2 && (
            <CommonWebBox
              width={'50%'}
              style={{
                paddingLeft: 5,
                paddingTop: 10,
                paddingBottom: 10,
                paddingRight: 5,
                ...styleCard100Percent,
              }}>
              <EqualTwoTextInputs>
                <BigBoldBlueTextInline
                  style={{
                    alignSelf: 'center',
                  }}
                  text={'جدول شماره 5 - نتایج رتبه بندی دروس'}
                />
              </EqualTwoTextInputs>
              <MyView
                style={{
                  gap: 20,
                }}>
                {karname !== undefined && (
                  <CommonDataTable
                    columns={lessonRankingCols}
                    show_row_no={false}
                    pagination={false}
                    excel={false}
                    groupOps={[]}
                    data={karname.lessons}
                  />
                )}
                <EqualTwoTextInputs>
                  <BigBoldBlueTextInline
                    style={{
                      alignSelf: 'center',
                    }}
                    text={'جدول شماره 7 - نتایج کلی'}
                  />
                </EqualTwoTextInputs>
                {karname !== undefined && (
                  <CommonDataTable
                    columns={totalRankCols}
                    data={[karname.rank]}
                    show_row_no={false}
                    pagination={false}
                    excel={false}
                    groupOps={[]}
                  />
                )}
              </MyView>
            </CommonWebBox>
          )}

          {props.generalQuizMode === undefined && isInPhone && 1 === 2 && (
            <CommonWebBox
              width={'100%'}
              style={{
                paddingLeft: 5,
                paddingTop: 10,
                paddingBottom: 10,
                paddingRight: 5,
                ...styleCard100Percent,
              }}>
              <EqualTwoTextInputs>
                <BigBoldBlueTextInline
                  style={{
                    alignSelf: 'center',
                  }}
                  text={'جدول شماره 5 - نتایج رتبه بندی دروس'}
                />
              </EqualTwoTextInputs>
              <MyView
                style={{
                  gap: 20,
                }}>
                {karname !== undefined && (
                  <CommonDataTable
                    columns={lessonRankingCols}
                    show_row_no={false}
                    pagination={false}
                    excel={false}
                    groupOps={[]}
                    data={karname.lessons}
                  />
                )}
              </MyView>
            </CommonWebBox>
          )}

          {props.generalQuizMode === undefined && 1 === 2 && (
            <CommonWebBox
              width={isInPhone ? '100%' : '50%'}
              style={{
                paddingLeft: 5,
                paddingTop: 10,
                paddingBottom: 10,
                paddingRight: 5,
                ...styleCard100Percent,
              }}>
              <EqualTwoTextInputs>
                <BigBoldBlueTextInline
                  style={{
                    alignSelf: 'center',
                  }}
                  text={'جدول شماره 6 - نتایج رتبه بندی حیطه\u200cها'}
                />
              </EqualTwoTextInputs>
              <MyView>
                {karname !== undefined && (
                  <CommonDataTable
                    columns={subjectRankingCols}
                    data={karname.subjects}
                    show_row_no={false}
                    pagination={false}
                    excel={false}
                    groupOps={[]}
                  />
                )}
              </MyView>
            </CommonWebBox>
          )}
          {props.generalQuizMode === undefined && isInPhone && 1 === 2 && (
            <CommonWebBox
              width={'50%'}
              style={{
                paddingLeft: 5,
                paddingTop: 10,
                paddingBottom: 10,
                paddingRight: 5,
                ...styleCard100Percent,
              }}>
              <MyView
                style={{
                  gap: 20,
                }}>
                <EqualTwoTextInputs>
                  <BigBoldBlueTextInline
                    style={{
                      alignSelf: 'center',
                    }}
                    text={'جدول شماره 7 - نتایج کلی'}
                  />
                </EqualTwoTextInputs>
                {karname !== undefined && (
                  <CommonDataTable
                    columns={totalRankCols}
                    data={[karname.rank]}
                    show_row_no={false}
                    pagination={false}
                    excel={false}
                    groupOps={[]}
                  />
                )}
              </MyView>
            </CommonWebBox>
          )}
        </PhoneView>
      </MyViewWithRef>

      {props.generalQuizMode === undefined &&
        !isInPhone &&
        (studentId === undefined || selectedQuiz.generalMode !== 'content') && (
          <MyViewWithRef
            style={{
              justifyContent: 'center',
            }}
            ref={ref2}>
            <CommonWebBox width={'100%'}>
              <MyView>
                {karname !== undefined && (
                  <VictoryChart
                    padding={{
                      top: 150,
                      left: 100,
                      bottom: 50,
                      right: 80,
                    }}
                    height={500}
                    theme={VictoryTheme.material}>
                    <VictoryLegend
                      x={125}
                      y={20}
                      title=""
                      orientation="horizontal"
                      gutter={40}
                      style={{
                        data: {
                          fontSize: 20,
                          fontFamily: 'IRANSans',
                        },
                        labels: {
                          fontSize: 20,
                          fontFamily: 'IRANSans',
                          dx: 100,
                        },
                        border: {
                          stroke: 'black',
                        },
                        title: {
                          fontSize: 20,
                          fontFamily: 'IRANSans',
                        },
                      }}
                      data={[
                        {
                          name: 'درصد شما',
                          symbol: {
                            fill: '#c43a31',
                          },
                        },
                        {
                          name: 'میانگین',
                          symbol: {
                            fill: '#777777',
                          },
                        },
                      ]}
                    />

                    <VictoryLine
                      categories={{
                        x: karname.subjects.map(elem => {
                          return elem.name;
                        }),
                      }}
                      style={{
                        data: {
                          stroke: '#c43a31',
                          strokeWidth: ({data}) => 4,
                        },
                      }}
                      interpolation={'natural'}
                      domain={{
                        y: [-60, 120],
                      }}
                      data={[
                        0,
                        ...karname.subjects.map(elem => {
                          return elem.percent;
                        }),
                      ]}
                    />
                    <VictoryLine
                      categories={{
                        x: karname.subjects.map(elem => {
                          return elem.name;
                        }),
                      }}
                      interpolation={'natural'}
                      style={{
                        data: {
                          stroke: '#777777',
                          strokeWidth: ({data}) => 4,
                        },
                      }}
                      data={[
                        0,
                        ...karname.subjects.map(elem => {
                          return elem.avg;
                        }),
                      ]}
                    />
                    <VictoryAxis
                      style={{
                        tickLabels: {
                          fontFamily: 'IRANSans',
                          fontSize: 18,
                          dy: 10,
                          dx: 40,
                        },
                        axisLabel: {
                          fontFamily: 'IRANSans',
                          fontSize: 19,
                          dy: 10,
                          dx: 40,
                        },
                      }}
                    />
                    <VictoryAxis
                      dependentAxis
                      tickFormat={x => x}
                      style={{
                        tickLabels: {
                          fontFamily: 'IRANSans',
                          fontSize: 24,
                          dx: -30,
                        },
                        axisLabel: {
                          fontFamily: 'IRANSans',
                          fontSize: 24,
                          dx: -30,
                        },
                      }}
                    />
                  </VictoryChart>
                )}
              </MyView>
            </CommonWebBox>
          </MyViewWithRef>
        )}

      <MyViewWithRef ref={ref3}>
        {karname !== undefined && canLoadAnswers && (
          <CommonWebBox header={'پاسخ‌برگ'}>
            {
              <CommonButton
                title={showAnswerSheet ? 'بستن پاسخ‌برگ −' : 'نمایش پاسخ‌برگ +'}
                onPress={() =>
                  setShowAnswerKey(showAnswerSheet ? undefined : resourceKey)
                }
              />
            }
            {showAnswerSheet && answerLoading && (
              <SimpleText text={'در حال دریافت پاسخ‌برگ...'} />
            )}
            {showAnswerSheet && answerError && (
              <CommonButton
                title={'تلاش دوباره برای دریافت پاسخ‌برگ'}
                onPress={() => setAnswerRetry(value => value + 1)}
              />
            )}
            {showAnswerSheet && answerSheet !== undefined && (
              <quizContext.Provider
                value={{
                  ...state,
                  wanted_answer_sheet: answerSheet,
                  showAnswers: true,
                  showStdAnswers: true,
                  allowChangeAns: false,
                  allowChangeStdAns: false,
                }}>
                <AnswerSheet
                  dispatch={dispatch}
                  state={{
                    ...state,
                    wanted_answer_sheet: answerSheet,
                    showAnswers: true,
                    showStdAnswers: true,
                    allowChangeAns: false,
                    allowChangeStdAns: false,
                  }}
                  answer_sheet={answerSheet}
                  token={props.token}
                  setLoading={props.setLoading}
                />
              </quizContext.Provider>
            )}
          </CommonWebBox>
        )}
      </MyViewWithRef>
    </MyView>
  );
}
export default Karname;
