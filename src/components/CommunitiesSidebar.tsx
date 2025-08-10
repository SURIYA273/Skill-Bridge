import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSupabaseClient } from '@supabase/auth-helpers-react';
import { Users, ArrowRight } from 'lucide-react';
import type { Community } from '../types/database';

function CommunitiesSidebar() {
  const supabase = useSupabaseClient();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        const { data, error } = await supabase
          .from('communities')
          .select(`
            *,
            members:community_members(count)
          `)
          .limit(5);

        if (error) throw error;

        const communitiesWithCount = data.map(community => ({
          ...community,
          member_count: community.members?.[0]?.count || 0
        }));

        setCommunities(communitiesWithCount);
      } catch (error) {
        console.error('Error fetching communities:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCommunities();
  }, [supabase]);

  if (isLoading) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-700 rounded w-3/4"></div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-white">Communities</h2>
        <Link
          to="/communities"
          className="text-blue-500 hover:text-blue-400 transition-colors text-sm flex items-center"
        >
          View All
          <ArrowRight className="h-4 w-4 ml-1" />
        </Link>
      </div>

      <div className="space-y-4">
        {communities.map((community) => (
          <Link
            key={community.id}
            to={`/communities/${community.id}`}
            className="block bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-white font-medium">{community.name}</h3>
                <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                  {community.description}
                </p>
                <div className="flex items-center mt-2 text-sm text-gray-400">
                  <Users className="h-4 w-4 mr-1" />
                  {community.member_count} members
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default CommunitiesSidebar;