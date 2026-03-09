import { Dish } from './dish.interface';
import { Classification } from './classification.interface';
import { Specification } from './specification.interface';

export interface MenuExportData {
    version: string;
    exportedAt: string;
    storeId?: string;
    storeNames?: object;
    dishes: Dish[];
    classifications: Classification[];
    specifications: Specification[];
}
