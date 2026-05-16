import React, { useEffect, useState, useCallback } from 'react';
import { getDeliveryNotes, deleteDeliveryNote } from '../api';
import { Plus, Search, FileText, Trash2, Printer, Edit2, ChevronLeft, ChevronRight, Filter, ChevronUp, ChevronDown } from 'lucide-react';
import Modal from './ui/Modal';
import Toast from './ui/Toast';

const Dashboard = ({ onViewChange, onPrint, onEdit }) => {
  const [notes, setNotes] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(0);
  
  // Query States
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  
  // Advanced Filter States
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    minAmount: '',
    maxAmount: ''
  });

  const updateFilter = (newFilter) => {
    setFilters(prev => ({ ...prev, ...newFilter }));
    setPage(1);
  };

  // UI States
  const [deleteId, setDeleteId] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        search: searchTerm,
        sortBy,
        sortOrder,
        ...filters
      };
      const result = await getDeliveryNotes(params);
      setNotes(result.data);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    } catch (err) {
      setToast({ message: '无法加载数据，请检查网络', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, sortBy, sortOrder, filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNotes();
    }, 300); // Debounce search
    return () => clearTimeout(timer);
  }, [fetchNotes]);

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteDeliveryNote(deleteId);
      setNotes(notes.filter(n => n.id !== deleteId));
      setToast({ message: '送货单已删除', type: 'success' });
      fetchNotes(); // Refresh to update pagination
    } catch (err) {
      setToast({ message: '删除失败', type: 'error' });
    } finally {
      setDeleteId(null);
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      minAmount: '',
      maxAmount: ''
    });
    setSearchTerm('');
    setPage(1);
  };

  const SortIcon = ({ field }) => {
    if (sortBy !== field) return <div className="w-4 h-4 ml-1 opacity-20"><ChevronUp className="w-4 h-4" /></div>;
    return sortOrder === 'asc' ? <ChevronUp className="w-4 h-4 ml-1 text-blue-600" /> : <ChevronDown className="w-4 h-4 ml-1 text-blue-600" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">送货单列表</h2>
          <p className="text-slate-500 mt-1">管理您的所有送货记录 (共 {total} 条)</p>
        </div>
        <button 
          onClick={() => onViewChange('create')}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition-colors shadow-lg shadow-blue-200"
        >
          <Plus className="w-4 h-4" />
          <span>新建送货单</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="space-y-4">
        <div className="flex space-x-2">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="搜索客户名称或单号..." 
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl border transition-all ${showFilters ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            <Filter className="w-4 h-4" />
            <span>高级筛选</span>
          </button>
        </div>

        {/* Advanced Filters Panel */}
        {showFilters && (
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-4 animate-in fade-in slide-in-from-top-2">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">开始日期</label>
              <input 
                type="date" 
                value={filters.startDate}
                onChange={(e) => updateFilter({ startDate: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">结束日期</label>
              <input 
                type="date" 
                value={filters.endDate}
                onChange={(e) => updateFilter({ endDate: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">最小金额</label>
              <input 
                type="number" 
                placeholder="0.00"
                value={filters.minAmount}
                onChange={(e) => updateFilter({ minAmount: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">最大金额</label>
              <div className="flex space-x-2">
                <input 
                  type="number" 
                  placeholder="999..."
                  value={filters.maxAmount}
                  onChange={(e) => updateFilter({ maxAmount: e.target.value })}
                  className="w-full p-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                />
                <button 
                  onClick={clearFilters}
                  className="text-xs text-red-500 hover:text-red-600 font-medium whitespace-nowrap"
                >
                  重置所有
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading && notes.length === 0 ? (
          <div className="p-8 text-center text-slate-500">加载中...</div>
        ) : notes.length === 0 ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center">
            <FileText className="w-12 h-12 mb-3 opacity-20" />
            <p>暂无符合条件的送货单数据</p>
          </div>
        ) : (
          <>
            <div className="relative">
              {loading && (
                <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] flex items-center justify-center z-10 transition-opacity">
                  <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th 
                      className="px-6 py-4 text-left text-sm font-semibold text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors"
                      onClick={() => handleSort('noteNumber')}
                    >
                      <div className="flex items-center">单号 <SortIcon field="noteNumber" /></div>
                    </th>
                    <th 
                      className="px-6 py-4 text-left text-sm font-semibold text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors"
                      onClick={() => handleSort('date')}
                    >
                      <div className="flex items-center">日期 <SortIcon field="date" /></div>
                    </th>
                    <th 
                      className="px-6 py-4 text-left text-sm font-semibold text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors"
                      onClick={() => handleSort('customer')}
                    >
                      <div className="flex items-center">客户 <SortIcon field="customer" /></div>
                    </th>
                    <th 
                      className="px-6 py-4 text-right text-sm font-semibold text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors"
                      onClick={() => handleSort('totalAmount')}
                    >
                      <div className="flex items-center justify-end">金额 <SortIcon field="totalAmount" /></div>
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-slate-600">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {notes.map((note) => (
                    <tr key={note.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">{note.noteNumber}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {new Date(note.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-900 font-medium">{note.customer}</td>
                      <td className="px-6 py-4 text-sm text-right font-mono text-slate-700">
                        ¥{note.totalAmount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 flex items-center justify-center space-x-2">
                        <button 
                          onClick={() => onPrint(note)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="打印"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => onEdit(note)}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="编辑"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => setDeleteId(note.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {total > 10 && (
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <div className="text-sm text-slate-500">
                  显示第 {(page - 1) * 10 + 1} - {Math.min(page * 10, total)} 条，共 <span className="font-bold text-slate-700">{total}</span> 条
                </div>
                <div className="flex items-center space-x-2">
                  <button 
                    disabled={page <= 1}
                    onClick={() => setPage(page - 1)}
                    className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors"
                    title="上一页"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  
                  {(() => {
                    const buttons = [];
                    const maxVisible = 5;
                    let startPage = Math.max(1, page - Math.floor(maxVisible / 2));
                    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

                    if (endPage - startPage + 1 < maxVisible) {
                      startPage = Math.max(1, endPage - maxVisible + 1);
                    }

                    if (startPage > 1) {
                      buttons.push(
                        <button key={1} onClick={() => setPage(1)} className="w-8 h-8 rounded-lg text-sm bg-white border border-slate-200 text-slate-600">1</button>
                      );
                      if (startPage > 2) buttons.push(<span key="dots-start" className="text-slate-400">...</span>);
                    }

                    for (let i = startPage; i <= endPage; i++) {
                      buttons.push(
                        <button 
                          key={i}
                          onClick={() => setPage(i)}
                          className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${page === i ? 'bg-blue-600 text-white shadow-md shadow-blue-100' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                        >
                          {i}
                        </button>
                      );
                    }

                    if (endPage < totalPages) {
                      if (endPage < totalPages - 1) buttons.push(<span key="dots-end" className="text-slate-400">...</span>);
                      buttons.push(
                        <button key={totalPages} onClick={() => setPage(totalPages)} className="w-8 h-8 rounded-lg text-sm bg-white border border-slate-200 text-slate-600">{totalPages}</button>
                      );
                    }
                    return buttons;
                  })()}

                  <button 
                    disabled={page >= totalPages}
                    onClick={() => setPage(page + 1)}
                    className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors"
                    title="下一页"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="确认删除"
        footer={
          <>
            <button 
              onClick={() => setDeleteId(null)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition font-medium"
            >
              取消
            </button>
            <button 
              onClick={confirmDelete}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition font-medium shadow-lg shadow-red-200"
            >
              删除
            </button>
          </>
        }
      >
        <p className="text-slate-600">
          您确定要永久删除这张送货单吗？此操作无法撤销。
        </p>
      </Modal>

      {/* Toast Notification */}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  );
};

export default Dashboard;
