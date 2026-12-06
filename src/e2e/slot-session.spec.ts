import { randomBytes } from 'crypto';
import { hasCompleteSlotStores } from './slot-session';

/**
 * @param email
 * @param secondary
 */
function store(email: boolean, secondary: boolean) {
    const suffix = email ? '10' : '00';
    const prefix = `e2e${suffix}${email ? 'e' : 'm'}${secondary ? 's' : 'p'}`;
    const id = () => randomBytes(12).toString('hex');
    const staff = (role: string) => ({ account: `${prefix}${role}01`, password: id() });
    return {
        storeId: id(),
        name: `${prefix} 测试店铺`,
        accountType: email ? 'email' : 'mobile',
        manager: {
            userId: id(),
            password: id(),
            ...(email
                ? { email: `e2e-${secondary ? 'secondary' : 'primary'}-${suffix}@test.ordermulti.internal` }
                : { countryCode: '86', mobile: secondary ? '19900001000' : '19900000000' }),
        },
        waiter: staff('waiter'),
        chef: staff('chef'),
        receptionist: staff('recep'),
        member: { name: `${prefix} 会员`, mobile: '19900002000', countryCode: '86' },
    };
}

for (const email of [false, true]) {
    const slot = email ? 'slot-10' : 'slot-00';
    it(`${slot} 的双店都须具备对应的店长、员工、前台和会员`, () => {
        const primaryStore = store(email, false);
        const secondaryStore = store(email, true);
        expect(hasCompleteSlotStores({ primaryStore, secondaryStore }, slot)).toBe(true);
        for (const key of ['manager', 'waiter', 'chef', 'receptionist', 'member']) {
            expect(
                hasCompleteSlotStores({ primaryStore, secondaryStore: { ...secondaryStore, [key]: undefined } }, slot),
            ).toBe(false);
        }
        expect(
            hasCompleteSlotStores(
                { primaryStore: { ...primaryStore, waiter: secondaryStore.waiter }, secondaryStore },
                slot,
            ),
        ).toBe(false);
        expect(hasCompleteSlotStores({ primaryStore, secondaryStore }, email ? 'slot-00' : 'slot-10')).toBe(false);
    });
}
