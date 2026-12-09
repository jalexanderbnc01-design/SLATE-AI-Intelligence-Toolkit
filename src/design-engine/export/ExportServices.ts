import PptxGenJS from 'pptxgenjs';
import JSZip from 'jszip';
import { DesignDocument, DesignNode, ViewportPreset } from '../types';
import { SourceCodeEngine } from '../code/SourceCodeEngine';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function collectNodesFlat(node: DesignNode, out: DesignNode[] = []): DesignNode[] {
  if (!node.visible) return out;
  out.push(node);
  node.children.forEach(c => collectNodesFlat(c, out));
  return out;
}

export class ExportServices {
  public static exportStandaloneHtml(
    doc: DesignDocument,
    activeRoot: DesignNode,
    viewport: ViewportPreset = 'desktop'
  ): void {
    const html = SourceCodeEngine.buildSandboxedPreviewHtml(doc, activeRoot, viewport);
    triggerDownload(new Blob([html], { type: 'text/html' }), `${doc.name.toLowerCase().replace(/\s+/g, '_')}.html`);
  }

  public static async exportProjectZip(
    doc: DesignDocument,
    activeRoot: DesignNode,
    viewport: ViewportPreset = 'desktop'
  ): Promise<void> {
    const files = SourceCodeEngine.compileProjectFiles(doc, activeRoot, viewport);
    const zip = new JSZip();
    Object.entries(files).forEach(([name, content]) => {
      zip.file(name, content);
    });
    const blob = await zip.generateAsync({ type: 'blob' });
    triggerDownload(blob, `${doc.name.toLowerCase().replace(/\s+/g, '_')}_bundle.zip`);
  }

