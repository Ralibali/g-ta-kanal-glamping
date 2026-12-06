export const guestChatTokenKey = "bsg_chat_token";

export function readGuestChatToken() {
  try {
    return localStorage.getItem(guestChatTokenKey);
  } catch {
    return null;
  }
}
