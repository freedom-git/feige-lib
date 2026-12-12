import {
    CONST,
    Checkout,
    Content,
    Order,
    OrderTypeEnum,
    PrintTypeEnum,
    Task,
    isAutoPrintOpenTableTicketEnabled,
    isEmptyOpenTableOrder,
    isManualOpenTableEnabled,
    isOnlyOpenTableTicketQrOrderEnabled,
} from '../index';

describe('manual open table helpers', () => {
    it('evaluates full parent-child ancestor chain for store settings', () => {
        expect(isManualOpenTableEnabled(undefined)).toBe(false);
        expect(isManualOpenTableEnabled({})).toBe(false);
        expect(isManualOpenTableEnabled({ manualOpenTable: true })).toBe(true);

        expect(
            isAutoPrintOpenTableTicketEnabled({
                manualOpenTable: false,
                autoPrintOpenTableTicket: true,
            }),
        ).toBe(false);
        expect(
            isAutoPrintOpenTableTicketEnabled({
                manualOpenTable: true,
                autoPrintOpenTableTicket: true,
            }),
        ).toBe(true);

        expect(
            isOnlyOpenTableTicketQrOrderEnabled({
                manualOpenTable: true,
                autoPrintOpenTableTicket: false,
                onlyOpenTableTicketQrOrder: true,
            }),
        ).toBe(false);
        expect(
            isOnlyOpenTableTicketQrOrderEnabled({
                manualOpenTable: false,
                autoPrintOpenTableTicket: true,
                onlyOpenTableTicketQrOrder: true,
            }),
        ).toBe(false);
        expect(
            isOnlyOpenTableTicketQrOrderEnabled({
                manualOpenTable: true,
                autoPrintOpenTableTicket: true,
                onlyOpenTableTicketQrOrder: true,
            }),
        ).toBe(true);
    });

    it('detects empty opened table orders across normal and buffet modes', () => {
        const baseEmptyTable: Partial<Order> = {
            tableNum: '2',
            type: OrderTypeEnum.Table,
            status: CONST.STATUS.PROCESSING,
            content: [],
            tasks: [({ type: CONST.TASK_TYPE.CLEAN } as unknown) as Task],
            checkout: [],
            payed: false,
        };
        expect(isEmptyOpenTableOrder(baseEmptyTable)).toBe(true);
        expect(
            isEmptyOpenTableOrder({
                ...baseEmptyTable,
                type: OrderTypeEnum.Buffet,
                adultNum: 2,
                childNum: 1,
            }),
        ).toBe(true);

        expect(
            isEmptyOpenTableOrder({
                ...baseEmptyTable,
                content: [({ count: 1 } as unknown) as Content],
            }),
        ).toBe(false);
        expect(
            isEmptyOpenTableOrder({
                ...baseEmptyTable,
                tasks: [({ type: CONST.TASK_TYPE.APPEND, status: CONST.STATUS.PROCESSING } as unknown) as Task],
            }),
        ).toBe(false);
        expect(
            isEmptyOpenTableOrder({
                ...baseEmptyTable,
                checkout: [({ amount: 100, retreated: false } as unknown) as Checkout],
            }),
        ).toBe(false);
        expect(
            isEmptyOpenTableOrder({
                ...baseEmptyTable,
                checkout: [({ amount: 100, retreated: true } as unknown) as Checkout],
            }),
        ).toBe(false);
        expect(
            isEmptyOpenTableOrder({
                ...baseEmptyTable,
                status: CONST.STATUS.FINISHED,
            }),
        ).toBe(false);
        expect(
            isEmptyOpenTableOrder({
                ...baseEmptyTable,
                tableNum: undefined,
                type: OrderTypeEnum.Serial,
            }),
        ).toBe(false);
        expect(PrintTypeEnum.OpenTableTicket).toBe('openTableTicket');
    });
});
