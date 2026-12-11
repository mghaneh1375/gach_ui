import translator from './translator';

const columns = [
  {
    name: translator.title,
    selector: row => row.title,
  },
  {
    name: translator.author,
    selector: row => row.author.join(' - '),
  },
  {
    name: translator.tag,
    selector: row => row.tags.join(' - '),
  },
  {
    name: translator.link,
    selector: row => row.link,
  },
  {
    name: translator.priority,
    selector: row => row.priority,
  },
  {
    name: translator.visibility,
    selector: row => (row.visibility === true ? 'نمایش' : 'عدم نمایش'),
  },
  {
    name: translator.special,
    selector: row => (row.special === true ? 'بله' : 'خیر'),
  },
  {
    name: translator.likes,
    selector: row => row.likes,
  },
  {
    name: translator.dislikes,
    selector: row => (row.disLikes === null ? row.disLikes : 0),
  },
  {
    name: translator.seen,
    selector: row => row.seen,
  },
  {
    name: translator.distinctSeen,
    selector: row => row.distinctSeen,
  },
  {
    name: translator.createdAt,
    selector: row => row.createdAt,
  },
];

export default columns;
