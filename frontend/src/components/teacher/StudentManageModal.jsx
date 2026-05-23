import { studentModalStyles } from '../../styles/teacherStyles';

function StudentManageModal({
  show,
  onClose,
  selectedClass,
  studentsByClass,
  onImportClick,
  onDeleteStudent
}) {
  if (!show || !selectedClass) return null;

  const students = studentsByClass[selectedClass.id] || [];

  return (
    <div style={studentModalStyles.overlay}>
      <div style={studentModalStyles.content}>
        <div style={studentModalStyles.header}>
          <h3>📚 {selectedClass.name} - 学生管理</h3>
          <button style={studentModalStyles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={studentModalStyles.body}>
          <div style={studentModalStyles.importSection}>
            <button style={studentModalStyles.importBtn} onClick={onImportClick}>
              📊 Excel导入学生
            </button>
          </div>

          <div style={studentModalStyles.studentList}>
            <h4>学生列表 ({students.length}人)</h4>

            {students.length === 0 ? (
              <p style={studentModalStyles.emptyText}>
                暂无学生，点击 "Excel导入学生" 批量添加
              </p>
            ) : (
              <table style={studentModalStyles.table}>
                <thead>
                  <tr>
                    <th>序号</th>
                    <th>姓名</th>
                    <th>学号</th>
                    <th>加入时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, idx) => (
                    <tr key={student.id}>
                      <td>{idx + 1}</td>
                      <td>{student.name}</td>
                      <td>{student.student_id}</td>
                      <td>{student.joined_at || '-'}</td>
                      <td>
                        <button
                          style={studentModalStyles.deleteBtn}
                          onClick={() => onDeleteStudent(selectedClass.id, student.id)}
                        >
                          移除
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentManageModal;