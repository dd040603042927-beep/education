import { useEffect, useState } from 'react';

export function useTeacherClasses(API_BASE) {
  const [classList, setClassList] = useState([]);
  const [studentsByClass, setStudentsByClass] = useState({});
  const [loading, setLoading] = useState(false);

  const loadStudentsForClass = async (classId) => {
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${API_BASE}/api/teacher/class/students/${classId}?_t=${Date.now()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();

      const studentList = result.success && result.students ? result.students.map(s => ({
        id: s.id,
        name: s.name,
        student_id: s.student_id,
        joined_at: s.joined_at
      })) : [];

      return studentList;
    } catch (err) {
      console.error(`加载班级 ${classId} 学生失败:`, err);
      return [];
    }
  };

  const loadClassesFromAPI = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${API_BASE}/api/teacher/class/my-classes`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();

      if (result.success && result.classes) {
        const classes = result.classes.map(cls => ({
          id: cls.id,
          name: cls.name,
          subject: cls.subject,
          class_code: cls.class_code,
          studentCount: cls.student_count || 0,
          createdAt: cls.created_at
        }));
        setClassList(classes);

        const students = {};
        for (const cls of classes) {
          students[cls.id] = await loadStudentsForClass(cls.id);
        }
        setStudentsByClass(students);
      }
    } catch (error) {
      console.error('加载班级列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClassesFromAPI();
  }, []);

  return {
    classList,
    studentsByClass,
    loading,
    loadClassesFromAPI,
    loadStudentsForClass,
    setStudentsByClass
  };
}