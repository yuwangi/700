import React, { useState, useEffect } from 'react';
import { createDeliveryNote, updateDeliveryNote } from '../api';
import { Plus, Trash, Save, ArrowLeft } from 'lucide-react';
import Toast from './ui/Toast';

const CreateDeliveryNote = ({ onSuccess, onCancel, initialData = null }) => {
  const isEdit = !!initialData;
  const [formData, setFormData] = useState({
    customer: '',
    address: '',
    phone: '',
    date: new Date().toISOString().slice(0, 10),
    items: [{ productName: '', spec: '', quantity: 1, unit: '', price: 0 }]
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        date: new Date(initialData.date).toISOString().slice(0, 10),
      });
    }
  }, [initialData]);

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    setFormData({ ...formData, items: newItems });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { productName: '', spec: '', quantity: 1, unit: '', price: 0 }]
    });
  };

  const removeItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  };

  const validateForm = () => {
    if (!formData.customer.trim()) return '请输入客户名称';
    if (!formData.date) return '请选择日期';
    if (!formData.address.trim()) return '请输入送货地址';
    
    // Phone validation: flexible format (digits, spaces, hyphens, parentheses, plus)
    const phoneRegex = /^[\d\s\-\+\(\).]{7,20}$/;
    if (!formData.phone.trim()) {
      return '请输入联系电话';
    } else if (!phoneRegex.test(formData.phone.trim())) {
      return '电话格式不正确 (支持数字、空格、-、+ 等)';
    }
    
    if (formData.items.length === 0) return '请至少添加一个商品';
    
    for (let i = 0; i < formData.items.length; i++) {
      const item = formData.items[i];
      if (!item.productName.trim()) return `第 ${i + 1} 行：请输入商品名称`;
      if (!item.spec?.trim()) return `第 ${i + 1} 行：请输入规格`;
      if (!item.unit?.trim()) return `第 ${i + 1} 行：请输入单位`;
      if (item.quantity <= 0) return `第 ${i + 1} 行：数量必须大于0`;
      if (item.price < 0) return `第 ${i + 1} 行：单价不能为负数`;
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const error = validateForm();
    if (error) {
      setToast({ message: error, type: 'error' });
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEdit) {
        // Include version for optimistic locking
        await updateDeliveryNote(initialData.id, {
          ...formData,
          version: initialData.version
        });
        setToast({ message: '送货单更新成功', type: 'success' });
      } else {
        await createDeliveryNote(formData);
        setToast({ message: '送货单保存成功', type: 'success' });
      }
      setTimeout(() => {
        onSuccess();
      }, 1000);
    } catch (err) {
      setToast({ message: '保存失败：' + err.message, type: 'error' });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <button 
            onClick={onCancel}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-2xl font-bold text-slate-800">
            {isEdit ? `编辑送货单 (${formData.noteNumber})` : '新建送货单'}
          </h2>
        </div>
        <button onClick={onCancel} className="text-slate-500 hover:text-slate-700">
          取消
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Customer Info Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <h3 className="text-lg font-semibold text-slate-700 mb-4">客户信息</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">客户名称 <span className="text-red-500">*</span></label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition"
                value={formData.customer}
                onChange={(e) => setFormData({...formData, customer: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">日期 <span className="text-red-500">*</span></label>
              <input
                type="date"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">联系电话 <span className="text-red-500">*</span></label>
              <input
                type="text"
                placeholder="例如: 13800138000"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">送货地址 <span className="text-red-500">*</span></label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
              />
            </div>
          </div>
        </div>

        {/* Items Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-slate-700">商品明细</h3>
            <button
              type="button"
              onClick={addItem}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center space-x-1"
            >
              <Plus className="w-4 h-4" />
              <span>添加商品</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full mb-4">
              <thead>
                <tr className="border-b border-slate-100 text-left">
                  <th className="py-2 text-sm font-semibold text-slate-600 w-1/3">商品名称 <span className="text-red-500">*</span></th>
                  <th className="py-2 text-sm font-semibold text-slate-600 text-center">规格 <span className="text-red-500">*</span></th>
                  <th className="py-2 text-sm font-semibold text-slate-600 text-center">数量 <span className="text-red-500">*</span></th>
                  <th className="py-2 text-sm font-semibold text-slate-600 text-center">单位 <span className="text-red-500">*</span></th>
                  <th className="py-2 text-sm font-semibold text-slate-600 text-right">单价 <span className="text-red-500">*</span></th>
                  <th className="py-2 text-sm font-semibold text-slate-600 text-right">金额</th>
                  <th className="py-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {formData.items.map((item, index) => (
                  <tr key={index}>
                    <td className="py-2 pr-2">
                      <input
                        type="text"
                        placeholder="输入名称"
                        className="w-full px-3 py-1.5 border border-slate-200 rounded focus:border-blue-500 outline-none placeholder:text-slate-300"
                        value={item.productName}
                        onChange={(e) => handleItemChange(index, 'productName', e.target.value)}
                      />
                    </td>
                    <td className="py-2 px-2">
                       <input
                        type="text"
                        placeholder="规格"
                        className="w-full px-3 py-1.5 border border-slate-200 rounded focus:border-blue-500 outline-none text-center placeholder:text-slate-300"
                        value={item.spec}
                        onChange={(e) => handleItemChange(index, 'spec', e.target.value)}
                      />
                    </td>
                     <td className="py-2 px-2 w-24">
                       <input
                        type="number"
                        min="1"
                        className="w-full px-3 py-1.5 border border-slate-200 rounded focus:border-blue-500 outline-none text-center"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      />
                    </td>
                     <td className="py-2 px-2 w-20">
                       <input
                        type="text"
                        placeholder="单位"
                        className="w-full px-3 py-1.5 border border-slate-200 rounded focus:border-blue-500 outline-none text-center placeholder:text-slate-300"
                        value={item.unit}
                        onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                      />
                    </td>
                     <td className="py-2 px-2 w-32">
                       <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="w-full px-3 py-1.5 border border-slate-200 rounded focus:border-blue-500 outline-none text-right"
                        value={item.price}
                        onChange={(e) => handleItemChange(index, 'price', e.target.value)}
                      />
                    </td>
                    <td className="py-2 pl-2 text-right font-mono text-slate-700">
                      ¥{(item.quantity * item.price).toFixed(2)}
                    </td>
                    <td className="py-2 text-center text-red-500 cursor-pointer hover:text-red-700">
                      {formData.items.length > 1 && (
                        <Trash className="w-4 h-4 mx-auto" onClick={() => removeItem(index)} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100">
            <div className="text-right">
              <span className="text-slate-500 mr-4">总计金额</span>
              <span className="text-2xl font-bold text-blue-600">¥{calculateTotal().toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl transition font-medium disabled:opacity-50"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-200 transition flex items-center space-x-2 font-medium disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSubmitting ? '保存中...' : (isEdit ? '更新送货单' : '保存送货单')}</span>
          </button>
        </div>
      </form>

      {/* Toast */}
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

export default CreateDeliveryNote;
