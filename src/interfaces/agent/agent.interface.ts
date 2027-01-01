import { Activation } from '../store/subscription.interface';
import { PublicContacts } from '../common/public-contacts.interface';

// @blueprint feige-lib-agent-interface 供主业务服务端与运营管理后台共同引用的代理商文档与线下批发套餐接口。
export interface AgentPackage {
    readonly _id: string;
    readonly name: string;
    readonly extendedDays: number;
    readonly price: number;
    readonly activation: Activation;
}

export interface Agent {
    readonly _id: string;
    readonly mobile: string;
    readonly name: string;
    readonly district: string;
    readonly countryCode: string;
    readonly password?: string;
    readonly salt?: string;
    readonly rate?: number | string;
    readonly createDate?: Date;
    readonly isOfficialDirect: boolean;
    readonly disabled: boolean;
    readonly serviceCountry?: string | null;
    readonly isExclusive: boolean;
    readonly publicContacts?: PublicContacts;
    readonly packages?: readonly AgentPackage[];
}
