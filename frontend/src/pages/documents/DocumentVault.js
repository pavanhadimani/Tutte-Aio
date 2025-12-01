import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FolderIcon, UploadIcon, DownloadIcon } from '../../components/common/Icons';

const DocumentVault = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [formData, setFormData] = useState({
    title: '',
    category: 'ID_PROOF',
    description: ''
  });
  const [file, setFile] = useState(null);

  const categories = [
    { value: 'ID_PROOF', label: 'ID Proof', color: 'bg-blue-100 text-blue-800' },
    { value: 'CERTIFICATE', label: 'Certificate', color: 'bg-green-100 text-green-800' },
    { value: 'MARKSHEET', label: 'Marksheet', color: 'bg-purple-100 text-purple-800' },
    { value: 'PHOTO', label: 'Photo', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'OTHER', label: 'Other', color: 'bg-gray-100 text-gray-800' }
  ];

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/documents/my');
      setDocuments(response.data.data);
    } catch (error) {
      console.error('Fetch documents error:', error);
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate file size (10MB)
      if (selectedFile.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    try {
      setUploading(true);
      const uploadData = new FormData();
      uploadData.append('file', file);
      uploadData.append('title', formData.title);
      uploadData.append('category', formData.category);
      uploadData.append('description', formData.description);

      await api.post('/documents/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Document uploaded successfully');
      setShowUploadModal(false);
      setFormData({ title: '', category: 'ID_PROOF', description: '' });
      setFile(null);
      fetchDocuments();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.response?.data?.error || 'Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (documentId, fileName) => {
    try {
      const response = await api.get(`/documents/${documentId}/download`, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Document downloaded');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download document');
    }
  };

  const handleDelete = async (documentId) => {
    if (!window.confirm('Are you sure you want to delete this document?')) {
      return;
    }

    try {
      await api.delete(`/documents/${documentId}`);
      toast.success('Document deleted successfully');
      fetchDocuments();
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete document');
    }
  };

  const getCategoryLabel = (category) => {
    return categories.find(c => c.value === category)?.label || category;
  };

  const getCategoryColor = (category) => {
    return categories.find(c => c.value === category)?.color || 'bg-gray-100 text-gray-800';
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const filteredDocuments = filterCategory === 'ALL' 
    ? documents 
    : documents.filter(doc => doc.category === filterCategory);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-7xl">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Document Vault</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">Securely store your important documents</p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="bg-blue-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-blue-700 active:scale-95 transition-all flex items-center gap-2 w-full sm:w-auto justify-center text-sm sm:text-base"
        >
          <UploadIcon className="h-4 w-4 sm:h-5 sm:w-5" />
          Upload Document
        </button>
      </div>

      {/* Filter */}
      <div className="mb-4 sm:mb-6">
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setFilterCategory('ALL')}
            className={`px-3 sm:px-4 py-2 rounded-lg font-medium text-sm ${
              filterCategory === 'ALL'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 active:bg-gray-300'
            }`}
          >
            All Documents
          </button>
          {categories.map(cat => (
            <button
              key={cat.value}
              onClick={() => setFilterCategory(cat.value)}
              className={`px-3 sm:px-4 py-2 rounded-lg font-medium text-sm ${
                filterCategory === cat.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 active:bg-gray-300'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Documents Grid */}
      {filteredDocuments.length === 0 ? (
        <div className="text-center py-12 sm:py-16 bg-white rounded-lg shadow">
          <FolderIcon className="h-12 w-12 sm:h-16 sm:w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-base sm:text-lg">No documents found</p>
          <button
            onClick={() => setShowUploadModal(true)}
            className="mt-4 text-blue-600 hover:text-blue-800 font-medium"
          >
            Upload your first document →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredDocuments.map(doc => (
            <div key={doc.id} className="bg-white rounded-lg shadow-md p-4 sm:p-6 hover:shadow-lg transition">
              <div className="flex items-start justify-between mb-3 sm:mb-4">
                <FolderIcon className="h-8 w-8 sm:h-10 sm:w-10 text-blue-600" />
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getCategoryColor(doc.category)}`}>
                  {getCategoryLabel(doc.category)}
                </span>
              </div>
              
              <h3 className="font-bold text-base sm:text-lg text-gray-900 mb-2 truncate" title={doc.title}>
                {doc.title}
              </h3>
              
              {doc.description && (
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">{doc.description}</p>
              )}
              
              <div className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
                <p>Size: {formatFileSize(doc.fileSize)}</p>
                <p>Uploaded: {new Date(doc.uploadedAt).toLocaleDateString('en-IN')}</p>
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={() => handleDownload(doc.id, doc.fileName)}
                  className="flex-1 bg-blue-600 text-white px-3 sm:px-4 py-2 rounded hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-2 text-sm"
                >
                  <DownloadIcon className="h-4 w-4" />
                  <span className="hidden sm:inline">Download</span>
                  <span className="sm:hidden">Get</span>
                </button>
                <button
                  onClick={() => handleDelete(doc.id)}
                  className="px-3 sm:px-4 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 active:bg-red-300 text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Upload Document</h2>
            
            <form onSubmit={handleUpload}>
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2 text-sm">Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2 text-sm">Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                  required
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2 text-sm">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                  rows="3"
                />
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 font-medium mb-2 text-sm">File * (Max 10MB)</label>
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="w-full text-sm"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  required
                />
                {file && (
                  <p className="text-xs sm:text-sm text-gray-600 mt-2">
                    Selected: {file.name} ({formatFileSize(file.size)})
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowUploadModal(false);
                    setFile(null);
                    setFormData({ title: '', category: 'ID_PROOF', description: '' });
                  }}
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 active:bg-gray-100 text-sm sm:text-base"
                  disabled={uploading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 active:scale-95 disabled:opacity-50 transition-all text-sm sm:text-base"
                  disabled={uploading}
                >
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentVault;
