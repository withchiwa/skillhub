import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, CircleAlert, X } from '@/components/icons';

type Kind = 'success' | 'error';
interface Message {
    id: number;
    text: string;
    kind: Kind;
}
type Toast = (text: string, kind?: Kind) => void;

const ToastContext = createContext<Toast | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
    const [messages, setMessages] = useState<Message[]>([]);
    const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
    const last = useRef(0);
    const remove = (id: number) => setMessages((known) => known.filter((message) => message.id !== id));
    const toast = useCallback<Toast>((text, kind = 'success') => {
        const id = ++last.current;
        setMessages((known) => [...known.slice(-3), { id, text, kind }]);
        timers.current.push(setTimeout(() => remove(id), 5500));
    }, []);
    useEffect(() => () => timers.current.forEach(clearTimeout), []);

    return (
        <ToastContext value={toast}>
            {children}
            <div className="toast-region" aria-live="polite" aria-atomic="false">
                {messages.map(({ id, text, kind }) => (
                    <div key={id} role={kind === 'error' ? 'alert' : 'status'} className={`toast toast-${kind}`}>
                        {kind === 'success' ? <CheckCircle2 size={20} /> : <CircleAlert size={20} />}
                        <span>{text}</span>
                        <button aria-label="Tutup pemberitahuan" onClick={() => remove(id)}>
                            <X size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext>
    );
}

export function useToast(): Toast {
    const toast = useContext(ToastContext);
    if (!toast) throw new Error('useToast must be used within ToastProvider.');

    return toast;
}
