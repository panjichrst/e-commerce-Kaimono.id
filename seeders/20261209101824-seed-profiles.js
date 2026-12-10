'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    let data = require("../data/profile.json")
    data.forEach(el => {
      delete el.id,
      el.createdAt = el.updatedAt = new Date()
    })
    await queryInterface.bulkInsert('Profiles', data, {})
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Profiles', null, {})
  }
};