import React, { useState } from 'react';
import { db } from '../lib/db';
import Layout from '../components/Layout';
import { Download, FileJson, FileCode, CheckCircle2, AlertCircle } from 'lucide-react';
import JSZip from 'jszip';

export default function Export() {
  const [isExporting, setIsExporting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const exportAsZip = async () => {
    setIsExporting(true);
    setStatus('idle');
    try {
      const zip = new JSZip();
      
      const projects = await db.projects.toArray();
      const entries = await db.logEntries.toArray();
      const photos = await db.logPhotos.toArray();

      // Add JSON data
      zip.file('data.json', JSON.stringify({
        projects,
        entries,
        photos: photos.map(p => ({ ...p, imageData: undefined, photoRef: `images/${p.id}.jpg` }))
      }, null, 2));

      // Add images
      const imgFolder = zip.folder('images');
      if (imgFolder) {
        for (const photo of photos) {
          imgFolder.file(`${photo.id}.jpg`, photo.imageData);
        }
      }

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `waam-log-export-${new Date().toISOString().split('T')[0]}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      
      setStatus('success');
    } catch (err) {
      console.error('Export failed:', err);
      setStatus('error');
    } finally {
      setIsExporting(false);
    }
  };

  const exportAsHtml = async () => {
    setIsExporting(true);
    setStatus('idle');
    try {
      const projects = await db.projects.toArray();
      const entries = await db.logEntries.toArray();
      const photos = await db.logPhotos.toArray();

      let html = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>WAAM Print Log Export</title>
          <style>
            body { font-family: sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; color: #333; line-height: 1.6; }
            h1 { color: #0f172a; border-bottom: 2px solid #eee; padding-bottom: 10px; }
            .project { margin-top: 40px; }
            .project-header { background: #f8fafc; padding: 20px; border-radius: 8px; }
            .entry { border-left: 4px solid #10b981; margin: 20px 0; padding: 15px 20px; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
            .entry-header { display: flex; justify-content: space-between; font-weight: bold; margin-bottom: 10px; }
            .photo { margin-top: 15px; }
            .photo img { max-width: 100%; border-radius: 4px; }
            .caption { font-style: italic; font-size: 0.9em; color: #666; margin-top: 5px; }
            .error { color: #dc2626; font-weight: bold; }
            .progress { font-weight: bold; color: #0f172a; }
            .summary-badge { background: #fef3c7; color: #92400e; padding: 2px 8px; border-radius: 4px; font-size: 0.7em; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <h1>WAAM Print Log Report</h1>
          <p>Exported on: ${new Date().toLocaleString()}</p>
      `;

      for (const project of projects) {
        html += `
          <div class="project">
            <div class="project-header">
              <h2>${project.name}</h2>
              <p>${project.description || ''}</p>
            </div>
        `;

        const projectEntries = entries
          .filter(e => e.projectId === project.id)
          .sort((a, b) => new Date(b.logDate).getTime() - new Date(a.logDate).getTime());

        for (const entry of projectEntries) {
          html += `
            <div class="entry">
              <div class="entry-header">
                <span>${entry.logDate}</span>
                ${entry.isEndOfDaySummary ? '<span class="summary-badge">End of Day</span>' : ''}
              </div>
              ${entry.progress ? `<p class="progress">Progress: ${entry.progress}</p>` : ''}
              ${entry.methodNotes ? `<p><strong>Notes:</strong><br>${entry.methodNotes.replace(/\n/g, '<br>')}</p>` : ''}
              ${entry.problemsErrors ? `<p class="error"><strong>Issues:</strong><br>${entry.problemsErrors.replace(/\n/g, '<br>')}</p>` : ''}
          `;

          const entryPhotos = photos.filter(p => p.logEntryId === entry.id);
          for (const photo of entryPhotos) {
            const base64 = await new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.readAsDataURL(photo.imageData);
            });
            html += `
              <div class="photo">
                <img src="${base64}" />
                ${photo.caption ? `<p class="caption">${photo.caption}</p>` : ''}
              </div>
            `;
          }

          html += `</div>`;
        }
        html += `</div>`;
      }

      html += `</body></html>`;

      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `waam-log-report-${new Date().toISOString().split('T')[0]}.html`;
      a.click();
      URL.revokeObjectURL(url);
      
      setStatus('success');
    } catch (err) {
      console.error('HTML Export failed:', err);
      setStatus('error');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Layout title="Export Data">
      <div className="space-y-8">
        <div className="text-center space-y-2">
          <div className="w-20 h-20 bg-accent/10 text-accent rounded-full flex items-center justify-center mx-auto">
            <Download size={40} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Port Out Your Data</h2>
          <p className="text-slate-500 text-sm">
            Download your logs and photos to back them up or share them with the team.
          </p>
        </div>

        <div className="grid gap-4">
          <button
            onClick={exportAsZip}
            disabled={isExporting}
            className="card p-6 flex items-center gap-4 hover:border-accent/30 transition-all group text-left"
          >
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
              <FileJson size={24} />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-slate-900">Export as ZIP</h3>
              <p className="text-xs text-slate-500">Includes data.json and all original photos in an images folder.</p>
            </div>
          </button>

          <button
            onClick={exportAsHtml}
            disabled={isExporting}
            className="card p-6 flex items-center gap-4 hover:border-accent/30 transition-all group text-left"
          >
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
              <FileCode size={24} />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-slate-900">Export as HTML Report</h3>
              <p className="text-xs text-slate-500">Single portable file with all logs and embedded photos. Best for viewing.</p>
            </div>
          </button>
        </div>

        {isExporting && (
          <div className="flex flex-col items-center justify-center gap-3 py-4">
            <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-slate-600">Preparing your export...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="flex items-center gap-3 p-4 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-100 animate-in fade-in slide-in-from-top-2">
            <CheckCircle2 size={24} />
            <div className="text-sm">
              <p className="font-bold">Export Successful!</p>
              <p>Your file has been downloaded.</p>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="flex items-center gap-3 p-4 bg-red-50 text-red-700 rounded-2xl border border-red-100 animate-in fade-in slide-in-from-top-2">
            <AlertCircle size={24} />
            <div className="text-sm">
              <p className="font-bold">Export Failed</p>
              <p>There was an error generating your export. Please try again.</p>
            </div>
          </div>
        )}

        <div className="p-6 bg-slate-100 rounded-2xl space-y-3">
          <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Why export?</h4>
          <ul className="text-xs text-slate-500 space-y-2 list-disc pl-4">
            <li>Data is stored locally on this device's browser.</li>
            <li>If you clear your browser data, your logs will be lost.</li>
            <li>Exporting creates a permanent backup you can save to a USB or cloud drive.</li>
            <li>Share the HTML report with supervisors or clients.</li>
          </ul>
        </div>
      </div>
    </Layout>
  );
}
