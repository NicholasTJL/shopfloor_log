import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/db';
import Layout from '../components/Layout';
import PhotoCapture from '../components/PhotoCapture';
import { Save, AlertCircle } from 'lucide-react';

export default function NewLog() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialProjectId = searchParams.get('projectId') || '';

  const projects = useLiveQuery(() => db.projects.toArray());
  
  const [projectId, setProjectId] = useState(initialProjectId);
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [progress, setProgress] = useState('');
  const [methodNotes, setMethodNotes] = useState('');
  const [problemsErrors, setProblemsErrors] = useState('');
  const [isEndOfDaySummary, setIsEndOfDaySummary] = useState(false);
  const [photos, setPhotos] = useState<{ id: string; blob: Blob; preview: string; caption?: string }[]>([]);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddPhoto = (blob: Blob) => {
    setPhotos(prev => [
      ...prev,
      {
        id: crypto.randomUUID(),
        blob,
        preview: URL.createObjectURL(blob),
      }
    ]);
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos(prev => {
      const photo = prev.find(p => p.id === id);
      if (photo) URL.revokeObjectURL(photo.preview);
      return prev.filter(p => p.id !== id);
    });
  };

  const handleUpdateCaption = (id: string, caption: string) => {
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, caption } : p));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) {
      setError('Please select a project');
      return;
    }
    if (!progress.trim() && !methodNotes.trim() && !problemsErrors.trim() && photos.length === 0) {
      setError('Please provide some log details or a photo');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const logId = crypto.randomUUID();
      const now = new Date();

      await db.transaction('rw', db.logEntries, db.logPhotos, db.projects, async () => {
        await db.logEntries.add({
          id: logId,
          projectId,
          logDate,
          loggedAt: now,
          progress: progress.trim(),
          methodNotes: methodNotes.trim(),
          problemsErrors: problemsErrors.trim(),
          isEndOfDaySummary,
          createdAt: now,
          updatedAt: now,
        });

        for (let i = 0; i < photos.length; i++) {
          const photo = photos[i];
          await db.logPhotos.add({
            id: photo.id,
            logEntryId: logId,
            imageData: photo.blob,
            caption: photo.caption,
            sortOrder: i,
            createdAt: now,
          });
        }

        // Update project's updatedAt
        await db.projects.update(projectId, { updatedAt: now });
      });

      navigate(`/project/${projectId}`);
    } catch (err) {
      console.error('Failed to save log:', err);
      setError('Failed to save log entry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      photos.forEach(p => URL.revokeObjectURL(p.preview));
    };
  }, []);

  return (
    <Layout title="New Log Entry" showBack>
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="flex items-center gap-2 p-4 bg-red-50 text-red-700 rounded-2xl border border-red-100 text-sm font-medium">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
              Project
            </label>
            <select
              className="input appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2364748b%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:20px] bg-[right_1rem_center] bg-no-repeat"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              required
            >
              <option value="">Select a project...</option>
              {projects?.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Date
              </label>
              <input
                type="date"
                className="input"
                value={logDate}
                onChange={(e) => setLogDate(e.target.value)}
                required
              />
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 cursor-pointer select-none p-3 rounded-xl hover:bg-slate-100 transition-colors">
                <input
                  type="checkbox"
                  className="w-5 h-5 rounded-md border-slate-300 text-accent focus:ring-accent"
                  checked={isEndOfDaySummary}
                  onChange={(e) => setIsEndOfDaySummary(e.target.checked)}
                />
                <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">End of Day</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
              Progress
            </label>
            <input
              type="text"
              className="input"
              placeholder="e.g. Layer 5, Layers 10-15"
              value={progress}
              onChange={(e) => setProgress(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
              Method Notes
            </label>
            <textarea
              className="input min-h-[100px] resize-none"
              placeholder="Settings, process adjustments..."
              value={methodNotes}
              onChange={(e) => setMethodNotes(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
              Problems / Errors
            </label>
            <textarea
              className="input min-h-[100px] resize-none border-red-100 focus:border-red-300 focus:ring-red-50"
              placeholder="Any issues faced during printing..."
              value={problemsErrors}
              onChange={(e) => setProblemsErrors(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
              Photos
            </label>
            <PhotoCapture
              photos={photos}
              onAdd={handleAddPhoto}
              onRemove={handleRemovePhoto}
              onUpdateCaption={handleUpdateCaption}
            />
          </div>
        </div>

        <div className="pt-4 sticky bottom-24 z-10">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-accent w-full py-4 rounded-2xl gap-2 text-lg shadow-lg shadow-accent/20"
          >
            <Save size={24} />
            {isSubmitting ? 'Saving...' : 'Save Log Entry'}
          </button>
        </div>
      </form>
    </Layout>
  );
}
