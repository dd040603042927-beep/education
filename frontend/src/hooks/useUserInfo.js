import { useEffect, useState } from 'react';

export function useUserInfo(API_BASE, initialUser) {
  const [userInfo, setUserInfo] = useState(initialUser);
  const [editForm, setEditForm] = useState({
    real_name: initialUser.real_name || '',
    subject: initialUser.subject || '',
    classes: []
  });
  const [editingInfo, setEditingInfo] = useState(false);

  const loadUserInfo = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${API_BASE}/api/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result && result.id) {
        setUserInfo(result);
        setEditForm({
          real_name: result.real_name || '',
          subject: result.subject || '',
          classes: result.classes || []
        });
      }
    } catch (error) {
      console.error('加载用户信息失败:', error);
    }
  };

  const updateInfo = async (formData) => {
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${API_BASE}/api/teacher/info`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const result = await response.json();
      if (result.success) {
        setUserInfo({ ...userInfo, ...formData });
        return true;
      }
      return false;
    } catch (error) {
      console.error('更新信息失败:', error);
      return false;
    }
  };

  useEffect(() => {
    loadUserInfo();
  }, []);

  return {
    userInfo,
    editForm,
    editingInfo,
    setEditForm,
    setEditingInfo,
    updateInfo,
    loadUserInfo
  };
}