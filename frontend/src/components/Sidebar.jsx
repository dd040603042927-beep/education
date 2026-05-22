
const Sidebar = ({ role }) => {
  const menuItems = role === 'student'
    ? ['发起对话', '模型显示', '作业提交', '信息']
    : ['发起对话', '模型显示', '导入书本生成图谱', '作业修改', '信息'];

  return (
    <div className="sidebar">
      <h3>{role === 'student' ? '学生中心' : '教师指导'}</h3>
      <ul>
        {menuItems.map((item, index) => (
          <li key={index} onClick={() => console.log(`点击了: ${item}`)}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Sidebar;