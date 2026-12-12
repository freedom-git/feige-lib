import { ClusterEnum } from '../../enum/cluster.enum';
import { MarketClusterQueryStatusEnum, MarketStoreSubscriptionStatusEnum } from '../../enum/market-dashboard.enum';

export interface MarketMetricComparison {
    readonly currentValue: number;
    readonly previousValue: number;
}

export interface MarketTrendPoint {
    readonly periodLabel: string;
    readonly newUserCount: number;
    readonly newStoreCount: number;
    readonly cohortActivatedStoreCount: number;
    readonly churnedStoreCount: number;
    readonly activeSubscribedStoreCount: number;
    readonly highFrequencySubscribedStoreCount: number;
    readonly permanentActiveStoreCount: number;
    readonly paidValidActiveStoreCount: number;
    readonly trialValidActiveStoreCount: number;
    readonly totalOrderCount: number;
    readonly validOrderCount: number;
    readonly qrValidOrderCount: number;
    readonly tableValidOrderCount: number;
    readonly buffetValidOrderCount: number;
    readonly serialValidOrderCount: number;
    readonly takeoutValidOrderCount: number;
    readonly fastOrderValidOrderCount: number;
}

export interface MarketStoreSubscriptionBucket {
    readonly bucketKey: string;
    readonly permanentCount: number;
    readonly paidValidCount: number;
    readonly paidExpiredCount: number;
    readonly trialValidCount: number;
    readonly trialExpiredCount: number;
}

export interface MarketCountBucket {
    readonly bucketKey: string;
    readonly count: number;
}

export interface MarketPeriodGroupBucket {
    readonly periodLabel: string;
    readonly groupKey: string;
    readonly count: number;
}

export interface MarketDashboardDistributions {
    readonly storeCountBySubscription: Record<MarketStoreSubscriptionStatusEnum, number>;
    readonly paidValidAnnualFeeRmb: number;
    readonly paidExpiredAnnualFeeRmb: number;
    readonly newStoresByMonth: MarketStoreSubscriptionBucket[];
    readonly storesByRenewPrice: MarketStoreSubscriptionBucket[];
    readonly storesByExpiryMonth: MarketStoreSubscriptionBucket[];
    readonly storesByActivatedYears: MarketStoreSubscriptionBucket[];
    readonly storesByCountry: MarketStoreSubscriptionBucket[];
    readonly usersByCountry: MarketCountBucket[];
    readonly newUsersByMonthAndCountry: MarketPeriodGroupBucket[];
    readonly storesByCurrencyAndLang: Record<'currency' | 'defaultLang' | 'timeZoneNum', MarketCountBucket[]>;
    readonly storeScaleDistributions: Record<
        | 'areas'
        | 'tables'
        | 'dishes'
        | 'classifications'
        | 'specifications'
        | 'receptionPrinters'
        | 'chefPrinters'
        | 'labelPrinters'
        | 'tableLimit'
        | 'dishLimit',
        MarketCountBucket[]
    >;
    readonly paidOrderAmountByCurrency: Record<string, number>;
}

export interface MarketClusterStatusInfo {
    readonly cluster: ClusterEnum;
    readonly name: string;
    readonly queryStatus: MarketClusterQueryStatusEnum;
}

export interface MarketDashboardOverview {
    readonly newUsers: MarketMetricComparison;
    readonly newStores: MarketMetricComparison;
    readonly cohortActivatedStores: MarketMetricComparison;
    readonly churnedStores: MarketMetricComparison;
    readonly activeSubscribedStores: MarketMetricComparison;
    readonly highFrequencySubscribedStores: MarketMetricComparison;
    readonly activeStores: MarketMetricComparison;
    readonly totalOrderCount: number;
    readonly validOrders: MarketMetricComparison;
    readonly qrValidOrderCount: number;
    readonly averageDailyActiveStoresIn30Days: number;
    readonly activeStoresIn30Days: number;
    readonly trends: MarketTrendPoint[];
    readonly distributions: MarketDashboardDistributions;
    readonly clusterStatuses: MarketClusterStatusInfo[];
}
