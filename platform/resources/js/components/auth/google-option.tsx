/** Google answers on a page of its own, so this is a plain link that leaves the site. */
export function GoogleOption({ disabled }: { disabled: boolean }) {
    return (
        <a className="auth-google" href="/auth/google/redirect" aria-disabled={disabled || undefined}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19">
                <path
                    fill="#4285F4"
                    d="M21.35 12.22c0-.71-.06-1.38-.18-2.03H12v3.84h5.24a4.48 4.48 0 0 1-1.94 2.94v2.45h3.13c1.83-1.69 2.92-4.18 2.92-7.2Z"
                />
                <path
                    fill="#34A853"
                    d="M12 21.5c2.62 0 4.83-.87 6.43-2.35l-3.13-2.45c-.87.59-1.98.94-3.3.94a5.96 5.96 0 0 1-5.62-4.13H3.15v2.53A9.72 9.72 0 0 0 12 21.5Z"
                />
                <path
                    fill="#FBBC05"
                    d="M6.38 13.51a5.85 5.85 0 0 1 0-3.02V7.96H3.15a9.58 9.58 0 0 0 0 8.08l3.23-2.53Z"
                />
                <path
                    fill="#EA4335"
                    d="M12 6.36c1.43 0 2.72.49 3.73 1.46l2.79-2.79A9.52 9.52 0 0 0 12 2.5a9.72 9.72 0 0 0-8.85 5.46l3.23 2.53A5.96 5.96 0 0 1 12 6.36Z"
                />
            </svg>
            Lanjutkan dengan Google
        </a>
    );
}
