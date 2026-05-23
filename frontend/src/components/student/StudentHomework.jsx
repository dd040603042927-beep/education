
function StudentHomework() {
  return (
    <div style={chatContainerStyle}>
      <div style={{ padding: '28px' }}>
        <h3>📄 作业提交</h3>
        <input type="file" style={{ margin: '16px 0', padding: '8px' }} />
        <textarea
          rows="4"
          placeholder="作业备注/答案描述..."
          style={textareaStyle}
        ></textarea>
        <button style={submitBtnStyle}>提交作业</button>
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

const textareaStyle = {
  width: '100%',
  borderRadius: '20px',
  border: '1px solid #ccc',
  padding: '12px'
};

const submitBtnStyle = {
  marginTop: '16px',
  background: '#2c7da0',
  color: 'white',
  border: 'none',
  padding: '8px 20px',
  borderRadius: '40px',
  cursor: 'pointer'
};

export default StudentHomework;