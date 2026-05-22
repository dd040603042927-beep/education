// frontend/src/views/Register.jsx
import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Register = () => {
    const [form, setForm] = useState({ username: '', password: '', role: 'student' });
    const navigate = useNavigate();

    const handleRegister = async () => {
        await axios.post('http://127.0.0.1:8000/register', form);
        alert("注册成功，请去登录");
        navigate('/login');
    };

    return (
        <div>
            <h2>注册账号</h2>
            <input onChange={(e) => setForm({...form, username: e.target.value})} placeholder="用户名" />
            <input type="password" onChange={(e) => setForm({...form, password: e.target.value})} placeholder="密码" />
            <select onChange={(e) => setForm({...form, role: e.target.value})}>
                <option value="student">学生</option>
                <option value="teacher">教师</option>
            </select>
            <button onClick={handleRegister}>提交注册</button>
        </div>
    );
};
export default Register;