  public static exportDocumentJson(doc: DesignDocument): void {
    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `${doc.name.toLowerCase().replace(/\s+/g, '_')}.slate.json`);
  }

  /**
   * Generates a standalone Reveal-style HTML presentation with keyboard Left/Right navigation
   * and embedded speaker notes drawer.
   */
  public static exportHtmlPresentation(doc: DesignDocument): void {
    const slidesHtml = doc.slides
      .map((slide, idx) => {
        const inner = SourceCodeEngine.compileNodeToHtml(slide.rootNode, doc.tokens, 'slide', 2);
        return `<section class="slate-slide ${idx === 0 ? 'active' : ''}" data-index="${idx}">
          ${inner}
          <aside class="slate-notes">Speaker Notes: ${slide.notes.replace(/</g, '&lt;')}</aside>
        </section>`;
      })
      .join('\n');

    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${doc.name} — Slate Presentation</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #09090b; color: #f4f4f5; font-family: "DM Sans", system-ui, sans-serif; height: 100vh; display: flex; flex-direction: column; overflow: hidden; }
  .stage { flex: 1; display: flex; align-items: center; justify-content: center; padding: 24px; }
  .slate-slide { display: none; width: 100%; max-width: 1040px; border: 1px solid #27272a; border-radius: 6px; overflow: hidden; background: #121214; }
  .slate-slide.active { display: block; }
  .slate-notes { padding: 10px 20px; background: #18181b; border-top: 1px solid #27272a; font-size: 12px; color: #a1a1aa; }
  .controls { height: 48px; background: #141417; border-top: 1px solid #27272a; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; font-size: 13px; }
  button { background: #202024; color: #f4f4f5; border: 1px solid #3f3f46; padding: 6px 14px; border-radius: 4px; cursor: pointer; }
  button:hover { border-color: #f59e0b; color: #f59e0b; }
</style>
</head>
<body>
  <div class="stage">${slidesHtml}</div>
  <div class="controls">
    <button onclick="prev()">Previous</button>
    <span id="counter">Slide 1 / ${doc.slides.length}</span>
    <button onclick="next()">Next</button>
  </div>
  <script>
    let idx = 0;
    const slides = document.querySelectorAll('.slate-slide');
    function show(n) {
      slides.forEach(s => s.classList.remove('active'));
      idx = Math.max(0, Math.min(slides.length - 1, n));
      slides[idx].classList.add('active');
      document.getElementById('counter').textContent = 'Slide ' + (idx + 1) + ' / ' + slides.length;
    }
    function next() { show(idx + 1); }
    function prev() { show(idx - 1); }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') next();
      if (e.key === 'ArrowLeft') prev();
    });
  </script>
</body>
</html>`;

    triggerDownload(new Blob([fullHtml], { type: 'text/html' }), `slate_presentation_${doc.slides.length}_slides.html`);
  }

  /**
   * Generates a real, editable PowerPoint (.pptx) deck via PptxGenJS,
   * converting slide headlines, text nodes, bullet lists, tables, charts, and speaker notes
   * into native editable PPTX objects.
   */
  public static async exportEditablePptx(doc: DesignDocument): Promise<void> {
    const pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_16x9';
    pptx.author = 'Slate HTML Design Engine';
    pptx.title = doc.name;

    const isLight = doc.deckTheme === 'Editorial Light';
    const bgHex = isLight ? 'F8FAFC' : '121214';
    const surfaceHex = isLight ? 'FFFFFF' : '18181B';
    const textHex = isLight ? '0F172A' : 'F4F4F5';
    const mutedHex = isLight ? '475569' : 'A1A1AA';
    const accentHex = 'F59E0B';

    for (const slideDoc of doc.slides) {
      const slide = pptx.addSlide();
      slide.background = { color: bgHex };

      const flat = collectNodesFlat(slideDoc.rootNode);
      const headings = flat.filter(n => n.type === 'heading' && n.props.text);
      const texts = flat.filter(n => n.type === 'text' && n.props.text);
      const tables = flat.filter(n => n.type === 'table');
      const charts = flat.filter(n => n.type === 'chart');

      const kicker = texts[0]?.props.text || `SLIDE · ${slideDoc.masterId.toUpperCase()}`;
      slide.addText(kicker, {
        x: 0.6,
        y: 0.4,
        w: 8.8,
        h: 0.3,
        fontSize: 10,
        bold: true,
        color: accentHex,
      });

      const titleText = headings[0]?.props.text || slideDoc.title;
      slide.addText(titleText, {
        x: 0.6,
        y: 0.75,
        w: 8.8,
        h: 0.7,
        fontSize: 26,
        bold: true,
        color: textHex,
      });

      const bodyTexts = texts.slice(1).map(t => t.props.text || '').filter(Boolean);
      const hasRightVisual = tables.length > 0 || charts.length > 0;
      const leftWidth = hasRightVisual ? 4.4 : 8.8;

      if (bodyTexts.length > 0) {
        slide.addShape(pptx.ShapeType.rect, {
          x: 0.6,
          y: 1.6,
          w: leftWidth,
          h: 3.4,
          fill: { color: surfaceHex },
          line: { color: '27272A', pt: 1 },
        });

        slide.addText(
          bodyTexts.map(line => ({
            text: line.startsWith('•') ? line.slice(1).trim() : line,
            options: { bullet: true, breakLine: true, fontSize: 13, color: textHex },
          })),
          {
            x: 0.8,
            y: 1.8,
            w: leftWidth - 0.4,
            h: 3.0,
            valign: 'top',
          }
        );
      }

      if (tables.length > 0) {
        const tbl = tables[0];
        const cols = tbl.props.tableColumns || [];
        const rows = tbl.props.tableRows || [];
        const pptxRows = [
          cols.map(c => ({ text: c, options: { bold: true, color: accentHex, fill: { color: surfaceHex } } })),
          ...rows.map(r => r.map(cell => ({ text: cell, options: { color: textHex, fill: { color: bgHex } } }))),
        ];
        if (pptxRows.length > 0) {
          slide.addTable(pptxRows as any, {
            x: 5.2,
            y: 1.6,
            w: 4.2,
            fontSize: 11,
            border: { type: 'solid', color: '3F3F46', pt: 0.75 },
          });
        }
      } else if (charts.length > 0) {
        const ch = charts[0];
        const data = ch.props.chartData || [];
        if (data.length > 0) {
          slide.addChart(
            pptx.ChartType.bar,
            [
              {
                name: ch.props.chartTitle || 'Series',
                labels: data.map(d => d.label),
                values: data.map(d => d.value),
              },
            ],
            {
              x: 5.2,
              y: 1.6,
              w: 4.2,
              h: 3.4,
              showTitle: true,
              title: ch.props.chartTitle || 'Telemetry Chart',
              titleColor: textHex,
              chartColors: [accentHex],
              valAxisLabelColor: mutedHex,
              catAxisLabelColor: mutedHex,
            }
          );
        }
      }

      if (slideDoc.notes) {
        slide.addNotes(slideDoc.notes);
      }
    }

    await pptx.writeFile({ fileName: `${doc.name.toLowerCase().replace(/\s+/g, '_')}.pptx` });
  }
}
