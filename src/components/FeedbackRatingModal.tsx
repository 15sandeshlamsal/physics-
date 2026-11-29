import React, { useState, useMemo } from 'react';
import {
  X,
  Star,
  MessageSquare,
  ThumbsUp,
  Sparkles,
  CheckCircle,
  Filter,
  Send,
  Award,
} from 'lucide-react';
import { FeedbackItem, FeedbackStats, SubmitFeedbackPayload } from '../types/feedback';
import { submitFeedback, likeFeedback } from '../utils/feedback';

interface FeedbackRatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  feedbacks: FeedbackItem[];
  stats: FeedbackStats;
  currentAtomContext?: {
    elementName: string;
    symbol: string;
    protons: number;
    neutrons: number;
    electrons: number;
  };
  onFeedbackAdded: (item: FeedbackItem) => void;
  onFeedbackLiked: (id: string, newLikes: number) => void;
}

const QUICK_TAGS = [
  '⚛️ 3D Orbitals',
  '⚖️ AMU Calculator',
  '🧪 Chemical Bonding',
  '⚡ Real-time Ions',
  '🎓 Educational',
  '🎨 Clean Visuals',
  '🚀 Fast & Intuitive',
];

const RATING_LABELS: Record<number, string> = {
  1: '🙁 Needs Work',
  2: '😐 Fair',
  3: '🙂 Good',
  4: '😃 Great',
  5: '🌟 Outstanding!',
};

