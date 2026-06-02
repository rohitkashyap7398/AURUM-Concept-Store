import React, { useState } from 'react';
import { Star, MessageSquarePlus, Calendar, User } from 'lucide-react';
import { Review } from '../types';

interface ReviewSectionProps {
  productId: string;
  reviews: Review[];
  onAddReview: (productId: string, rating: number, comment: string) => Promise<boolean>;
  isAuthenticated: boolean;
  onOpenAuth: () => void;
}

export default function ReviewSection({
  productId,
  reviews = [],
  onAddReview,
  isAuthenticated,
  onOpenAuth,
}: ReviewSectionProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!comment.trim()) {
      setErrorMsg('Review comments cannot be empty.');
      return;
    }

    setIsSubmitting(true);
    try {
      const ok = await onAddReview(productId, rating, comment);
      if (ok) {
        setSuccessMsg('Your product review was published successfully.');
        setComment('');
        setRating(5);
      } else {
        setErrorMsg('Failed to publish review. Verification error.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred while saving review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (isoStr: string) => {
    try {
      return new Date(isoStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="border-t border-slate-800 pt-6 mt-8 space-y-6 font-sans text-slate-100" id={`reviews-${productId}`}>
      <div className="flex items-center gap-2">
        <Star className="w-5 h-5 text-indigo-400 fill-indigo-400" />
        <h3 className="font-sans font-extrabold text-slate-100 text-sm uppercase tracking-wider">
          Reviews & Feedback ({reviews.length})
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        
        {/* Write Feedback Form */}
        <div className="md:col-span-2 border border-slate-800 rounded-2xl p-4 bg-slate-950/40 space-y-3">
          <h4 className="font-sans font-bold text-xs text-slate-100 flex items-center gap-1.5 leading-none mb-1">
            <MessageSquarePlus className="w-4 h-4 text-indigo-400" />
            Share Your Experience
          </h4>

          {isAuthenticated ? (
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Rating Star Picker */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Your Rating</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      className="p-0.5 rounded-sm focus:outline-hidden text-amber-400 transition-transform hover:scale-110 active:scale-95"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= (hoverRating ?? rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-800'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Text Area */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Review Commentary</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What did you like or dislike about this product? How is the finish?"
                  maxLength={500}
                  rows={3}
                  className="w-full text-xs p-3 border border-slate-800 bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-100 focus:outline-hidden resize-none leading-relaxed"
                />
              </div>

              {errorMsg && <p className="text-red-400 text-[11px] font-medium animate-pulse">{errorMsg}</p>}
              {successMsg && <p className="text-emerald-400 text-[11px] font-semibold">{successMsg}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-sans font-semibold text-xs rounded-xl shadow-md transition-all accent-glow"
                id="submit-review-btn"
              >
                {isSubmitting ? 'Submitting...' : 'Post Review'}
              </button>
            </form>
          ) : (
            <div className="text-center py-6 px-4 space-y-3 bg-slate-900 border border-slate-800/80 rounded-xl">
              <p className="font-sans text-xs text-slate-400 leading-relaxed">
                Only verified purchasers who are logged in can write ratings. Connect your account.
              </p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-4 py-2 border border-indigo-500 text-indigo-400 font-sans text-xs font-semibold rounded-xl hover:bg-indigo-600 hover:text-white transition-all duration-200"
              >
                Log In To Review
              </button>
            </div>
          )}
        </div>

        {/* Existing Comments list */}
        <div className="md:col-span-3 space-y-3 max-h-[300px] overflow-y-auto pr-1" id="reviews-list-container">
          {reviews.length === 0 ? (
            <div className="text-center py-8 text-slate-505 font-sans text-xs flex flex-col items-center justify-center gap-2">
              <span className="text-slate-400">No comments published yet for this item.</span>
              <span className="text-[10px] text-slate-500 italic">Be the first to share your thoughts!</span>
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-3.5 bg-slate-950/40 border border-slate-800 rounded-2xl hover:border-slate-700 transition-colors space-y-1.5"
                id={`review-item-${rev.id}`}
              >
                <div className="flex items-center justify-between">
                  {/* Name */}
                  <span className="font-sans font-bold text-xs text-slate-200 flex items-center gap-1.5">
                    <div className="w-5 h-5 bg-slate-900 rounded-full flex items-center justify-center text-slate-400 border border-slate-800">
                      <User className="w-3 h-3" />
                    </div>
                    {rev.userName}
                  </span>

                  {/* Rating Stars */}
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3 h-3 ${
                          star <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="font-sans text-xs text-slate-300 leading-relaxed pl-6">
                  {rev.comment}
                </p>

                <div className="flex items-center gap-1 text-[10px] text-slate-500 pl-6 pt-0.5">
                  <Calendar className="w-3 h-3 text-slate-600" />
                  <span>{formatDate(rev.createdAt)}</span>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
