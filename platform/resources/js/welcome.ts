// The public front page. Without this script it can still be read from top to bottom.
const find = <T extends Element = HTMLElement>(query: string, root: ParentNode = document) =>
    root.querySelector<T>(query)!;
const all = <T extends Element = HTMLElement>(query: string, root: ParentNode = document) => [
    ...root.querySelectorAll<T>(query),
];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const replay = (element: Element, name: string) => {
    element.classList.remove(name);
    void (element as HTMLElement).offsetWidth;
    element.classList.add(name);
};
const say = (element: HTMLElement, text: string) => {
    element.textContent = text;
    replay(element, 'pop');
};

// The headline shows what can be learned once, then settles on the plain wording.
const word = find('[data-word]');
if (!calm) {
    const words = ['desain', 'coding', 'foto', 'skill baru'];
    const timer = setInterval(() => {
        const old = word.lastElementChild!;
        const next = document.createElement('b');
        next.textContent = words.shift()!;
        next.className = 'in';
        word.append(next);
        void next.offsetWidth;
        next.className = '';
        old.className = 'out';
        setTimeout(() => old.remove(), 500);
        if (!words.length) clearInterval(timer);
    }, 1100);
}

// Inline the original illustration so its parts can move; the image stays as the fallback.
const cat = find('[data-cat]');
void fetch('/figma/studio.svg')
    .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
    .then((source) => {
        const svg = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement;
        const image = find<HTMLImageElement>('img', cat);
        const part = (id: number | string, name: string) =>
            svg.querySelector(`[id="${typeof id === 'number' ? `Vector_${id}` : id}"]`)?.classList.add(name);
        [38, 39].forEach((id) => part(id, 'eye'));
        [40, 41].forEach((id) => part(id, 'pupil'));
        [24, 25].forEach((id) => part(id, 'tail'));
        part(70, 'steam');
        ['Group_2', 'Group_3'].forEach((id) => part(id, 'drift'));
        svg.removeAttribute('style');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', image.alt);
        image.replaceWith(document.importNode(svg, true));
        const pupils = all<SVGElement>('.pupil', cat);
        addEventListener('pointermove', (event) => look(event.clientX, event.clientY), { passive: true });
        addEventListener('pointerdown', (event) => look(event.clientX, event.clientY), { passive: true });
        function look(x: number, y: number) {
            const box = cat.getBoundingClientRect();
            if (box.bottom < 0) return;
            const dx = Math.max(-1, Math.min(1, (x - box.left - box.width / 2) / (box.width / 2)));
            const dy = Math.max(-1, Math.min(1, (y - box.top - box.height / 2) / 240));
            for (const pupil of pupils) pupil.style.translate = `${5 + dx * 7}px ${-3 + dy * 6}px`;
        }
    })
    .catch(() => {
        /* The static illustration remains. */
    });
cat.addEventListener('click', () => replay(cat, 'hop'));

// Both layouts use the same five features. Only the wide tour follows scrolling.
const wide = matchMedia('(min-width:761px) and (not ((pointer:coarse) and (max-height:520px)))');
const tour = find('[data-tour]');
const stage = find('[data-stage]', tour);
const stepBar = find('[data-steps]', tour);
const steps = all('button', stepBar);
const marker = find('i', stepBar);
const copies = all('.copy', tour);
const screens = all('.screen', tour);
const notes = all('.note', tour);
const pages = find('.copies', tour);
const featureName = find('[data-feature-name]', pages);
const preview = find('[data-preview]', pages);
const phone = find('[data-phone]', tour);
const tap = find('[data-tap]', tour);
let step = -1;
const selectedName = () => steps[step].textContent!.trim();
tour.classList.add('live');
stepBar.hidden = false;

function selectFeature(index: number) {
    step = (index + steps.length) % steps.length;
    tour.dataset.step = String(step);
    if (!wide.matches) preview.setAttribute('aria-label', 'Coba demo ' + selectedName());
    steps.forEach((button, i) => {
        const active = i === step;
        copies[i].classList.toggle('on', active);
        copies[i].setAttribute('aria-hidden', String(!active));
        if (wide.matches) {
            if (active) button.setAttribute('aria-current', 'step');
            else button.removeAttribute('aria-current');
        } else {
            button.setAttribute('aria-selected', String(active));
            button.tabIndex = active ? 0 : -1;
        }
    });
}

