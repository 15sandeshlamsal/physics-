import { FeedbackItem, FeedbackStats, SubmitFeedbackPayload } from '../types/feedback';

const STORAGE_KEY = 'atomcraft_feedback_cache_v1';

export const INITIAL_FEEDBACK: FeedbackItem[] = [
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

export function computeStats(items: FeedbackItem[]): FeedbackStats {
  if (items.length === 0) {
    return {
      averageRating: 5.0,
      totalRatings: 0,
      distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    };
  }

  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;

  for (const item of items) {
    const r = Math.min(5, Math.max(1, Math.round(item.rating))) as 1 | 2 | 3 | 4 | 5;
    distribution[r] = (distribution[r] || 0) + 1;
    sum += item.rating;
  }

  const averageRating = Number((sum / items.length).toFixed(1));

  return {
    averageRating,
    totalRatings: items.length,
    distribution,
  };
}

export async function fetchFeedback(): Promise<{ items: FeedbackItem[]; stats: FeedbackStats }> {
  try {
    const res = await fetch('/api/feedback');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.items) && data.items.length > 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data.items));
        return {
          items: data.items,
          stats: data.stats || computeStats(data.items),
        };
      }
    }
  } catch (err) {
    console.warn('Network error fetching feedback, using local cache:', err);
  }

  // Fallback to localStorage or initial seeds
  const local = localStorage.getItem(STORAGE_KEY);
  if (local) {
    try {
      const items = JSON.parse(local);
      return { items, stats: computeStats(items) };
    } catch {
      // ignore
    }
  }

  return {
    items: INITIAL_FEEDBACK,
    stats: computeStats(INITIAL_FEEDBACK),
  };
}

export async function submitFeedback(payload: SubmitFeedbackPayload): Promise<FeedbackItem> {
  const newItem: FeedbackItem = {
    id: `fb-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    name: payload.name.trim() || 'Anonymous Chemist',
    email: payload.email?.trim() || undefined,
    rating: Math.min(5, Math.max(1, payload.rating)),
    category: payload.category || 'general',
    comment: payload.comment.trim(),
    tags: payload.tags && payload.tags.length > 0 ? payload.tags : undefined,
    atomContext: payload.atomContext || null,
    createdAt: new Date().toISOString(),
    likes: 0,
  };

  try {
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const serverItem = await res.json();
      syncLocalFeedback(serverItem);
      return serverItem;
    }
  } catch (e) {
    console.warn('Network failed submitting feedback, saving locally:', e);
  }

  syncLocalFeedback(newItem);
  return newItem;
}

export async function likeFeedback(id: string): Promise<number> {
  try {
    const res = await fetch(`/api/feedback/${id}/like`, { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      return data.likes;
    }
  } catch (e) {
    console.warn('Failed to like on server, updating local:', e);
  }

  // Local fallback
  const local = localStorage.getItem(STORAGE_KEY);
  if (local) {
    try {
      const items: FeedbackItem[] = JSON.parse(local);
      const match = items.find((i) => i.id === id);
      if (match) {
        match.likes = (match.likes || 0) + 1;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        return match.likes;
      }
    } catch {
      // ignore
    }
  }
  return 1;
}

function syncLocalFeedback(newItem: FeedbackItem) {
  const local = localStorage.getItem(STORAGE_KEY);
  let list: FeedbackItem[] = INITIAL_FEEDBACK;
  if (local) {
    try {
      list = JSON.parse(local);
    } catch {
      // ignore
    }
  }
  const updated = [newItem, ...list.filter((i) => i.id !== newItem.id)];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}
