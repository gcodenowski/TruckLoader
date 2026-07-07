'use strict';

require('dotenv').config();
const bcrypt = require('bcrypt');

module.exports = {
  async up(queryInterface, Sequelize) {
    const username = process.env.DEFAULT_USERNAME;
    const password = process.env.DEFAULT_PASSWORD;

    if (!username || !password) {
      throw new Error('DEFAULT_USERNAME and DEFAULT_PASSWORD must be defined in the .env file.');
    }

    const existingUsers = await queryInterface.sequelize.query(
      `
      SELECT id
      FROM users
      WHERE username = :username
      LIMIT 1;
      `,
      {
        replacements: { username },
        type: Sequelize.QueryTypes.SELECT,
      }
    );

    if (existingUsers.length === 0) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await queryInterface.bulkInsert('users', [
        {
          username,
          name: username,
          status: 'ACTIVE',
          password: hashedPassword,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
    } else {
      console.log(`User '${username}' already exists. Skipping seed.`);
    }
  },

  async down(queryInterface, _Sequelize) {
    const username = process.env.DEFAULT_USERNAME;

    await queryInterface.bulkDelete(
      'users',
      {
        username,
      },
      {}
    );
  },
};
