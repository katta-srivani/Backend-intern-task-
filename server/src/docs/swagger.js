const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Backend Intern Task API',
    version: '1.0.0',
    description: 'Versioned REST API with JWT auth, roles, and task CRUD.',
  },
  servers: [{ url: 'http://localhost:5000/api/v1' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      RegisterRequest: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', example: 'Srivani K' },
          email: { type: 'string', example: 'srivani@example.com' },
          password: { type: 'string', example: 'Password123' },
          role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
          adminKey: { type: 'string', example: 'change-this-admin-key' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', example: 'srivani@example.com' },
          password: { type: 'string', example: 'Password123' },
        },
      },
      TaskRequest: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string', example: 'Prepare API documentation' },
          description: { type: 'string', example: 'Add Swagger docs and README steps.' },
          status: { type: 'string', enum: ['todo', 'in_progress', 'done'] },
          priority: { type: 'string', enum: ['low', 'medium', 'high'] },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        responses: { 200: { description: 'Service is healthy' } },
      },
    },
    '/auth/register': {
      post: {
        summary: 'Register a user',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } },
        },
        responses: { 201: { description: 'Registered' }, 409: { description: 'Email exists' } },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Login',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
        },
        responses: { 200: { description: 'Authenticated' }, 401: { description: 'Invalid credentials' } },
      },
    },
    '/auth/me': {
      get: {
        summary: 'Current user',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Current user' }, 401: { description: 'Unauthorized' } },
      },
    },
    '/tasks': {
      get: {
        summary: 'List tasks',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Tasks returned' } },
      },
      post: {
        summary: 'Create task',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/TaskRequest' } } },
        },
        responses: { 201: { description: 'Task created' } },
      },
    },
    '/tasks/{id}': {
      get: {
        summary: 'Get task by id',
        security: [{ bearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Task returned' }, 404: { description: 'Not found' } },
      },
      patch: {
        summary: 'Update task',
        security: [{ bearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/TaskRequest' } } },
        },
        responses: { 200: { description: 'Task updated' } },
      },
      delete: {
        summary: 'Delete task',
        security: [{ bearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Task deleted' } },
      },
    },
    '/admin/users': {
      get: {
        summary: 'List users as admin',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Users returned' }, 403: { description: 'Forbidden' } },
      },
    },
  },
};

module.exports = { swaggerSpec };

