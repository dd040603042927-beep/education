
function StudentChatInfo({ messages, historyList, user }) {
  const handleClearHistory = () => {
    localStorage.removeItem(`chat_history_student_${user.id}`);
    // 注意：这里需要通过回调通知父组件更新状态
    alert('聊天记录已清空');
  };

  return (
    <div style={chatContainerStyle}>
      <div style={{ padding: '28px' }}>
        <h3>💬 聊天信息统计</h3>
        <p><strong>总对话轮数:</strong> {messages.filter(m => m.role === 'user').length}</p>
        <p><strong>AI回复次数:</strong> {messages.filter(m => m.role === 'assistant').length}</p>
        <p><strong>历史记录条数:</strong> {historyList.length}</p>
        <button style={actionBtnStyle} onClick={handleClearHistory}>
          清空聊天记录
        </button>
      </div>
    </div>
  );
}

const chatContainerStyle = {
  background: '#ffffff',
  borderRadius: '28px',
  boxShadow: '0 4px 14px rgba(0, 0, 0, 0.02)',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  flex: 1,
  minHeight: 0
};

const actionBtnStyle = {
  marginTop: '16px',
  background: '#667eea',
  color: 'white',
  border: 'none',
  padding: '8px 20px',
  borderRadius: '40px',
  cursor: 'pointer'
};

export default StudentChatInfo;