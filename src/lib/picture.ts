/** Canvas can't wait for web fonts by itself: load the ones the pictures use first. */
export const pictureFonts = () =>
  Promise.all(['400 40px Anton', '600 40px Caveat', '500 20px "JetBrains Mono"', 'italic 400 40px Newsreader'].map((f) => document.fonts.load(f)));

export async function download(canvas: HTMLCanvasElement, name: string) {
  const blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('no picture'))), 'image/png'));
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
