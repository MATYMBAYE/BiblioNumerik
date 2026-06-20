'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Reservation extends Model {
    static associate(models) {
      Reservation.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
      Reservation.belongsTo(models.Livre, { foreignKey: 'livre_id', as: 'livre' });
    }
  }
  Reservation.init({
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    livre_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    date_reservation: {
      type: DataTypes.DATE,
      allowNull: false
    },
    statut: {
      type: DataTypes.ENUM('en_attente', 'validee', 'annulee'),
      defaultValue: 'en_attente',
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Reservation',
    tableName: 'Reservations'
  });
  return Reservation;
};