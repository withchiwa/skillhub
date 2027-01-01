import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Share2 } from '@/components/icons';
import { Field, Modal } from '@/components/ui';
import type { Submission } from '@/lib/types';

const host = (link: string) => {
    try {
        return new URL(link).host.replace(/^www\./, '');
    } catch {
        return link;
    }
};

// What was handed in: a link, a file, or both.
export const WorkLinks = ({ submission }: { submission: Submission }) => (
    <div className="sent-work">
        {submission.link && (
            <a href={submission.link} target="_blank" rel="noopener noreferrer">
                <i>
                    <ExternalLink size={20} aria-hidden />
                </i>
                <span>
                    <strong>{submission.title}</strong>
                    {host(submission.link)}
                </span>
            </a>
        )}
        {submission.fileUrl && (
            <a href={submission.fileUrl} download>
                <i>
                    <Download size={20} aria-hidden />
                </i>
                <span>
                    <strong>{submission.fileName || submission.title}</strong>Unduh berkas
                </span>
            </a>
        )}
    </div>
);

export function SharePortfolioButton({ userId, disabled = false }: { userId: string; disabled?: boolean }) {
    const [url, setUrl] = useState('');
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState('');
    async function copy() {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setError('');
        } catch {
            setError('Belum bisa disalin otomatis. Pilih tautannya, lalu salin sendiri.');
        }
    }
    return (
        <>
            <button
                className="btn btn-secondary"
                disabled={disabled}
                onClick={() => {
                    setUrl(`${window.location.origin}/portofolio/${userId}`);
                    setCopied(false);
                    setError('');
                }}
            >
                <Share2 size={17} />
                Bagikan
            </button>
            <Modal open={!!url} onClose={() => setUrl('')} title="Bagikan portofolio">
                <div className="stack">
                    <Field label="Tautan portofolio">
                        <input
                            className="input"
                            readOnly
                            value={url}
                            onFocus={(event) => event.currentTarget.select()}
                        />
                    </Field>
                    {error && (
                        <p className="form-error" role="alert">
                            {error}
                        </p>
                    )}
                    <button className="btn btn-primary" onClick={copy}>
                        {copied ? <Check size={17} /> : <Copy size={17} />}
                        {copied ? 'Tautan tersalin' : 'Salin tautan'}
                    </button>
                </div>
            </Modal>
        </>
    );
}
