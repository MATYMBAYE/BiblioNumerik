'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.belongsTo(models.Role, { foreignKey: 'role_id', as: 'role' });
      User.hasMany(models.Emprunt, { foreignKey: 'user_id', as: 'emprunts' });
      User.hasMany(models.Reservation, { foreignKey: 'user_id', as: 'reservations' });
      User.hasMany(models.HistoriqueLecture, { foreignKey: 'user_id', as: 'historiques' });
      User.hasMany(models.Notification, { foreignKey: 'user_id', as: 'notifications' });
    }
  }
  User.init({
    nom: {
      type: DataTypes.STRING,
      allowNull: true
    },
    prenom: {
      type: DataTypes.STRING,
      allowNull: true
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    role_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'Users'
  });
  return User;
};