export const FeedbackRatingModal: React.FC<FeedbackRatingModalProps> = ({
  isOpen,
  onClose,
  feedbacks,
  stats,
  currentAtomContext,
  onFeedbackAdded,
  onFeedbackLiked,
}) => {
  const [activeTab, setActiveTab] = useState<'submit' | 'list'>('submit');

  // Form State
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<FeedbackItem['category']>('general');
  const [comment, setComment] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(['⚛️ 3D Orbitals', '⚖️ AMU Calculator']);
  const [attachAtom, setAttachAtom] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Filter State in list
  const [starFilter, setStarFilter] = useState<number | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});

  const displayRating = hoverRating !== null ? hoverRating : rating;

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setIsSubmitting(true);
    try {
      const payload: SubmitFeedbackPayload = {
        name,
        email,
        rating,
        category,
        comment,
        tags: selectedTags,
        atomContext: attachAtom ? currentAtomContext : null,
      };

      const newItem = await submitFeedback(payload);
      onFeedbackAdded(newItem);
      setShowSuccessToast(true);

      setTimeout(() => {
        setShowSuccessToast(false);
        setComment('');
        setActiveTab('list');
      }, 1500);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLike = async (id: string) => {
    if (likedMap[id]) return;
    setLikedMap((prev) => ({ ...prev, [id]: true }));
    const newLikes = await likeFeedback(id);
    onFeedbackLiked(id, newLikes);
  };

  // Filtered feedbacks
  const filteredFeedbacks = useMemo(() => {
    return feedbacks.filter((item) => {
      if (starFilter !== 'all' && item.rating !== starFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      return true;
    });
  }, [feedbacks, starFilter, categoryFilter]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Feedback and Ratings Modal"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shadow-inner">
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-100">
                  Feedback &amp; Rating
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400" />
                  {stats.averageRating.toFixed(1)} / 5.0
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Rate your experience and share thoughts to help improve AtomCraft 3D.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            aria-label="Close Feedback Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Rating Summary Bar */}
        <div className="px-5 py-3.5 bg-slate-950/40 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="text-3xl font-black text-amber-400">
              {stats.averageRating.toFixed(1)}
            </div>
            <div>
              <div className="flex items-center gap-0.5 text-amber-400">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i <= Math.round(stats.averageRating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-600'
                    }`}
                  />
                ))}
              </div>
              <div className="text-[11px] text-slate-400">
                Based on {stats.totalRatings} community {stats.totalRatings === 1 ? 'review' : 'reviews'}
              </div>
            </div>
          </div>

          {/* Quick rating distribution mini-bars */}
          <div className="flex items-center gap-2 text-[10px] text-slate-400">
            {[5, 4, 3, 2, 1].map((s) => {
              const count = stats.distribution[s as 1 | 2 | 3 | 4 | 5] || 0;
              const pct = stats.totalRatings > 0 ? (count / stats.totalRatings) * 100 : 0;
              return (
                <div key={s} className="flex items-center gap-1">
                  <span className="font-semibold text-slate-300">{s}★</span>
                  <div className="w-10 sm:w-14 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800 bg-slate-900/50 px-5 pt-2">
          <button
            onClick={() => setActiveTab('submit')}
            className={`pb-2.5 px-4 text-xs font-semibold transition-all border-b-2 flex items-center gap-1.5 ${
              activeTab === 'submit'
                ? 'border-amber-400 text-amber-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span>Rate &amp; Write Review</span>
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`pb-2.5 px-4 text-xs font-semibold transition-all border-b-2 flex items-center gap-1.5 ${
              activeTab === 'list'
                ? 'border-amber-400 text-amber-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>All Reviews ({feedbacks.length})</span>
          </button>
        </div>

        {/* Body Container */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === 'submit' ? (
            showSuccessToast ? (
              <div className="py-12 flex flex-col items-center justify-center text-center gap-3 animate-in fade-in zoom-in-95">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <CheckCircle className="w-8 h-8 animate-bounce" />
                </div>
                <h3 className="text-lg font-bold text-slate-100">
                  Thank You for Your Feedback &amp; Rating!
                </h3>
                <p className="text-xs text-slate-400 max-w-sm">
                  Your {rating}★ review has been recorded and added to the community rating board.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs">
                {/* Interactive Star Picker */}
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-inner">
                  <div>
                    <label className="block text-slate-200 font-bold mb-1">
                      Your Overall Rating <span className="text-amber-400">*</span>
                    </label>
                    <span className="text-[11px] text-amber-300 font-medium">
                      {RATING_LABELS[displayRating]}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((starNum) => (
                      <button
                        key={starNum}
                        type="button"
                        onClick={() => setRating(starNum)}
                        onMouseEnter={() => setHoverRating(starNum)}
                        onMouseLeave={() => setHoverRating(null)}
                        className="p-1 rounded-lg transition-transform hover:scale-125 focus:outline-none"
                        aria-label={`Rate ${starNum} out of 5 stars`}
                      >
                        <Star
                          className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                            starNum <= displayRating
                              ? 'fill-amber-400 text-amber-400 filter drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                              : 'text-slate-700 hover:text-slate-500'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Highlight Tags */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">
                    What stood out the most? (Select tags)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_TAGS.map((tag) => {
                      const active = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleTag(tag)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] transition-colors border ${
                            active
                              ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-semibold shadow-sm'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name & Email inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Your Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Alex Rivera"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      Email (optional)
                    </label>
                    <input
                      type="email"
                      placeholder="alex@university.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                {/* Category selector */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Feedback Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-amber-400"
                  >
                    <option value="general">General Experience &amp; Usability</option>
                    <option value="visuals">3D Visuals, Electron Orbitals &amp; Lobes</option>
                    <option value="amu-calculator">AMU, Mass Defect &amp; Nuclear Physics</option>
                    <option value="bonding-lab">Chemical Bonding Simulation Lab</option>
                    <option value="educational">Classroom &amp; Educational Utility</option>
                    <option value="feature-request">Feature Request / Suggestion</option>
                  </select>
                </div>

                {/* Comment Textarea */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Your Review &amp; Comments <span className="text-amber-400">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Tell us what you liked about the 3D atom model, AMU calculations, or chemical bonding simulation..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-amber-400 resize-none"
                  />
                </div>

                {/* Current Atom Context toggle */}
                {currentAtomContext && (
                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={attachAtom}
                      onChange={(e) => setAttachAtom(e.target.checked)}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-400 text-[11px]">
                      Include current atom snapshot:{' '}
                      <strong className="text-amber-300">
                        {currentAtomContext.elementName} ({currentAtomContext.symbol}) [Z=
                        {currentAtomContext.protons}, e⁻={currentAtomContext.electrons}, N=
                        {currentAtomContext.neutrons}]
                      </strong>
                    </span>
                  </label>
                )}

                {/* Submit action */}
                <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !comment.trim()}
                    className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-2 disabled:opacity-40 transition-colors shadow-lg shadow-amber-500/20"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'Submitting...' : 'Submit Rating & Review'}</span>
                  </button>
                </div>
              </form>
            )
          ) : (
            <div className="flex flex-col gap-3">
              {/* Filter Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800 text-xs">
                <div className="flex items-center gap-1 text-slate-400">
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filter by stars:</span>
                  {(['all', 5, 4, 3, 2, 1] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setStarFilter(s)}
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                        starFilter === s
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {s === 'all' ? 'All' : `${s}★`}
                    </button>
                  ))}
                </div>

                <div className="text-[11px] text-slate-400">
                  Showing {filteredFeedbacks.length} reviews
                </div>
              </div>

              {/* Reviews List */}
              {filteredFeedbacks.length === 0 ? (
                <div className="py-12 text-center text-slate-500 text-xs">
                  No reviews match the selected filter.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredFeedbacks.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-200 text-xs">{item.name}</span>
                          <span className="text-[10px] text-slate-500">
                            {new Date(item.createdAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                        </div>

                        {/* Star readout */}
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((starIdx) => (
                            <Star
                              key={starIdx}
                              className={`w-3.5 h-3.5 ${
                                starIdx <= item.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Comment text */}
                      <p className="text-xs text-slate-300 leading-relaxed">{item.comment}</p>

                      {/* Tags & Context badges */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-900">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.tags?.map((t) => (
                            <span
                              key={t}
                              className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-[10px] text-amber-300/90 font-medium"
                            >
                              {t}
                            </span>
                          ))}
                          {item.atomContext && (
                            <span className="px-2 py-0.5 rounded-full bg-cyan-950/50 border border-cyan-800/40 text-[10px] text-cyan-300 font-medium">
                              ⚛️ {item.atomContext.elementName} ({item.atomContext.symbol})
                            </span>
                          )}
                        </div>

                        {/* Like button */}
                        <button
                          onClick={() => handleLike(item.id)}
                          disabled={likedMap[item.id]}
                          className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded-md transition-colors ${
                            likedMap[item.id]
                              ? 'text-amber-400 bg-amber-500/10'
                              : 'text-slate-400 hover:text-amber-300 hover:bg-slate-900'
                          }`}
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>{item.likes || 0}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
