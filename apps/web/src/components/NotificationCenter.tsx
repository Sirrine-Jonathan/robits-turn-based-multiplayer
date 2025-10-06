import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { gamesApi } from '../services/api';
import { LoadingSpinner } from './LoadingSpinner';
import { Check, X, Bell } from 'lucide-react';

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: invitationsData, isLoading } = useQuery({
    queryKey: ['game-invitations'],
    queryFn: () => gamesApi.getInvitations(),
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

  const invitations = invitationsData?.data || [];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-400 hover:text-gray-300 transition-colors"
      >
        <Bell className="w-5 h-5" />
        {invitations.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {invitations.length}
          </span>
        )}
      </button>
      
      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-12 right-0 w-80 bg-gray-800 border border-gray-600 rounded-lg shadow-lg z-50">
            <div className="p-4 border-b border-gray-600">
              <h3 className="text-lg font-semibold text-gray-100">Notifications</h3>
            </div>
            
            {isLoading ? (
              <div className="p-4 flex justify-center">
                <LoadingSpinner size="sm" />
              </div>
            ) : invitations.length > 0 ? (
              <div className="max-h-64 overflow-y-auto">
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