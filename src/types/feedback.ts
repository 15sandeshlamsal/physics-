export interface FeedbackItem {
  id: string;
  name: string;
  email?: string;
  rating: number; // 1 to 5 stars
  category: 'general' | 'visuals' | 'amu-calculator' | 'bonding-lab' | 'educational' | 'feature-request';
  comment: string;
  tags?: string[];
  atomContext?: {
    elementName: string;
    symbol: string;
    protons: number;
    neutrons: number;
    electrons: number;
  } | null;
  createdAt: string;
  likes: number;
}

export interface FeedbackStats {
  averageRating: number;
  totalRatings: number;
  distribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export interface SubmitFeedbackPayload {
  name: string;
  email?: string;
  rating: number;
  category: FeedbackItem['category'];
  comment: string;
  tags?: string[];
  atomContext?: FeedbackItem['atomContext'];
}
