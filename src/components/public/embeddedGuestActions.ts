/** Templates with their own scroll container must receive public forms inside it. */
export function supportsEmbeddedGuestActions(elements?: ReadonlyArray<{ type: string }>) {
  return (
    elements?.length === 1 &&
    [
      "template-satu-tim",
      "template-sela",
      "template-sekar-pendopo",
      "template-hening-antara",
      "template-pinvite-ultra-mewah",
      "template-taman-cerita",
      "template-pinvite-cinematic",
      "template-pinvite",
    ].includes(elements[0].type)
  );
}
