import * as http from 'http';
import * as https from 'https';
import { URL } from 'url';

interface Lease {
    readonly slotId: string;
    readonly leaseId: string;
}

interface StoreContext {
    readonly primaryStore: { readonly storeId: string };
    readonly secondaryStore: { readonly storeId: string };
}

interface SlotSession {
    readonly stores: StoreContext;
    readonly lease: Lease;
    close(): Promise<void>;
}

/**
 * @param value
 */
function hasLease(value: unknown): value is Lease {
    if (!value || typeof value !== 'object') return false;
    const lease = value as Partial<Lease>;
    return (
        typeof lease.slotId === 'string' &&
        /^slot-(0\d|1\d)$/.test(lease.slotId) &&
        typeof lease.leaseId === 'string' &&
        /^[0-9a-f]{48}$/.test(lease.leaseId)
    );
}

/**
 * @param value
 */
function isRecord(value: unknown): value is Record<string, unknown> {
    return !!value && typeof value === 'object' && !Array.isArray(value);
}

/**
 * @param value
 */
function isText(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0;
}

/**
 * @param value
 * @param slotId
 */
export function hasCompleteSlotStores(value: unknown, slotId: string): value is StoreContext {
    if (!isRecord(value) || !/^slot-(0\d|1\d)$/.test(slotId)) return false;
    const suffix = slotId.slice(-2);
    const mobile = Number(suffix) < 10;
    const validStore = (store: unknown, secondary: boolean): store is StoreContext['primaryStore'] => {
        if (
            !isRecord(store) ||
            !isText(store.storeId) ||
            !/^[0-9a-f]{24}$/.test(store.storeId) ||
            !isText(store.name) ||
            store.accountType !== (mobile ? 'mobile' : 'email')
        )
            return false;
        const manager = store.manager;
        if (
            !isRecord(manager) ||
            !isText(manager.userId) ||
            !/^[0-9a-f]{24}$/.test(manager.userId) ||
            !isText(manager.password)
        )
            return false;
        if (
            mobile
                ? manager.mobile !== `1990000${secondary ? 1 : 0}0${suffix}` || manager.countryCode !== '86'
                : manager.email !== `e2e-${secondary ? 'secondary' : 'primary'}-${suffix}@test.ordermulti.internal`
        )
            return false;
        const prefix = `e2e${suffix}${mobile ? 'm' : 'e'}${secondary ? 's' : 'p'}`;
        const member = store.member;
        return (
            isRecord(member) &&
            member.countryCode === '86' &&
            isText(member.mobile) &&
            /^199000020\d{2}$/.test(member.mobile) &&
            isText(member.name) &&
            ['waiter', 'chef', 'receptionist'].every((role) => {
                const staff = store[role];
                return (
                    isRecord(staff) &&
                    staff.account === prefix + (role === 'receptionist' ? 'recep' : role) + '01' &&
                    isText(staff.password)
                );
            })
        );
    };
    return (
        validStore(value.primaryStore, false) &&
        validStore(value.secondaryStore, true) &&
        value.primaryStore.storeId !== value.secondaryStore.storeId
    );
}

/**
 * @param origin
 */
function validateAdminOrigin(origin: string): URL {
    const base = new URL(origin);
    const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname) && base.protocol === 'http:';
    if ((!isLocal && base.origin !== 'https://api-test.admin.ordermulti.com') || base.href !== base.origin + '/')
        throw new Error('Invalid dev/test admin origin');
    return base;
}

/**
 * Node-side request headers, only for non-redirecting baseline writes to the validated admin origin.
 *
 * @param origin
 */
export function getBaselineHeaders(origin: string): Record<string, string> {
    validateAdminOrigin(origin);
    const lease: unknown = JSON.parse(process.env.E2E_PARENT_LEASE || 'null');
    const token = process.env.E2E_SLOT_ACCESS_TOKEN;
    if (!hasLease(lease) || !token || !token.trim()) throw new Error('Active E2E lease credentials are required');
    return { Authorization: 'Bearer ' + token, 'x-e2e-slot-id': lease.slotId, 'x-e2e-lease-id': lease.leaseId };
}

