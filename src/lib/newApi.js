const apiOrigin = 'https://api.ahua.live';
const sameOrigin = window.origin === apiOrigin;
const numberFormat = new Intl.NumberFormat('zh-CN');
const moneyFormat = new Intl.NumberFormat('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
});

export async function getNewApiData(path, { method = 'GET', authHeaders } = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
        const response = await fetch(new URL(path, apiOrigin), {
            method,
            headers: { Accept: 'application/json', ...authHeaders },
            credentials: authHeaders ? 'same-origin' : 'omit',
            redirect: 'error',
            signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const body = await response.json();
        if (body?.success !== true || !Object.hasOwn(body, 'data')) {
            throw new Error('Invalid New API response');
        }
        return body.data;
    } finally {
        clearTimeout(timeout);
    }
}

export async function getDashboardAuth() {
    if (!sameOrigin) return null;
    const hasSessionHint = document.cookie.split(';').some(
        cookie => cookie.trim() === 'new_api_has_session=1'
    );
    if (hasSessionHint) {
        const refresh = () => getNewApiData('/api/user/auth/refresh', {
            method: 'POST', authHeaders: {},
        });
        const session = navigator.locks
            ? await navigator.locks.request('new-api:auth-refresh', refresh)
            : await refresh();
        if (typeof session?.access_token !== 'string' || !session.access_token.trim()) return null;
        return { Authorization: 'Bearer ' + session.access_token };
    }

    const userId = JSON.parse(window.localStorage.getItem('user'))?.id;
    if (!/^[1-9]\d*$/.test(String(userId))) return null;
    return { 'New-Api-User': String(userId) };
}

export function formatQuota(quota, status) {
    const rawQuota = numberFormat.format(quota) + ' 额度单位';
    const units = status?.quota_per_unit;
    if (!Number.isFinite(units) || units <= 0) return rawQuota;

    const usd = quota / units;
    const type = status.quota_display_type;
    if (type === 'USD' || (!type && status.display_in_currency === true)) {
        return '$' + moneyFormat.format(usd);
    }
    if (type === 'CNY' && Number.isFinite(status.usd_exchange_rate) && status.usd_exchange_rate > 0) {
        return '¥' + moneyFormat.format(usd * status.usd_exchange_rate);
    }
    if (type === 'CUSTOM' && Number.isFinite(status.custom_currency_exchange_rate) &&
        status.custom_currency_exchange_rate > 0 && typeof status.custom_currency_symbol === 'string' &&
        status.custom_currency_symbol.trim()) {
        return status.custom_currency_symbol.trim() + moneyFormat.format(usd * status.custom_currency_exchange_rate);
    }
    return rawQuota;
}

export { numberFormat };
