import { describe, expect, it } from 'vitest';
import { buildMailto, isValidContact } from './validateContact';

const ok = { name: 'Rani', email: 'rani@example.com', message: 'Halo, mau ngobrol soal proyek.' };

describe('isValidContact', () => {
  it('menerima data lengkap', () => expect(isValidContact(ok)).toBe(true));
  it('menolak nama kosong / spasi', () => expect(isValidContact({ ...ok, name: '   ' })).toBe(false));
  it('menolak email tidak valid', () => {
    expect(isValidContact({ ...ok, email: 'rani@' })).toBe(false);
    expect(isValidContact({ ...ok, email: 'rani example.com' })).toBe(false);
  });
  it('menolak pesan < 10 karakter (setelah trim)', () => {
    expect(isValidContact({ ...ok, message: '  pendek  ' })).toBe(false);
    expect(isValidContact({ ...ok, message: '1234567890' })).toBe(true);
  });
});

describe('buildMailto', () => {
  it('meng-encode subjek dan isi', () => {
    const url = buildMailto('me@x.dev', ok);
    expect(url.startsWith('mailto:me@x.dev?subject=')).toBe(true);
    expect(url.includes(encodeURIComponent('Rani'))).toBe(true);
    expect(url.includes(' ')).toBe(false);
  });
});
