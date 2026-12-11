import React, {useEffect, useState} from 'react';
import axios from 'axios';
import {BASE_URL, COMMON_HEADER_AUTH} from '@/api/utility';
import {
  CommonWebBox,
  CommonButton,
  PhoneView,
  SimpleText,
} from '@/styles/CommonComponents';
import JustBottomBorderDatePicker from '@/styles/common/JustBottomBorderDatePicker';
import JustBottomBorderSelect from '@/styles/common/JustBottomBorderSelect';
import JustBottomBorderTextInput from '@/styles/common/JustBottomBorderTextInput';
import CommonDataTable from '@/styles/common/CommonDataTable';
import Pagination from '@/components/web/pagination/Pagination';
import {LargePopUp} from '@/styles/common/PopUp';
import {simpleConvertTimestamp} from '@/services/utility';
const statuses = [
  {id: '', item: 'همه وضعیت‌ها'},
  {id: 'pending', item: 'در انتظار پرداخت'},
  {id: 'active', item: 'در حال پاسخ'},
  {id: 'complete', item: 'تکمیل‌شده'},
  {id: 'failed', item: 'ناموفق'},
];
export function participantDate(value) {
  if (value === null || value === undefined || value === '') return '—';
  const raw =
    typeof value === 'object'
      ? value.$numberLong ?? value.$date?.$numberLong ?? value.$date
      : value;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return '—';
  return simpleConvertTimestamp(n);
}
export default function PsychologyParticipants({id, token, embedded = false}) {
  const [filter, setFilter] = useState({
      user: '',
      status: '',
      from: undefined,
      to: undefined,
    }),
    [applied, setApplied] = useState({
      user: '',
      status: '',
      from: undefined,
      to: undefined,
    }),
    [page, setPage] = useState(1),
    [rows, setRows] = useState([]),
    [total, setTotal] = useState(0),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [selected, setSelected] = useState(null),
    [calendarVersion, setCalendarVersion] = useState(0);
  useEffect(() => {
    let active = true;
    setBusy(true);
    setError('');
    const query = new URLSearchParams({
      page: String(page - 1),
      status: applied.status,
      user: applied.user.trim(),
    });
    if (applied.from) query.set('from', String(applied.from));
    if (applied.to) query.set('to', String(applied.to));
    axios
      .get(BASE_URL + 'admin/psychology/' + id + '/participants?' + query, {
        headers: COMMON_HEADER_AUTH(token),
      })
      .then(r => {
        if (r.data.status !== 'ok') throw new Error(r.data.msg);
        if (active) {
          setRows(r.data.data.rows);
          setTotal(r.data.data.total);
        }
      })
      .catch(e => {
        if (active) setError(e.response?.data?.message || e.message);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [id, token, applied, page]);
  const set = (key, value) =>
    setFilter(previous => ({...previous, [key]: value}));
  const columns = [
    {name: 'کاربر', selector: r => r.name || '—', sortable: true, grow: 2},
    {
      name: 'تاریخ ثبت‌نام',
      selector: r => participantDate(r.createdAt ?? r.created_at),
      grow: 2,
    },
    {
      name: 'وضعیت',
      selector: r => statuses.find(s => s.id === r.status)?.item || '—',
    },
    {
      name: 'پرداخت',
      selector: r =>
        (r.paymentStatus || r.payment_status) === 'success'
          ? 'موفق'
          : r.status === 'failed'
          ? 'ناموفق'
          : 'در انتظار',
    },
    {
      name: 'مبلغ (تومان)',
      selector: r => Number(r.paid || 0).toLocaleString('fa-IR'),
    },
    {
      name: 'تاریخ تکمیل',
      selector: r =>
        participantDate(r.completedAt ?? r.finishAt ?? r.completed_at),
      grow: 2,
    },
    {
      name: 'نتیجه',
      cell: r => (
        <CommonButton
          title="مشاهده"
          disabled={!r.result}
          onPress={() => setSelected(r)}
        />
      ),
      ignoreRowClick: true,
    },
  ];
  const Container = embedded ? React.Fragment : CommonWebBox;
  return (
    <Container {...(embedded ? {} : {header: 'گزارش شرکت‌کنندگان'})}>
      {embedded && (
        <SimpleText style={{fontWeight: 'bold'}} text="گزارش شرکت‌کنندگان" />
      )}
      <PhoneView style={{gap: 10, flexWrap: 'wrap'}}>
        <JustBottomBorderTextInput
          placeholder="نام کاربر"
          subText="نام کاربر"
          value={filter.user}
          onChangeText={value => set('user', value)}
        />
        <JustBottomBorderSelect
          values={statuses}
          value={statuses.find(s => s.id === filter.status)}
          setter={value => set('status', value)}
          placeholder="وضعیت"
          subText="وضعیت"
        />
        <JustBottomBorderDatePicker
          key={'from:' + calendarVersion}
          value={filter.from}
          setter={value => set('from', value)}
          placeholder="از تاریخ ثبت‌نام"
          subText="از تاریخ ثبت‌نام"
        />
        <JustBottomBorderDatePicker
          key={'to:' + calendarVersion}
          value={filter.to}
          setter={value => set('to', value)}
          placeholder="تا تاریخ ثبت‌نام"
          subText="تا تاریخ ثبت‌نام"
        />
      </PhoneView>
      <PhoneView style={{gap: 10}}>
        <CommonButton
          title="اعمال فیلتر"
          disabled={busy}
          onPress={() => {
            if (filter.from && filter.to && filter.from > filter.to) {
              setError('بازه تاریخ معتبر نیست.');
              return;
            }
            setPage(1);
            setApplied({...filter});
          }}
        />
        <CommonButton
          title="پاک‌کردن فیلترها"
          onPress={() => {
            const reset = {
              user: '',
              status: '',
              from: undefined,
              to: undefined,
            };
            setCalendarVersion(v => v + 1);
            setFilter(reset);
            setApplied(reset);
            setPage(1);
          }}
        />
      </PhoneView>
      <SimpleText text={'تعداد کل: ' + total.toLocaleString('fa-IR')} />
      {busy && <SimpleText text="در حال دریافت گزارش…" />}
      {error && <p role="alert">{error}</p>}
      <CommonDataTable data={rows} columns={columns} pagination={false} />
      <Pagination
        perPage={25}
        totalCount={total}
        pageIndex={page}
        setPageIndex={setPage}
      />
      {selected && (
        <LargePopUp
          title={'نتیجه ' + (selected.name || 'آزمون')}
          toggleShowPopUp={() => setSelected(null)}>
          <p>{selected.result.interpretation}</p>
          {selected.result.type && <p>{selected.result.type}</p>}
          {selected.result.total !== undefined && (
            <p>امتیاز: {selected.result.total}</p>
          )}
          {Object.entries(selected.result.dimensions || {}).map(([k, v]) => (
            <p key={k}>
              {k}: {v}
            </p>
          ))}
          {selected.result.notes?.map((note, i) => (
            <p key={i}>{note}</p>
          ))}
        </LargePopUp>
      )}
    </Container>
  );
}
