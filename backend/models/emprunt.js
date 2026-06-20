'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Emprunt extends Model {
    static associate(models) {
      Emprunt.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
      Emprunt.belongsTo(models.Livre, { foreignKey: 'livre_id', as: 'livre' });
    }
  }
  Emprunt.init({
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    livre_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    date_emprunt: {
      type: DataTypes.DATE,
      allowNull: false
    },
    date_retour_prevue: {
      type: DataTypes.DATE,
      allowNull: false
    },
    date_retour: {
      type: DataTypes.DATE
    },
    statut: {
      type: DataTypes.ENUM('en_cours', 'retourne', 'retard'),
      defaultValue: 'en_cours',
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Emprunt',
    tableName: 'Emprunts'
  });
  return Emprunt;
};