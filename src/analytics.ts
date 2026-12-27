const siteHost = 'textguard.chrishacia.com';
const collector = 'https://stats.hacia.net/script.js';
const websiteId = '31085ccd-d1c0-4cf6-86b1-120430377cf3';

type Page = '/' | '/about' | '/privacy' | '/404';
const titles: Record<Page, string> = {
    '/': 'TextGuard',
    '/about': 'About TextGuard',
    '/privacy': 'Privacy',
    '/404': 'Not found',
};
type ScanEvent = 'scan_started' | 'scan_completed' | 'scan_failed';
type Entry = { path: Page; event?: ScanEvent };
type Umami = {
    track: (map: (payload: Record<string, unknown>) => Record<string, unknown>) => unknown;
};

let current: Page | undefined;
let status: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
const pending: Entry[] = [];

function allowed() {
    if (!import.meta.env.PROD || import.meta.env.VITE_ANALYTICS_ENABLED === 'false' ||
        location.hostname !== siteHost) return false;
    const browser = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (browser.globalPrivacyControl || ['1', 'yes'].includes(browser.doNotTrack ?? '')) return false;
    try {
        return !localStorage.getItem('umami.disabled');
    } catch {
        return false;
    }
}

function send(entry: Entry) {
    if (!allowed()) return;
    const client = window as Window & { umami?: Umami };
    try {
        void Promise.resolve(client.umami?.track(base => ({
            ...base,
            url: 'https://' + siteHost + entry.path,
            title: titles[entry.path],
            referrer: '',
            ...(entry.event ? { name: entry.event } : {}),
        }))).catch(() => {});
    } catch {
        // Scoring is independent of analytics delivery.
    }
}

function record(entry: Entry) {
    if (!allowed() || status === 'failed') return;
    if (status === 'ready') {
        send(entry);
        return;
    }
    if (pending.length < 20) pending.push(entry);
    if (status === 'loading') return;

    status = 'loading';
    const script = document.createElement('script');
    script.src = collector;
    script.defer = true;
    script.dataset.websiteId = websiteId;
    script.dataset.domains = siteHost;
    script.dataset.tag = 'main';
    // recordPage sends the page views. The tag still measures page speed, which autoTrack = 'false' would stop.
    script.dataset.autoPageview = 'false';
    script.dataset.doNotTrack = 'true';
    script.dataset.performance = 'true';
    // public/studio-track.js: drops everything under Global Privacy Control and cleans addresses.
    script.dataset.beforeSend = 'studioTrackFilter';
    script.onload = () => {
        status = 'ready';
        pending.splice(0).forEach(send);
    };
    script.onerror = () => {
        status = 'failed';
        pending.length = 0;
    };
    document.head.append(script);
}

export function recordPage(pathname: string) {
    const page: Page = pathname === '/' || pathname === '/about' || pathname === '/privacy' ? pathname : '/404';
    // studio-track.js reads this mark, so its own events never carry an unknown address.
    if (page === '/404') document.documentElement.dataset.trackPage = 'not_found';
    else delete document.documentElement.dataset.trackPage;
    if (page === current) return;
    current = page;
    record({ path: page });
    if (page === '/404' && allowed()) {
        (window as Window & { studioTrack?: (name: string) => void }).studioTrack?.('not_found');
    }
}

export function recordScan(event: ScanEvent) {
    record({ path: '/', event });
}
