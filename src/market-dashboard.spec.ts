import {
    ClusterEnum,
    MarketClusterQueryStatusEnum,
    MarketProtocolConstants,
    MarketStoreSubscriptionStatusEnum,
    MarketTimeUnitEnum,
} from './index';

describe('Market Dashboard shared contracts', () => {
    it('exports ClusterEnum without Admin prefix and without duplicate FilterEnum', () => {
        expect(ClusterEnum.Azure).toBe('azure');
        expect(ClusterEnum.Aliyun).toBe('aliyun');
        expect(Object.values(ClusterEnum)).toEqual(['azure', 'aliyun']);
    });

    it('exports five store subscription statuses, time units, and protocol version', () => {
        expect(MarketProtocolConstants.MARKET_API_VERSION).toBe('1');
        expect(Object.values(MarketTimeUnitEnum)).toEqual(['day', 'week', 'month']);
        expect(Object.values(MarketStoreSubscriptionStatusEnum)).toEqual([
            'permanent',
            'paid_valid',
            'paid_expired',
            'trial_valid',
            'trial_expired',
        ]);
        expect(Object.values(MarketClusterQueryStatusEnum)).toEqual(['ok', 'unavailable', 'version_mismatch']);
    });
});
