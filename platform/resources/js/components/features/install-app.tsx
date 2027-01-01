import { useEffect, useState, useSyncExternalStore } from 'react';
import { CheckCircle2, Download } from '@/components/icons';
import { useToast } from '@/lib/toast';

interface InstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}
function subscribeStandalone(onChange: () => void) {
    const media = window.matchMedia('(display-mode: standalone)');
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
}
function getStandalone() {
    return (
        window.matchMedia('(display-mode: standalone)').matches ||
        Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
    );
}

export function InstallApp() {
    const toast = useToast();
    const standalone = useSyncExternalStore(subscribeStandalone, getStandalone, () => false);
    const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
    const [installed, setInstalled] = useState(false);
    const [busy, setBusy] = useState(false);
    useEffect(() => {
        const ready = (event: Event) => {
            event.preventDefault();
            setPrompt(event as InstallPromptEvent);
        };
        const complete = () => {
            setInstalled(true);
            setPrompt(null);
        };
        window.addEventListener('beforeinstallprompt', ready);
        window.addEventListener('appinstalled', complete);
        return () => {
            window.removeEventListener('beforeinstallprompt', ready);
            window.removeEventListener('appinstalled', complete);
        };
    }, []);
    async function install() {
        if (!prompt || busy) return;
        setBusy(true);
        try {
            await prompt.prompt();
            const choice = await prompt.userChoice;
            setPrompt(null);
            if (choice.outcome === 'accepted')
                toast('Permintaan pemasangan diterima browser. Ikuti langkah yang muncul.');
        } catch {
            toast('Pemasangan belum bisa dibuka. Gunakan menu pemasangan di browser.', 'error');
        } finally {
            setBusy(false);
        }
    }
    if (standalone || installed)
        return (
            <p className="meta-line">
                <CheckCircle2 size={20} />
                SkillHub sudah terpasang di perangkat ini.
            </p>
        );
    if (prompt)
        return (
            <div>
                <button className="btn btn-primary" disabled={busy} onClick={install}>
                    <Download size={17} />
                    {busy ? 'Membuka pemasangan…' : 'Pasang SkillHub'}
                </button>
            </div>
        );
    return (
        <ol className="install-steps">
            <li>Buka SkillHub lewat browser di HP.</li>
            <li>
                Di menu browser, pilih <strong>Instal aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong>.
            </li>
        </ol>
    );
}
