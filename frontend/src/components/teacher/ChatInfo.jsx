import { chatInfoStyles } from '../../styles/teacherStyles';

function ChatInfo({ classList }) {
  const totalDialogues = Math.floor(Math.random() * 100) + 20;
  const weeklyDialogues = Math.floor(Math.random() * 20) + 1;
  const activeStudents = classList.reduce((sum, cls) => sum + (cls.studentCount || 0), 0);

  const handleExport = () => {
    alert('导出聊天记录功能（实际项目中实现）');
  };

  return (
    <div style={chatInfoStyles.container}>
      <div style={chatInfoStyles.header}>
        <h3>💬 聊天信息统计</h3>
      </div>

      <div style={chatInfoStyles.stats}>
        <p><strong>总对话数:</strong> {totalDialogues}</p>
        <p><strong>本周新增对话:</strong> {weeklyDialogues}</p>
        <p><strong>活跃学生:</strong> {activeStudents}人</p>
      </div>

      <button style={chatInfoStyles.exportBtn} onClick={handleExport}>
        导出聊天记录
      </button>
    </div>
  );
}

export default ChatInfo;