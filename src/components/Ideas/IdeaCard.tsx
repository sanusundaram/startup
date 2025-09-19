import  { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowUp, 
  ArrowDown, 
  MessageCircle, 
  Star, 
  Calendar, 
  User,
  TrendingUp,
  Eye
} from 'lucide-react';
import { StartupIdea } from '../../types';
import { formatDistanceToNow } from 'date-fns';

interface IdeaCardProps {
  idea: StartupIdea;
  onVote: (ideaId: string, type: 'upvote' | 'downvote') => void;
  userVote?: 'upvote' | 'downvote' | null;
}

export default function IdeaCard({ idea, onVote, userVote }: IdeaCardProps) {
  const [isVoting, setIsVoting] = useState(false);

  const handleVote = async (type: 'upvote' | 'downvote') => {
    if (isVoting) return;
    setIsVoting(true);
    await onVote(idea.id, type);
    setIsVoting(false);
  };

  const getStageColor = (stage: string) => {
    const colors = {
      idea: 'bg-blue-100 text-blue-800',
      prototype: 'bg-yellow-100 text-yellow-800',
      mvp: 'bg-green-100 text-green-800',
      growth: 'bg-purple-100 text-purple-800',
    };
    return colors[stage as keyof typeof colors] || colors.idea;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 overflow-hidden"
    >
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStageColor(idea.stage)}`}>
                {idea.stage.charAt(0).toUpperCase() + idea.stage.slice(1)}
              </span>
              <div className="flex items-center text-sm text-gray-500">
                <Calendar className="h-4 w-4 mr-1" />
                {formatDistanceToNow(new Date(idea.created_at), { addSuffix: true })}
              </div>
            </div>
            <Link to={`/ideas/${idea.id}`}>
              <h3 className="text-xl font-semibold text-gray-900 hover:text-blue-600 transition-colors mb-2">
                {idea.title}
              </h3>
            </Link>
            <p className="text-gray-600 line-clamp-3 mb-4">
              {idea.description}
            </p>
          </div>
        </div>

        {/* Tags */}
        {idea.tags && idea.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {idea.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md"
              >
                {tag}
              </span>
            ))}
            {idea.tags.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded-md">
                +{idea.tags.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Author */}
        <div className="flex items-center mb-4 pb-4 border-b border-gray-100">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-3">
            <User className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">
              {idea.user?.full_name || 'Anonymous'}
            </p>
            <p className="text-xs text-gray-500 capitalize">
              {idea.user?.role}
            </p>
          </div>
        </div>

        {/* Stats and Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            {/* Voting */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleVote('upvote')}
                disabled={isVoting}
                className={`p-2 rounded-lg transition-colors ${
                  userVote === 'upvote'
                    ? 'bg-green-100 text-green-600'
                    : 'text-gray-400 hover:bg-green-50 hover:text-green-600'
                }`}
              >
                <ArrowUp className="h-5 w-5" />
              </button>
              <span className="font-medium text-gray-700">{idea.votes_count}</span>
              <button
                onClick={() => handleVote('downvote')}
                disabled={isVoting}
                className={`p-2 rounded-lg transition-colors ${
                  userVote === 'downvote'
                    ? 'bg-red-100 text-red-600'
                    : 'text-gray-400 hover:bg-red-50 hover:text-red-600'
                }`}
              >
                <ArrowDown className="h-5 w-5" />
              </button>
            </div>

            {/* Comments */}
            <div className="flex items-center text-gray-500">
              <MessageCircle className="h-5 w-5 mr-1" />
              <span className="text-sm">{idea.comments_count}</span>
            </div>

            {/* Mentor Rating */}
            {idea.mentor_rating > 0 && (
              <div className="flex items-center text-yellow-500">
                <Star className="h-5 w-5 mr-1 fill-current" />
                <span className="text-sm font-medium">{idea.mentor_rating.toFixed(1)}</span>
              </div>
            )}
          </div>

          <Link
            to={`/ideas/${idea.id}`}
            className="flex items-center text-blue-600 hover:text-blue-700 font-medium text-sm transition-colors"
          >
            <Eye className="h-4 w-4 mr-1" />
            View Details
          </Link>
        </div>
      </div>
    </motion.div>
  );
}