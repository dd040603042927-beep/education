import { useEffect, useState } from 'react';

export function useStudentRequests() {
  const [studentRequests, setStudentRequests] = useState([]);

  const loadRequestsFromStorage = () => {
    const saved = localStorage.getItem('student_requests');
    if (saved) {
      setStudentRequests(JSON.parse(saved));
    }
  };

  const saveRequestsToStorage = (requests) => {
    localStorage.setItem('student_requests', JSON.stringify(requests));
    setStudentRequests(requests);
  };

  useEffect(() => {
    loadRequestsFromStorage();
  }, []);

  const approveStudent = (requestId) => {
    const updated = studentRequests.filter(r => r.id !== requestId);
    saveRequestsToStorage(updated);
  };

  return {
    studentRequests,
    approveStudent,
    saveRequestsToStorage
  };
}