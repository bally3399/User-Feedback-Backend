const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

let feedback = [];

app.get('/feedback', async (req, res) => {
  try {
    res.json(feedback);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/feedback', (req, res) => {
  const { name, rating, comment } = req.body;

  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'Name is required and must be a non-empty string' });
  }
  if (!comment || typeof comment !== 'string' || comment.trim() === '') {
    return res.status(400).json({ error: 'Comment is required and must be a non-empty string' });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating is required and must be an integer between 1 and 5' });
  }

  const newFeedback = {
    id: feedback.length + 1,
    name: name.trim(),
    rating,
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
  };

  feedback.push(newFeedback);
  res.status(201).json(newFeedback);
});

app.get('/feedback/analytics', (req, res) => {
  try {
    if (feedback.length === 0) {
      return res.json({
        average: 0.0,
        counts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      });
    }
    const totalRating = feedback.reduce((sum, item) => sum + item.rating, 0);
    const average = Math.round((totalRating / feedback.length) * 10) / 10;
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    feedback.forEach((item) => {
      counts[item.rating]++;
    });
    res.json({ average, counts });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(3000, () => {
  console.log(`Server running on http://localhost:${3000}`);
});