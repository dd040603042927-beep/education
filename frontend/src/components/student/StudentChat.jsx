import { useEffect, useRef } from 'react';

function StudentChat({ messages, inputValue, setInputValue, sendMessage }) {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div style={chatContainerStyle}>
      <div style={messagesAreaStyle}>
        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              ...messageStyle,
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
            }}
          >
            <div style={{
              ...bubbleStyle,
              ...(msg.role === 'user' ? userBubbleStyle : assistantBubbleStyle)
            }}>
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div style={inputAreaStyle}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="输入你的物理问题..."
          style={inputFieldStyle}
        />
        <button onClick={sendMessage} style={sendBtnStyle}>发送</button>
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

const messagesAreaStyle = {
  flex: 1,
  overflowY: 'auto',
  padding: '20px 24px',
  display: 'flex',
  flexDirection: 'column',
  gap: '16px'
};

const messageStyle = {
  display: 'flex'
};

const bubbleStyle = {
  padding: '12px 18px',
  borderRadius: '24px',
  fontSize: '14px',
  lineHeight: '1.5',
  maxWidth: '80%'
};

const userBubbleStyle = {
  background: '#d9effa',
  color: '#14471c',
  borderBottomRightRadius: '6px'
};

const assistantBubbleStyle = {
  background: '#f1f3f7',
  color: '#1e2a32',
  borderBottomLeftRadius: '6px'
};

const inputAreaStyle = {
  display: 'flex',
  padding: '16px 20px',
  borderTop: '1px solid #edf2f7',
  gap: '12px'
};

const inputFieldStyle = {
  flex: 1,
  padding: '12px 18px',
  border: '1px solid #dce3ec',
  borderRadius: '40px',
  fontSize: '14px',
  outline: 'none'
};

const sendBtnStyle = {
  background: '#2c7da0',
  border: 'none',
  color: 'white',
  padding: '0 20px',
  borderRadius: '40px',
  fontWeight: '500',
  cursor: 'pointer'
};

export default StudentChat;