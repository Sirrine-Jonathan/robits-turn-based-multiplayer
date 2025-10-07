import webpush from 'web-push';
import { prisma } from '@robits/database';

let isConfigured = false;

// Configure web-push with VAPID keys
function configureWebPush() {
  if (isConfigured) return;
  
  const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
  const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
  const VAPID_EMAIL = process.env.VAPID_EMAIL;
  
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !VAPID_EMAIL) {
    throw new Error('VAPID configuration not found in environment variables');
  }
  
  webpush.setVapidDetails(
    `mailto:${VAPID_EMAIL}`,
    VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY
  );
  
  isConfigured = true;
}

export interface PushNotificationData {
  type: 'friend_request' | 'friend_accepted' | 'game_invite' | 'turn_reminder' | 'turn_complete' | 'game_start' | 'game_end';
  title: string;
  body: string;
  data?: any;
  actions?: Array<{ action: string; title: string }>;
  requireInteraction?: boolean;
  tag?: string;
}

export async function sendPushNotification(userId: string, notification: PushNotificationData): Promise<void> {
  try {
    // Ensure web-push is configured
    configureWebPush();
    
    // Get user's push subscriptions
    const subscriptions = await prisma.pushSubscription.findMany({
      where: { userId }
    });

    if (subscriptions.length === 0) {
      console.log(`No push subscriptions found for user ${userId}`);
      return;
    }

    // Send notification to all user's devices
    const promises = subscriptions.map(async (sub) => {
      const pushSubscription = {
        endpoint: sub.endpoint,
        keys: {
          p256dh: sub.p256dh,
          auth: sub.auth
        }
      };

      try {
        await webpush.sendNotification(
          pushSubscription,
          JSON.stringify(notification)
        );
        console.log(`Push notification sent to ${userId}`);
      } catch (error: any) {
        console.error(`Failed to send push notification to ${userId}:`, error);
        
        // If subscription is invalid, remove it
        if (error.statusCode === 410 || error.statusCode === 404) {
          await prisma.pushSubscription.delete({
            where: { id: sub.id }
          });
          console.log(`Removed invalid push subscription for user ${userId}`);
        }
      }
    });

    await Promise.all(promises);
  } catch (error) {
    console.error('Error sending push notification:', error);
  }
}

// Notification templates
export const NotificationTemplates = {
  friendRequest: (fromUser: string): PushNotificationData => ({
    type: 'friend_request',
    title: 'New Friend Request',
    body: `${fromUser} sent you a friend request`,
    data: { type: 'friend_request' },
    actions: [
      { action: 'accept', title: 'Accept' },
      { action: 'decline', title: 'Decline' }
    ],
    requireInteraction: true,
    tag: 'friend-request'
  }),

  friendAccepted: (fromUser: string): PushNotificationData => ({
    type: 'friend_accepted',
    title: 'Friend Request Accepted',
    body: `${fromUser} accepted your friend request`,
    data: { type: 'friend_accepted' },
    tag: 'friend-accepted'
  }),

  gameInvite: (fromUser: string, gameName: string, gameId: string): PushNotificationData => ({
    type: 'game_invite',
    title: 'Game Invitation',
    body: `${fromUser} invited you to join "${gameName}"`,
    data: { type: 'game_invite', gameId },
    actions: [
      { action: 'accept', title: 'Accept' },
      { action: 'decline', title: 'Decline' }
    ],
    requireInteraction: true,
    tag: 'game-invite'
  }),

  turnReminder: (gameName: string, gameId: string, hoursLeft: number): PushNotificationData => ({
    type: 'turn_reminder',
    title: 'Turn Deadline Approaching',
    body: `${hoursLeft} hours left to submit moves in "${gameName}"`,
    data: { type: 'turn_reminder', gameId },
    requireInteraction: true,
    tag: 'turn-reminder'
  }),

  turnComplete: (gameName: string, gameId: string): PushNotificationData => ({
    type: 'turn_complete',
    title: 'Turn Executed',
    body: `Turn completed in "${gameName}" - check the results!`,
    data: { type: 'turn_complete', gameId },
    tag: 'turn-complete'
  }),

  gameStart: (gameName: string, gameId: string): PushNotificationData => ({
    type: 'game_start',
    title: 'Game Started',
    body: `"${gameName}" has started - program your first moves!`,
    data: { type: 'game_start', gameId },
    requireInteraction: true,
    tag: 'game-start'
  }),

  gameEnd: (gameName: string, gameId: string, winner?: string): PushNotificationData => ({
    type: 'game_end',
    title: 'Game Finished',
    body: winner ? `"${gameName}" ended - ${winner} won!` : `"${gameName}" ended in a tie!`,
    data: { type: 'game_end', gameId },
    tag: 'game-end'
  })
};
