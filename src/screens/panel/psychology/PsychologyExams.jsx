import React, {useEffect, useState} from 'react';
import axios from 'axios';
import {BASE_URL, COMMON_HEADER_AUTH} from '@/api/utility';
import './PsychologyExams.css';
import ExamSymbol from '@/components/psychology/ExamSymbol';
import QuestionImage from '@/components/psychology/QuestionImage';
import PsychologyManage from './PsychologyManage';
import {CommonButton, CommonWebBox, PhoneView} from '@/styles/CommonComponents';
import JustBottomBorderTextInput from '@/styles/common/JustBottomBorderTextInput';
export default function PsychologyExams({token}) {
  const [exams, setExams] = useState([]);
  const [exam, setExam] = useState(null);
  const [query, setQuery] = useState('');
  const [answers, setAnswers] = useState({});
  const [age, setAge] = useState('');
  const [mode, setMode] = useState('browse');
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const request = async (path, data) => {
    const response = await axios({
      baseURL: BASE_URL,
      url: 'admin/psychology' + path,
      method: data ? 'post' : 'get',
      headers: COMMON_HEADER_AUTH(token),
      data,
    });
    if (response.data.status !== 'ok') throw new Error(response.data.msg);
    return response.data.data;
  };
  const run = async fn => {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(
        e.response?.data?.message ||
          e.message ||
          'دریافت اطلاعات انجام نشد. دوباره تلاش کنید.',
      );
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    let active = true;
    setBusy(true);
    request('')
      .then(data => {
        if (active) setExams(data);
      })
      .catch(() => {
        if (active) setError('دریافت آزمون‌ها انجام نشد.');
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps
  const open = id =>
    run(async () => {
      const data = await request('/' + id);
      setExam(data);
      setAnswers({});
      setAge('');
      setResult(null);
      setIndex(0);
      setMode('browse');
    });
  const syncExam = updated => {
    setExams(current =>
      current.map(item =>
        item.id === updated.id
          ? {
              ...item,
              ...updated,
            }
          : item,
      ),
    );
    setExam(current =>
      current && current.id === updated.id
        ? {
            ...current,
            ...updated,
          }
        : current,
    );
  };
  const question = q => (
    <fieldset key={q.id} className="psy-question">
      <legend>
        {q.section && <small>بخش {q.section} · </small>}
        {q.text || 'عبارتی را انتخاب کنید که به شما نزدیک‌تر است.'}
      </legend>
      {q.practice && <p>بخش تمرین؛ این پاسخ در امتیاز محاسبه نمی‌شود.</p>}
      {q.image && (
        <QuestionImage
          path={'admin/psychology/' + exam.id + '/questions/' + q.id + '/image'}
          token={token}
          alt={q.text}
        />
      )}
      {q.choices.map(c => (
        <label
          key={c.value}
          className={answers[q.id] === c.value ? 'chosen' : ''}>
          <input
            disabled={mode === 'browse' || busy}
            type="radio"
            name={'psy-' + q.id}
            checked={answers[q.id] === c.value}
            onChange={() => {
              setAnswers({
                ...answers,
                [q.id]: c.value,
              });
              setResult(null);
            }}
          />
          <span>{c.label}</span>
        </label>
      ))}
    </fieldset>
  );
  return (
    <main className="psy" dir="rtl" aria-busy={busy}>
      <CommonWebBox
        header={exam ? exam.title : 'آزمون‌های روان‌شناسی'}
        backBtn={!!exam}
        onBackClick={() => {
          setExam(null);
          setResult(null);
          setError('');
          run(async () => {
            const fresh = await request('');
            setExams(current =>
              fresh.map(item => ({
                ...current.find(previous => previous.id === item.id),
                ...item,
              })),
            );
          });
        }}>
        {busy && <p role="status">در حال دریافت اطلاعات…</p>}
        {error && (
          <p role="alert" className="psy-error">
            {error}
          </p>
        )}
        {!exam ? (
          <>
            <PhoneView
              style={{
                gap: 15,
              }}>
              <JustBottomBorderTextInput
                placeholder="نام آزمون"
                subText="نام آزمون"
                value={query}
                onChangeText={setQuery}
              />
            </PhoneView>
            {!busy && exams.length === 0 && (
              <p>
                هنوز آزمونی وارد نشده است. ابتدا واردسازی محتوای آزمون‌ها را
                انجام دهید.
              </p>
            )}
            <div className="psy-grid">
              {exams
                .filter(
                  e =>
                    e.title.includes(query) ||
                    e.id.toLowerCase().includes(query.toLowerCase()),
                )
                .map(e => (
                  <article key={e.id}>
                    <img
                      className="psy-exam-cover"
                      src={
                        e.coverUploaded
                          ? BASE_URL +
                            'psychology/public/media/' +
                            e.id +
                            '/cover?v=' +
                            (e.mediaVersion || 0)
                          : '/assets/psychology/' + e.id + '.jpg'
                      }
                      alt={e.title}
                      loading="lazy"
                      decoding="async"
                    />
                    <ExamSymbol id={e.id} />
                    <h2>{e.title}</h2>
                    <p>
                      {e.questionCount.toLocaleString('fa-IR')} سؤال ·{' '}
                      {e.price === 0
                        ? 'رایگان'
                        : e.price.toLocaleString('fa-IR') + ' تومان'}{' '}
                      · {e.visibility ? 'نمایان' : 'پنهان'}
                    </p>
                    <p>
                      {(e.participantCount ?? 0).toLocaleString('fa-IR')}{' '}
                      شرکت‌کننده
                    </p>

                    <CommonButton
                      disabled={busy}
                      onPress={() => open(e.id)}
                      title="مشاهده آزمون ←"
                    />
                  </article>
                ))}
            </div>
          </>
        ) : (
          <section>
            <PsychologyManage
              key={exam.id}
              id={exam.id}
              token={token}
              onSaved={syncExam}>
              <p>
                {exam.questionCount.toLocaleString('fa-IR')} سؤال · پاسخ‌های
                پیش‌نمایش ذخیره نمی‌شوند
              </p>
              {exam.issues.map((issue, i) => (
                <p className="psy-notice" key={i}>
                  {issue}
                </p>
              ))}
              {exam.ageRange && (
                <label>
                  سن شرکت‌کننده (سال کامل)
                  <input
                    type="number"
                    min={exam.ageRange.min}
                    max={exam.ageRange.max}
                    step="1"
                    value={age}
                    onChange={event => {
                      setAge(event.target.value);
                      setResult(null);
                    }}
                  />
                  <small>
                    از {exam.ageRange.min} تا {exam.ageRange.max} سال
                  </small>
                </label>
              )}
              <div className="psy-actions">
                <CommonButton
                  onPress={() => setMode('browse')}
                  title="مرور سؤال‌ها"
                  theme="transparent"
                />
                <CommonButton
                  disabled={busy}
                  onPress={() => {
                    setMode('preview');
                    setResult(null);
                  }}
                  title="شروع پیش‌نمایش"
                  theme="dark"
                />
              </div>
              {result ? (
                <div className="psy-result" role="status">
                  <h2>نتیجه پیش‌نمایش {result.type || ''}</h2>
                  {result.total !== undefined && (
                    <p>امتیاز کل: {result.total.toLocaleString('fa-IR')}</p>
                  )}
                  <p>{result.interpretation}</p>
                  {result.notes?.map((note, i) => (
                    <p key={i}>{note}</p>
                  ))}
                  <dl>
                    {Object.entries(result.dimensions).map(([key, value]) => (
                      <div key={key}>
                        <dt>{key}</dt>
                        <dd>{value.toLocaleString('fa-IR')}</dd>
                      </div>
                    ))}
                  </dl>
                  {result.education && (
                    <>
                      <h3>الگوی زمینه‌های تحصیلی</h3>
                      <dl>
                        {Object.entries(result.education).map(
                          ([key, value]) => (
                            <div key={key}>
                              <dt>{key}</dt>
                              <dd>
                                {value.toLocaleString('fa-IR', {
                                  maximumFractionDigits: 2,
                                })}
                              </dd>
                            </div>
                          ),
                        )}
                      </dl>
                    </>
                  )}
                  {result.flags?.responseValidity && (
                    <p className="psy-notice">
                      الگوی پاسخ‌ها نیازمند بررسی اعتبار است؛ نتیجه را با احتیاط
                      مرور کنید.
                    </p>
                  )}
                  <p>
                    این نتیجه برای شناخت الگوهای پاسخ است و جایگزین ارزیابی
                    تخصصی نیست.
                  </p>
                  <CommonButton
                    onPress={() => {
                      setResult(null);
                      setMode('review');
                    }}
                    title="بازبینی پاسخ‌ها"
                    theme="transparent"
                  />
                </div>
              ) : (
                <>
                  {mode === 'preview' ? (
                    <>
                      <p>
                        سؤال {(index + 1).toLocaleString('fa-IR')} از{' '}
                        {exam.questionCount.toLocaleString('fa-IR')} ·{' '}
                        {Object.keys(answers).length.toLocaleString('fa-IR')}{' '}
                        پاسخ
                      </p>
                      <progress
                        aria-label="پیشرفت پاسخ‌ها"
                        max={exam.questionCount}
                        value={Object.keys(answers).length}
                      />
                      {question(exam.questions[index])}
                      <div className="psy-actions">
                        <CommonButton
                          disabled={index === 0}
                          onPress={() => setIndex(index - 1)}
                          title="قبلی"
                          theme="transparent"
                        />
                        <CommonButton
                          disabled={index === exam.questions.length - 1}
                          onPress={() => setIndex(index + 1)}
                          title="بعدی"
                          theme="transparent"
                        />
                        <CommonButton
                          onPress={() => setMode('review')}
                          title="بازبینی همه پاسخ‌ها"
                          theme="transparent"
                        />
                      </div>
                    </>
                  ) : (
                    exam.questions.map(question)
                  )}
                  {(mode === 'preview' || mode === 'review') && (
                    <CommonButton
                      disabled={
                        busy ||
                        Object.keys(answers).length !== exam.questionCount ||
                        (exam.ageRange &&
                          (age === '' ||
                            !Number.isInteger(Number(age)) ||
                            Number(age) < exam.ageRange.min ||
                            Number(age) > exam.ageRange.max))
                      }
                      onPress={() =>
                        run(async () =>
                          setResult(
                            await request('/' + exam.id + '/preview', {
                              answers,
                              ...(exam.ageRange ? {age: Number(age)} : {}),
                            }),
                          ),
                        )
                      }
                      title="مشاهده نتیجه"
                    />
                  )}
                </>
              )}
            </PsychologyManage>
          </section>
        )}
      </CommonWebBox>
    </main>
  );
}
