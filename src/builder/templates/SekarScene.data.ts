const media = "/template-media/sekar-pendopo/";
export const SEKAR_LAYERS = {
  backdrop: media + "garden-backdrop-v2.jpg",
  pendopo: media + "pendopo-cutout-v2.png",
  gate: media + "gate-leaf-v2.png",
  branch: media + "kamboja-branch-v2.png",
  leaf: media + "banana-leaf-v2.png",
  lotus: media + "lotus-v2.png",
  flowerSpray: media + "floral-spray-v3.png",
  blossom: media + "frangipani-bloom-v3.png",
  jasmine: media + "jasmine-strand-v3.png",
};
const original = media + "pendopo-v1.jpg";
export const isBuiltInSekarScene = (src?: string) =>
  !src || src === original || src === SEKAR_LAYERS.backdrop;

/** One sequence: hinges open, camera advances, paper veil joins the next page. */
export const SEKAR_OPENING = {
  doorDuration: 1.9,
  zoomDelay: 0.65,
  zoomDuration: 2.6,
  veilDelay: 2.75,
  veilDuration: 0.65,
  completeMs: 3500,
};