function changePage(direction: number) {
    selectFeature(step + direction);
    featureName.textContent = selectedName() + '. ' + find('h3 .for-phone', copies[step]).textContent;
}
find('[data-prev]', pages).addEventListener('click', () => changePage(-1));
find('[data-next]', pages).addEventListener('click', () => changePage(1));
stepBar.addEventListener('keydown', (event) => {
    if (wide.matches) return;
    const keys: Record<string, number> = { ArrowLeft: step - 1, ArrowRight: step + 1, Home: 0, End: steps.length - 1 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    selectFeature(keys[event.key]);
    steps[step].focus({ preventScroll: true });
});

// The browser still handles vertical scrolling and pinch zoom over the folder.
let swipe: PointerEvent | undefined;
pages.addEventListener('pointerdown', (event) => {
    if (
        wide.matches ||
        !event.isPrimary ||
        event.pointerType === 'mouse' ||
        (event.target as Element).closest('button')
    )
        return;
    swipe = event;
});
pages.addEventListener('pointercancel', () => {
    swipe = undefined;
});
pages.addEventListener('pointerup', (event) => {
    if (!swipe || event.pointerId !== swipe.pointerId) return;
    const dx = event.clientX - swipe.clientX;
    const dy = event.clientY - swipe.clientY;
    swipe = undefined;
    if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.5)) changePage(dx < 0 ? 1 : -1);
});

// Mount just the selected example. Changes stay in the dialog and are
// discarded on retry or when visiting another feature.
const demo = find<HTMLDialogElement>('.demo', tour);
const view = find('.demo-view', demo);
const action = find('[data-try]', demo);
const result = find('.demo-result', demo);
function showExample(done: boolean) {
    const example = find<HTMLTemplateElement>('template', copies[step]);
    if (!done) view.replaceChildren(example.content.cloneNode(true));
    const options = view.querySelector('fieldset');
    if (options) options.disabled = done;
    demo.classList.toggle('completed', done);
    result.textContent = done ? example.dataset.result! : '';
    action.textContent = done ? 'Selesai' : example.dataset.action!;
    demo.scrollTop = done ? demo.scrollHeight : 0;
}
preview.addEventListener('click', () => {
    find('#judul-demo', demo).textContent = 'Simulasi ' + selectedName().toLowerCase();
    showExample(false);
    demo.showModal();
    demo.scrollTop = 0;
});
action.addEventListener('click', () => {
    if (demo.classList.contains('completed')) demo.close();
    else showExample(true);
});
find('[data-retry]', demo).addEventListener('click', () => {
    showExample(false);
    (view.querySelector<HTMLInputElement>('input:checked') ?? action).focus({ preventScroll: true });
});
demo.addEventListener('click', (event) => {
    if (event.target !== demo) return;
    const { left, right, top, bottom } = demo.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) demo.close();
});

// A single wave when the closing illustration comes into view.
if (!calm) {
    const greeting = find<SVGElement>('.cat-wave');
    new IntersectionObserver(
        ([entry], observer) => {
            if (entry.intersectionRatio < 0.6) return;
            greeting.classList.add('hello');
            observer.disconnect();
        },
        { threshold: 0.6 },
    ).observe(greeting);
}

// Measured from the intro, because a sticky element reports its stuck position.
const intro = find('.intro', tour);
const tourStart = () => intro.getBoundingClientRect().bottom + scrollY;
const stepLength = () =>
    (tour.getBoundingClientRect().bottom + scrollY - stage.offsetHeight - tourStart()) / steps.length;
steps.forEach((button, i) =>
    button.addEventListener('click', () => {
        if (wide.matches) scrollTo({ top: tourStart() + stepLength() * (i + 0.03), behavior: 'instant' });
        else selectFeature(i);
    }),
);
new IntersectionObserver(
    (entries, observer) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        for (const image of all<HTMLImageElement>('img', phone)) image.loading = 'eager';
    },
    { rootMargin: '100% 0px' },
).observe(phone);

