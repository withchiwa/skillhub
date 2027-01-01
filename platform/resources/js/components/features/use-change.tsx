import { useState } from 'react';
import { messageOf } from '@/lib/server';
import { useToast } from '@/lib/toast';

// One change at a time, with its problem next to it.
export function useChange() {
    const toast = useToast();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    async function change(work: () => Promise<unknown>, done: string, after?: () => void) {
        if (busy) return false;
        setBusy(true);
        setError('');
        try {
            await work();
            after?.();
            toast(done);
            return true;
        } catch (cause) {
            setError(messageOf(cause));
            return false;
        } finally {
            setBusy(false);
        }
    }
    return {
        busy,
        change,
        clear: () => setError(''),
        problem: error && (
            <p className="form-error" role="alert">
                {error}
            </p>
        ),
    };
}
