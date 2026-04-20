const USERS_KEY = 'mt-users';
const CURRENT_USER_KEY = 'mt-current-user';

const defaultUsers = {
  'test': {
    username: 'test',
    password: '123456',
    avatar: 'http://i.waimai.meituan.com/static/img/default-avatar.png',
    createdAt: Date.now()
  },
  'admin': {
    username: 'admin',
    password: 'admin123',
    avatar: 'http://i.waimai.meituan.com/static/img/default-avatar.png',
    createdAt: Date.now()
  },
  'user1': {
    username: 'user1',
    password: '111111',
    avatar: 'http://i.waimai.meituan.com/static/img/default-avatar.png',
    createdAt: Date.now()
  }
};

export function initDefaultUsers() {
  const existingUsers = localStorage.getItem(USERS_KEY);
  if (!existingUsers) {
    localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
  }
}

export function getUsers() {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : defaultUsers;
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function registerUser(username, password) {
  const users = getUsers();
  if (users[username]) {
    return { success: false, message: '用户名已存在' };
  }
  users[username] = {
    username,
    password,
    avatar: 'http://i.waimai.meituan.com/static/img/default-avatar.png',
    createdAt: Date.now()
  };
  saveUsers(users);
  return { success: true, message: '注册成功', user: users[username] };
}

export function loginUser(username, password) {
  const users = getUsers();
  const user = users[username];
  
  if (!user) {
    return registerUser(username, password);
  }
  
  if (user.password !== password) {
    return { success: false, message: '密码错误' };
  }
  
  return { success: true, message: '登录成功', user };
}

export function getCurrentUser() {
  const userStr = localStorage.getItem(CURRENT_USER_KEY);
  return userStr ? JSON.parse(userStr) : null;
}

export function setCurrentUser(user) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

export function removeCurrentUser() {
  localStorage.removeItem(CURRENT_USER_KEY);
}

export function updateUserAvatar(username, avatar) {
  const users = getUsers();
  if (users[username]) {
    users[username].avatar = avatar;
    saveUsers(users);
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.username === username) {
      currentUser.avatar = avatar;
      setCurrentUser(currentUser);
    }
    return true;
  }
  return false;
}
