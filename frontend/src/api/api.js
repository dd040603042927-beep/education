const API_BASE = 'http://127.0.0.1:8866/api';

export const api = {
  // ================= 通用/认证接口 =================

  async register(username, password, role, realName = '') {
    try {
      const response = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role, real_name: realName })
      });
      return await response.json();
    } catch (error) {
      console.error('注册失败:', error);
      return { success: false, detail: error.message };
    }
  },

  async login(username, password) {
    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      return await response.json();
    } catch (error) {
      console.error('登录失败:', error);
      return { success: false, detail: error.message };
    }
  },

  async logout(token) {
    try {
      const response = await fetch(`${API_BASE}/logout`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return await response.json();
    } catch (error) {
      console.error('注销失败:', error);
      return { success: false };
    }
  },

  async getMe(token) {
    try {
      const response = await fetch(`${API_BASE}/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return await response.json();
    } catch (error) {
      console.error('获取用户信息失败:', error);
      return {};
    }
  },

  // ================= 教师端：个人信息 =================

  async updateTeacherInfo(data, token) {
    try {
      const response = await fetch(`${API_BASE}/teacher/info`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      return await response.json();
    } catch (error) {
      console.error('更新信息失败:', error);
      return { success: false, detail: error.message };
    }
  },

  async changePassword(oldPassword, newPassword, token) {
    try {
      const response = await fetch(`${API_BASE}/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ old_password: oldPassword, new_password: newPassword })
      });
      return await response.json();
    } catch (error) {
      console.error('修改密码失败:', error);
      return { success: false, detail: error.message };
    }
  },

  async deleteAccount(token) {
    try {
      const response = await fetch(`${API_BASE}/delete-account`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      return await response.json();
    } catch (error) {
      console.error('删除账号失败:', error);
      return { success: false, detail: error.message };
    }
  },

  // ================= 教师端：班级管理 =================

  async createClass(data, token) {
    try {
      const response = await fetch(`${API_BASE}/teacher/class/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      return await response.json();
    } catch (error) {
      console.error('创建班级失败:', error);
      return { success: false, detail: error.message };
    }
  },

  async getTeacherClasses(token) {
    try {
      const response = await fetch(`${API_BASE}/teacher/class/my-classes`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return await response.json();
    } catch (error) {
      console.error('获取班级列表失败:', error);
      return { success: false, classes: [] };
    }
  },

  async deleteClass(classId, token) {
    try {
      const response = await fetch(`${API_BASE}/teacher/class/class/${classId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return await response.json();
    } catch (error) {
      console.error('删除班级失败:', error);
      return { success: false, detail: error.message };
    }
  },

  async getClassStudents(classId, token) {
    try {
      // 添加时间戳防止缓存
      const response = await fetch(`${API_BASE}/teacher/class/students/${classId}?_t=${Date.now()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return await response.json();
    } catch (error) {
      console.error('获取班级学生失败:', error);
      return { success: false, students: [] };
    }
  },

  async removeStudent(classId, studentId, token) {
    try {
      const response = await fetch(`${API_BASE}/teacher/class/student/${classId}/${studentId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return await response.json();
    } catch (error) {
      console.error('移除学生失败:', error);
      return { success: false, detail: error.message };
    }
  },

  // ================= 教师端：学生导入 =================

  async importStudentsFromExcel(classId, file, token) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch(`${API_BASE}/teacher/class/import-students-excel/${classId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      return await response.json();
    } catch (error) {
      console.error('Excel 导入失败:', error);
      return { success: false, detail: error.message };
    }
  },

  async downloadStudentTemplate() {
    try {
      const response = await fetch(`${API_BASE}/teacher/class/download-student-template`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'student_import_template.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      return { success: true };
    } catch (error) {
      console.error('下载模板失败:', error);
      return { success: false, detail: error.message };
    }
  },

  // ================= 学生端：班级验证 =================

  async verifyAndJoinClass(data, token) {
    try {
      const response = await fetch(`${API_BASE}/student/verify-join-class`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          student_name: data.student_name,
          student_number: data.student_number,
          class_name: data.class_name
        })
      });
      return await response.json();
    } catch (error) {
      console.error('加入班级失败:', error);
      return { success: false, message: error.message };
    }
  },

  async getMyClassInfo(token) {
    try {
      const response = await fetch(`${API_BASE}/student/check-class-status`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return await response.json();
    } catch (error) {
      console.error('获取班级信息失败:', error);
      return { success: false, in_class: false };
    }
  }
};