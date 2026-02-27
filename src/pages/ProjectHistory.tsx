import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/db';
import Layout from '../components/Layout';
import { Calendar, Layers, AlertTriangle, FileText, ChevronRight, Plus, Image as ImageIcon, Clock } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function ProjectHistory() {
  const { projectId } = useParams<{ projectId: string }>();
  
  const project = useLiveQuery(() => 
    projectId ? db.projects.get(projectId) : undefined
  , [projectId]);

  const logs = useLiveQuery(() => 
    projectId 
      ? db.logEntries.where('projectId').equals(projectId).reverse().sortBy('loggedAt')
      : []
  , [projectId]);

  if (!project && project !== undefined) {
    return (
      <Layout title="Project Not Found" showBack>
        <div className="text-center py-12">
          <p className="text-slate-500">The requested project could not be found.</p>
          <Link to="/" className="btn btn-primary mt-4">Go Home</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={project?.name || 'Project History'} showBack>
      <div className="space-y-6">
        {/* Project Info */}
        <div className="card p-6 bg-primary text-white border-none shadow-lg shadow-primary/20">
          <h2 className="text-2xl font-bold mb-1">{project?.name}</h2>
          {project?.description && (
            <p className="text-slate-300 text-sm mb-4">{project.description}</p>
          )}
          <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-slate-400">
            <div className="flex items-center gap-1.5">
              <Calendar size={14} />
              Created {project ? formatDate(project.createdAt) : ''}
            </div>
            <div className="flex items-center gap-1.5">
              <FileText size={14} />
              {logs?.length || 0} Entries
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800">Log History</h3>
          <Link
            to={`/new-log?projectId=${projectId}`}
            className="btn btn-accent gap-2"
          >
            <Plus size={18} />
            Add Log
          </Link>
        </div>

        {/* Log List */}
        {!logs ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-12 card bg-slate-50 border-dashed border-2 border-slate-200">
            <p className="text-slate-500 font-medium">No log entries yet</p>
            <Link
              to={`/new-log?projectId=${projectId}`}
              className="text-accent font-bold text-sm mt-2 inline-block hover:underline"
            >
              Create the first log for this project
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <Link
                key={log.id}
                to={`/log/${log.id}`}
                className="card p-4 hover:border-accent/30 transition-all group relative"
              >
                {log.isEndOfDaySummary && (
                  <div className="absolute top-0 right-0 px-3 py-1 bg-amber-100 text-amber-700 text-[10px] font-black uppercase tracking-tighter rounded-bl-xl">
                    End of Day
                  </div>
                )}
                
                <div className="flex gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-slate-900 font-bold">
                        <Calendar size={16} className="text-slate-400" />
                        {formatDate(log.logDate)}
                      </div>
                    </div>

                    {log.progress && (
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Layers size={14} className="text-slate-400" />
                        <span className="font-medium">{log.progress}</span>
                      </div>
                    )}

                    {log.problemsErrors && (
                      <div className="flex items-center gap-2 text-xs text-red-600 font-medium bg-red-50 px-2 py-1 rounded-lg w-fit">
                        <AlertTriangle size={12} />
                        Issue Logged
                      </div>
                    )}
                    
                    <div className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock size={12} />
                      {new Date(log.loggedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end justify-between">
                    <ChevronRight size={20} className="text-slate-300 group-hover:text-accent transition-colors" />
                    <PhotoCount logId={log.id} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

function PhotoCount({ logId }: { logId: string }) {
  const count = useLiveQuery(() => db.logPhotos.where('logEntryId').equals(logId).count());
  if (!count) return null;
  return (
    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-full">
      <ImageIcon size={10} />
      {count}
    </div>
  );
}
