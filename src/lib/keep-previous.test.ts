// O dado anterior só fica na tela enquanto é do mesmo assunto (E0.6.4).
import { expect, it } from 'vitest';
import { keepPreviousExcept, keepPreviousOf } from './keep-previous';

const previous = { visitors: 10 };
const query = (key: object) => ({ queryKey: ['websites:stats', key] });

it('guarda quando só o período ou o filtro muda', () => {
  const keep = keepPreviousOf({ websiteId: 'a' });
  expect(keep(previous, query({ websiteId: 'a', startAt: 1 }))).toBe(previous);
});

it('outro site, link ou pixel nunca mostra o dado do anterior', () => {
  const keep = keepPreviousOf({ websiteId: 'b' });
  expect(keep(previous, query({ websiteId: 'a', startAt: 1 }))).toBeUndefined();
});

it('compara todos os campos do assunto, e o ausente é igual a undefined', () => {
  const keep = keepPreviousOf({ websiteId: 'a', type: 'path', currency: undefined });
  expect(keep(previous, query({ websiteId: 'a', type: 'path' }))).toBe(previous);
  expect(keep(previous, query({ websiteId: 'a', type: 'title' }))).toBeUndefined();
  expect(keep(previous, query({ websiteId: 'a', type: 'path', currency: 'BRL' }))).toBeUndefined();
});

it('sem busca anterior não há o que guardar', () => {
  expect(keepPreviousOf({ websiteId: 'a' })(undefined, undefined)).toBeUndefined();
  expect(keepPreviousOf({ websiteId: 'a' })(previous, undefined)).toBeUndefined();
});

it('com exceção, só o campo citado pode mudar, e filtro a mais ou a menos conta', () => {
  const key = { websiteId: 'a', metric: 'lcp', browser: 'Chrome' };
  const keep = keepPreviousExcept(key, 'metric');
  expect(keep(previous, query({ ...key, metric: 'cls' }))).toBe(previous);
  expect(keep(previous, query({ ...key, browser: 'Safari' }))).toBeUndefined();
  expect(keep(previous, query({ ...key, country: 'BR' }))).toBeUndefined();
  expect(keep(previous, query({ websiteId: 'a', metric: 'cls' }))).toBeUndefined();
  expect(keep(previous, undefined)).toBeUndefined();
});