function mark() {
    const button = steps[step];
    marker.style.transform = `translateX(${button.offsetLeft}px) scaleX(${button.offsetWidth})`;
    stepBar.scrollTo({
        left: button.offsetLeft - (stepBar.clientWidth - button.offsetWidth) / 2,
        behavior: calm ? 'instant' : 'smooth',
    });
}
function tell() {
    const at = Math.max(0, Math.min(steps.length - 0.001, (scrollY - tourStart()) / stepLength()));
    const next = Math.floor(at);
    const part = at - next;
    if (next !== step) {
        screens.forEach((screen, i) => {
            screen.classList.toggle('was', i === step);
            screen.classList.toggle('on', i === next);
            screen.classList.toggle('past', i < next);
        });
        selectFeature(next);
        mark();
    }
    const screen = screens[step];
    const [before, after] = all<HTMLImageElement>('img', screen);
    const [x, y] = screen.dataset.button!.split(',').map(Number);
    const scale = phone.clientWidth / 390;
    const room = find('[data-panel]', tour).clientHeight - phone.offsetTop - 68 * scale;
    const limit = (image: HTMLImageElement, target: number) =>
        Math.max(0, Math.min(target, image.offsetHeight - room * 0.62));
    const target = limit(before, y * scale - room * 0.5);
    const travel = Math.max(0, Math.min(1, (part - 0.1) / 0.4));
    const pan = target * travel * travel * (3 - 2 * travel);
    const done = part > 0.58;
    const back = step === 0 && part > 0.66;
    before.style.translate = `0 ${-pan}px`;
    // Mentor and swap open a new view, so their result starts at the top.
    after.style.translate = `0 ${back || step === 1 || step === 2 ? 0 : -limit(after, pan)}px`;
    screen.classList.toggle('back', back);
    if (done && !screen.classList.contains('done')) {
        tap.style.left = `${x * scale}px`;
        tap.style.top = `${(y + 68) * scale - target}px`;
        replay(tap, 'go');
    }
    screens.forEach((other, i) => other.classList.toggle('done', i === step ? done : i < step));
    notes.forEach((note, i) => note.classList.toggle('on', i === step && done));
}
// Wide screens keep the scroll-driven app tour and floating navigation.
const dock = find('[data-dock]');
const here = find('[data-here]', dock);
const spots = all('[data-spot]');
const end = find('[data-end]');
// During resize CSS can hide the desktop preview before matchMedia updates.
const wideTourVisible = () => wide.matches && phone.clientWidth > 0;
let queued = false;
function place() {
    queued = false;
    if (!wideTourVisible()) return;
    tell();
    const up =
        tour.getBoundingClientRect().bottom < innerHeight * 0.5 && end.getBoundingClientRect().top > innerHeight * 0.8;
    dock.classList.toggle('up', up);
    dock.inert = !up;
    const name = spots.filter((spot) => spot.getBoundingClientRect().top < innerHeight * 0.55).pop()?.dataset.spot;
    if (name && name !== here.textContent) say(here, name);
}
function layoutTour() {
    stepBar.setAttribute('role', wide.matches ? 'group' : 'tablist');
    steps.forEach((button, i) => {
        if (wide.matches) {
            button.removeAttribute('aria-selected');
            button.removeAttribute('role');
            button.removeAttribute('tabindex');
            copies[i].removeAttribute('role');
            copies[i].removeAttribute('aria-labelledby');
            copies[i].removeAttribute('tabindex');
        } else {
            button.removeAttribute('aria-current');
            button.setAttribute('role', 'tab');
            copies[i].setAttribute('role', 'tabpanel');
            copies[i].setAttribute('aria-labelledby', button.id);
            copies[i].tabIndex = 0;
        }
    });
    if (wide.matches) {
        demo.close();
        step = -1;
        place();
    } else {
        dock.inert = true;
        dock.classList.remove('up');
        selectFeature(Math.max(0, step));
    }
}
wide.addEventListener('change', layoutTour);
addEventListener('resize', () => {
    if (wideTourVisible()) {
        tell();
        mark();
    }
});
addEventListener(
    'scroll',
    () => {
        if (wide.matches && !queued) {
            queued = true;
            requestAnimationFrame(place);
        }
    },
    { passive: true },
);
layoutTour();
