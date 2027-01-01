import { describe, expect, it } from 'vite-plus/test';
import { direction, isInside, isOpen, roleFor, rolesOf } from './roles';

describe('the menus', () => {
    it('belong to the role that a page is for', () => {
        expect(roleFor('/admin/kelas')).toBe('admin');
        expect(roleFor('/studio/karya')).toBe('mentor');
        expect(roleFor('/beranda')).toBe('student');
        expect(isInside('/notifikasi')).toBe(true);
        expect(isInside('/masuk')).toBe(false);
    });

    it('mark the page that is open, and not the first one along with it', () => {
        expect(isOpen('/studio', '/studio')).toBe(true);
        expect(isOpen('/studio', '/studio/karya')).toBe(false);
        expect(isOpen('/studio/karya', '/studio/karya')).toBe(true);
    });

    it('move the page to the side that the next one is on', () => {
        expect(direction('/studio', '/studio/jam', 'mentor')).toBe('next');
        expect(direction('/studio/jam', '/studio', 'mentor')).toBe('prev');
    });

    it('offer everybody the roles they have', () => {
        expect(rolesOf({ role: 'student' })).toEqual(['student']);
        expect(rolesOf({ role: 'admin' })).toContain('mentor');
    });
});
