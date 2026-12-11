import {ToastAndroid, Dimensions, Platform} from 'react-native';
import {Device} from '../models/device';
import moment from 'moment-jalaali';
import {Store} from 'react-notifications-component';
import {generalRequest} from '../api/utility';
import commonTranslator from '../translator/common';
import {defaultSystemFonts} from 'react-native-render-html';

export function getDevice() {
  const device = [];
  device.push(
    Dimensions.get('window').width < 768 &&
      Dimensions.get('window').height < 400
      ? Device.WebLand
      : Dimensions.get('window').width < 768
      ? Device.WebPort
      : Device.Large,
  );
  const os = Platform.OS === 'ios' || Platform.OS === 'android' ? 'app' : 'web';
  if (os === 'app') device.push(Device.App);
  return device;
}
export function getWidthHeight() {
  return [Dimensions.get('window').width, Dimensions.get('window').height];
}
export function getScreenHeight() {
  return Dimensions.get('window').height - 90;
}
export const p2e = s => {
  return parseInt(s.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
};
export function simpleConvertTimestamp(unix_timestamp) {
  return moment.unix(unix_timestamp / 1000).format('jYYYY/jM/jD - HH:mm');
}
export function convertSecToMin(sec) {
  return new Date(sec * 1000).toISOString().substr(11, 8);
}
export function convertSecToMinWithOutHour(sec) {
  return new Date(sec * 1000).toISOString().substr(14, 5);
}
export function convertSecToMinWithOutSecAndDay(sec) {
  if (sec < 0) return '';
  const d = new Date(sec * 1000).toISOString();
  const day = parseInt(d.substr(8, 2)) - 1;
  let h = d.substr(11, 2);
  if (h[0] == 0) h = h[1];
  h = day * 24 + parseInt(h);
  let m = d.substr(14, 2);
  if (m[0] == 0) m = m[1];
  if (h > 0) {
    if (m > 0) return h + ' ساعت ' + m + ' دقیقه ';
    return h + ' ساعت ';
  }
  return m + ' دقیقه ';
}
export function convertSecToMinWithOutSec2(sec) {
  if (sec < 0) return '';
  const d = new Date(sec * 1000).toISOString();
  const day = parseInt(d.substr(8, 2)) - 1;
  let h = d.substr(11, 2);
  if (h[0] == 0) h = h[1];
  let m = d.substr(14, 2);
  if (m[0] == 0) m = m[1];
  if (day > 0) {
    if (h[0] > 0) {
      if (m > 0) return day + ' روز ' + h + ' ساعت ' + m + ' دقیقه ';
      return day + ' روز ' + h + ' ساعت ';
    }
    if (m == 0) return day + 'روز ';
    return day + 'روز ' + m + ' دقیقه ';
  }
  if (h[0] > 0) {
    if (m > 0) return h + ' ساعت ' + m + ' دقیقه ';
    return h + ' ساعت ';
  }
  return m + ' دقیقه ';
}
export function convertSecToMinWithOutSec(sec) {
  if (sec < 0) return '';
  const day = Math.floor(sec / (60 * 60 * 24));
  sec -= day * 60 * 60 * 24;
  const h = Math.floor(sec / (60 * 60));
  sec -= h * 60 * 60;
  const m = Math.floor(sec / 60);
  let result = '';
  if (day > 0) result += day + ' روز ';
  if (h > 0) result += h + ' ساعت ';
  if (m > 0) result += m + ' دقیقه ';
  return result;
}
export function convertSecToMinWithOutSec3(sec) {
  if (sec < 0) return '';
  const day = Math.floor(sec / (60 * 60 * 24));
  sec -= day * 60 * 60 * 24;
  const h = Math.floor(sec / (60 * 60));
  sec -= h * 60 * 60;
  const m = Math.floor(sec / 60);
  let result = '';
  sec -= m * 60;
  if (day > 0) result += day + ' روز ';
  if (h > 0) result += h + ' ساعت ';
  if (m > 0) result += m + ' دقیقه ';
  if (sec > 0) result += sec + ' ثانیه';
  return result;
}
export function convertTimestamp(unix_timestamp) {
  if (unix_timestamp === undefined || unix_timestamp === '') return '...';
  return moment
    .unix(unix_timestamp / 1000)
    .format('تاریخ: jYYYY/jMM/jDD ساعت: HH:mm');
}
export function convertTimestampToJustTime(unix_timestamp) {
  if (unix_timestamp === undefined || unix_timestamp === '') return '...';
  return moment.unix(unix_timestamp / 1000).format('HH:mm');
}
export function convertTimestampToJustDate(unix_timestamp) {
  if (unix_timestamp === undefined || unix_timestamp === '') return '...';
  return moment.unix(unix_timestamp / 1000).format('jYYYY/jMM/jDD');
}
export function getToday(jalali = true) {
  const m = moment.unix(Date.now() / 1000);
  return jalali ? m.format('jYYYY/jMM/jDD') : m.valueOf();
}
export function getPast(pastInDays, jalali = true, delimeter = '/') {
  const momentDate = moment.unix(
    (Date.now() - pastInDays * 24 * 60 * 60 * 1000) / 1000,
  );

  return jalali
    ? momentDate.format(`jYYYY${delimeter}jMM${delimeter}jDD`)
    : momentDate.valueOf();
}

export function convertJalaliDateToTimestamp(jdate) {
  return moment(jdate, 'jYYYY/jMM/jDD').valueOf();
}

export function getCurrTime() {
  return moment
    .unix(Date.now() / 1000)
    .format('تاریخ: jYYYY/jMM/jDD ساعت: HH:mm');
}
export function getSimpleCurrTime() {
  return moment.unix(Date.now() / 1000).format('jYYYY/jM/jD - HH:mm');
}
export function showError(msg) {
  if (Platform.OS === 'android') {
    ToastAndroid.show(msg, ToastAndroid.SHORT);
  }
  //  else if (Platform.OS === 'ios') {
  //   AlertIOS.alert(msg);
  // }
  else {
    Store.addNotification({
      title: 'خطا در انجام عملیات',
      message: msg,
      type: 'danger',
      insert: 'top',
      container: 'top-right',
      animationIn: ['animate__animated', 'animate__fadeIn'],
      animationOut: ['animate__animated', 'animate__fadeOut'],
      dismiss: {
        duration: 3000,
        onScreen: true,
      },
    });
  }
}
export function showSuccess(msg) {
  if (msg === undefined) msg = commonTranslator.success;
  if (Platform.OS === 'android') {
    ToastAndroid.show(msg, ToastAndroid.SHORT);
  }
  //  else if (Platform.OS === 'ios') {
  //   AlertIOS.alert(msg);
  // }
  else {
    Store.addNotification({
      title: 'نتیجه عملیات',
      message: msg,
      type: 'success',
      insert: 'top',
      container: 'top-right',
      animationIn: ['animate__animated', 'animate__fadeIn'],
      animationOut: ['animate__animated', 'animate__fadeOut'],
      dismiss: {
        duration: 3000,
        onScreen: true,
      },
    });
  }
}
export function showWarnign(msg) {
  if (Platform.OS === 'android') {
    ToastAndroid.show(msg, ToastAndroid.SHORT);
  }
  //  else if (Platform.OS === 'ios') {
  //   AlertIOS.alert(msg);
  // }
  else {
    Store.addNotification({
      title: 'هشدار',
      message: msg,
      type: 'warning',
      insert: 'top',
      container: 'top-right',
      animationIn: ['animate__animated', 'animate__fadeIn'],
      animationOut: ['animate__animated', 'animate__fadeOut'],
      dismiss: {
        duration: 3000,
        onScreen: true,
      },
    });
  }
}
export const generalUpdate = (
  url,
  data,
  setLoading,
  token,
  afterUpdate,
  mandatoryFileds = '',
  method = 'put',
  expected = undefined,
) => {
  setLoading(true);
  Promise.all([
    generalRequest(url, method, data, expected, token, mandatoryFileds),
  ]).then(res => {
    setLoading(false);
    afterUpdate(res[0]);
  });
};
export const removeItems = (items, setItems, removedIds) => {
  setItems(items.filter(elem => removedIds.indexOf(elem.id) === -1));
};
export const changeText = (text, setter) => {
  setter(text);
};
export const addItem = (items, setItems, item) => {
  const allItems = items;
  allItems.unshift(item);
  setItems(allItems);
};
export const editItem = (items, setItems, item) => {
  let allItems = items;
  allItems = allItems.map(elem => {
    if (elem.id === item.id) return item;
    return elem;
  });
  setItems(allItems);
};
export const isUserAdmin = user => {
  if (user === undefined || user === null) return false;
  if (
    user.accesses.indexOf('admin') === -1 &&
    user.accesses.indexOf('superadmin') === -1
  )
    return false;
  return true;
};
export const isUserContentAccess = user => {
  if (user === undefined || user === null) return false;
  if (
    user.accesses.indexOf('content') === -1 &&
    user.accesses.indexOf('admin') === -1 &&
    user.accesses.indexOf('superadmin') === -1
  )
    return false;
  return true;
};
export const isUserEditorAccess = user => {
  if (user === undefined || user === null) return false;
  if (
    user.accesses.indexOf('editor') === -1 &&
    user.accesses.indexOf('admin') === -1 &&
    user.accesses.indexOf('superadmin') === -1
  )
    return false;
  return true;
};
export const isUserAdvisor = user => {
  if (user === undefined || user === null) return false;
  if (user.accesses.indexOf('advisor') === -1) return false;
  return true;
};
export const sexKeyVals = [
  {
    item: 'آقا',
    id: 'male',
  },
  {
    item: 'خانم',
    id: 'female',
  },
];
export const trueFalseValues = [
  {
    item: commonTranslator.yes,
    id: true,
  },
  {
    item: commonTranslator.no,
    id: false,
  },
];
export const allTrueFalseValues = [
  {
    item: commonTranslator.yes,
    id: true,
  },
  {
    item: commonTranslator.no,
    id: false,
  },
  {
    item: commonTranslator.all,
    id: 'all',
  },
];
export function getRandomColor() {
  const r = Math.floor(Math.random() * 256);
  const g = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);
  return `rgb(${r}, ${g}, ${b})`;
}
export function formatPrice(Number) {
  Number += '';
  Number = Number.replace(',', '');
  const x = Number.split('.');
  let y = x[0];
  const z = x.length > 1 ? '.' + x[1] : '';
  var rgx = /(\d+)(\d{3})/;
  while (rgx.test(y)) y = y.replace(rgx, '$1' + ',' + '$2');
  return y + z;
}
export const tagsStyles = {
  h1: {
    fontFamily: 'IRANSans',
  },
  h2: {
    fontFamily: 'IRANSans',
  },
  h3: {
    fontFamily: 'IRANSans',
  },
  h4: {
    fontFamily: 'IRANSans',
  },
  h5: {
    fontFamily: 'IRANSans',
  },
  h6: {
    fontFamily: 'IRANSans',
  },
  a: {
    fontFamily: 'IRANSans',
  },
  p: {
    fontFamily: 'IRANSans',
  },
  span: {
    fontFamily: 'IRANSans',
  },
  div: {
    fontFamily: 'IRANSans',
  },
  li: {
    fontFamily: 'IRANSans',
  },
};
export const systemFonts = [...defaultSystemFonts, 'IRANSans'];
export const setImgSize = (
  width,
  height,
  widthSetter,
  heightSetter,
  totalWidth,
  isInPhone,
) => {
  widthSetter(
    totalWidth > 1500
      ? totalWidth - 340
      : !isInPhone
      ? totalWidth - 250
      : totalWidth - 50,
  );
  heightSetter(
    totalWidth > 1500
      ? ((totalWidth - 340) * height) / width
      : !isInPhone
      ? ((totalWidth - 250) * height) / width
      : ((totalWidth - 50) * height) / width,
  );
};

