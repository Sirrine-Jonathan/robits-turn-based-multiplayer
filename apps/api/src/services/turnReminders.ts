import { prisma } from '@robits/database';
import { sendPushNotification, NotificationTemplates } from './pushNotifications';

// Check for games with approaching turn deadlines and send reminders
export async function checkTurnDeadlines(): Promise<void> {
  try {
    const now = new Date();
    const reminderThreshold = new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 hours from now

    // Find games with turn deadlines approaching in the next 2 hours
    const games = await prisma.game.findMany({
      where: {
        status: 'programming',
        turnDeadline: {
          gte: now,
          lte: reminderThreshold
        }
      },
      include: {
        players: {
          where: {
            movesLocked: false // Only players who haven't locked their moves
          },
          include: {
            user: true
          }
        }
      }
    });

    for (const game of games) {
      const hoursLeft = Math.ceil((game.turnDeadline!.getTime() - now.getTime()) / (1000 * 60 * 60));
      
      // Send reminders to players who haven't locked their moves
      for (const player of game.players) {
        await sendPushNotification(
          player.userId,
          NotificationTemplates.turnReminder(game.name, game.id, hoursLeft)
        );
      }
    }

    console.log(`Checked ${games.length} games for turn deadline reminders`);
  } catch (error) {
    console.error('Error checking turn deadlines:', error);
  }
}

// Start the turn reminder service (call this from your main server file)
export function startTurnReminderService(): void {
  // Check every 30 minutes
  setInterval(checkTurnDeadlines, 30 * 60 * 1000);
  
  // Run initial check
  checkTurnDeadlines();
  
  console.log('Turn reminder service started');
}
