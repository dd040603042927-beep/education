import { useEffect, useState } from 'react';

export function useHomework() {
  const [homeworkList, setHomeworkList] = useState([]);

  const loadHomeworkFromStorage = () => {
    const saved = localStorage.getItem('teacher_homework');
    if (saved) {
      setHomeworkList(JSON.parse(saved));
    }
  };

  const saveHomeworkToStorage = (homework) => {
    localStorage.setItem('teacher_homework', JSON.stringify(homework));
    setHomeworkList(homework);
  };

  useEffect(() => {
    loadHomeworkFromStorage();
  }, []);

  const addHomework = (title, description = '') => {
    const newHomework = {
      id: Date.now(),
      title,
      description,
      createTime: new Date().toLocaleString(),
      submissions: []
    };
    const updated = [...homeworkList, newHomework];
    saveHomeworkToStorage(updated);
    return newHomework;
  };

  const gradeHomework = (homeworkId, studentName, grade) => {
    const updated = homeworkList.map(hw => {
      if (hw.id === homeworkId) {
        const existingSub = hw.submissions.find(s => s.student_name === studentName);
        if (existingSub) {
          existingSub.grade = grade;
          existingSub.graded_at = new Date().toLocaleString();
        } else {
          hw.submissions.push({
            student_name: studentName,
            grade: grade,
            submitted_at: new Date().toLocaleString(),
            graded_at: new Date().toLocaleString()
          });
        }
      }
      return hw;
    });
    saveHomeworkToStorage(updated);
  };

  return {
    homeworkList,
    addHomework,
    gradeHomework,
    saveHomeworkToStorage
  };
}