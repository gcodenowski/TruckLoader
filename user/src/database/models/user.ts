'use strict';

import {
  Sequelize,
  DataTypes,
  Model,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';

export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare username: string;
  declare status: CreationOptional<string>;
  declare password: string;
  declare created_at: Date;
  declare updated_at: Date;
  declare deleted_at: CreationOptional<Date | null>;

  static associate(models: Record<string, any>): void {
    // Define associations here
  }
}

export default (sequelize: Sequelize, dataTypes: typeof DataTypes): typeof User => {
  User.init(
    {
      id: {
        type: dataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: dataTypes.STRING,
        allowNull: false,
      },
      username: {
        type: dataTypes.STRING,
        allowNull: false,
      },
      status: {
        type: dataTypes.STRING,
        allowNull: false,
        defaultValue: 'ACTIVE',
      },
      password: {
        type: dataTypes.STRING,
        allowNull: false,
      },
      created_at: {
        type: dataTypes.DATE,
        allowNull: false,
      },
      updated_at: {
        type: dataTypes.DATE,
        allowNull: false,
      },
      deleted_at: {
        type: dataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      tableName: 'users',
      underscored: true,
      paranoid: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      deletedAt: 'deleted_at',
    }
  );

  return User;
};