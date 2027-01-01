// @blueprint feige-lib-public-contacts-interface 描述官方客服、代理商及多端通用的七项可选纯文本联系渠道。
export type PublicContactChannel = 'phone' | 'email' | 'whatsapp' | 'wechat' | 'zalo' | 'line' | 'telegram';

export interface PublicContacts {
    readonly phone?: string;
    readonly email?: string;
    readonly whatsapp?: string;
    readonly wechat?: string;
    readonly zalo?: string;
    readonly line?: string;
    readonly telegram?: string;
}

// @blueprint feige-lib-support-contacts-response-interface 返回门店解析后的非空客服联系渠道及是否命中本地服务商标识。
export interface StoreSupportContactsResponse {
    readonly isLocalProvider: boolean;
    readonly contacts: PublicContacts;
}
