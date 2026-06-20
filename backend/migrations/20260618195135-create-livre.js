'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Livres', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      categorie_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Categories',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      titre: {
        type: Sequelize.STRING,
        allowNull: false
      },
      auteur: {
        type: Sequelize.STRING,
        allowNull: false
      },
      auteur_biographie: {
        type: Sequelize.TEXT
      },
      isbn: {
        type: Sequelize.STRING
      },
      description: {
        type: Sequelize.TEXT
      },
      fichier_pdf: {
        type: Sequelize.STRING
      },
      couverture: {
        type: Sequelize.STRING
      },
      disponible: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Livres');
  }
};