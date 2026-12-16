export type GuestbookEntry = {
  id: string;
  name: string;
  message: string;
  /** Hex from `encodeDrawing`, or null when the visitor only left a note. */
  drawing: string | null;
  createdAt: string;
};
