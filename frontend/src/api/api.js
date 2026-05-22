const API_BASE = 'http://127.0.0.1:8866/api';

export const api = {
  async register(username, password, role, realName = '') {
    try {
      // 修正：后端路由是 /api/register，不是 /api/auth/register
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
      // 修正：后端路由是 /api/login，不是 /api/auth/login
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
      // 修正：后端路由是 /api/logout，不是 /api/auth/logout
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
      // 修正：后端路由是 /api/me，不是 /api/auth/me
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

  // 修复：后端路由是 /api/teacher/class/my-classes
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

  // 修复：后端路由是 /api/teacher/class/add-student/{class_id}，使用路径参数而非查询参数
  async addStudentToClass(classId, data, token) {
    try {
      const response = await fetch(`${API_BASE}/teacher/class/add-student/${classId}`, {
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

  // ========== 新增：通过 class_code 批量导入学生 ==========
  async importStudentsByClassCode(students, classCode, token) {
    try {
      const response = await fetch(`${API_BASE}/teacher/class/import-by-code?class_code=${encodeURIComponent(classCode)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(students)
      });
      return await response.json();
    } catch (error) {
      return { success: false, detail: error.message };
    }
  },

  async importStudentsBatch(classId, students, token) {
    try {
      const response = await fetch(`${API_BASE}/teacher/class/import-students/${classId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(students)
      });
      return await response.json();
    } catch (error) {
      return { success: false, detail: error.message };
    }
  },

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

  async getVerifiedStudents(classId, token) {
    try {
      const response = await fetch(`${API_BASE}/teacher/class/verified-students/${classId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return await response.json();
    } catch (error) {
      return { success: false, verified_students: [], pending_students: [] };
    }
  },

  async getClassRoster(classId, token) {
    try {
      const response = await fetch(`${API_BASE}/teacher/class/roster/${classId}`, {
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
      // 修正：后端路由是 /api/student/verify-join-class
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
      // 修正：后端路由是 /api/student/check-class-status
      const response = await fetch(`${API_BASE}/student/check-class-status`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return await response.json();
    } catch (error) {
      return { success: false, in_class: false };
    }
  }
};