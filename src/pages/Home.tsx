import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/db';
import Layout from '../components/Layout';
import ProjectModal from '../components/ProjectModal';
import { Plus, ChevronRight, FolderPlus, Clock, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '../lib/utils';

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const projects = useLiveQuery(() => db.projects.orderBy('updatedAt').reverse().toArray());
  
  // Get last log for each project
  const [lastLogs, setLastLogs] = useState<Record<string, Date>>({});

  useEffect(() => {
    const fetchLastLogs = async () => {
      if (!projects) return;
      const logsMap: Record<string, Date> = {};
      for (const project of projects) {
        const lastLog = await db.logEntries
          .where('projectId')
          .equals(project.id)
          .reverse()
          .sortBy('loggedAt');
        if (lastLog.length > 0) {
          logsMap[project.id] = lastLog[0].loggedAt;
        }
      }
      setLastLogs(logsMap);
    };
    fetchLastLogs();
  }, [projects]);

  return (
    <Layout title="WAAM Print Log">
      <div className="space-y-6">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">Projects</h2>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn btn-accent gap-2"
          >
            <FolderPlus size={18} />
            New Project
          </button>
        </div>

        {/* Project List */}
        {!projects ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
              <Plus size={32} />
            </div>
            <div>
              <p className="text-slate-600 font-medium">No projects yet</p>
              <p className="text-slate-400 text-sm">Create your first project to start logging</p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="btn btn-primary"
            >
              Add Project
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {projects.map((project) => (
              <Link
                key={project.id}
                to={`/project/${project.id}`}
                className="card p-5 flex items-center justify-between hover:border-accent/30 hover:shadow-md transition-all group"
              >
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-900 group-hover:text-accent transition-colors">
                    {project.name}
                  </h3>
                  {project.description && (
                    <p className="text-sm text-slate-500 line-clamp-1">
                      {project.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <Clock size={12} />
                    {lastLogs[project.id] 
                      ? `Last log: ${formatDate(lastLogs[project.id])}`
                      : 'No logs yet'}
                  </div>
                </div>
                <ChevronRight size={20} className="text-slate-300 group-hover:text-accent transition-colors" />
              </Link>
            ))}
          </div>
        )}

        {/* Quick Action */}
        <div className="pt-4">
          <Link
            to="/new-log"
            className="btn btn-primary w-full py-4 rounded-2xl gap-2 text-lg shadow-lg shadow-primary/20"
          >
            <PlusCircle size={24} />
            Create New Log Entry
          </Link>
        </div>
      </div>

      <ProjectModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </Layout>
  );
}
