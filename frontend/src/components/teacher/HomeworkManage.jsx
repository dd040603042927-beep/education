import { homeworkManageStyles } from '../../styles/teacherStyles';

function HomeworkManage({ homeworkList, onSaveHomework, onGradeHomework }) {
  const handleAddHomework = () => {
    const title = prompt('请输入作业标题：');
    if (!title) return;
    const description = prompt('请输入作业描述：');
    const newHomework = {
      id: Date.now(),
      title: title,
      description: description || '',
      createTime: new Date().toLocaleString(),
      submissions: []
    };
    onSaveHomework([...homeworkList, newHomework]);
    alert('作业已发布');
  };

  const handleGrade = (homeworkId, studentName) => {
    const grade = prompt(`给 ${studentName} 的作业评分（0-100）：`);
    if (grade && !isNaN(grade) && grade >= 0 && grade <= 100) {
      onGradeHomework(homeworkId, studentName, grade);
      alert(`已为 ${studentName} 评分：${grade}分`);
    } else if (grade) {
      alert('请输入0-100之间的数字');
    }
  };

  return (
    <div style={homeworkManageStyles.container}>
      <div style={homeworkManageStyles.header}>
        <h3>✏️ 作业管理</h3>
        <button style={homeworkManageStyles.createBtn} onClick={handleAddHomework}>
          + 布置新作业
        </button>
      </div>

      {homeworkList.length === 0 ? (
        <p style={homeworkManageStyles.emptyText}>
          暂无作业，点击 "布置新作业" 开始
        </p>
      ) : (
        <div style={homeworkManageStyles.list}>
          {homeworkList.map(hw => (
            <div key={hw.id} style={homeworkManageStyles.item}>
              <div style={homeworkManageStyles.itemContent}>
                <strong>{hw.title}</strong>
                <div style={homeworkManageStyles.description}>{hw.description}</div>
                <div style={homeworkManageStyles.time}>发布时间: {hw.createTime}</div>

                {hw.submissions.length > 0 && (
                  <div style={homeworkManageStyles.submissions}>
                    <div style={homeworkManageStyles.submissionTitle}>已提交作业:</div>
                    {hw.submissions.map((sub, idx) => (
                      <div key={idx} style={homeworkManageStyles.submission}>
                        {sub.student_name}: {sub.grade ? `${sub.grade}分` : '待批改'}
                        {!sub.grade && (
                          <button
                            style={homeworkManageStyles.gradeBtn}
                            onClick={() => handleGrade(hw.id, sub.student_name)}
                          >
                            批改
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button
                style={homeworkManageStyles.gradeAllBtn}
                onClick={() => {
                  const studentName = prompt('请输入要批改的学生姓名：');
                  if (studentName) handleGrade(hw.id, studentName);
                }}
              >
                批改作业
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default HomeworkManage;