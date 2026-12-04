// Ders 6 · story.json biçimi. Hikâye metni ve kamera konumları kodda değil, public/story.json'da durur.
export type Camera = { center: [number, number]; zoom: number; pitch?: number; bearing?: number };

export type StoryStep = {
  id: string;
  title: string;
  text: string;
  image?: string | null;
  camera: Camera;
  layers: string[];
  timeRange?: [string, string]; // Ders 6 · Adım 4
};

export type Story = { title: string; steps: StoryStep[] };

/** Hikâyenin aç/kapa yaptığı katmanlar; listede olmayanlar gizlenir. */
export const STORY_LAYERS = ['locations', 'events', 'events-heat', 'buildings-3d'];
