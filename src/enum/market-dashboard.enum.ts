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
 * 市场看板跨集群查询协议常量与静态货币折算人民币参考汇率表
 */
export class MarketProtocolConstants {
    public static readonly MARKET_API_VERSION = '2';

    public static readonly CURRENCY_TO_RMB_RATES: Readonly<Record<string, number>> = Object.freeze({
        '¥': 1,
        '￥': 0.048,
        $: 7.25,
        '€': 7.8,
        '₫': 0.00029,
        đ: 0.00029,
        '￡': 9.2,
        '£': 9.2,
        '₱': 0.125,
        RSD: 0.067,
        RM: 1.62,
        'S/. ': 1.94,
        'S/.': 1.94,
        AED: 1.97,
        Ft: 0.02,
        Fr: 8.2,
        kr: 0.85,
        '₨': 0.086,
        Sh: 0.056,
        '₩': 0.0052,
        '₭': 0.00033,
        K: 0.0034,
        '฿': 0.21,
        '₺': 0.21,
        zł: 1.82,
        '₴': 0.175,
        R$: 1.25,
        Kč: 0.31,
        MXN$: 0.36,
        HK$: 0.93,
        '₽': 0.075,
        Br: 2.2,
        '₸': 0.015,
        '₪': 1.98,
        '﷼': 0.00017,
        '؋': 0.105,
        ЅМ: 0.67,
        'ج.م': 0.145,
        دج: 0.054,
        Nfk: 0.48,
        '₮': 0.0021,
        'ر.س': 1.93,
        лв: 3.99,
        DH: 0.72,
        Kz: 0.008,
    });
}
