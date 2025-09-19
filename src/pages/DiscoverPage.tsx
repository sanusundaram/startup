import  { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, TrendingUp, Clock, Star } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { StartupIdea } from '../types';
import IdeaCard from '../components/Ideas/IdeaCard';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function DiscoverPage() {
  const { user } = useAuth();
  const [ideas, setIdeas] = useState<StartupIdea[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'trending' | 'top_rated'>('trending');
  const [filterStage, setFilterStage] = useState<string>('all');
  const [userVotes, setUserVotes] = useState<Record<string, 'upvote' | 'downvote'>>({});

  useEffect(() => {
    fetchIdeas();
    if (user) {
      fetchUserVotes();
    }
  }, [sortBy, filterStage, user]);

  const fetchIdeas = async () => {
    try {
      let query = supabase
        .from('startup_ideas')
        .select(`
          *,
          users:user_id (
            id,
            full_name,
            role
          )
        `);

      // Apply filters
      if (filterStage !== 'all') {
        query = query.eq('stage', filterStage);
      }

      // Apply sorting
      switch (sortBy) {
        case 'latest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'trending':
          query = query.order('votes_count', { ascending: false });
          break;
        case 'top_rated':
          query = query.order('mentor_rating', { ascending: false });
          break;
      }

      const { data, error } = await query.limit(20);

      if (error) throw error;

      // Transform the data to match our expected structure
      const transformedData = data.map(item => ({
        ...item,
        user: item.users
      }));

      setIdeas(transformedData);
    } catch (error) {
      console.error('Error fetching ideas:', error);
      toast.error('Failed to load ideas');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserVotes = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('votes')
        .select('idea_id, type')
        .eq('user_id', user.id);

      if (error) throw error;

      const votesMap = data.reduce((acc, vote) => {
        acc[vote.idea_id] = vote.type;
        return acc;
      }, {} as Record<string, 'upvote' | 'downvote'>);

      setUserVotes(votesMap);
    } catch (error) {
      console.error('Error fetching user votes:', error);
    }
  };

  const handleVote = async (ideaId: string, voteType: 'upvote' | 'downvote') => {
    if (!user) {
      toast.error('Please sign in to vote');
      return;
    }

    try {
      const existingVote = userVotes[ideaId];
      
      if (existingVote) {
        if (existingVote === voteType) {
          // Remove vote if clicking the same type
          const { error } = await supabase
            .from('votes')
            .delete()
            .eq('user_id', user.id)
            .eq('idea_id', ideaId);

          if (error) throw error;
          
          // Update local state
          const newVotes = { ...userVotes };
          delete newVotes[ideaId];
          setUserVotes(newVotes);
        } else {
          // Update vote type
          const { error } = await supabase
            .from('votes')
            .update({ type: voteType })
            .eq('user_id', user.id)
            .eq('idea_id', ideaId);

          if (error) throw error;
          
          setUserVotes({ ...userVotes, [ideaId]: voteType });
        }
      } else {
        // Create new vote
        const weight = user.role === 'mentor' ? 3 : 1;
        
        const { error } = await supabase
          .from('votes')
          .insert([{
            user_id: user.id,
            idea_id: ideaId,
            type: voteType,
            weight
          }]);

        if (error) throw error;
        
        setUserVotes({ ...userVotes, [ideaId]: voteType });
      }

      // Refresh ideas to get updated counts
      fetchIdeas();
    } catch (error) {
      console.error('Error voting:', error);
      toast.error('Failed to record vote');
    }
  };

  const filteredIdeas = ideas.filter(idea => {
    if (!searchTerm) return true;
    return (
      idea.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      idea.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      idea.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Discover Startup Ideas</h1>
          <p className="text-gray-600">Explore innovative concepts from entrepreneurs around the world</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-6">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search ideas, tags, or keywords..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="h-5 w-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Filters:</span>
              </div>
              
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              >
                <option value="trending">🔥 Trending</option>
                <option value="latest">🕐 Latest</option>
                <option value="top_rated">⭐ Top Rated</option>
              </select>

              <select
                value={filterStage}
                onChange={(e) => setFilterStage(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              >
                <option value="all">All Stages</option>
                <option value="idea">💡 Just an Idea</option>
                <option value="prototype">🔧 Prototype</option>
                <option value="mvp">🚀 MVP</option>
                <option value="growth">📈 Growth</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="bg-white rounded-xl p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="h-6 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : filteredIdeas.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No ideas found</h3>
            <p className="text-gray-600">Try adjusting your search terms or filters</p>
          </div>
        ) : (
          <>
            {/* Results Count */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-gray-600">
                Showing {filteredIdeas.length} ideas
              </p>
              <div className="flex items-center space-x-2">
                {sortBy === 'trending' && <TrendingUp className="h-4 w-4 text-orange-500" />}
                {sortBy === 'latest' && <Clock className="h-4 w-4 text-blue-500" />}
                {sortBy === 'top_rated' && <Star className="h-4 w-4 text-yellow-500" />}
                <span className="text-sm font-medium text-gray-700 capitalize">
                  {sortBy.replace('_', ' ')}
                </span>
              </div>
            </div>

            {/* Ideas Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredIdeas.map((idea, index) => (
                <motion.div
                  key={idea.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <IdeaCard
                    idea={idea}
                    onVote={handleVote}
                    userVote={userVotes[idea.id]}
                  />
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}