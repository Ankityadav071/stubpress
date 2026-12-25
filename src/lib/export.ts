import { toPng } from 'html-to-image';

export function slugifyFilename(title: string): string {
  const clean = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return clean || 'keepsake-ticket';
}

export async function exportNodeAsPng(
  node: HTMLElement,
  options: {
    filename: string;
    pixelRatio?: number;
    width?: number;
    height?: number;
    backgroundColor?: string;
  }
): Promise<void> {
  // Ensure webfonts are ready before rasterizing so script/serif titles never fallback mid-export
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const rect = node.getBoundingClientRect();
  const scaleX = options.width && rect.width > 0 ? options.width / rect.width : options.pixelRatio ?? 3;
  const scaleY = options.height && rect.height > 0 ? options.height / rect.height : options.pixelRatio ?? 3;

  const dataUrl = await toPng(node, {
    cacheBust: true,
    backgroundColor: options.backgroundColor,
    pixelRatio: options.width && options.height ? Math.max(scaleX, scaleY) : options.pixelRatio ?? 3,
    skipFonts: false,
    filter: (domNode: Node) => {
      if (domNode instanceof HTMLElement && domNode.dataset.exportIgnore === 'true') {
        return false;
      }
      return true;
    },
  });

  let finalDataUrl = dataUrl;

  // For exact photo-lab print PNGs (e.g. 1800 x 1200 px @ 300 DPI for 4x6"), draw onto exact canvas
  if (options.width && options.height) {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Failed to rasterize ticket PNG.'));
      i.src = dataUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = options.width;
    canvas.height = options.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = options.backgroundColor ?? '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      finalDataUrl = canvas.toDataURL('image/png');
    }
  }

  const link = document.createElement('a');
  link.download = options.filename.endsWith('.png') ? options.filename : `${options.filename}.png`;
  link.href = finalDataUrl;
  link.click();
}
