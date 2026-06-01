const { z } = require('zod');

const idParam = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid MongoDB id'),
});

const taskBody = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional(),
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
});

const listTasksSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    status: z.enum(['todo', 'in_progress', 'done']).optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(50).optional(),
  }).optional(),
});

const createTaskSchema = z.object({
  body: taskBody,
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

const updateTaskSchema = z.object({
  body: taskBody.partial().refine((value) => Object.keys(value).length > 0, 'At least one field is required'),
  params: idParam,
  query: z.object({}).optional(),
});

const taskIdSchema = z.object({
  body: z.object({}).optional(),
  params: idParam,
  query: z.object({}).optional(),
});

module.exports = {
  listTasksSchema,
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
};

