import { ClusterEnum } from '../../enum/cluster.enum';
import { MarketClusterQueryStatusEnum, MarketStoreSubscriptionStatusEnum } from '../../enum/market-dashboard.enum';

export interface MarketStoreTrendPoint {
    readonly periodLabel: string;
    readonly permanentCount: number;
    readonly paidValidCount: number;
    readonly paidExpiredCount: number;
    readonly trialValidCount: number;
    readonly trialExpiredCount: number;
    readonly permanentActiveStoreCount: number;
    readonly paidValidActiveStoreCount: number;
    readonly trialValidActiveStoreCount: number;
    readonly highFrequencySubscribedStoreCount: number;
    readonly everOrderedStoreCount: number;
    readonly paidValidAnnualFeeRmb: number;
    readonly activePaidAnnualFeeRmb: number;
    readonly paidExpiredAnnualFeeRmb: number;
}

export interface MarketCountryTrendSeries {
    readonly countryCode: string;
    readonly totalStoreCount: number;
    readonly recent30dValidOrderCount: number;
    readonly cohortTrends: MarketStoreTrendPoint[];
    readonly stockTrends: MarketStoreTrendPoint[];
}

export interface MarketOrderTrendPoint {
    readonly periodLabel: string;
    readonly totalOrderCount: number;
    readonly validOrderCount: number;
    readonly qrValidOrderCount: number;
    readonly activeStoreCount: number;
    readonly tableValidOrderCount: number;
    readonly buffetValidOrderCount: number;
    readonly serialValidOrderCount: number;
    readonly takeoutValidOrderCount: number;
    readonly fastOrderValidOrderCount: number;
    readonly estimatedRmbPaidAmount: number;
    readonly paidByCurrency: Record<string, { paidAmount: number; validOrderCount: number }>;
}

export interface MarketTargetStoreInfo {
    readonly cluster: ClusterEnum;
    readonly storeId: string;
    readonly userId: string;
    readonly storeName: string | null;
    readonly countryCode: string;
    readonly currency: string;
    readonly subscriptionStatus: MarketStoreSubscriptionStatusEnum;
}

export interface MarketExpiringStoreItem {
    readonly renewPriceRmb: number;
    readonly agentId: string | null;
    readonly agentName: string | null;
    readonly isOfficialDirect: boolean;
    readonly cluster: ClusterEnum;
    readonly storeId: string;
    readonly storeName: string | null;
    readonly countryCode: string;
    readonly expiresAt: string;
    readonly recent30dValidOrderCount: number;
    readonly contactPhone: string | null;
    readonly contactEmail: string | null;
}

export interface MarketHighIntentStoreItem {
    readonly avgDailyValidOrderCount: number;
    readonly recentValidOrderCount: number;
    readonly totalDishes: number;
    readonly agentId: string | null;
    readonly agentName: string | null;
    readonly isOfficialDirect: boolean;
    readonly subscriptionStatus: MarketStoreSubscriptionStatusEnum;
    readonly trialExpiresAt: string | null;
    readonly cluster: ClusterEnum;
    readonly storeId: string;
    readonly storeName: string | null;
    readonly countryCode: string;
    readonly contactPhone: string | null;
    readonly contactEmail: string | null;
}

export interface MarketStoreSubscriptionBucket {
    readonly bucketKey: string;
    readonly permanentCount: number;
    readonly paidValidCount: number;
    readonly paidExpiredCount: number;
    readonly trialValidCount: number;
    readonly trialExpiredCount: number;
}

export interface MarketDashboardDistributions {
    readonly storesByRenewPrice: MarketStoreSubscriptionBucket[];
    readonly storesByActivatedYears: MarketStoreSubscriptionBucket[];
    readonly storesByScale: Record<
        'tables' | 'dishes' | 'receptionPrinters' | 'chefPrinters' | 'labelPrinters',
        MarketStoreSubscriptionBucket[]
    >;
}

export interface MarketClusterStatusInfo {
    readonly cluster: ClusterEnum;
    readonly name: string;
    readonly queryStatus: MarketClusterQueryStatusEnum;
}

export interface MarketDashboardOverview {
    readonly isCalculating: boolean;
    readonly cohortStoreTrends: MarketStoreTrendPoint[];
    readonly stockStoreTrends: MarketStoreTrendPoint[];
    readonly expiringStoresIn30Days: MarketExpiringStoreItem[];
    readonly highIntentNewStores: MarketHighIntentStoreItem[];
    readonly countryTrends: MarketCountryTrendSeries[];
    readonly orderTrends: MarketOrderTrendPoint[];
    readonly targetStore: MarketTargetStoreInfo | null;
    readonly distributions: MarketDashboardDistributions;
    readonly clusterStatuses: MarketClusterStatusInfo[];
}
