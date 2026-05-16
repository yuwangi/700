const API_BASE_URL = '/api';

export const getDeliveryNotes = async (params = {}) => {
  const query = new URLSearchParams();
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined && params[key] !== '') {
      query.append(key, params[key]);
    }
  });
  
  const response = await fetch(`${API_BASE_URL}/delivery-notes?${query.toString()}`);
  if (!response.ok) throw new Error('获取送货单列表失败');
  return response.json();
};

export const createDeliveryNote = async (data) => {
  const response = await fetch(`${API_BASE_URL}/delivery-notes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || '创建送货单失败');
  }
  return response.json();
};

export const updateDeliveryNote = async (id, data) => {
  const response = await fetch(`${API_BASE_URL}/delivery-notes/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || '更新送货单失败');
  }
  return response.json();
};

export const deleteDeliveryNote = async (id) => {
  const response = await fetch(`${API_BASE_URL}/delivery-notes/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('删除送货单失败');
  return response.json();
};
