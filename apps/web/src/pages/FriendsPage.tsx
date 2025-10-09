import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Users, UserPlus, UserCheck, UserX, Search } from "lucide-react";
import { Avatar } from "../components/Avatar";
import { friendsApi } from "../services/api";

interface Friend {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  friendshipId: string;
}

interface FriendRequest {
  id: string;
  requesterId: string;
  addresseeId: string;
  requester: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
  };
  addressee: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
  };
  createdAt: string;
}

export function FriendsPage() {
  const [activeTab, setActiveTab] = useState<"friends" | "requests">("friends");
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFriendsData();
  }, []);

  const loadFriendsData = async () => {
    setLoading(true);
    try {
      const [friendsResponse, requestsResponse] = await Promise.all([
        friendsApi.getFriends(),
        friendsApi.getFriendRequests(),
      ]);

      if (friendsResponse.success) {
        setFriends(friendsResponse.data || []);
      }

      if (requestsResponse.success) {
        setFriendRequests(requestsResponse.data || []);
      }
    } catch (error) {
      console.error("Failed to load friends data:", error);
    } finally {
      setLoading(false);
    }
  };

  const acceptFriendRequest = async (friendshipId: string) => {
    try {
      const response = await friendsApi.acceptFriendRequest(friendshipId);
      if (response.success) {
        loadFriendsData(); // Reload to update both lists
      }
    } catch (error) {
      console.error("Failed to accept friend request:", error);
    }
  };

  const declineFriendRequest = async (friendshipId: string) => {
    try {
      const response = await friendsApi.declineFriendRequest(friendshipId);
      if (response.success) {
        setFriendRequests((prev) =>
          prev.filter((req) => req.id !== friendshipId)
        );
      }
    } catch (error) {
      console.error("Failed to decline friend request:", error);
    }
  };

  const removeFriend = async (friendshipId: string) => {
    try {
      const response = await friendsApi.removeFriend(friendshipId);
      if (response.success) {
        setFriends((prev) =>
          prev.filter((friend) => friend.friendshipId !== friendshipId)
        );
      }
    } catch (error) {
      console.error("Failed to remove friend:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gray-800 rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Users className="w-8 h-8 text-blue-400" />
            <h1 className="text-2xl font-bold text-gray-100">Friends</h1>
          </div>

          <Link
            to="/search"
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Search className="w-4 h-4" />
            <span>Find Players</span>
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-700 rounded-lg p-1">
          <button
            onClick={() => setActiveTab("friends")}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === "friends"
                ? "bg-blue-600 text-white"
                : "text-gray-300 hover:text-white hover:bg-gray-600"
            }`}
          >
            Friends ({friends.length})
          </button>
          <button
            onClick={() => setActiveTab("requests")}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === "requests"
                ? "bg-blue-600 text-white"
                : "text-gray-300 hover:text-white hover:bg-gray-600"
            }`}
          >
            Requests ({friendRequests.length})
          </button>
        </div>

        {/* Friends Tab */}
        {activeTab === "friends" && (
          <div className="space-y-4">
            {friends.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-100 mb-2">
                  No Friends Yet
                </h3>
                <p className="text-gray-400 mb-4">
                  Start building your network by finding and adding other
                  players!
                </p>
                <Link
                  to="/search"
                  className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Search className="w-4 h-4" />
                  <span>Find Players</span>
                </Link>
              </div>
            ) : (
              friends.map((friend) => (
                <div
                  key={friend.id}
                  className="flex flex-col md:flex-row items-center justify-between p-4 bg-gray-700 rounded-lg"
                >
                  <div className="flex items-center space-x-4 mb-4 md:mb-0">
                    <Avatar
                      displayName={friend.displayName}
                      avatarUrl={friend.avatarUrl}
                    />
                    <div>
                      <Link
                        to={`/profile/${friend.username}`}
                        className="text-lg font-semibold text-gray-100 hover:text-blue-400 transition-colors"
                      >
                        {friend.displayName}
                      </Link>
                      <p className="text-gray-400">@{friend.username}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Link
                      to={`/profile/${friend.username}`}
                      className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-500 transition-colors"
                    >
                      View Profile
                    </Link>
                    <button
                      onClick={() => removeFriend(friend.friendshipId)}
                      className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      <UserX className="w-4 h-4" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Friend Requests Tab */}
        {activeTab === "requests" && (
          <div className="space-y-4">
            {friendRequests.length === 0 ? (
              <div className="text-center py-12">
                <UserPlus className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-100 mb-2">
                  No Friend Requests
                </h3>
                <p className="text-gray-400">
                  You don't have any pending friend requests.
                </p>
              </div>
            ) : (
              friendRequests.map((request) => (
                <div
                  key={request.id}
                  className="flex items-center justify-between p-4 bg-gray-700 rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <Avatar
                      displayName={request.requester.displayName}
                      avatarUrl={request.requester.avatarUrl}
                    />
                    <div>
                      <Link
                        to={`/profile/${request.requester.username}`}
                        className="text-lg font-semibold text-gray-100 hover:text-blue-400 transition-colors"
                      >
                        {request.requester.displayName}
                      </Link>
                      <p className="text-gray-400">
                        @{request.requester.username}
                      </p>
                      <p className="text-sm text-gray-500">
                        Sent {new Date(request.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => acceptFriendRequest(request.id)}
                      className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>Accept</span>
                    </button>
                    <button
                      onClick={() => declineFriendRequest(request.id)}
                      className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      <UserX className="w-4 h-4" />
                      <span>Decline</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
