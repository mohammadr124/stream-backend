import bcrypt from "bcrypt";

export const createHashPasswprd = async (password: string) => {
  return await bcrypt.hash(password, 12);
};

export const verifyPassword = async (
  password: string,
  hashPassword: string,
) => {
  const result = await bcrypt.compare(password, hashPassword)
  return result
};
