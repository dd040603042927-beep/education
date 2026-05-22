import { useState } from 'react';
import { api } from '../api/api';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showRegister, setShowRegister] = useState(false);
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRealName, setRegRealName] = useState('');
  const [regRole, setRegRole] = useState('student');
  const [regError, setRegError] = useState('');
  const [loading, setLoading] = useState(false);
  const [regLoading, setRegLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    console.log('尝试登录:', username);

    const result = await api.login(username, password);
    console.log('登录返回:', result);

    if (result.success) {
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      console.log('用户角色:', result.user.role);
      if (onLogin) {
        onLogin(result.user);
      }
    } else {
      setError(result.detail || '登录失败');
    }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegLoading(true);
    const result = await api.register(regUsername, regPassword, regRole, regRealName);
    if (result.success) {
      setShowRegister(false);
      setRegUsername('');
      setRegPassword('');
      setRegRealName('');
      setRegRole('student');
      alert('注册成功，请登录');
    } else {
      setRegError(result.detail || '注册失败');
    }
    setRegLoading(false);
  };

  if (!showRegister) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{
          background: 'white',
          padding: '40px',
          borderRadius: '20px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          width: '400px'
        }}>
          <h2 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>智慧教育智能体平台</h2>
          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={inputStyle}
              required
              disabled={loading}
            />
            <input
              type="password"
              placeholder="密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
              required
              disabled={loading}
            />
            {error && <div style={{ color: 'red', marginBottom: '15px', fontSize: '14px' }}>{error}</div>}
            <button type="submit" style={buttonStyle} disabled={loading}>
              {loading ? '登录中...' : '登录'}
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <button onClick={() => setShowRegister(true)} style={linkButtonStyle}>还没有账号？立即注册</button>
          </div>
          <div style={{ marginTop: '20px', fontSize: '12px', color: '#999', textAlign: 'center' }}>
            测试账号:<br />
            学生: 绿豆 / 111<br />
            教师: 黄豆老师 / 111
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <div style={{
        background: 'white',
        padding: '40px',
        borderRadius: '20px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        width: '400px'
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>用户注册</h2>
        <form onSubmit={handleRegister}>
          <input
            type="text"
            placeholder="用户名"
            value={regUsername}
            onChange={(e) => setRegUsername(e.target.value)}
            style={inputStyle}
            required
            disabled={regLoading}
          />
          <input
            type="password"
            placeholder="密码"
            value={regPassword}
            onChange={(e) => setRegPassword(e.target.value)}
            style={inputStyle}
            required
            disabled={regLoading}
          />
          <input
            type="text"
            placeholder="真实姓名"
            value={regRealName}
            onChange={(e) => setRegRealName(e.target.value)}
            style={inputStyle}
            disabled={regLoading}
          />
          <select value={regRole} onChange={(e) => setRegRole(e.target.value)} style={inputStyle} disabled={regLoading}>
            <option value="student">学生</option>
            <option value="teacher">教师</option>
          </select>
          {regError && <div style={{ color: 'red', marginBottom: '15px', fontSize: '14px' }}>{regError}</div>}
          <button type="submit" style={buttonStyle} disabled={regLoading}>
            {regLoading ? '注册中...' : '注册'}
          </button>
        </form>
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button onClick={() => setShowRegister(false)} style={linkButtonStyle}>返回登录</button>
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '12px',
  marginBottom: '15px',
  border: '1px solid #ddd',
  borderRadius: '8px',
  fontSize: '14px',
  outline: 'none'
};

const buttonStyle = {
  width: '100%',
  padding: '12px',
  background: '#667eea',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  fontSize: '16px',
  cursor: 'pointer'
};

const linkButtonStyle = {
  background: 'none',
  border: 'none',
  color: '#667eea',
  cursor: 'pointer',
  textDecoration: 'underline'
};

export default Login;