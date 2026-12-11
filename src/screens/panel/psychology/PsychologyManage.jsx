import React, {useEffect, useState} from 'react';
import axios from 'axios';
import {BASE_URL, COMMON_HEADER_AUTH} from '@/api/utility';
import {CKEditor} from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import PsychologyParticipants from './PsychologyParticipants';
import {CommonButton, SimpleText} from '@/styles/CommonComponents';
import {showSuccess} from '@/services/utility';
import JustBottomBorderTextInput from '@/styles/common/JustBottomBorderTextInput';
export default function PsychologyManage({id, token, onSaved, children}) {
  const [mediaVersion, setMediaVersion] = useState(0),
    [data, setData] = useState(null),
    [tab, setTab] = useState('settings'),
    [error, setError] = useState(''),
    [saved, setSaved] = useState(''),
    [busy, setBusy] = useState(false);
  const call = async (path, method = 'get', body) => {
    const r = await axios({
      baseURL: BASE_URL,
      url: 'admin/psychology/' + id + path,
      method,
      headers: COMMON_HEADER_AUTH(token),
      data: body,
    });
    if (r.data.status !== 'ok') throw new Error(r.data.msg);
    return r.data.data;
  };
  const run = async fn => {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    let live = true;
    call('/settings')
      .then(d => {
        if (live) setData(d);
      })
      .catch(e => {
        if (live) setError(e.message);
      });
    return () => {
      live = false;
    };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const change = (key, value) => {
    setData(current => ({
      ...current,
      [key]: value,
    }));
    setSaved('');
  };
  const success = message => {
    setSaved(message);
    showSuccess(message);
  };
  const saveSettings = () =>
    run(async () => {
      const updated = await call('/settings', 'put', {
        ...data,
        faq: (data.faq || []).map((question, priority) => ({
          ...question,
          priority,
        })),
      });
      setData(updated);
      onSaved?.({
        ...updated,
        id,
      });
      success('تغییرات آزمون با موفقیت ذخیره شد.');
    });
  if (!data) return <p role="status">در حال دریافت تنظیمات… {error}</p>;
  const fields = [
    ['slug', 'نشانی صفحه'],
    ['digest', 'خلاصه معرفی'],
    ['seoTitle', 'عنوان سئو'],
    ['metaDescription', 'توضیح متا'],
    ['coverAlt', 'متن جایگزین کاور'],
    ['bannerAlt', 'متن جایگزین بنر'],
  ];
  return (
    <section className="psy-manage">
      <div className="psy-actions">
        <CommonButton
          onPress={() => setTab('settings')}
          title="قیمت و محتوای صفحه"
          theme={tab === 'settings' ? 'dark' : 'transparent'}
        />
        <CommonButton
          onPress={() => setTab('reports')}
          title="شرکت‌کنندگان"
          theme={tab === 'reports' ? 'dark' : 'transparent'}
        />
        <CommonButton
          title="پرسش‌های متداول"
          onPress={() => setTab('faq')}
          theme={tab === 'faq' ? 'dark' : 'transparent'}
        />
        <CommonButton
          title="مدیریت سؤال‌ها"
          onPress={() => setTab('questions')}
          theme={tab === 'questions' ? 'dark' : 'transparent'}
        />
      </div>
      {error && (
        <p role="alert" className="psy-error">
          {error}
        </p>
      )}
      {saved && <p role="status">{saved}</p>}
      {tab === 'reports' ? (
        <PsychologyParticipants key={id} id={id} token={token} embedded />
      ) : tab === 'questions' ? (
        children
      ) : (
        <div className="psy-settings-fields">
          {tab === 'faq' ? (
            <>
              <h3>پرسش‌های متداول</h3>
              {(data.faq || []).map((q, i) => (
                <fieldset key={i}>
                  <JustBottomBorderTextInput
                    value={q.question}
                    onChangeText={value =>
                      change(
                        'faq',
                        data.faq.map((v, j) =>
                          i === j
                            ? {
                                ...v,
                                question: value,
                              }
                            : v,
                        ),
                      )
                    }
                    placeholder="پرسش"
                    subText="پرسش"
                    parentStyle={{
                      width: '100%',
                      maxWidth: 620,
                    }}
                  />
                  <JustBottomBorderTextInput
                    value={q.answer}
                    onChangeText={value =>
                      change(
                        'faq',
                        data.faq.map((v, j) =>
                          i === j
                            ? {
                                ...v,
                                answer: value,
                              }
                            : v,
                        ),
                      )
                    }
                    placeholder="پاسخ"
                    subText="پاسخ"
                    parentStyle={{
                      width: '100%',
                      maxWidth: 620,
                    }}
                    multiline
                  />
                  <CommonButton
                    onPress={() =>
                      change(
                        'faq',
                        data.faq.filter((v, j) => j !== i),
                      )
                    }
                    title="حذف"
                    theme="orangeRed"
                  />
                  <CommonButton
                    disabled={!i}
                    onPress={() => {
                      const f = [...data.faq];
                      [f[i - 1], f[i]] = [f[i], f[i - 1]];
                      change('faq', f);
                    }}
                    title="بالاتر"
                    theme="transparent"
                  />
                </fieldset>
              ))}
              <CommonButton
                onPress={() =>
                  change('faq', [
                    ...(data.faq || []),
                    {
                      question: '',
                      answer: '',
                    },
                  ])
                }
                title="افزودن پرسش"
                theme="dark"
              />
            </>
          ) : (
            <>
              <JustBottomBorderTextInput
                value={data.price}
                onChangeText={value => change('price', Number(value))}
                placeholder="قیمت (تومان)"
                subText="قیمت (تومان)"
                parentStyle={{
                  width: '100%',
                  maxWidth: 620,
                }}
                justNum
              />
              <label>
                <input
                  type="checkbox"
                  checked={data.visibility}
                  onChange={e => change('visibility', e.target.checked)}
                />{' '}
                نمایش عمومی و نمایه‌سازی
              </label>
              {fields.map(([key, label]) => (
                <JustBottomBorderTextInput
                  key={key}
                  placeholder={label}
                  subText={label}
                  parentStyle={{
                    width: '100%',
                    maxWidth: 620,
                  }}
                  style={{
                    maxWidth: '100%',
                  }}
                  multiline={key === 'digest' || key === 'metaDescription'}
                  value={data[key] || ''}
                  onChangeText={value => change(key, value)}
                />
              ))}
              <SimpleText text="معرفی آزمون" />

              <CKEditor
                editor={ClassicEditor}
                data={data.introduction || ''}
                onChange={(e, editor) =>
                  change('introduction', editor.getData())
                }
              />
              <h3>تصاویر تبلیغاتی</h3>
              {['cover', 'banner'].map(kind => (
                <div key={kind}>
                  <p>{kind === 'cover' ? 'کاور' : 'بنر'}</p>
                  <img
                    style={{
                      width: 240,
                      maxWidth: '100%',
                      borderRadius: 16,
                    }}
                    src={
                      data[kind + 'Uploaded']
                        ? BASE_URL +
                          'psychology/public/media/' +
                          id +
                          '/' +
                          kind +
                          '?v=' +
                          mediaVersion
                        : '/assets/psychology/' + id + '.jpg'
                    }
                    alt={data[kind + 'Alt'] || data.title}
                  />
                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    onChange={e => {
                      const file = e.target.files[0];
                      if (!file) return;
                      run(async () => {
                        const form = new FormData();
                        form.append('file', file);
                        const response = await axios.post(
                          BASE_URL +
                            'admin/psychology/' +
                            id +
                            '/media/' +
                            kind,
                          form,
                          {
                            headers: {
                              Authorization: 'Bearer ' + token,
                            },
                          },
                        );
                        if (response.data.status !== 'ok')
                          throw new Error(
                            response.data.msg || 'ذخیره تصویر انجام نشد.',
                          );
                        setData(current => ({
                          ...current,
                          [kind + 'Uploaded']: true,
                        }));
                        setMediaVersion(v => v + 1);
                        onSaved?.({
                          id,
                          [kind + 'Uploaded']: true,
                          mediaVersion: Date.now(),
                        });
                        success('تصویر با موفقیت ذخیره شد.');
                      });
                    }}
                  />
                  <CommonButton
                    onPress={() =>
                      run(async () => {
                        await call('/media/' + kind, 'delete');
                        setData(current => ({
                          ...current,
                          [kind + 'Uploaded']: false,
                        }));
                        setMediaVersion(v => v + 1);
                        onSaved?.({
                          id,
                          [kind + 'Uploaded']: false,
                          mediaVersion: Date.now(),
                        });
                        success('تصویر با موفقیت حذف شد.');
                      })
                    }
                    title="حذف تصویر سفارشی"
                    theme="orangeRed"
                  />
                </div>
              ))}
            </>
          )}
          <CommonButton
            disabled={busy}
            onPress={saveSettings}
            title={tab === 'faq' ? 'ذخیره پرسش‌های متداول' : 'ذخیره تنظیمات'}
            theme="yellow"
          />
        </div>
      )}
    </section>
  );
}
