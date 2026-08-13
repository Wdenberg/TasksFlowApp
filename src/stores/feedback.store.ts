import { create } from "zustand";

interface FeedbackState {
  message: string | null;
  show: (message: string) => void;
  clear: () => void;
}

export const useFeedbackStore = create<FeedbackState>((set) => ({
  message: null,

  show: (message: string): void => {
    set({
      message,
    });
  },

  clear: (): void => {
    set({
      message: null,
    });
  },
}));
