// TEMPORARY MOCK SERVICE (Phase 3)
// The pages call these functions. In Phase 6 we replace the inside of each
// function with a real axios request to the backend, and the pages stay the same.

const mockStudents = [
  {
    name: "Demo Student",
    email: "demo@student.com",
    password: "Demo@1234",
    college: "Demo College",
    course: "MCA",
    semester: "2",
  },
];

// Makes the mock feel like a real network request
const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms));

export async function signup(studentData) {
  await wait();

  const email = studentData.email.trim().toLowerCase();
  const alreadyRegistered = mockStudents.some((s) => s.email === email);
  if (alreadyRegistered) {
    throw new Error("This email is already registered. Please log in.");
  }

  mockStudents.push({ ...studentData, email });
  return { message: "Account created." };
}

export async function login({ email, password }) {
  await wait();

  const student = mockStudents.find(
    (s) => s.email === email.trim().toLowerCase() && s.password === password
  );
  if (!student) {
    throw new Error("Invalid email or password.");
  }

  // Never send the password back to the page
  const { password: _removed, ...safeStudent } = student;
  return safeStudent;
}

export async function forgotPassword(email) {
  await wait();
  // The real backend will create a reset token and email a link.
  return { message: `Reset requested for ${email}` };
}