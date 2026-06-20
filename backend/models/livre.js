'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Livre extends Model {
    static associate(models) {
      Livre.belongsTo(models.Category, { foreignKey: 'categorie_id', as: 'category' });
      Livre.hasMany(models.Emprunt, { foreignKey: 'livre_id', as: 'emprunts' });
      Livre.hasMany(models.Reservation, { foreignKey: 'livre_id', as: 'reservations' });
      Livre.hasMany(models.HistoriqueLecture, { foreignKey: 'livre_id', as: 'historiques' });
    }
  }
  Livre.init({
    categorie_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    titre: {
      type: DataTypes.STRING,
      allowNull: false
    },
    auteur: {
      type: DataTypes.STRING,
      allowNull: false
    },
    auteur_biographie: DataTypes.TEXT,
    isbn: DataTypes.STRING,
    description: DataTypes.TEXT,
    fichier_pdf: DataTypes.STRING,
    couverture: DataTypes.STRING,
    disponible: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    sequelize,
    modelName: 'Livre',
    tableName: 'Livres'
  });
  return Livre;
};