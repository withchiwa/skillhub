import { flushSync } from 'react-dom';
import { direction, isInside } from './roles';
import type { Role } from './types';

/**
 * Moving from page to page. Inertia swaps the page inside a view transition, and the names and types that are given to it
 * here decide which rules of the stylesheet shape it.
 */
type Turn = 'enter' | 'leave' | 'ahead' | 'back' | 'reveal' | 'next' | 'prev' | 'role';

const signingIn = ['masuk', 'daftar', 'lupa-sandi', 'cek-email', 'hapus-akun'];
const isSignIn = (path: string) => signingIn.includes(path.split('/')[1]);

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Names exist only while something moves. Left in place they would keep popups under the menus...
function name(transition: ViewTransition, attribute: string, value = '') {
    const root = document.documentElement;
    const id = performance.now() + (value && ' ' + value);
    root.setAttribute(attribute, id);
    void transition.finished
        .catch(() => {})
        .then(() => {
            // A newer change may have replaced this one while it was still moving...
            if (root.getAttribute(attribute) !== id) return;
            root.removeAttribute(attribute);
            root.removeAttribute('data-picture');
        });
}

function turn(transition: ViewTransition, type?: Turn) {
    document.documentElement.style.setProperty('--scrolled', -window.scrollY + 'px');
    name(transition, 'data-moving', type);
    if (type) transition.types?.add(type);
}

/** Shapes a visit to another page. The address has changed by now, the page on the screen has not. */
export function betweenPages(from: string) {
    return (transition: ViewTransition) => {
        const to = window.location.pathname;
        const shell = document.querySelector<HTMLElement>('.app-layout[data-role]');

        if (shell && isInside(to)) {
            const waits = shell.querySelector('.page-content>[data-waits]');
            turn(transition, waits ? 'reveal' : direction(from, to, shell.dataset.role as Role));
        } else if (document.querySelector('.auth-page') && isSignIn(to) && from !== to && !calm()) {
            name(transition, 'data-morph');
        } else {
            transition.skipTransition();
        }
    };
}

/** Shapes a change of the address on the same page, like opening a lesson of a class. */
export const within = (type: Turn) => (transition: ViewTransition) => turn(transition, type);

/** Animates a change that only the browser knows about. */
export function move(update: () => void | Promise<void>, type?: Turn) {
    if (!document.startViewTransition || calm()) {
        return Promise.resolve(update());
    }

    const transition = document.startViewTransition(() => {
        let wait: void | Promise<void> = undefined;
        flushSync(() => {
            wait = update();
        });
        return wait;
    });
    transition.ready.catch(() => {});
    turn(transition, type);

    return transition.updateCallbackDone;
}

/** The picture of the card that was tapped travels to the top of its page. */
export function carryPicture(link: HTMLElement) {
    const picture = link.closest('.tile')?.querySelector<HTMLElement>('.cover-art, .call');
    document.documentElement.toggleAttribute('data-picture', !!picture);
    if (!picture) return;

    document.querySelectorAll<HTMLElement>('.tile :is(.cover-art, .call)').forEach((item) => {
        item.style.viewTransitionName = '';
    });
    picture.style.viewTransitionName = 'picture';
}

/** While a page is still moving, the browser sends taps on the header and menu to whatever lies under them. */
export function passToMenu(event: MouseEvent) {
    const { target, clientX, clientY } = event;
    if (!event.isTrusted || !(target instanceof Element)) return false;
    if (target.closest('.topbar, .mobile-bottom-nav, .modal-backdrop, .toast')) return false;

    const isMoving = document
        .getAnimations()
        .some(
            ({ effect }) => effect instanceof KeyframeEffect && effect.pseudoElement?.startsWith('::view-transition'),
        );
    if (!isMoving) return false;

    const isUnder = (item: Element) => {
        const { left, right, top, bottom } = item.getBoundingClientRect();
        return clientX >= left && clientX < right && clientY >= top && clientY < bottom;
    };
    const bar = [...document.querySelectorAll('.topbar, .mobile-bottom-nav')].find(
        (item) => isUnder(item) && getComputedStyle(item).visibility === 'visible',
    );
    if (!bar) return false;

    event.preventDefault();
    event.stopPropagation();
    [...bar.querySelectorAll<HTMLElement>('a[href], button')].find(isUnder)?.click();
    return true;
}
