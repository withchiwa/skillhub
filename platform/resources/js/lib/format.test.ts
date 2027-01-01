import { describe, expect, it } from 'vite-plus/test';
import { durationLabel, formatTime, initials, toISO, toLocalInput } from './format';

describe('times', () => {
    it('are shown and typed in Jakarta, wherever the browser is', () => {
        expect(formatTime('2027-01-04T10:11:00Z')).toContain('17');
        expect(toISO('2027-01-04T17:11')).toBe(new Date('2027-01-04T10:11:00Z').toISOString());
        expect(toLocalInput('2027-01-04T10:11:00Z')).toBe('2027-01-04T17:11');
    });

    it('have a length that can be read', () => {
        expect(durationLabel(45)).toBe('45 menit');
        expect(durationLabel(126)).toBe('2 jam 6 menit');
    });
});

it('shortens a name to its initials', () => {
    expect(initials('Sari Dewi')).toBe('SD');
    expect(initials('Pengelola')).toBe('P');
});
