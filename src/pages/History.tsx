import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/db';
import Layout from '../components/Layout';
import { Link } from 'react-router-dom';
import { Calendar, ChevronRight, Clock } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function History() {
  const logs = useLiveQuery(() => db.logEntries.orderBy('loggedAt').reverse().toArray());
  const projects = useLiveQuery(() => db.projects.toArray());

  const getProjectName = (id: string) => {
    return projects?.find(p => p.id === id)?.name || 'Unknown Project';
  };

  return (
    <Layout title="Recent Logs">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">All Recent Activity</h2>
        </div>

        {!logs ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-24 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-12 card bg-slate-50 border-dashed border-2 border-slate-200">
            <p className="text-slate-500 font-medium">No logs recorded yet</p>
            <Link to="/new-log" className="btn btn-primary mt-4">Create First Log</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <Link
                key={log.id}
                to={`/log/${log.id}`}
                className="card p-4 hover:border-accent/30 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-accent bg-accent/10 px-2 py-0.5 rounded-full">
                    {getProjectName(log.projectId)}
                  </span>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <Clock size={10} />
                    {new Date(log.loggedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-slate-900 font-bold">
                      <Calendar size={16} className="text-slate-400" />
                      {formatDate(log.logDate)}
                    </div>
                    {log.progress && (
                      <p className="text-sm text-slate-500 line-clamp-1">
                        {log.progress}
                      </p>
                    )}
                  </div>
                  <ChevronRight size={20} className="text-slate-300 group-hover:text-accent transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
