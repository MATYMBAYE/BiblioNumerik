'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Emprunts', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      livre_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Livres',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      date_emprunt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      date_retour_prevue: {
        type: Sequelize.DATE,
        allowNull: false
      },
      date_retour: {
        type: Sequelize.DATE
      },
      statut: {
        type: Sequelize.ENUM('en_cours', 'retourne', 'retard'),
        defaultValue: 'en_cours',
        allowNull: false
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
    await queryInterface.dropTable('Emprunts');
  }
};