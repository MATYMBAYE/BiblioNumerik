'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class HistoriqueLecture extends Model {
    static associate(models) {
      HistoriqueLecture.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
      HistoriqueLecture.belongsTo(models.Livre, { foreignKey: 'livre_id', as: 'livre' });
    }
  }
  HistoriqueLecture.init({
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    livre_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    date_lecture: {
      type: DataTypes.DATE,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'HistoriqueLecture',
    tableName: 'HistoriqueLectures'
  });
  return HistoriqueLecture;
};