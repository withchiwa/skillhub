// One block for each lesson. Long classes fall back to a plain bar.
export function LessonTrack({
    total,
    done,
    label = 'Materi selesai',
}: {
    total: number;
    done: number;
    label?: string;
}) {
    return (
        <div className="lesson-track">
            <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
                {total <= 16 ? (
                    Array.from({ length: total }, (_, index) => (
                        <i key={index} data-done={index < done} data-next={index === done} />
                    ))
                ) : (
                    <i className="lesson-track-bar" style={{ '--done': done / total } as React.CSSProperties} />
                )}
            </div>
            <span>
                <strong>{done}</strong> dari {total} materi
            </span>
        </div>
    );
}
