import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

import authRoutes from './routes/authRoutes';
import resumeRoutes from './routes/resumeRoutes';
import interviewRoutes from './routes/interviewRoutes';

app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/resume', resumeRoutes);
app.use('/interview', interviewRoutes);

app.get('/', (req, res) => {
  res.send('AI Interview Platform API');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
