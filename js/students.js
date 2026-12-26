// Sample students and the connection list (saved in this browser only)
const STUDENTS = {
  priya: { name: 'Priya Sharma', city: 'Mumbai, India', img: 'blessing', teaches: ['Python', 'Data Science'], wants: ['Data Analysis'], about: 'I enjoy Python and want to get better at telling stories with data.' },
  mateo: { name: 'Mateo García', city: 'Mexico City, Mexico', img: 'chinedu', teaches: ['React', 'UI/UX'], wants: ['Excel'], about: 'I build small web apps and I am working on a budget tracker.' },
  kenji: { name: 'Kenji Tanaka', city: 'Osaka, Japan', img: 'tunde', teaches: ['JavaScript', 'Web Dev'], wants: ['Data Analysis'], about: 'Weekend coder who likes practising in pairs.' },
  amira: { name: 'Amira Hassan', city: 'Cairo, Egypt', img: 'maryam', teaches: ['Public Speaking', 'Python'], wants: ['Excel'], about: 'I help people feel confident presenting their work.' },
  lucas: { name: 'Lucas Müller', city: 'Berlin, Germany', img: 'daniel', teaches: ['Data Analysis', 'Excel'], wants: ['React'], about: 'Spreadsheets are my thing. Front end is next.' },
  sofia: { name: 'Sofia Rossi', city: 'Milan, Italy', img: 'esther', teaches: ['Design', 'UI/UX'], wants: ['Python'], about: 'Designer looking to automate the boring parts.' }
};
const Store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem('skilllink-' + key)) || fallback; } catch (e) { return fallback; } },
  set(key, value) { try { localStorage.setItem('skilllink-' + key, JSON.stringify(value)); } catch (e) {} },
  connections() { return this.get('connections', ['amira']); },
  connect(id) { const list = this.connections(); if (!list.includes(id)) this.set('connections', list.concat(id)); }
};
const studentId = (name) => Object.keys(STUDENTS).find((id) => STUDENTS[id].name === name);