/**
 * Node test-runner entry point. This module must not be imported by browser bundles.
 *
 * @param origin
 * @param onLeaseLost
 * @param inherited
 */
export async function openSlotSession(
    origin: string,
    onLeaseLost: (error: Error) => void,
    inherited?: Lease,
): Promise<SlotSession> {
    const base = validateAdminOrigin(origin);
    const token = process.env.E2E_SLOT_ACCESS_TOKEN;
    if (!token || !token.trim()) throw new Error('E2E_SLOT_ACCESS_TOKEN is required');
    if (inherited !== undefined && !hasLease(inherited)) throw new Error('Invalid inherited lease');

    const post = (action: string, data: object): Promise<{ status: number; text: string }> =>
        new Promise((resolve, reject) => {
            const transport = base.protocol === 'http:' ? http : https;
            const req = transport.request(
                new URL('/dev-tools/e2e-slot/' + action, base.href),
                {
                    method: 'POST',
                    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
                },
                (res) => {
                    let body = '';
                    res.setEncoding('utf8');
                    res.on('data', (chunk) => {
                        body += chunk;
                        if (body.length > 65536) req.destroy(new Error('Slot response too large'));
                    });
                    res.on('error', reject);
                    res.on('aborted', () => reject(new Error('Incomplete slot response')));
                    res.on('end', () => resolve({ status: res.statusCode || 0, text: body }));
                },
            );
            const deadline = setTimeout(() => req.destroy(new Error('Slot ' + action + ' timed out')), 30000);
            req.on('close', () => clearTimeout(deadline));
            req.on('error', reject);
            req.end(JSON.stringify(data));
        });

    let lease: Lease = inherited;
    const accountType = process.env.E2E_SLOT_ACCOUNT_TYPE;
    if (accountType !== undefined && accountType !== 'mobile' && accountType !== 'email') {
        throw new Error('E2E_SLOT_ACCOUNT_TYPE must be mobile or email');
    }
    if (inherited && accountType && (Number(inherited.slotId.slice(-2)) < 10 ? 'mobile' : 'email') !== accountType) {
        throw new Error('Inherited lease does not match requested account type');
    }
    while (!lease) {
        const res = await post('acquire', accountType ? { accountType } : {});
        if (res.status === 409) {
            await new Promise((resolve) => setTimeout(resolve, 10000));
            continue;
        }
        if (res.status !== 201) throw new Error('Slot acquire failed: HTTP ' + res.status);
        const allocation: unknown = JSON.parse(res.text);
        if (!hasLease(allocation)) throw new Error('Invalid slot allocation');
        lease = { slotId: allocation.slotId, leaseId: allocation.leaseId };
    }

    /**
     *
     */
    async function releaseOwnedLease(): Promise<void> {
        if (inherited) return;
        const res = await post('release', lease);
        if (res.status !== 200 && res.status !== 409) throw new Error('Slot release failed: HTTP ' + res.status);
    }

    let stores: StoreContext;
    try {
        const res = await post('context', lease);
        if (res.status !== 200) throw new Error('Slot context failed: HTTP ' + res.status);
        const current: unknown = JSON.parse(res.text);
        if (!hasCompleteSlotStores(current, lease.slotId)) throw new Error('Missing current test store pair');
        stores = current;
    } catch (err) {
        await releaseOwnedLease();
        throw err;
    }

    let closed = false;
    let pending: Promise<void>;
    let timer: NodeJS.Timeout;
    /**
     *
     */
    function scheduleHeartbeat() {
        timer = setTimeout(() => {
            pending = post(inherited ? 'context' : 'heartbeat', lease)
                .then((res) => {
                    if (res.status !== 200) throw new Error('Slot is no longer active: HTTP ' + res.status);
                    if (inherited && !hasCompleteSlotStores(JSON.parse(res.text), lease.slotId))
                        throw new Error('Missing current test store pair');
                    if (!closed) scheduleHeartbeat();
                })
                .catch((err) => {
                    if (!closed) onLeaseLost(err);
                });
        }, 30000);
    }
    scheduleHeartbeat();
    return {
        stores,
        lease,
        async close() {
            if (closed) return;
            closed = true;
            clearTimeout(timer);
            if (pending) await pending;
            await releaseOwnedLease();
        },
    };
}
