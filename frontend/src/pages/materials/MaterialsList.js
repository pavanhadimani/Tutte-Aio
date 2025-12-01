import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { DownloadIcon, LibraryIcon, UploadIcon } from '../../components/common/Icons';

const MaterialsList = () => {
  const navigate = useNavigate();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    subject: '',
    category: ''
  });
  
  const user = JSON.parse(localStorage.getItem('user'));
  const isStaff = user?.userType === 'staff' || ['HOD', 'ADMIN', 'FACULTY'].includes(user?.role);

  useEffect(() => {
    loadMaterials();
  }, [filters]);

  const loadMaterials = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.subject) params.subject = filters.subject;
      if (filters.category) params.category = filters.category;
      
      const response = await api.get('/materials', { params });
      setMaterials(response.data.data);
    } catch (error) {
      console.error('Load materials error:', error);
      toast.error('Failed to load materials');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (id, fileName) => {
    try {
      const response = await api.get(`/materials/${id}/download`, {
        responseType: 'blob'
      });
      
      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success('Download started');
      
      // Reload to update download count
      loadMaterials();
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download material');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }

    try {
      await api.delete(`/materials/${id}`);
      toast.success('Material deleted successfully');
      loadMaterials();
    } catch (error) {
      console.error('Delete error:', error);
      toast.error(error.response?.data?.error || 'Failed to delete material');
    }
  };

  const getCategoryLabel = (category) => {
    const labels = {
      'NOTES': 'Notes',
      'LAB_MANUAL': 'Lab Manual',
      'QUESTION_PAPER': 'Question Papers',
      'SYLLABUS': 'Syllabus',
      'REFERENCE': 'Reference Material'
    };
    return labels[category] || category;
  };

  const getCategoryColor = (category) => {
    const colors = {
      'NOTES': 'bg-blue-100 text-blue-800',
      'LAB_MANUAL': 'bg-purple-100 text-purple-800',
      'QUESTION_PAPER': 'bg-orange-100 text-orange-800',
      'SYLLABUS': 'bg-green-100 text-green-800',
      'REFERENCE': 'bg-pink-100 text-pink-800'
    };
    return colors[category] || 'bg-slate-100 text-slate-800';
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <LibraryIcon className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Study Materials</h1>
            <p className="text-slate-600">Access notes, manuals, and question papers</p>
          </div>
        </div>
        
        {isStaff && (
          <button
            onClick={() => navigate('/materials/upload')}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
          >
            <UploadIcon className="w-5 h-5" />
            Upload Material
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Search by Subject
            </label>
            <input
              type="text"
              placeholder="Enter subject name..."
              value={filters.subject}
              onChange={(e) => setFilters({ ...filters, subject: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Category
            </label>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">All Categories</option>
              <option value="NOTES">Notes</option>
              <option value="LAB_MANUAL">Lab Manual</option>
              <option value="QUESTION_PAPER">Question Papers</option>
              <option value="SYLLABUS">Syllabus</option>
              <option value="REFERENCE">Reference Material</option>
            </select>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={() => setFilters({ subject: '', category: '' })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Materials Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="text-slate-600 mt-2">Loading materials...</p>
        </div>
      ) : materials.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <LibraryIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 text-lg">No materials found</p>
          <p className="text-slate-400 text-sm mt-1">
            {filters.subject || filters.category ? 'Try adjusting your filters' : 'Materials will appear here once uploaded'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {materials.map((material) => (
            <div 
              key={material.id} 
              className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6 border border-slate-200"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <LibraryIcon className="w-10 h-10 text-primary flex-shrink-0" />
                <span className={`px-2 py-1 rounded text-xs font-medium ${getCategoryColor(material.category)}`}>
                  {getCategoryLabel(material.category)}
                </span>
              </div>

              {/* Content */}
              <h3 className="font-semibold text-slate-900 mb-2 line-clamp-2">
                {material.title}
              </h3>
              
              <p className="text-sm text-slate-600 mb-1">
                Subject: <span className="font-medium">{material.subject}</span>
              </p>
              
              {material.description && (
                <p className="text-sm text-slate-500 mb-3 line-clamp-2">
                  {material.description}
                </p>
              )}

              {/* Meta Info */}
              <div className="border-t border-slate-200 pt-3 mt-3">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span>{formatFileSize(material.fileSize)}</span>
                  <span>{formatDate(material.uploadedAt)}</span>
                </div>
                
                <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                  <span>By: {material.uploadedBy?.name || 'Unknown'}</span>
                  <span>↓ {material.downloads} downloads</span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleDownload(material.id, material.fileName)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors text-sm font-medium"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    Download
                  </button>
                  
                  {isStaff && (material.uploadedById === user?.id || user?.role === 'ADMIN') && (
                    <button
                      onClick={() => handleDelete(material.id, material.title)}
                      className="px-3 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Results count */}
      {!loading && materials.length > 0 && (
        <div className="mt-6 text-center text-sm text-slate-500">
          Showing {materials.length} material{materials.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
};

export default MaterialsList;
