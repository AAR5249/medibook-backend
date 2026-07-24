import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'MediBook API Documentation',
      version: '1.0.0',
      description: 'API documentation for MediBook - Smart Healthcare Appointment System',
      contact: {
        name: 'MediBook Team',
        email: 'support@medibook.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:8000',
        description: 'Development server'
      },
      {
        url: 'http://api.medibook.com',
        description: 'Production server'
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
  apis: [
    './src/routes/**/*.ts',
    '../auth-service/src/routes/**/*.ts',
    '../appointment-service/src/routes/**/*.ts',
    '../notification-service/src/routes/**/*.ts'
  ]
};

export const swaggerSpec = swaggerJsdoc(options);
