const express = require('express');
const {
  listTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
} = require('../../controllers/task.controller');
const { authenticate } = require('../../middleware/auth');
const { validate } = require('../../middleware/validate');
const {
  listTasksSchema,
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
} = require('../../validators/task.validator');

const router = express.Router();

router.use(authenticate);
router.get('/', validate(listTasksSchema), listTasks);
router.post('/', validate(createTaskSchema), createTask);
router.get('/:id', validate(taskIdSchema), getTask);
router.patch('/:id', validate(updateTaskSchema), updateTask);
router.delete('/:id', validate(taskIdSchema), deleteTask);

module.exports = router;

