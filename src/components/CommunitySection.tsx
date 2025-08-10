import React, { useState, useEffect } from 'react';
import { useSupabaseClient } from '@supabase/auth-helpers-react';
import { Users, Plus, X, MessageSquare, Settings } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Community, CommunityMember } from '../types/database';

interface CommunitySectionProps {
  userId: string;
  isEditing: boolean;
}

function CommunitySection({ userId, isEditing }: CommunitySectionProps) {
  const supabase = useSupabaseClient();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [membershipDetails, setMembershipDetails] = useState<Record<string, CommunityMember>>({});
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [availableCommunities, setAvailableCommunities] = useState<Community[]>([]);

  useEffect(() => {
    fetchUserCommunities();
  }, [userId]);

  const fetchUserCommunities = async () => {
    try {
      // Fetch communities where user is a member
      const { data: memberships, error: membershipError } = await supabase
        .from('community_members')
        .select(`
          community_id,
          role,
          joined_at,
          communities (
            id,
            name,
            description,
            tags,
            color,
            icon,
            is_private
          )
        `)
        .eq('user_id', userId);

      if (membershipError) throw membershipError;

      const userCommunities = memberships
        .map(m => ({
          ...m.communities,
          memberRole: m.role,
          joinedAt: m.joined_at
        }))
        .filter(c => c.id);

      setCommunities(userCommunities);

      // Store membership details
      const details: Record<string, CommunityMember> = {};
      memberships.forEach(m => {
        details[m.community_id] = {
          role: m.role,
          joined_at: m.joined_at
        } as CommunityMember;
      });
      setMembershipDetails(details);
    } catch (error) {
      console.error('Error fetching communities:', error);
      toast.error('Failed to load communities');
    }
  };

  const handleShowJoinModal = async () => {
    try {
      // Fetch available communities (not already joined)
      const { data: allCommunities, error } = await supabase
        .from('communities')
        .select('*')
        .not('id', 'in', communities.map(c => c.id));

      if (error) throw error;

      setAvailableCommunities(allCommunities);
      setShowJoinModal(true);
    } catch (error) {
      console.error('Error fetching available communities:', error);
      toast.error('Failed to load available communities');
    }
  };

  const handleJoinCommunity = async (communityId: string) => {
    try {
      const { error } = await supabase
        .from('community_members')
        .insert({
          community_id: communityId,
          user_id: userId,
          role: 'member'
        });

      if (error) throw error;

      toast.success('Successfully joined community');
      await fetchUserCommunities();
      setShowJoinModal(false);
    } catch (error) {
      console.error('Error joining community:', error);
      toast.error('Failed to join community');
    }
  };

  const handleLeaveCommunity = async (communityId: string) => {
    try {
      const { error } = await supabase
        .from('community_members')
        .delete()
        .eq('community_id', communityId)
        .eq('user_id', userId);

      if (error) throw error;

      toast.success('Left community');
      setCommunities(communities.filter(c => c.id !== communityId));
    } catch (error) {
      console.error('Error leaving community:', error);
      toast.error('Failed to leave community');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-white flex items-center">
          <Users className="h-5 w-5 mr-2" />
          Communities
        </h2>
        {isEditing && (
          <button
            onClick={handleShowJoinModal}
            className="text-green-500 hover:text-green-400 flex items-center"
          >
            <Plus className="h-5 w-5 mr-1" />
            Join Community
          </button>
        )}
      </div>

      <div className="space-y-4">
        {communities.length === 0 ? (
          <div className="text-center py-8 bg-gray-700 rounded-lg">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-400">Not a member of any communities yet</p>
            {isEditing && (
              <button
                onClick={handleShowJoinModal}
                className="mt-4 text-blue-500 hover:text-blue-400"
              >
                Join your first community
              </button>
            )}
          </div>
        ) : (
          communities.map((community) => (
            <div
              key={community.id}
              className="bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold text-white">{community.name}</h3>
                  <p className="text-gray-400 mt-1">{community.description}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {community.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-gray-600 text-gray-300 rounded-full text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center mt-3 text-sm text-gray-400">
                    <span className="capitalize">{membershipDetails[community.id]?.role}</span>
                    <span className="mx-2">•</span>
                    <span>Joined {new Date(membershipDetails[community.id]?.joined_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => {}} // Navigate to community chat
                    className="p-2 text-gray-400 hover:text-white transition-colors"
                  >
                    <MessageSquare className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => {}} // Navigate to community settings
                    className="p-2 text-gray-400 hover:text-white transition-colors"
                  >
                    <Settings className="h-5 w-5" />
                  </button>
                  {isEditing && (
                    <button
                      onClick={() => handleLeaveCommunity(community.id)}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Join Community Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-gray-800 rounded-lg p-6 max-w-2xl w-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-white">Join Communities</h3>
              <button
                onClick={() => setShowJoinModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {availableCommunities.map((community) => (
                <div
                  key={community.id}
                  className="bg-gray-700 rounded-lg p-4 flex justify-between items-center"
                >
                  <div>
                    <h4 className="text-lg font-semibold text-white">{community.name}</h4>
                    <p className="text-gray-400">{community.description}</p>
                  </div>
                  <button
                    onClick={() => handleJoinCommunity(community.id)}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors"
                  >
                    Join
                  </button>
                </div>
              ))}
              {availableCommunities.length === 0 && (
                <p className="text-center text-gray-400 py-4">
                  No available communities to join
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CommunitySection;