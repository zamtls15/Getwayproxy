// Sequelize model definitions — all schema lives here.
// To switch databases: change the Sequelize dialect and connection options in db.js.
// To add columns: add fields here and restart — sequelize.sync({ alter: true }) applies changes automatically.

const { DataTypes } = require("sequelize");

function defineModels(sequelize) {
  const Token = sequelize.define(
    "Token",
    {
      service: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      token: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "ON",
      },
      added: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      lastUsed: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      tableName: "tokens",
      timestamps: true,
    }
  );

  const EnvVar = sequelize.define(
    "EnvVar",
    {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      value: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "ON",
      },
      added: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      tableName: "env_vars",
      timestamps: true,
    }
  );

  const Log = sequelize.define(
    "Log",
    {
      service: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      result: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      endpoint: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      calledBy: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: "logs",
      timestamps: false,
    }
  );

  return { Token, EnvVar, Log };
}

module.exports = { defineModels };
