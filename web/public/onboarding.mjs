export function passwordProblem(
  password,
  confirmation,
  existing,
  recovery = false,
) {
  if (!password) return "empty";
  if (existing) return "";
  if (password.length < 12) return "short";
  if (password !== confirmation) return "mismatch";
  return "";
}
export const onboardingMessages = {
  empty: [
    "请输入保险库密码或恢复密钥。",
    "Enter your vault password or recovery key.",
  ],
  short: [
    "新密码至少需要 12 个字符，不需要每次重新设置。",
    "A new password needs at least 12 characters. You only set it once.",
  ],
  mismatch: [
    "两次输入的密码不一致，请重新确认。",
    "The two passwords do not match. Please confirm again.",
  ],
  unlock: [
    "密码或恢复密钥不正确，或保险库数据损坏。请使用创建时的密码，不要输入一个新密码。",
    "The password or recovery key is incorrect, or the vault is damaged. Use the original password, not a new one.",
  ],
  session: [
    "另一个标签页正在使用此保险库，请先在那里锁定或关闭，再重试。",
    "Another tab is using this vault. Lock or close it first, then retry.",
  ],
  read: [
    "无法读取此浏览器的本地存储，请检查浏览器权限。不要清理站点数据；已有作品应先备份。",
    "Local storage cannot be read. Check browser permissions. Do not clear site data; back up existing work first.",
  ],
  write: [
    "未能保存本地空间，创建没有完成。请检查存储权限或剩余空间后重试。",
    "The local workspace could not be saved. Creation did not finish. Check storage permissions and free space.",
  ],
  existing: [
    "本浏览器已经有保险库，已切换到解锁入口，请使用原密码。",
    "This browser already has a vault. Switched to unlock; use the original password.",
  ],
};
