import express from 'express';
import cors from 'cors';
import path from 'path';
import soundsRoutes from './routes/soundsRoutes.js';
import { readHistory, readSounds } from './services/soundStorageService.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use('/audio', express.static(path.join(process.cwd(), 'public', 'audio')));

app.use('/api', soundsRoutes);

async function bootstrap() {
  await readSounds();
  await readHistory();
  app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
  });
}

bootstrap();