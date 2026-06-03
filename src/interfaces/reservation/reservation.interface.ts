import { ReservationStatusEnum } from '../../enum/reservation.enum';
import { DishType } from '../../enum/dish.enum';

export interface ReservationDish {
    readonly dishId: string;
    readonly count: number;
    /** Used to flag weight-priced dishes. */
    readonly type: DishType;
    /** For dishes priced by weight. Only meaningful when type === DishType.Weigh. */
    readonly weight?: number;
    readonly specifications?: Array<{
        readonly _id: string;
        readonly selectedItems: string[];
    }>;
    readonly note?: string;
}

export interface Reservation {
    readonly _id: string;
    readonly storeId: string;
    /** ISO local string "YYYY-MM-DDTHH:mm" — no seconds, no timezone. */
    readonly reservationTime: string;
    readonly headcount: number;
    readonly contactName: string;
    readonly contactPhone?: string;
    readonly contactEmail?: string;
    readonly tableNum?: string;
    readonly reservationNote?: string;
    readonly dishes: ReservationDish[];
    readonly status: ReservationStatusEnum;
    /**
     * `Date` inside the server process (mongoose returns a Date instance);
     * ISO `string` once the document has crossed JSON.stringify (HTTP wire,
     * app side). Same dual-shape convention as `BaseOrder.date`. Normalize
     * with `new Date(addTime)` if you need to do math — that constructor
     * accepts either form.
     */
    readonly addTime: Date | string;
    readonly operatorId?: string;
    /**
     * Set when this reservation has been bound to a real order via
     * POST /orders. Optional: a reservation can also be marked COMPLETED
     * without a backing order (e.g. manual no-show close-out).
     */
    readonly boundOrderId?: string;
    /** Mongoose default version key — present on every document. */
    readonly __v?: number;
}
