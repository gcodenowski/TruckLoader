/*
    * Model file to define the Truck table
*/

import {
    DataTypes,
    type Model,
    type ModelStatic,
    type Sequelize,
} from "sequelize";

// Defining what a row looks like
type TruckAttributes = {
    id: number;
    name: string;
    type: "small" | "medium" | "large";
};

// Can omit id since it auto increments
type TruckCreationAttributes = Omit<TruckAttributes, "id">;

export default function (
    sequelize: Sequelize,
    _dataTypes: typeof DataTypes,
): ModelStatic<Model<TruckAttributes, TruckCreationAttributes>> {
    const Truck = sequelize.define<
    Model<TruckAttributes, TruckCreationAttributes>>(
        "Truck",
        {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                primaryKey: true,
                autoIncrement: true
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            type: {
                // Only 'small', 'medium' and 'large' are allowed
                type: DataTypes.STRING,
                allowNull: false,
            },
        },
        {
            tableName: "trucks",
            underscored: true,
            paranoid: true, // deleted_at timestamp instead of removing
            timestamps: true,
            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
        },
    );

    return Truck;
}
