import { useEffect, useState } from 'react';

/** Re-evaluate time-sensitive availability while an agenda remains open. */
export function useClock() {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 30_000);
        return () => window.clearInterval(timer);
    }, []);
    return now;
}
