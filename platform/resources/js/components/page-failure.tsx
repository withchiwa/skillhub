import { Component, type ReactNode } from 'react';
import { Art } from '@/components/page-cover';

/** This screen also works when the page or its shared data cannot be rendered. */
export class PageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        return this.state.failed ? <PageFailure /> : this.props.children;
    }
}

export function PageFailure() {
    return (
        <main className="full-state">
            <div className="full-card">
                <Art name="tanya" />
                <h1>Halamannya gagal dibuka</h1>
                <p>Progres yang sudah tersimpan tetap aman.</p>
                <div>
                    <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
                        Coba lagi
                    </button>
                    <a href="/beranda" className="btn btn-secondary">
                        Ke beranda
                    </a>
                </div>
            </div>
        </main>
    );
}
