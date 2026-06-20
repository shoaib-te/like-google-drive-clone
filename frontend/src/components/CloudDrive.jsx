import React, { useEffect, useState } from 'react';
import { Folder, File, ArrowLeft, Plus, Trash2, Edit2, Upload, Download } from 'lucide-react';
import API from '../config/axios';

export default function CloudDrive() {
  const [currentFolderId, setCurrentFolderId] = useState('root');
  const [folderHistory, setFolderHistory] = useState([]);
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [newFolderName, setNewFolderName] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const fetchContents = async () => {
    try {
      const response = await API.get(`/api/folders/${currentFolderId}`);
      const data = response.data || {};
      setFolders(data.folders || []);
      setFiles(data.files || []);
    } catch (error) {
      console.error('Error fetching directory data:', error);
    }
  };

  useEffect(() => {
    fetchContents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentFolderId]);

  // Folder Operations
  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    try {
      await API.post('/api/folders', {
        name: newFolderName,
        parentId: currentFolderId === 'root' ? null : currentFolderId,
      });
      setNewFolderName('');
      fetchContents();
    } catch (error) {
      console.error('Error creating folder:', error);
    }
  };

  const handleRenameFolder = async (id, currentName) => {
    const newName = prompt('Enter a new name for this folder:', currentName);
    if (!newName || newName.trim() === '') return;

    try {
      await API.put(`/api/folders/${id}`, { name: newName });
      fetchContents();
    } catch (error) {
      console.error('Error renaming folder:', error);
    }
  };

  const handleDeleteFolder = async (id) => {
    if (!window.confirm('Delete folder and all its contents permanently?')) return;

    try {
      await API.delete(`/api/folders/${id}`);
      fetchContents();
    } catch (error) {
      console.error('Error deleting folder:', error);
    }
  };

  // File Operations
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folderId', currentFolderId === 'root' ? '' : currentFolderId);

    try {
      await API.post('/api/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      fetchContents();
    } catch (error) {
      console.error('Error uploading file asset:', error);
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleRenameFile = async (id, currentName) => {
    const newName = prompt('Enter a new name for this file:', currentName);
    if (!newName || newName.trim() === '') return;

    try {
      await API.put(`/api/files/${id}`, { name: newName });
      fetchContents();
    } catch (error) {
      console.error('Error renaming file:', error);
    }
  };

  const handleDeleteFile = async (id) => {
    if (!window.confirm('Delete this file permanently from cloud storage?')) return;

    try {
      await API.delete(`/api/files/${id}`);
      fetchContents();
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  };

  // Navigation Logic
  const navigateToFolder = (folder) => {
    setFolderHistory([...folderHistory, { id: currentFolderId, name: folder.name }]);
    setCurrentFolderId(folder.id);
  };

  const navigateBack = () => {
    const previous = [...folderHistory];
    const target = previous.pop();
    setFolderHistory(previous);
    setCurrentFolderId(target ? target.id : 'root');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 md:px-10">
        <h1 className="text-xl font-bold tracking-tight md:text-2xl">☁️ CloudDrive Clone</h1>
        <div className="relative">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-blue-700">
            <Upload size={18} />
            <span>{isUploading ? 'Uploading...' : 'Upload File'}</span>
            <input 
              type="file" 
              onChange={handleFileUpload} 
              className="hidden" 
              disabled={isUploading} 
            />
          </label>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6 md:p-10">
        {/* Toolbar */}
        <div className="mb-8 flex flex-wrap items-center gap-4">
          {currentFolderId !== 'root' && (
            <button 
              onClick={navigateBack} 
              className="flex items-center gap-1.5 rounded-lg bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-300"
            >
              <ArrowLeft size={16} /> Back
            </button>
          )}

          <form onSubmit={handleCreateFolder} className="flex gap-2">
            <input
              type="text"
              placeholder="New Folder Name..."
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              className="w-44 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 sm:w-60"
            />
            <button 
              type="submit" 
              className="flex items-center gap-1 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-600"
            >
              <Plus size={16} /> Create
            </button>
          </form>
        </div>

        {/* Grid Layout - Optimized for smaller cards */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-4">
          {/* Folders */}
          {folders.map((folder) => (
            <div key={folder.id} className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md">
              <div 
                onClick={() => navigateToFolder(folder)} 
                className="flex cursor-pointer flex-col items-center gap-2 text-center"
              >
                <Folder size={32} className="text-yellow-500 fill-yellow-500" />
                <span className="max-w-[120px] truncate text-xs font-medium text-slate-700">{folder.name}</span>
              </div>
              <div className="mt-2.5 flex justify-center gap-3 border-t border-slate-100 pt-2">
                <button 
                  onClick={() => handleRenameFolder(folder.id, folder.name)} 
                  className="text-slate-400 hover:text-slate-600" 
                  title="Rename"
                >
                  <Edit2 size={13} />
                </button>
                <button 
                  onClick={() => handleDeleteFolder(folder.id)} 
                  className="text-red-400 hover:text-red-600" 
                  title="Delete"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}

          {/* Files */}
          {files.map((file) => (
            <div key={file.id} className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md">
              <div className="flex flex-col items-center gap-2 text-center">
                <File size={32} className="text-blue-500" />
                <span className="max-w-[120px] truncate text-xs font-medium text-slate-700">{file.name}</span>
              </div>
              <div className="mt-2.5 flex justify-center gap-3 border-t border-slate-100 pt-2">
                <a
                  href={`${import.meta.env.VITE_API_URL}/api/files/download/${file.id}`}
                  download
                  className="text-blue-400 hover:text-blue-600"
                  title="Download"
                >
                  <Download size={13} />
                </a>
                <button 
                  onClick={() => handleRenameFile(file.id, file.name)} 
                  className="text-slate-400 hover:text-slate-600" 
                  title="Rename"
                >
                  <Edit2 size={13} />
                </button>
                <button 
                  onClick={() => handleDeleteFile(file.id)} 
                  className="text-red-400 hover:text-red-600" 
                  title="Delete"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}

          {/* Empty State */}
          {folders.length === 0 && files.length === 0 && (
            <p className="col-span-full text-center text-sm text-slate-500 py-10">
              This folder directory workspace is currently empty.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}