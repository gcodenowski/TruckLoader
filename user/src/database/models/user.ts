'use strict';

import {
    DataTypes,
    type Model,
    type ModelStatic,
    type Sequelize,
} from "sequelize";

// Defining what a row looks like
type UserAttributes = {
    id: number;
    name: string;
    username: string;
    status: string;
    password: string;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date | null;
};

// Can omit id, created_at, updated_at, deleted_at since they're auto-managed
type UserCreationAttributes = Omit<UserAttributes, "id" | "created_at" | "updated_at" | "deleted_at">;

export default function (
    sequelize: Sequelize,
    _dataTypes: typeof DataTypes,
): ModelStatic<Model<UserAttributes, UserCreationAttributes>> {
    const User = sequelize.define<
        Model<UserAttributes, UserCreationAttributes>
    >(
        "User",
        {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                primaryKey: true,
                autoIncrement: true,
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            username: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            status: {
                type: DataTypes.STRING,
                allowNull: false,
                defaultValue: 'ACTIVE',
            },
            password: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            created_at: {
                type: DataTypes.DATE,
                allowNull: false,
            },
            updated_at: {
                type: DataTypes.DATE,
                allowNull: false,
            },
            deleted_at: {
                type: DataTypes.DATE,
                allowNull: true,
            },
        },
        {
            tableName: 'users',
            underscored: true,
            paranoid: true,
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            deletedAt: 'deleted_at',
        },
    );

    return User;
}
