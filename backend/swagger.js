const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const path = require('path');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'BiblioNumerik API',
      version: '1.0.0',
      description: 'Documentation complète de l\'API de gestion de bibliothèque numérique BiblioNumerik.'
    },
    servers: [
      {
        url: 'http://localhost:5000/api',
        description: 'Serveur de développement local'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  // Read annotations from swagger directory and routes (normalize backslashes to forward slashes for Windows/glob compatibility)
  apis: [
    path.join(__dirname, './routes/*.js').replace(/\\/g, '/'),
    path.join(__dirname, './swagger/*.js').replace(/\\/g, '/')
  ]
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = {
  swaggerUi,
  swaggerSpec
};
