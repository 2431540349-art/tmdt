import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import socketIO from "socket.io-client";
import { format } from "timeago.js";
import { backend_url, server } from "../../server";
import axios from "axios";
import { AiOutlineSend, AiOutlineLeft } from "../../Assests/phosphorIcons";
import { TfiGallery } from "../../Assests/phosphorIcons";
import { fetchChatMessages } from "../../utils/chatMessages";

const ENDPOINT = "http://localhost:4000/";
let socket;

const getAvatarUrl = (avatar) => {
  if (!avatar) return "https://via.placeholder.com/150";
  if (typeof avatar === "string") {
    if (avatar.startsWith("http://") || avatar.startsWith("https://") || avatar.startsWith("data:")) {
      return avatar;
    }
    return `${backend_url}${avatar}`;
  }
  return "https://via.placeholder.com/150";
};

const UserInboxContent = () => {
  const { user } = useSelector((state) => state.user);
  const [conversations, setConversations] = useState([]);
  const [arrivalMessage, setArrivalMessage] = useState(null);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [userData, setUserData] = useState(null); // Active shop info
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [activeStatus, setActiveStatus] = useState(false);
  const [hasMoreMessages, setHasMoreMessages] = useState(false);
  const [loadingOlderMessages, setLoadingOlderMessages] = useState(false);
  const [messageCursor, setMessageCursor] = useState(null);
  const scrollRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const pendingScrollRef = useRef(null);
  const skipAutoScrollRef = useRef(false);
  const currentChatIdRef = useRef(null);
  currentChatIdRef.current = currentChat?._id;

  useEffect(() => {
    socket = socketIO(ENDPOINT, { transports: ["websocket"] });
    socket.on("getMessage", (data) => {
      setArrivalMessage({
        _id: data.messageId,
        conversationId: data.conversationId,
        sender: data.senderId,
        text: data.text,
        images: data.images,
        createdAt: data.createdAt,
      });
    });
    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (
      arrivalMessage &&
      currentChat?._id === arrivalMessage.conversationId &&
      currentChat?.members.includes(arrivalMessage.sender)
    ) {
      setMessages((prev) =>
        prev.some((message) => message._id === arrivalMessage._id)
          ? prev
          : [...prev, arrivalMessage]
      );
    }
  }, [arrivalMessage, currentChat]);

  useEffect(() => {
    const getConversation = async () => {
      try {
        const response = await axios.get(
          `${server}/conversation/get-all-conversation-user/${user?._id}`,
          { withCredentials: true }
        );
        setConversations(response.data.conversations || []);
      } catch (error) {
        console.log(error);
      }
    };
    if (user?._id) {
      getConversation();
    }
  }, [user, messages]);

  useEffect(() => {
    if (user?._id && socket) {
      socket.emit("addUser", user._id);
      socket.on("getUsers", (data) => {
        setOnlineUsers(data);
      });
    }
  }, [user]);

  const onlineCheck = (chat) => {
    const chatMembers = chat.members.find((member) => member !== user?._id);
    const online = onlineUsers.find((u) => u.userId === chatMembers);
    return !!online;
  };

  useEffect(() => {
    let cancelled = false;
    pendingScrollRef.current = null;
    skipAutoScrollRef.current = false;
    setLoadingOlderMessages(false);
    setMessages([]);
    setHasMoreMessages(false);
    setMessageCursor(null);
    const getMessage = async () => {
      if (!currentChat?._id) return;
      try {
        const response = await fetchChatMessages(currentChat._id);
        if (cancelled) return;
        setMessages(response.messages || []);
        setHasMoreMessages(response.hasMore);
        setMessageCursor(response.nextCursor);
      } catch (error) {
        console.log(error);
      }
    };
    getMessage();
    return () => {
      cancelled = true;
    };
  }, [currentChat]);

  const loadOlderMessages = async () => {
    if (!currentChat?._id || !messageCursor || loadingOlderMessages) return;
    const conversationId = currentChat._id;
    const container = messagesContainerRef.current;
    pendingScrollRef.current = container
      ? { height: container.scrollHeight, top: container.scrollTop }
      : null;
    skipAutoScrollRef.current = true;
    setLoadingOlderMessages(true);
    try {
      const response = await fetchChatMessages(conversationId, messageCursor);
      if (currentChatIdRef.current !== conversationId) return;
      if (!response.messages?.length) {
        pendingScrollRef.current = null;
        skipAutoScrollRef.current = false;
      }
      setMessages((previous) => [...(response.messages || []), ...previous]);
      setHasMoreMessages(response.hasMore);
      setMessageCursor(response.nextCursor);
    } catch (error) {
      pendingScrollRef.current = null;
      skipAutoScrollRef.current = false;
      console.log(error);
    } finally {
      setLoadingOlderMessages(false);
    }
  };

  useLayoutEffect(() => {
    const container = messagesContainerRef.current;
    if (pendingScrollRef.current && container) {
      container.scrollTop =
        pendingScrollRef.current.top +
        container.scrollHeight -
        pendingScrollRef.current.height;
      pendingScrollRef.current = null;
    }
  }, [messages]);

  const sendMessageHandler = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentChat) return;

    const message = {
      sender: user._id,
      text: newMessage,
      conversationId: currentChat._id,
    };

    const receiverId = currentChat.members.find(
      (member) => member !== user?._id
    );

    try {
      const res = await axios.post(`${server}/message/create-new-message`, message);
      setMessages((previous) => [...previous, res.data.message]);
      socket.emit("sendMessage", {
        senderId: user?._id,
        receiverId,
        conversationId: currentChat._id,
        messageId: res.data.message._id,
        text: res.data.message.text,
        images: res.data.message.images,
        createdAt: res.data.message.createdAt,
      });
      updateLastMessage();
    } catch (error) {
      console.log(error);
    }
  };

  const updateLastMessage = async () => {
    socket.emit("updateLastMessage", {
      lastMessage: newMessage,
      lastMessageId: user._id,
    });

    try {
      await axios.put(
        `${server}/conversation/update-last-message/${currentChat._id}`,
        {
          lastMessage: newMessage,
          lastMessageId: user._id,
        }
      );
      setNewMessage("");
    } catch (error) {
      console.log(error);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !currentChat) return;

    const formData = new FormData();
    formData.append("images", file);
    formData.append("sender", user._id);
    formData.append("text", "");
    formData.append("conversationId", currentChat._id);

    const receiverId = currentChat.members.find(
      (member) => member !== user._id
    );

    try {
      const res = await axios.post(
        `${server}/message/create-new-message`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      setMessages((previous) => [...previous, res.data.message]);
      socket.emit("sendMessage", {
        senderId: user._id,
        receiverId,
        conversationId: currentChat._id,
        messageId: res.data.message._id,
        text: res.data.message.text,
        images: res.data.message.images,
        createdAt: res.data.message.createdAt,
      });
      updateLastMessageForImage();
    } catch (error) {
      console.log(error);
    }
  };

  const updateLastMessageForImage = async () => {
    try {
      await axios.put(
        `${server}/conversation/update-last-message/${currentChat._id}`,
        {
          lastMessage: "Hình ảnh",
          lastMessageId: user._id,
        }
      );
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (skipAutoScrollRef.current) {
      skipAutoScrollRef.current = false;
      return;
    }
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="w-full bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden flex flex-col h-[700px]">
      {/* Header */}
      <div className="border-b border-gray-200 px-6 py-4 bg-gray-50 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-800">Hộp Thư Chat</h1>
        <span className="text-xs text-gray-500">
          {conversations.length} cuộc trò chuyện
        </span>
      </div>

      {/* Main Inbox Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Conversation List */}
        <div
          className={`${
            currentChat ? "hidden md:flex" : "flex"
          } w-full md:w-80 flex-col border-r border-gray-200 bg-white overflow-y-auto`}
        >
          {conversations.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm">
              Chưa có cuộc trò chuyện nào
            </div>
          ) : (
            conversations.map((item, index) => (
              <MessageListRow
                key={item._id || index}
                data={item}
                isSelected={currentChat?._id === item._id}
                onClick={(shopData) => {
                  setCurrentChat(item);
                  setUserData(shopData);
                  setActiveStatus(onlineCheck(item));
                }}
                me={user?._id}
                online={onlineCheck(item)}
              />
            ))
          )}
        </div>

        {/* Right Panel: Chat Screen */}
        <div
          className={`${
            !currentChat ? "hidden md:flex" : "flex"
          } flex-1 flex-col bg-gray-50 overflow-hidden`}
        >
          {currentChat ? (
            <div className="flex-1 flex flex-col h-full">
              {/* Chat Top Bar */}
              <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setCurrentChat(null)}
                    className="md:hidden text-gray-600 hover:text-gray-900 p-1"
                  >
                    <AiOutlineLeft size={20} />
                  </button>
                  <img
                    src={getAvatarUrl(userData?.avatar)}
                    alt=""
                    className="w-10 h-10 rounded-full object-cover border border-gray-200"
                  />
                  <div>
                    <h2 className="text-sm font-semibold text-gray-800">
                      {userData?.name || "Cửa hàng"}
                    </h2>
                    <span className="text-xs text-green-500 font-medium">
                      {activeStatus ? "Đang hoạt động" : "Ngoại tuyến"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Message History */}
              <div
                ref={messagesContainerRef}
                className="flex-1 p-4 overflow-y-auto space-y-3"
              >
                {hasMoreMessages && (
                  <button
                    type="button"
                    onClick={loadOlderMessages}
                    disabled={loadingOlderMessages}
                    className="block mx-auto mb-3 text-sm text-blue-600 disabled:text-gray-400"
                  >
                    {loadingOlderMessages
                      ? "Đang tải..."
                      : "Tải tin nhắn cũ hơn"}
                  </button>
                )}
                {messages.map((item, index) => {
                  const isMe = item.sender === user._id;
                  return (
                    <div
                      key={index}
                      ref={scrollRef}
                      className={`flex w-full ${
                        isMe ? "justify-end" : "justify-start"
                      }`}
                    >
                      {!isMe && (
                        <img
                          src={getAvatarUrl(userData?.avatar)}
                          className="w-8 h-8 rounded-full mr-2 self-end mb-1 object-cover"
                          alt=""
                        />
                      )}
                      <div className="max-w-[70%]">
                        {item.images && (
                          <img
                            src={getAvatarUrl(item.images)}
                            className="w-56 h-56 object-cover rounded-lg mb-1 border border-gray-200"
                            alt="Attachment"
                          />
                        )}
                        {item.text && (
                          <div
                            className={`p-3 rounded-2xl text-sm ${
                              isMe
                                ? "bg-[#ee4d2d] text-white rounded-br-none"
                                : "bg-white text-gray-800 border border-gray-200 rounded-bl-none shadow-sm"
                            }`}
                          >
                            <p>{item.text}</p>
                          </div>
                        )}
                        <p
                          className={`text-[10px] text-gray-400 mt-1 ${
                            isMe ? "text-right" : "text-left"
                          }`}
                        >
                          {format(item.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Message Input Bar */}
              <form
                onSubmit={sendMessageHandler}
                className="bg-white border-t border-gray-200 p-3 flex items-center gap-3"
              >
                <div className="relative">
                  <input
                    type="file"
                    id="chatImageUpload"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageUpload}
                  />
                  <label
                    htmlFor="chatImageUpload"
                    className="p-2 text-gray-500 hover:text-[#ee4d2d] hover:bg-gray-100 rounded-full cursor-pointer transition-colors block"
                    title="Gửi hình ảnh"
                  >
                    <TfiGallery size={20} />
                  </label>
                </div>

                <input
                  type="text"
                  placeholder="Nhập tin nhắn..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-[#ee4d2d]"
                />

                <button
                  type="submit"
                  className="bg-[#ee4d2d] hover:bg-[#e8340c] text-white p-2.5 rounded-full transition-colors cursor-pointer shadow-sm"
                >
                  <AiOutlineSend size={18} />
                </button>
              </form>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8">
              <svg
                className="w-16 h-16 mb-4 text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              <p className="text-sm font-medium">Chọn một cuộc trò chuyện để bắt đầu nhắn tin</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const MessageListRow = ({ data, isSelected, onClick, me, online }) => {
  const [shopInfo, setShopInfo] = useState(null);

  useEffect(() => {
    const userId = data.members.find((m) => m !== me);
    const getShop = async () => {
      try {
        const res = await axios.get(`${server}/shop/get-shop-info/${userId}`);
        setShopInfo(res.data.shop);
      } catch (error) {
        console.log(error);
      }
    };
    if (userId) {
      getShop();
    }
  }, [data, me]);

  return (
    <div
      onClick={() => onClick(shopInfo)}
      className={`flex items-center gap-3 p-3.5 border-b border-gray-100 cursor-pointer transition-colors ${
        isSelected ? "bg-orange-50 border-l-4 border-l-[#ee4d2d]" : "hover:bg-gray-50"
      }`}
    >
      <div className="relative flex-shrink-0">
        <img
          src={getAvatarUrl(shopInfo?.avatar)}
          alt=""
          className="w-12 h-12 rounded-full object-cover border border-gray-200"
        />
        <span
          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
            online ? "bg-green-500" : "bg-gray-300"
          }`}
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-baseline mb-1">
          <h3 className="text-sm font-semibold text-gray-800 truncate">
            {shopInfo?.name || "Cửa hàng"}
          </h3>
        </div>
        <p className="text-xs text-gray-500 truncate">
          {data?.lastMessageId === me ? "Bạn: " : ""}
          {data?.lastMessage || "Đã khởi tạo trò chuyện"}
        </p>
      </div>
    </div>
  );
};

export default UserInboxContent;
