const API_BASE = 'http://127.0.0.1:8866/api';

export const api = {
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
      const data = await response.json();
      console.log('登录响应:', data);
      return data;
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
      return {};
    }
  },

  // ========== 老师班级管理API ==========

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

  // ========== Excel导入学生（新）==========
  async importStudentsFromExcel(classId, file, token) {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_BASE}/teacher/class/import-students-excel/${classId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      return await response.json();
    } catch (error) {
      console.error('Excel导入失败:', error);
      return { success: false, detail: error.message };
    }
  },

  // 下载学生导入模板
  async downloadStudentTemplate() {
    try {
      const response = await fetch(`${API_BASE}/teacher/class/download-student-template`);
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

  // ========== 保留的API接口 ==========

  async getClassStudents(classId, token) {
    try {
      const response = await fetch(`${API_BASE}/teacher/class/students/${classId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return await response.json();
    } catch (error) {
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
      return { success: false, detail: error.message };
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
      return { success: false, detail: error.message };
    }
  },

  // ========== 学生班级验证API ==========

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
      const result = await response.json();
      console.log('加入班级响应:', result);
      return result;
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
      return { success: false, in_class: false };
    }
  }
};