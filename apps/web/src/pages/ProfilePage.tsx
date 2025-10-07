import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Avatar } from '../components/Avatar';
import { UserGamesList } from '../components/UserGamesList';
import { NotificationSettings } from '../components/NotificationSettings';
import { UserProfile } from '../types';
import { usersApi } from '../services/api';
import { Edit, Users, Trophy, Calendar, Lock, Unlock } from 'lucide-react';

export function ProfilePage() {
  const { username } = useParams<{ username?: string }>();
  const { user, updateProfile } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ displayName: '', bio: '', isPrivate: false });

  const isOwnProfile = !username || username === user?.username;
  const targetUsername = username || user?.username;

  useEffect(() => {
    if (targetUsername) {
      fetchProfile();
    }
  }, [targetUsername]);

  const fetchProfile = async () => {
    try {
      const response = await usersApi.getProfileByUsername(targetUsername!);
      if (response.success) {
        setProfile(response.data);
        setEditForm({
          displayName: response.data.displayName,
          bio: response.data.bio || '',
          isPrivate: response.data.isPrivate
        });
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      await updateProfile(editForm);
      setProfile(prev => prev ? { ...prev, ...editForm } : null);
      setEditing(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-100 mb-4">Profile Not Found</h2>
        <p className="text-gray-400">The user profile you're looking for doesn't exist or is private.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-gray-800 rounded-lg shadow-lg p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-6 space-y-4 sm:space-y-0">
          <div className="flex flex-col sm:flex-row items-center sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 text-center sm:text-left">
            <Avatar displayName={profile.displayName} size="lg" />
            <div className="flex flex-col items-center">
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold text-gray-100">{profile.displayName}</h1>
                {profile.isPrivate && (
                  <span title="Private Profile">
                    <Lock className="w-5 h-5 text-gray-400" />
                  </span>
                )}
              </div>
              <p className="text-gray-400">@{profile.username}</p>
              <p className="text-sm text-gray-500 flex items-center mt-1">
                <Calendar className="w-4 h-4 mr-1" />
                Joined {new Date(profile.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          
          {isOwnProfile && (
            <button
              onClick={() => setEditing(!editing)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Edit className="w-4 h-4" />
              <span>{editing ? 'Cancel' : 'Edit Profile'}</span>
            </button>
          )}
        </div>

        {/* Bio Section */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-100 mb-2">About</h3>
          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={editForm.displayName}
                  onChange={(e) => setEditForm(prev => ({ ...prev, displayName: e.target.value }))}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Bio
                </label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Tell us about yourself..."
                />
              </div>
              <div className="flex items-center space-x-3">
                <label className="flex items-center space-x-2 text-gray-300">
                  <input
                    type="checkbox"
                    checked={editForm.isPrivate}
                    onChange={(e) => setEditForm(prev => ({ ...prev, isPrivate: e.target.checked }))}
                    className="rounded bg-gray-700 border-gray-600 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="flex items-center space-x-1">
                    {editForm.isPrivate ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                    <span>Private Profile</span>
                  </span>
                </label>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="text-gray-300">
              {profile.bio || (isOwnProfile ? 'Add a bio to tell others about yourself!' : 'No bio available.')}
            </p>
          )}
        </div>

        {/* Notification Settings - only for own profile */}
        {isOwnProfile && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-100 mb-4">Notification Settings</h3>
            <NotificationSettings />
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-700 rounded-lg p-4 text-center">
            <Users className="w-8 h-8 text-blue-400 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-100">{profile.friendsCount}</div>
            <div className="text-sm text-gray-400">Friends</div>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-4 text-center">
            <Trophy className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-100">{profile.gamesWon}</div>
            <div className="text-sm text-gray-400">Games Won</div>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-4 text-center">
            <div className="w-8 h-8 bg-green-400 rounded-full mx-auto mb-2 flex items-center justify-center">
              <span className="text-gray-800 font-bold text-sm">G</span>
            </div>
            <div className="text-2xl font-bold text-gray-100">{profile.gamesPlayed}</div>
            <div className="text-sm text-gray-400">Games Played</div>
          </div>
        </div>
      </div>

      {/* Games List - only show for own profile */}
      {isOwnProfile && <UserGamesList />}
    </div>
  );
}
