import { calcLeft, calcReceivablePrice, CONST, Order, TaxTypeEnum } from '../index';
import { order as taxOrder } from '../../josn-hub/orders/tax-order';

/**
 * @param withTax
 */
function createOrder(withTax = false): Order {
    return {
        ...taxOrder,
        checkout: [],
        content: [
            {
                ...taxOrder.content[0],
                count: 1,
                dishSnapshot: {
                    ...taxOrder.content[0].dishSnapshot,
                    price: 123,
                    selectedSpecifications: [],
                    noFullOrderDiscount: false,
                    taxes: withTax ? [{ name: 'Tax', rate: 0.11 }] : [],
                },
            },
        ],
        taxType: TaxTypeEnum.PriceNoTaxBindDish,
    };
}

describe('currency settlement precision', () => {
    it.each(CONST.LARGE_CURRENCY)('floors all fractional boundaries for %s', (currency) => {
        [0.01, 0.49, 0.5, 0.99].forEach((fraction) => {
            expect(calcLeft(123 + fraction, 0, currency)).toBe(123);
        });
    });

    it('keeps discount and tax precision until settling the final balance', () => {
        const discount = [{ type: CONST.RECEIVABLE_PROCESSING_TYPE.DISCOUNT.TYPE, value: 7.7 }];
        const discounted = calcReceivablePrice(createOrder(), discount);
        expect(discounted.receivablePrice).toBe(94.71);
        expect(calcLeft(discounted.receivablePrice, 0, '￥')).toBe(94);

        const taxed = calcReceivablePrice(createOrder(true), []);
        expect(taxed.receivablePrice).toBe(136.53);
        expect(calcLeft(taxed.receivablePrice, 0, '￥')).toBe(136);

        const both = calcReceivablePrice(createOrder(true), discount);
        expect(both.taxArr).toEqual([{ name: 'Tax(11%)', volume: 10.42 }]);
        expect(both.receivablePrice).toBe(105.13);
        expect(calcLeft(both.receivablePrice, 0, '￥')).toBe(105);
    });

    it('settles partial payments and change using integer amounts', () => {
        expect(calcLeft(94.71, 40, '￥')).toBe(54);
        expect(calcLeft(94.71, 94, '￥')).toBe(0);
        expect(calcLeft(100, calcLeft(94.71, 0, '￥'))).toBe(6);
    });

    it('preserves historical fractional payments before settling the remaining balance', () => {
        expect(calcLeft(94.71, 40.71, '￥')).toBe(54);
        expect(calcLeft(94.71, 94.71, '￥')).toBe(0);
        expect(calcLeft(94.71, 95, '￥')).toBe(-1);
    });

    it('does not hide a negative balance smaller than one unit', () => {
        expect(calcLeft(0, 0.01, '￥')).toBe(-1);
    });

    it('preserves two-decimal precision for ordinary currencies and existing callers', () => {
        expect(calcLeft(94.71, 40, '$')).toBe(54.71);
        expect(calcLeft(94.71, 40)).toBe(54.71);
        expect(calcLeft(100.5, 94.71, '$')).toBe(5.79);
    });
});
