import {
    DishType,
    Order,
    Store,
    CONST,
    getNameFromNames,
    Content,
    calcBuffetTotalPrice,
    calcContentPrice,
    OrderTypeEnum,
} from '../index';

export interface PrinteDishInfo {
    name: string;
    count: number;
    price: number;
    specifications: string[];
    note?: string;
}

/**
 *
 */
export function getDishArrFromContents({
    contents,
    lang,
    order,
    showBuffet,
    text,
    addSpecificationsAfterName,
}: {
    contents: Content[];
    lang: string;
    order: Order;
    showBuffet?: boolean;
    text?: {
        adult: string;
        child: string;
    };
    addSpecificationsAfterName?: boolean;
}): PrinteDishInfo[] {
    const result: PrinteDishInfo[] = contents.map((dishGroup) => {
        const selectedNames = [];
        dishGroup.dishSnapshot.selectedSpecifications.forEach((selectedItems) => {
            selectedItems.content.forEach((tag) => {
                selectedNames.push(tag.name);
            });
        });
        let name = getNameFromNames(dishGroup.dishSnapshot.names, lang, CONST.DEFALUT_LANGUAGE) || '';
        if (dishGroup.dishSnapshot.type === DishType.Weigh) {
            name += `(${dishGroup.weight}${
                getNameFromNames(dishGroup.dishSnapshot.units, lang, CONST.DEFALUT_LANGUAGE) || ''
            })`;
        }
        return {
            name,
            count: dishGroup.count,
            price:
                calcContentPrice({
                    orderContentItem: dishGroup,
                    buffetItem: order.buffet?.snapshot,
                    orderType: order.type,
                    adultNum: order.adultNum,
                    childNum: order.childNum,
                    contents: order.content,
                }) / dishGroup.count,
            specifications: selectedNames,
            note: dishGroup.note,
        };
    });
    if (showBuffet && order.type === OrderTypeEnum.Buffet) {
        const specifications = [];
        if (order.adultNum) {
            specifications.push(`${text?.adult}${order.adultNum}`);
        }
        if (order.childNum) {
            specifications.push(`${text?.child}${order.childNum}`);
        }
        result.unshift({
            name: getNameFromNames(order.buffet.snapshot.names, lang, CONST.DEFALUT_LANGUAGE),
            count: 1,
            price: calcBuffetTotalPrice(order.buffet.snapshot, order.adultNum, order.childNum),
            specifications: specifications,
        });
    }
    if (addSpecificationsAfterName) {
        result.forEach((item) => {
            item.name += item.specifications.length > 0 ? `(${item.specifications.join()})` : '';
        });
    }
    return result;
}

/**
 * 判断店铺是否开启【手动开台】
 *
 * @param {object} [setting] 店铺设置
 * @returns {boolean} 是否开启手动开台
 */
export function isManualOpenTableEnabled(setting?: Partial<Store['setting']> | null): boolean {
    return Boolean(setting && setting.manualOpenTable);
}

/**
 * 判断店铺【开台自动打印开台单】是否生效（需父开关【手动开台】同时开启）
 *
 * @param {object} [setting] 店铺设置
 * @returns {boolean} 是否生效
 */
export function isAutoPrintOpenTableTicketEnabled(setting?: Partial<Store['setting']> | null): boolean {
    return Boolean(setting && setting.manualOpenTable && setting.autoPrintOpenTableTicket);
}

/**
 * 判断店铺【仅允许开台单二维码下单】是否生效（需上级父开关全部同时开启）
 *
 * @param {object} [setting] 店铺设置
 * @returns {boolean} 是否生效
 */
export function isOnlyOpenTableTicketQrOrderEnabled(setting?: Partial<Store['setting']> | null): boolean {
    return Boolean(
        setting && setting.manualOpenTable && setting.autoPrintOpenTableTicket && setting.onlyOpenTableTicketQrOrder,
    );
}

/**
 * 判断订单是否为尚未点过任何菜品、无待处理加菜任务且无任何收款记录的已开台空桌单
 *
 * @param {object} [order] 订单对象
 * @returns {boolean} 是否可按空台执行取消开台
 */
export function isEmptyOpenTableOrder(order?: Partial<Order> | null): boolean {
    if (!order || !order.tableNum) {
        return false;
    }
    if (order.type !== OrderTypeEnum.Table && order.type !== OrderTypeEnum.Buffet) {
        return false;
    }
    if (order.status !== CONST.STATUS.PENDING && order.status !== CONST.STATUS.PROCESSING) {
        return false;
    }
    if (order.content && order.content.length > 0) {
        return false;
    }
    if (
        order.tasks &&
        order.tasks.some((task) => task.type === CONST.TASK_TYPE.APPEND && task.status !== CONST.STATUS.CANCELLED)
    ) {
        return false;
    }
    if (order.payed || (order.checkout && order.checkout.length > 0)) {
        return false;
    }
    return true;
}
