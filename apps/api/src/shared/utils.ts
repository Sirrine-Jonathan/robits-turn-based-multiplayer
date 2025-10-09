import { VALIDATION_RULES } from "./constants";

export class ValidationUtils {
  static validateEmail(email: string): boolean {
    return VALIDATION_RULES.EMAIL.PATTERN.test(email);
  }

  static validateUsername(username: string): boolean {
    return (
      username.length >= VALIDATION_RULES.USERNAME.MIN_LENGTH &&
      username.length <= VALIDATION_RULES.USERNAME.MAX_LENGTH &&
      VALIDATION_RULES.USERNAME.PATTERN.test(username)
    );
  }

  static validatePassword(password: string): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];
    const rules = VALIDATION_RULES.PASSWORD;

    if (password.length < rules.MIN_LENGTH) {
      errors.push(
        `Password must be at least ${rules.MIN_LENGTH} characters long`
      );
    }

    if (password.length > rules.MAX_LENGTH) {
      errors.push(
        `Password must be no more than ${rules.MAX_LENGTH} characters long`
      );
    }

    if (rules.REQUIRE_UPPERCASE && !/[A-Z]/.test(password)) {
      errors.push("Password must contain at least one uppercase letter");
    }

    if (rules.REQUIRE_LOWERCASE && !/[a-z]/.test(password)) {
      errors.push("Password must contain at least one lowercase letter");
    }

    if (rules.REQUIRE_NUMBER && !/\d/.test(password)) {
      errors.push("Password must contain at least one number");
    }

    if (rules.REQUIRE_SPECIAL && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push("Password must contain at least one special character");
    }

    return { valid: errors.length === 0, errors };
  }

  static validateDisplayName(displayName: string): boolean {
    return (
      displayName.length >= VALIDATION_RULES.DISPLAY_NAME.MIN_LENGTH &&
      displayName.length <= VALIDATION_RULES.DISPLAY_NAME.MAX_LENGTH
    );
  }

  static validateGameName(gameName: string): boolean {
    return (
      gameName.length >= VALIDATION_RULES.GAME_NAME.MIN_LENGTH &&
      gameName.length <= VALIDATION_RULES.GAME_NAME.MAX_LENGTH
    );
  }
}

export class DateUtils {
  static formatRelativeTime(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMinutes < 1) return "just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
  }

  static formatTimeRemaining(deadline: Date): string {
    const now = new Date();
    const diffMs = deadline.getTime() - now.getTime();

    if (diffMs <= 0) return "Expired";

    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays}d ${diffHours % 24}h`;
    if (diffHours > 0) return `${diffHours}h ${diffMinutes % 60}m`;
    return `${diffMinutes}m`;
  }

  static addHours(date: Date, hours: number): Date {
    return new Date(date.getTime() + hours * 60 * 60 * 1000);
  }
}

export class GameUtils {
  static generateGameId(): string {
    return (
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15)
    );
  }

  static generateCommandId(): string {
    return Math.random().toString(36).substring(2, 15);
  }

  static calculateBoardElements(
    boardSize: number,
    playerCount: number,
    density: number
  ): number {
    return Math.max(
      1,
      Math.floor((boardSize * boardSize * density) / (playerCount * 100))
    );
  }

  static isValidBoardSize(size: number): boolean {
    return size >= 15 && size <= 50 && size % 5 === 0;
  }

  static getDefaultGameConfig() {
    return {
      boardSize: 25,
      wallDensity: 5,
      coinDensity: 2,
      turnTimeLimit: 24,
      maxPlayers: 10,
      mode: "turnbased" as const,
      visibility: "private" as const,
    };
  }
}

export class ArrayUtils {
  static shuffle<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  static chunk<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }
}

export class StringUtils {
  static truncate(str: string, length: number): string {
    return str.length > length ? str.substring(0, length) + "..." : str;
  }

  static capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  static slugify(str: string): string {
    return str
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
  }
}
