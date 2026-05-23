
function StudentHistory({ historyList }) {
  return (
    <div style={chatContainerStyle}>
      <div style={{ padding: '20px' }}>
        <h3>📋 历史对话记录</h3>
        {historyList.length === 0 ? (
          <p>暂无历史对话</p>
        ) : (
          historyList.slice().reverse().map((hist, idx) => (
            <div key={idx} style={historyItemStyle}>
              <strong>{hist.role === 'user' ? '我' : 'AI导师'}: </strong>
              <span>{hist.content.substring(0, 50)}...</span>
              <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                {hist.time ? new Date(hist.time).toLocaleString() : ''}
              </div>
            </div>
          ))
        )}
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

const historyItemStyle = {
  padding: '12px',
  margin: '8px 0',
  background: '#f7f9fc',
  borderRadius: '12px',
  cursor: 'pointer'
};

export default StudentHistory;