'use strict'
module.exports = (sequelize, DataTypes) => {
	const User = sequelize.define(
		'User',
		{
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				primaryKey: true,
				autoIncrement: true,
			},
			email: {
				type: DataTypes.STRING,
				allowNull: true,
			},
			email_verified: {
				type: DataTypes.STRING,
				allowNull: true,
				defaultValue: false,
			},
			password: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			name: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			has_accepted_terms_and_conditions: {
				type: DataTypes.BOOLEAN,
				defaultValue: false,
			},
			meta: {
				type: DataTypes.JSONB,
				allowNull: true,
			},
		},
		{
			sequelize,
			modelName: 'User',
			tableName: 'users',
			freezeTableName: true,
			paranoid: true,
		}
	)

	User.associate = (models) => {
		User.hasMany(models.UserOrganization, {
			foreignKey: 'user_id',
			as: 'user_organizations',
		})

		User.belongsToMany(models.Organization, {
			through: models.UserOrganization,
			foreignKey: 'user_id',
			otherKey: 'organization_code',
			as: 'organization',
		})
	}

	return User
}