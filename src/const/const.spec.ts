import { CONST, PublicContactChannel, PublicContacts, StoreSupportContactsResponse, Agent } from '../index';

type AssertAssignable<T, U extends T> = U;
type AgentPublicContactsContract = AssertAssignable<PublicContacts | undefined, Agent['publicContacts']>;
type StoreContactsContract = AssertAssignable<PublicContacts, StoreSupportContactsResponse['contacts']>;
const _typeContracts: [AgentPublicContactsContract, StoreContactsContract] = [undefined, {}];
void _typeContracts;

describe('CONST global probation, public contact channels, and AREA_CODE catalog', () => {
    it('sets global PROBATION to 14 days and defines ordered 7 public contact channels', () => {
        expect(CONST.PROBATION).toBe(14);
        const expectedChannels: readonly PublicContactChannel[] = [
            'phone',
            'email',
            'whatsapp',
            'wechat',
            'zalo',
            'line',
            'telegram',
        ];
        expect(CONST.PUBLIC_CONTACT_CHANNELS).toEqual(expectedChannels);
    });

    it('removes hardcoded setting.agent from AREA_CODE while preserving store creation currency, timezone, and cashDenominations', () => {
        for (const item of CONST.AREA_CODE) {
            if (item.setting) {
                expect('agent' in (item.setting as Record<string, unknown>)).toBe(false);
            }
        }
        const angola = CONST.AREA_CODE.find((item) => item.countryCode === 'AO');
        const australia = CONST.AREA_CODE.find((item) => item.countryCode === 'AU');
        const canada = CONST.AREA_CODE.find((item) => item.countryCode === 'CA');
        const vietnam = CONST.AREA_CODE.find((item) => item.countryCode === 'VN');

        expect(angola && angola.setting).toEqual({
            defaultCurrency: CONST.CURRENCY_SYMBOL.AOA,
            timeZoneNum: 1,
        });
        expect(australia && australia.setting).toEqual({
            defaultCurrency: '$',
            timeZoneNum: 10,
        });
        expect(canada && canada.setting).toEqual({
            defaultCurrency: '$',
            timeZoneNum: -5,
        });
        expect(vietnam && vietnam.setting).toEqual({
            defaultCurrency: '₫',
            timeZoneNum: 7,
            cashDenominations: [500000, 200000, 100000, 50000, 20000, 10000, 5000, 2000, 1000],
        });
    });

    it('ensures every AREA_CODE item has a unique standard uppercase 2-letter ISO countryCode without legacy YU/ZR', () => {
        const seen = new Set<string>();
        for (const item of CONST.AREA_CODE) {
            expect(item.countryCode).toMatch(/^[A-Z]{2}$/);
            expect(seen.has(item.countryCode)).toBe(false);
            seen.add(item.countryCode);
        }
        expect(seen.has('YU')).toBe(false);
        expect(seen.has('ZR')).toBe(false);
        for (const requiredCode of ['CD', 'CG', 'RS', 'HR', 'BA', 'ME', 'MK', 'RW', 'TL', 'BT', 'LC', 'VC']) {
            expect(seen.has(requiredCode)).toBe(true);
        }
    });
});
