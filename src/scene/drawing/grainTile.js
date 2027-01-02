/** Film grain, drawn once at device resolution and tiled. */
export function grainTile() {
  const canvas = document.createElement('canvas');
  canvas.width = 220;
  canvas.height = 220;
  const context = canvas.getContext('2d');
  const image = context.createImageData(220, 220);
  for (let i = 0; i < image.data.length; i += 4) {
    const value = Math.random() * 255;
    image.data.set([value, value, value, 255], i);
  }
  context.putImageData(image, 0, 0);
  return `url(${canvas.toDataURL()})`;
}
