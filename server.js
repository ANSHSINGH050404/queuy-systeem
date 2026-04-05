import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import morgan from 'morgan';

const app = express();
app.use(express.json());
app.use(morgan('dev'));

app.use('/auth', authRoutes);

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/express-auth';

mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

app.get('/', (req, res) => {
  res.send('Welcome to the Express Auth API');
});


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
