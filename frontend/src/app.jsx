import { useEffect, useState } from 'react';
import { api } from './api/api';
import Login from './views/Login';
import StudentDashboard from './views/StudentDashboard';
import TeacherDashboard from './views/TeacherDashboard';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (token && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        console.log('从localStorage读取用户:', parsedUser);

        // 验证token是否有效
        api.getMe(token).then(userInfo => {
          console.log('验证token返回:', userInfo);
          if (userInfo && userInfo.id) {
            // 确保角色正确
            const finalUser = {
              ...parsedUser,
              role: userInfo.role || parsedUser.role
            };
            setUser(finalUser);
          } else {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
          setLoading(false);
        }).catch((err) => {
          console.error('验证失败:', err);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setLoading(false);
          setConnectionError(true);
        });
      } catch (e) {
        console.error('解析用户数据失败:', e);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogin = (userData) => {
    console.log('登录成功，用户数据:', userData);
    console.log('用户角色:', userData.role);
    setUser(userData);
    setConnectionError(false);
  };

  const handleLogout = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      await api.logout(token);
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <div>加载中...</div>
        <div style={{ fontSize: '12px', color: '#999' }}>请确保后端服务已启动 (端口8866)</div>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  // 根据角色显示不同的页面
  console.log('渲染页面，用户角色:', user.role);

  if (user.role === 'student') {
    return <StudentDashboard user={user} onLogout={handleLogout} />;
  } else if (user.role === 'teacher') {
    return <TeacherDashboard user={user} onLogout={handleLogout} />;
  } else {
    // 如果角色未知，显示登录页面
    console.error('未知角色:', user.role);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return <Login onLogin={handleLogin} />;
  }
}

export default App;