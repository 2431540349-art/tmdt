import axios from "axios";
import { server } from "../server";

export const fetchChatMessages = async (conversationId, cursor) => {
  const params = { limit: 30 };
  if (cursor) {
    params.beforeCreatedAt = cursor.createdAt;
    params.beforeId = cursor.id;
  }
  const response = await axios.get(
    `${server}/message/get-all-messages/${conversationId}`,
    { params }
  );
  return response.data;
};