export const faNums = [
  'اول',
  'دوم',
  'سوم',
  'چهارم',
  'پنجم',
  'ششم',
  'هفتم',
  'هشتم',
  'نهم',
];
export const CKEditorToolbar = {
  toolbar: {
    items: [
      'heading',
      '|',
      'style',
      'bold',
      'italic',
      'strikethrough',
      'underline',
      'alignment',
      'fontColor',
      'fontSize',
      'fontFamily',
      'fontBackgroundColor',
      'highlight',
      'link',
      'bulletedList',
      'numberedList',
      '|',
      'outdent',
      'indent',
      '|',
      'uploadImage',
      'blockQuote',
      'insertTable',
      'mediaEmbed',
      'undo',
      'redo',
    ],
  },
  image: {
    toolbar: [
      'imageStyle:inline',
      'imageStyle:block',
      'imageStyle:side',
      '|',
      'linkImage',
      'toggleImageCaption',
      'imageTextAlternative',
      'imageResize',
    ],
  },
  table: {
    toolbar: ['tableProperties', 'tableColumnResize'],
    contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells'],
  },
};
export const getFileType = file => {
  const fileType = file.split('.').pop().toLowerCase();
  if (['png', 'jpeg', 'jpg', 'webp', 'svg'].indexOf(fileType) > -1) {
    return 'img';
  } else if (['mp3'].indexOf(fileType) > -1) {
    return 'voice';
  } else {
    return 'other';
  }
};
export const makeDownload = link => {
  var element = document.createElement('a');
  element.setAttribute('href', link);
  element.setAttribute('target', '_blank');
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
};
export const f2e = v => {
  return (v + '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
};

export function snakeToCamel(s) {
  return s.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

export function keysToCamel(o) {
  if (Array.isArray(o)) {
    return o.map(v => keysToCamel(v));
  } else if (o !== null && o.constructor === Object) {
    return Object.keys(o).reduce((result, key) => {
      console.log(key);
      console.log(result);

      const camelKey = snakeToCamel(key);
      console.log(camelKey);
      result[camelKey] = keysToCamel(o[key]);
      return result;
    }, {});
  }
  return o;
}
