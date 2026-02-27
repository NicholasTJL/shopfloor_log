import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/db';
import Layout from '../components/Layout';
import { Calendar, Layers, AlertTriangle, FileText, Clock, Trash2, ChevronLeft } from 'lucide-react';
import { formatDate, formatDateTime } from '../lib/utils';

export default function LogDetail() {
  const { logId } = useParams<{ logId: string }>();
  const navigate = useNavigate();
  
  const log = useLiveQuery(() => 
    logId ? db.logEntries.get(logId) : undefined
  , [logId]);

  const project = useLiveQuery(() => 
    log?.projectId ? db.projects.get(log.projectId) : undefined
  , [log?.projectId]);

  const photos = useLiveQuery(() => 
    logId ? db.logPhotos.where('logEntryId').equals(logId).sortBy('sortOrder') : []
  , [logId]);

  const handleDelete = async () => {
    if (!logId || !window.confirm('Are you sure you want to delete this log entry?')) return;
    
    try {
      await db.transaction('rw', db.logEntries, db.logPhotos, async () => {
        await db.logEntries.delete(logId);
        await db.logPhotos.where('logEntryId').equals(logId).delete();
      });
      navigate(`/project/${log?.projectId}`);
    } catch (err) {
      console.error('Failed to delete log:', err);
      alert('Failed to delete log entry.');
    }
  };

  if (log === undefined) return <Layout title="Loading..." showBack><div className="animate-pulse space-y-4"><div className="h-40 bg-slate-200 rounded-2xl" /></div></Layout>;
  if (!log) return <Layout title="Not Found" showBack><div className="text-center py-12"><p>Log entry not found.</p></div></Layout>;

  return (
    <Layout title="Log Detail" showBack>
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Link 
              to={`/project/${log.projectId}`}
              className="text-accent font-bold text-sm flex items-center gap-1 hover:underline"
            >
              {project?.name || 'Project'}
            </Link>
            <button 
              onClick={handleDelete}
              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
            >
              <Trash2 size={20} />
            </button>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            Log for {formatDate(log.logDate)}
          </h2>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
            <Clock size={12} />
            Logged at {formatDateTime(log.loggedAt)}
          </div>
        </div>

        {log.isEndOfDaySummary && (
          <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center text-amber-600">
              <FileText size={20} />
            </div>
            <div>
              <p className="text-amber-900 font-bold text-sm">End of Day Summary</p>
              <p className="text-amber-700 text-xs">This entry marks the completion of the day's work.</p>
            </div>
          </div>
        )}

        {/* Content Sections */}
        <div className="space-y-4">
          {log.progress && (
            <div className="card p-5 space-y-2">
              <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-widest">
                <Layers size={14} />
                Progress
              </div>
              <p className="text-slate-800 font-medium">{log.progress}</p>
            </div>
          )}

          {log.methodNotes && (
            <div className="card p-5 space-y-2">
              <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-widest">
                <FileText size={14} />
                Method Notes
              </div>
              <p className="text-slate-800 whitespace-pre-wrap">{log.methodNotes}</p>
            </div>
          )}

          {log.problemsErrors && (
            <div className="card p-5 space-y-2 border-red-100 bg-red-50/30">
              <div className="flex items-center gap-2 text-red-400 font-bold text-[10px] uppercase tracking-widest">
                <AlertTriangle size={14} />
                Problems / Errors
              </div>
              <p className="text-red-900 whitespace-pre-wrap font-medium">{log.problemsErrors}</p>
            </div>
          )}
        </div>

        {/* Photos */}
        {photos && photos.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-800">Photos</h3>
            <div className="grid gap-6">
              {photos.map((photo) => (
                <LogImage key={photo.id} photo={photo} />
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

function LogImage({ photo }: { photo: any }) {
  const [url, setUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    const objectUrl = URL.createObjectURL(photo.imageData);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [photo.imageData]);

  if (!url) return <div className="aspect-video bg-slate-100 animate-pulse rounded-2xl" />;

  return (
    <div className="card group">
      <img
        src={url}
        alt={photo.caption || 'Log photo'}
        className="w-full object-cover"
      />
      {photo.caption && (
        <div className="p-4 bg-slate-50 border-t border-slate-100">
          <p className="text-sm text-slate-600 italic">"{photo.caption}"</p>
        </div>
      )}
    </div>
  );
}
