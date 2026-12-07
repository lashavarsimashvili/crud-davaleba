import express from 'express';
import { randomUUID } from 'node:crypto';

const app = express();
const PORT = 3000;

app.use(express.json());

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

let tasks = [
  {
    id: '1',
    title: 'API სერვერის აწყობა',
    category: 'Backend',
    points: 50,
    completed: false,
  },
  {
    id: '2',
    title: 'მარშრუტების ტესტირება',
    category: 'Testing',
    points: 30,
    completed: true,
  },
];

app.get('/', (req, res) => {
  res.json({ message: 'მისიების API მუშაობს' });
});

app.get('/api/tasks', (req, res) => {
  const { completed, category } = req.query;
  let filteredTasks = tasks;

  if (completed !== undefined) {
    if (completed !== 'true' && completed !== 'false') {
      return res.status(400).json({ error: 'completed პარამეტრი უნდა იყოს "true" ან "false"' });
    }
    const isCompleted = completed === 'true';
    filteredTasks = filteredTasks.filter((t) => t.completed === isCompleted);
  }

  if (category !== undefined) {
    filteredTasks = filteredTasks.filter((t) => t.category === category);
  }

  res.status(200).json(filteredTasks);
});

app.get('/api/tasks/:id', (req, res) => {
  const task = tasks.find((t) => t.id === req.params.id);

  if (!task) {
    return res.status(404).json({ error: 'მისია ვერ მოიძებნა' });
  }

  res.status(200).json(task);
});

app.post('/api/tasks', (req, res) => {
  const { title, category, points } = req.body ?? {};

  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'title უნდა იყოს არაცარიელი ტექსტი' });
  }

  if (typeof category !== 'string' || category.trim() === '') {
    return res.status(400).json({ error: 'category უნდა იყოს არაცარიელი ტექსტი' });
  }

  if (!Number.isInteger(points) || points < 1 || points > 100) {
    return res.status(400).json({ error: 'points უნდა იყოს მთელი რიცხვი 1-დან 100-მდე' });
  }

  const newTask = {
    id: randomUUID(),
    title: title.trim(),
    category: category.trim(),
    points,
    completed: false,
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});

app.put('/api/tasks/:id', (req, res) => {
  const taskIndex = tasks.findIndex((t) => t.id === req.params.id);

  if (taskIndex === -1) {
    return res.status(404).json({ error: 'მისია ვერ მოიძებნა' });
  }

  const { title, category, points, completed } = req.body ?? {};

  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'title უნდა იყოს არაცარიელი ტექსტი' });
  }

  if (typeof category !== 'string' || category.trim() === '') {
    return res.status(400).json({ error: 'category უნდა იყოს არაცარიელი ტექსტი' });
  }

  if (!Number.isInteger(points) || points < 1 || points > 100) {
    return res.status(400).json({ error: 'points უნდა იყოს მთელი რიცხვი 1-დან 100-მდე' });
  }

  if (typeof completed !== 'boolean') {
    return res.status(400).json({ error: 'completed უნდა იყოს boolean მნიშვნელობა' });
  }

  tasks[taskIndex] = {
    id: tasks[taskIndex].id,
    title: title.trim(),
    category: category.trim(),
    points,
    completed,
  };

  res.status(200).json(tasks[taskIndex]);
});

app.delete('/api/tasks/:id', (req, res) => {
  const taskIndex = tasks.findIndex((t) => t.id === req.params.id);

  if (taskIndex === -1) {
    return res.status(404).json({ error: 'მისია ვერ მოიძებნა' });
  }

  tasks.splice(taskIndex, 1);
  res.status(204).send();
});

app.get('/api/stats', (req, res) => {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const availablePoints = tasks.reduce((sum, t) => sum + t.points, 0);
  const earnedPoints = tasks
    .filter((t) => t.completed)
    .reduce((sum, t) => sum + t.points, 0);

  res.status(200).json({
    totalTasks,
    completedTasks,
    availablePoints,
    earnedPoints,
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
