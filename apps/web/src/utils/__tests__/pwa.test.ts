import { describe, it, expect, vi, beforeEach } from 'vitest';
import { registerServiceWorker, setupInstallPrompt, canInstall, isInstalled } from '../pwa';

// Mock navigator
const mockNavigator = {
  serviceWorker: {
    register: vi.fn(),
  },
};

// Mock window
const mockWindow = {
  addEventListener: vi.fn(),
  matchMedia: vi.fn(),
  navigator: mockNavigator,
};

Object.defineProperty(global, 'navigator', {
  value: mockNavigator,
  writable: true,
});

Object.defineProperty(global, 'window', {
  value: mockWindow,
  writable: true,
});

describe('PWA utilities', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('registerServiceWorker', () => {
    it('should register service worker when supported', async () => {
      mockNavigator.serviceWorker.register.mockResolvedValue({});
      
      await registerServiceWorker();
      
      expect(mockNavigator.serviceWorker.register).toHaveBeenCalledWith('/sw.js');
    });

    it('should handle registration failure gracefully', async () => {
      mockNavigator.serviceWorker.register.mockRejectedValue(new Error('Registration failed'));
      
      // Should not throw
      await expect(registerServiceWorker()).resolves.toBeUndefined();
    });
  });

  describe('setupInstallPrompt', () => {
    it('should add beforeinstallprompt event listener', () => {
      setupInstallPrompt();
      
      expect(mockWindow.addEventListener).toHaveBeenCalledWith(
        'beforeinstallprompt',
        expect.any(Function)
      );
    });
  });

  describe('canInstall', () => {
    it('should return false initially', () => {
      expect(canInstall()).toBe(false);
    });
  });

  describe('isInstalled', () => {
    it('should return false when not in standalone mode', () => {
      mockWindow.matchMedia.mockReturnValue({ matches: false });
      
      expect(isInstalled()).toBe(false);
    });

    it('should return true when in standalone mode', () => {
      mockWindow.matchMedia.mockReturnValue({ matches: true });
      
      expect(isInstalled()).toBe(true);
    });
  });
});
