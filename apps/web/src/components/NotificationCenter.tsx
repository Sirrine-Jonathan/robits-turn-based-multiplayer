import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { gamesApi, notificationsApi, friendsApi } from '../services/api';
import { LoadingSpinner } from './LoadingSpinner';
import { Check, X, Bell, Users } from 'lucide-react';

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: invitationsData, isLoading: invitationsLoading } = useQuery({
    queryKey: ['game-invitations'],
    queryFn: () => gamesApi.getInvitations(),
    refetchInterval: 30000, // Check every 30 seconds
  });

  const { data: notificationsData, isLoading: notificationsLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.getNotifications(),
    refetchInterval: 30000, // Check every 30 seconds
  });

  const respondToInviteMutation = useMutation({
    mutationFn: ({ inviteId, action }: { inviteId: string; action: 'accept' | 'reject' }) =>
      gamesApi.respondToInvite(inviteId, action),
    onSuccess: (_, { action, inviteId }) => {
      queryClient.invalidateQueries({ queryKey: ['game-invitations'] });
      if (action === 'accept') {
        // Navigate to the game after accepting
        const invitation = invitations.find((inv: any) => inv.id === inviteId);
        if (invitation) {
          navigate(`/game/${invitation.gameId}`);
        }
      }
    },
  });

  const respondToFriendRequestMutation = useMutation({
    mutationFn: ({ friendshipId, action }: { friendshipId: string; action: 'accept' | 'decline' }) =>
      action === 'accept' 
        ? friendsApi.acceptFriendRequest(friendshipId)
        : friendsApi.declineFriendRequest(friendshipId),
    onSuccess: (_, { friendshipId }) => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      // Mark notification as read
      const notification = friendRequestNotifications.find((n: any) => n.data?.friendshipId === friendshipId);
      if (notification) {
        notificationsApi.markAsRead(notification.id);
      }
    },
  });

  const invitations = invitationsData?.data || [];
  const notifications = notificationsData?.data || [];
  const friendRequestNotifications = notifications.filter((n: any) => n.type === 'friend_request' && !n.read);
  
  const totalNotifications = invitations.length + friendRequestNotifications.length;
  const isLoading = invitationsLoading || notificationsLoading;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-400 hover:text-gray-300 transition-colors"
      >
        <Bell className="w-5 h-5" />
        {totalNotifications > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {totalNotifications}
          </span>
        )}
      </button>
      
      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          <div className="fixed inset-x-4 top-20 w-auto max-w-sm mx-auto bg-gray-800 border border-gray-600 rounded-lg shadow-lg z-50 max-h-[70vh] overflow-y-auto md:absolute md:top-12 md:-right-4 md:inset-x-auto md:w-64 md:max-w-[calc(100vw-2rem)]">
            <div className="p-3 border-b border-gray-600 sticky top-0 bg-gray-800">
              <h3 className="text-base font-semibold text-gray-100">Notifications</h3>
            </div>
            
            {isLoading ? (
              <div className="p-4 flex justify-center">
                <LoadingSpinner size="sm" />
              </div>
            ) : totalNotifications > 0 ? (
              <div className="max-h-64 overflow-y-auto">
                {/* Friend Request Notifications */}
                {friendRequestNotifications.map((notification: any) => (
                  <div key={notification.id} className="p-4 border-b border-gray-700">
                    <div className="mb-2 flex items-start space-x-2">
                      <Users className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-gray-100 font-medium">{notification.title}</p>
                        <p className="text-gray-400 text-sm">{notification.message}</p>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => respondToFriendRequestMutation.mutate({ 
                          friendshipId: notification.data.friendshipId, 
                          action: 'accept' 
                        })}
                        disabled={respondToFriendRequestMutation.isPending}
                        className="btn-success flex items-center space-x-1 text-sm px-3 py-1"
                      >
                        <Check className="w-3 h-3" />
                        <span>Accept</span>
                      </button>
                      
                      <button
                        onClick={() => respondToFriendRequestMutation.mutate({ 
                          friendshipId: notification.data.friendshipId, 
                          action: 'decline' 
                        })}
                        disabled={respondToFriendRequestMutation.isPending}
                        className="btn-danger flex items-center space-x-1 text-sm px-3 py-1"
                      >
                        <X className="w-3 h-3" />
                        <span>Decline</span>
                      </button>
                    </div>
                  </div>
                ))}

                {/* Game Invitations */}
                {invitations.map((invitation: any) => (
                  <div key={invitation.id} className="p-4 border-b border-gray-700 last:border-b-0">
                    <div className="mb-2">
                      <p className="text-gray-100 font-medium">{invitation.game.name}</p>
                      <p className="text-gray-400 text-sm">
                        From {invitation.inviter.displayName || invitation.inviter.username}
                      </p>
                    </div>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => respondToInviteMutation.mutate({ 
                          inviteId: invitation.id, 
                          action: 'accept' 
                        })}
                        disabled={respondToInviteMutation.isPending}
                        className="btn-success flex items-center space-x-1 text-sm px-3 py-1"
                      >
                        <Check className="w-3 h-3" />
                        <span>Accept</span>
                      </button>
                      
                      <button
                        onClick={() => respondToInviteMutation.mutate({ 
                          inviteId: invitation.id, 
                          action: 'reject' 
                        })}
                        disabled={respondToInviteMutation.isPending}
                        className="btn-danger flex items-center space-x-1 text-sm px-3 py-1"
                      >
                        <X className="w-3 h-3" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-gray-400">
                No new notifications
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}