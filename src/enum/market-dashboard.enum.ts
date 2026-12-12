export enum MarketTimeUnitEnum {
    Day = 'day',
    Week = 'week',
    Month = 'month',
}

export enum MarketStoreSubscriptionStatusEnum {
    Permanent = 'permanent',
    PaidValid = 'paid_valid',
    PaidExpired = 'paid_expired',
    TrialValid = 'trial_valid',
    TrialExpired = 'trial_expired',
}

export enum MarketClusterQueryStatusEnum {
    Ok = 'ok',
    Unavailable = 'unavailable',
    VersionMismatch = 'version_mismatch',
}

/**
 * 市场看板跨集群查询协议常量
 */
export class MarketProtocolConstants {
    public static readonly MARKET_API_VERSION = '1';
}
