/*
 * Truck - a single truck that must be loaded at all stations in order
 * id serves as the primary key, name is used to store the truck model name
 */

export type Truck = {
    id: number;
    name: string;
    type: 'small' | 'medium' | 'large';
}
