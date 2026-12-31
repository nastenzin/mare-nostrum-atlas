import {MIN, MAX, u, inv, clampYear} from './axis.js';
export {MIN, MAX, u, inv, clampYear};
export const nodes = [-2999,-1999,-1199,-499,-26,117,395,800,1000,1453,1700,1789,1815,1848,1871,1908,1912,MAX];
export const eras = [
  [MIN,'青铜时代','Bronze Age'],[-1199,'铁器时代','Iron Age'],[-499,'古典时代','Classical Antiquity'],
  [300,'古代晚期','Late Antiquity'],[600,'中世纪','Middle Ages'],[1453,'近代早期','Early Modern'],
  [1800,'近代','Modern Era']
];
export function fromEra(n, era) {
  if (!Number.isInteger(n) || n <= 0 || !['BCE','CE'].includes(era)) throw new RangeError('Invalid civil year');
  const year = era === 'BCE' ? 1-n : n;
  if (year < MIN || year > MAX) throw new RangeError('Outside atlas');
  return year;
}
export function civil(y) {
  return y <= 0 ? [1-y, 'BCE'] : [y, 'CE'];
}
export function format(y, lang='zh') {
  const [n, era] = civil(y);
  return lang === 'zh' ? (y <= 0 ? '公元前 ' : '公元 ') + n + ' 年' : n+' '+era;
}
export function active(features, y) {
  return features.filter(({properties:p})=>p.valid_from<=y && y<=p.valid_to);
}
export function nextYear(y, changes) {
  return changes.find(n=>n>y) ?? MAX;
}
