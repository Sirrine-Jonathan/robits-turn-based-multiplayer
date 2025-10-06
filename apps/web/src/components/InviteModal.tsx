import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { gamesApi } from '../services/api';
import { X, Copy, Check, Send } from 'lucide-react';
import { LoadingSpinner } from './LoadingSpinner';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameId: string;
  gameName: string;
}

export function InviteModal({ isOpen, onClose, gameId, gameName }: InviteModalProps) {
  const [copied, setCopied] = useState(false);
  const [inviteInput, setInviteInput] = useState('');
  const [inviteType, setInviteType] = useState<'email' | 'username'>('username');
  
  const sendInviteMutation = useMutation({
    mutationFn: (data: { email?: string; username?: string }) => 
      gamesApi.sendInvite(gameId, data),
    onSuccess: () => {
      setInviteInput('');
    },
  });
  
  if (!isOpen) return null;

  const gameUrl = `${window.location.origin}/game/${gameId}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(gameUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleSendInvite = () => {
    if (!inviteInput.trim()) return;
    
    const inviteData = inviteType === 'email' 
      ? { email: inviteInput.trim() }
      : { username: inviteInput.trim() };
    
    sendInviteMutation.mutate(inviteData);
  };

  const isEmail = (input: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="card max-w-md w-full mx-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-100">Invite Players</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <p className="text-gray-300 mb-4">
          Invite players to "{gameName}":
        </p>
        
        {/* Direct Invite */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-200 mb-2">
            Send Direct Invite
          </label>
          <div className="flex items-center space-x-2 mb-2">
            <input
              type="text"
              value={inviteInput}
              onChange={(e) => {
                setInviteInput(e.target.value);
                setInviteType(isEmail(e.target.value) ? 'email' : 'username');
              }}
              placeholder="Enter username or email"
              className="input flex-1"
            />
            <button
              onClick={handleSendInvite}
              disabled={!inviteInput.trim() || sendInviteMutation.isPending}
              className="btn-primary flex items-center space-x-2"
            >
              {sendInviteMutation.isPending ? (
                <LoadingSpinner size="sm" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>Send</span>
            </button>
          </div>
          {sendInviteMutation.isSuccess && (
            <p className="text-green-400 text-sm">Invitation sent!</p>
          )}
          {sendInviteMutation.isError && (
            <p className="text-red-400 text-sm">
              {(sendInviteMutation.error as any)?.response?.data?.error || 'Failed to send invite'}
            </p>
          )}
        </div>

        {/* Share Link */}
        <div>
          <label className="block text-sm font-medium text-gray-200 mb-2">
            Or Share Link
          </label>
          <div className="flex items-center space-x-2 mb-2">
            <input
              type="text"
              value={gameUrl}
              readOnly
              className="input flex-1 text-sm"
            />
            <button
              onClick={copyToClipboard}
              className="btn-secondary flex items-center space-x-2"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <p className="text-sm text-gray-400">
            Note: Link only works for public games. Use direct invites for private games.
          </p>
        </div>
      </div>
    </div>
  );
}