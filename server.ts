import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Persistent storage directory for feedback & ratings
  const DATA_DIR = path.join(__dirname, 'data');
  const FEEDBACK_FILE = path.join(DATA_DIR, 'feedback.json');

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  // Seed default feedback if empty
  if (!fs.existsSync(FEEDBACK_FILE)) {
    const initialFeedback = [
      {
        id: 'fb-seed-1',
        name: 'Dr. Marcus Vance',
        email: 'marcus.vance@mit.edu',
        rating: 5,
        category: 'bonding-lab',
        comment: 'The shared electron pair animations in the 3D covalent bonding lab are spectacular for teaching. Visualizing the difference between nonpolar H2 and polar H2O with real electronegativity deltas is top-notch.',
        tags: ['🧪 Chemical Bonding', '🎓 Educational', '⚛️ 3D Orbitals'],
        atomContext: {
          elementName: 'Oxygen',
          symbol: 'O',
          protons: 8,
          neutrons: 8,
          electrons: 8,
        },
        createdAt: new Date(Date.now() - 3600000 * 28).toISOString(),
        likes: 19,
      },
      {
        id: 'fb-seed-2',
        name: 'Sofia Al-Hassan',
        email: 'sofia.chem@oxford.ac.uk',
        rating: 5,
        category: 'amu-calculator',
        comment: 'The high-precision AMU calculator using the liquid drop formula with mass defect (Δm) and Einstein binding energy (E=mc²) matches our nuclear physics problem sets down to 6 decimals. Brilliant work!',
        tags: ['⚖️ AMU Calculator', '⚡ High Precision'],
        atomContext: {
          elementName: 'Carbon',
          symbol: 'C',
          protons: 6,
          neutrons: 6,
          electrons: 6,
        },
        createdAt: new Date(Date.now() - 3600000 * 14).toISOString(),
        likes: 24,
      },
      {
        id: 'fb-seed-3',
        name: 'Liam Chen',
        email: 'liam.c@berkeley.edu',
        rating: 5,
        category: 'visuals',
        comment: 'Real-time Hund’s rule spin diagrams alongside the 3D Bohr and quantum probability lobes make subshell filling completely intuitive. Adding and removing electrons is buttery smooth.',
        tags: ['⚛️ 3D Orbitals', '⚡ Real-time Ions'],
        atomContext: {
          elementName: 'Sodium',
          symbol: 'Na',
          protons: 11,
          neutrons: 12,
          electrons: 10,
        },
        createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
        likes: 12,
      },
      {
        id: 'fb-seed-4',
        name: 'Maya Patel',
        email: 'maya.p@highschool.edu',
        rating: 5,
        category: 'educational',
        comment: 'I aced my AP Chemistry quiz on ions and isotopes thanks to this tool! Being able to see cations vs anions in 3D is 100x better than static textbook drawings.',
        tags: ['🎓 Educational', '⚡ Real-time Ions'],
        atomContext: {
          elementName: 'Chlorine',
          symbol: 'Cl',
          protons: 17,
          neutrons: 18,
          electrons: 18,
        },
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        likes: 8,
      },
    ];
    fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(initialFeedback, null, 2));
  }

  function getFeedbackStats(items: any[]) {
    const distribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;
    for (const item of items) {
      const r = Math.min(5, Math.max(1, Math.round(item.rating || 5)));
      distribution[r] = (distribution[r] || 0) + 1;
      sum += item.rating || 5;
    }
    const count = items.length;
    const averageRating = count > 0 ? Number((sum / count).toFixed(1)) : 5.0;
    return { averageRating, totalRatings: count, distribution };
  }

  // --- Feedback & Ratings Endpoints ---
  app.get('/api/feedback', (req, res) => {
    try {
      if (!fs.existsSync(FEEDBACK_FILE)) {
        return res.json({ items: [], stats: getFeedbackStats([]) });
      }
      const data = fs.readFileSync(FEEDBACK_FILE, 'utf-8');
      const items = JSON.parse(data);
      res.json({ items, stats: getFeedbackStats(items) });
    } catch (e) {
      console.error('Error reading feedback:', e);
      res.status(500).json({ error: 'Failed to read feedback' });
    }
  });

  app.post('/api/feedback', (req, res) => {
    try {
      const { name, email, rating, category, comment, tags, atomContext } = req.body;
      if (!comment || !comment.trim()) {
        return res.status(400).json({ error: 'Feedback comment is required' });
      }

      let items = [];
      if (fs.existsSync(FEEDBACK_FILE)) {
        items = JSON.parse(fs.readFileSync(FEEDBACK_FILE, 'utf-8'));
      }

      const numRating = Number(rating);
      const validRating = !isNaN(numRating) && numRating >= 1 && numRating <= 5 ? Math.round(numRating) : 5;

      const newFeedback = {
        id: `fb-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        name: (name && name.trim()) || 'Anonymous Chemist',
        email: (email && email.trim()) || undefined,
        rating: validRating,
        category: category || 'general',
        comment: comment.trim(),
        tags: Array.isArray(tags) ? tags : [],
        atomContext: atomContext || null,
        createdAt: new Date().toISOString(),
        likes: 0,
      };

      items.unshift(newFeedback);
      fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(items, null, 2));
      console.log(`[Feedback] New ${validRating}★ review from ${newFeedback.name}`);
      res.status(201).json(newFeedback);
    } catch (e) {
      console.error('Error saving feedback:', e);
      res.status(500).json({ error: 'Failed to save feedback' });
    }
  });

  app.post('/api/feedback/:id/like', (req, res) => {
    try {
      const { id } = req.params;
      if (!fs.existsSync(FEEDBACK_FILE)) {
        return res.status(404).json({ error: 'Feedback not found' });
      }

      let items = JSON.parse(fs.readFileSync(FEEDBACK_FILE, 'utf-8'));
      const idx = items.findIndex((f: any) => f.id === id);
      if (idx === -1) {
        return res.status(404).json({ error: 'Feedback not found' });
      }

      items[idx].likes = (items[idx].likes || 0) + 1;
      fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(items, null, 2));
      res.json({ success: true, likes: items[idx].likes });
    } catch (e) {
      console.error('Error liking feedback:', e);
      res.status(500).json({ error: 'Failed to like feedback' });
    }
  });

  // Mount Vite middleware in dev or static files in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== 'true' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

startServer();
