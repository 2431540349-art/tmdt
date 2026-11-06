import axios from "axios";
import React, { useRef, useState, useEffect, useLayoutEffect } from "react";
import { backend_url, server } from "../../server";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  AiOutlineArrowRight,
  AiOutlineSend,
  AiOutlineSearch,
  AiOutlineCamera,
  RxCross1,
  TfiGallery,
} from "../../Assests/phosphorIcons";
import socketIO from "socket.io-client";
import { format } from "timeago.js";
import { fetchChatMessages } from "../../utils/chatMessages";

const ENDPOINT = "http://localhost:4000/";
const socketId = socketIO(ENDPOINT, { transports: ["websocket"] });

const DashboardMessages = () => {
  const { seller } = useSelector((state) => state.seller);
  const [conversations, setConversations] = useState([]);
  const [arrivalMessage, setArrivalMessage] = useState(null);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [userData, setUserData] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [images, setImages] = useState(null);
  const [activeStatus, setActiveStatus] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchChat, setSearchChat] = useState("");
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
    socketId.on("getMessage", (data) => {
      setArrivalMessage({
        _id: data.messageId,
        conversationId: data.conversationId,
        sender: data.senderId,
        text: data.text,
        images: data.images,
        createdAt: data.createdAt,
      });
    });
  }, []);

  useEffect(() => {
    arrivalMessage &&
      currentChat?._id === arrivalMessage.conversationId &&
      currentChat?.members.includes(arrivalMessage.sender) &&
      setMessages((prev) =>
        prev.some((message) => message._id === arrivalMessage._id)
          ? prev
          : [...prev, arrivalMessage]
      );
  }, [arrivalMessage, currentChat]);

  useEffect(() => {
    const getConversation = async () => {
      try {
        const response = await axios.get(
          `${server}/conversation/get-all-conversation-seller/${seller?._id}`,
          { withCredentials: true }
        );
        setConversations(response.data.conversations);
      } catch (error) {
        // console.log(error);
      }
    };
    if (seller?._id) {
      getConversation();
    }
  }, [seller, messages]);

  useEffect(() => {
    if (seller) {
      const userId = seller?._id;
      socketId.emit("addUser", userId);
      socketId.on("getUsers", (data) => {
        setOnlineUsers(data);
      });
    }
  }, [seller]);

  const onlineCheck = (chat) => {
    const chatMembers = chat.members.find((member) => member !== seller?._id);
    const online = onlineUsers.find((user) => user.userId === chatMembers);
    return online ? true : false;
  };

  // get messages
  useEffect(() => {
    let cancelled = false;
    pendingScrollRef.current = null;
    skipAutoScrollRef.current = false;
    setLoadingOlderMessages(false);
    setMessages([]);
    setHasMoreMessages(false);
    setMessageCursor(null);
    const getMessage = async () => {
      if (currentChat?._id) {
        try {
          const response = await fetchChatMessages(currentChat._id);
          if (cancelled) return;
          setMessages(response.messages || []);
          setHasMoreMessages(response.hasMore);
          setMessageCursor(response.nextCursor);
        } catch (error) {
          console.log(error);
        }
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

  // create new message
  const sendMessageHandler = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const message = {
      sender: seller._id,
      text: newMessage,
      conversationId: currentChat._id,
    };

    const receiverId = currentChat.members.find((member) => member !== seller._id);

    try {
      const res = await axios.post(`${server}/message/create-new-message`, message);
      setMessages((previous) => [...previous, res.data.message]);
      socketId.emit("sendMessage", {
        senderId: seller._id,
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
    socketId.emit("updateLastMessage", {
      lastMessage: newMessage,
      lastMessageId: seller._id,
    });

    try {
      await axios.put(
        `${server}/conversation/update-last-message/${currentChat._id}`,
        {
          lastMessage: newMessage,
          lastMessageId: seller._id,
        }
      );
      setNewMessage("");
    } catch (error) {
      console.log(error);
    }
  };

  // img upload
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setImages(file);
      imageSendingHandler(file);
    }
  };

  const imageSendingHandler = async (e) => {
    const formData = new FormData();
    formData.append("images", e);
    formData.append("sender", seller._id);
    formData.append("text", newMessage);
    formData.append("conversationId", currentChat._id);

    const receiverId = currentChat.members.find((member) => member !== seller._id);

    try {
      const res = await axios.post(`${server}/message/create-new-message`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setImages(null);
      setMessages((previous) => [...previous, res.data.message]);
      socketId.emit("sendMessage", {
        senderId: seller._id,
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
    await axios.put(
      `${server}/conversation/update-last-message/${currentChat._id}`,
      {
        lastMessage: "Ảnh",
        lastMessageId: seller._id,
      }
    );
  };

  useEffect(() => {
    if (skipAutoScrollRef.current) {
      skipAutoScrollRef.current = false;
      return;
    }
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const filteredConversations = conversations
    ? conversations.filter((c) => true)
    : [];

  return (
    <div className="w-full p-4 800px:p-6 bg-[#f5f5f5] min-h-[calc(100vh-65px)]">
      <div className="w-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col 800px:flex-row min-h-[720px] max-h-[85vh]">
        {/* Left Side: Conversation List */}
        <div
          className={`w-full 800px:w-[320px] 1100px:w-[360px] border-r border-gray-200 flex flex-col bg-white ${
            open ? "hidden 800px:flex" : "flex"
          }`}
        >
          {/* Header */}
          <div className="p-4 border-b border-gray-100 bg-gray-50/80">
            <h2 className="text-base font-bold text-gray-800 flex items-center justify-between">
              <span>Trò Chuyện Khách Hàng</span>
              <span className="text-xs bg-[#ee4d2d]/10 text-[#ee4d2d] font-bold px-2 py-0.5 rounded-full">
                {conversations?.length || 0}
              </span>
            </h2>

            {/* Search Input */}
            <div className="relative mt-3">
              <input
                type="text"
                placeholder="Tìm kiếm khách hàng..."
                value={searchChat}
                onChange={(e) => setSearchChat(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white outline-none focus:border-[#ee4d2d]"
              />
              <AiOutlineSearch className="absolute left-3 top-2 text-gray-400" size={15} />
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-xs">
                Chưa có cuộc trò chuyện nào từ người mua
              </div>
            ) : (
              filteredConversations.map((item, index) => (
                <MessageList
                  data={item}
                  key={index}
                  index={index}
                  setOpen={setOpen}
                  setCurrentChat={setCurrentChat}
                  currentChat={currentChat}
                  me={seller._id}
                  setUserData={setUserData}
                  online={onlineCheck(item)}
                  setActiveStatus={setActiveStatus}
                />
              ))
            )}
          </div>
        </div>

        {/* Right Side: Chat Window */}
        <div
          className={`flex-1 flex flex-col bg-[#fafafa] ${
            !open ? "hidden 800px:flex" : "flex"
          }`}
        >
          {open && currentChat ? (
            <SellerInbox
              setOpen={setOpen}
              newMessage={newMessage}
              setNewMessage={setNewMessage}
              sendMessageHandler={sendMessageHandler}
              messages={messages}
              messagesContainerRef={messagesContainerRef}
              hasMoreMessages={hasMoreMessages}
              loadingOlderMessages={loadingOlderMessages}
              loadOlderMessages={loadOlderMessages}
              sellerId={seller._id}
              userData={userData}
              activeStatus={activeStatus}
              scrollRef={scrollRef}
              handleImageUpload={handleImageUpload}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gray-50/50">
              <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mb-4 text-[#ee4d2d] shadow-xs">
                <span className="text-3xl">💬</span>
              </div>
              <h3 className="text-lg font-bold text-gray-800">
                Shopee Seller Chat Centre
              </h3>
              <p className="text-xs text-gray-500 max-w-sm mt-1 leading-relaxed">
                Chọn một hội thoại bên danh sách để phản hồi thắc mắc và tư vấn sản phẩm cho người mua.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const MessageList = ({
  data,
  index,
  setOpen,
  setCurrentChat,
  currentChat,
  me,
  setUserData,
  online,
  setActiveStatus,
}) => {
  const [user, setUser] = useState(null);
  const isSelected = currentChat?._id === data._id;

  useEffect(() => {
    const userId = data.members.find((u) => u !== me);

    const getUser = async () => {
      try {
        const res = await axios.get(`${server}/user/user-info/${userId}`);
        setUser(res.data.user);
      } catch (error) {
        console.log(error);
      }
    };
    if (userId) {
      getUser();
    }
  }, [me, data]);

  const getAvatarUrl = (userObj) => {
    if (!userObj?.avatar) return "https://cdn-icons-png.flaticon.com/512/149/149071.png";
    let avatar = userObj.avatar;
    if (avatar.startsWith("http://") || avatar.startsWith("https://")) return avatar;
    return `${backend_url}${avatar.replace(/^\/+/, "")}`;
  };

  return (
    <div
      className={`p-3 flex items-center gap-3 cursor-pointer transition-colors border-l-4 ${
        isSelected
          ? "bg-orange-50/90 border-[#ee4d2d]"
          : "bg-white border-transparent hover:bg-gray-50"
      }`}
      onClick={() => {
        setOpen(true);
        setCurrentChat(data);
        setUserData(user);
        setActiveStatus(online);
      }}
    >
      <div className="relative shrink-0">
        <img
          src={getAvatarUrl(user)}
          alt={user?.name || "Khách hàng"}
          className="w-11 h-11 rounded-full object-cover border border-gray-200 bg-gray-100"
          onError={(e) => {
            e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png";
          }}
        />
        <div
          className={`w-3 h-3 rounded-full absolute bottom-0 right-0 border-2 border-white ${
            online ? "bg-emerald-500" : "bg-gray-300"
          }`}
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-gray-800 truncate">
            {user?.name || "Khách hàng Shopee"}
          </h4>
          <span className="text-[10px] text-gray-400 shrink-0">
            {data?.updatedAt ? format(data.updatedAt) : ""}
          </span>
        </div>
        <p className="text-xs text-gray-500 truncate mt-0.5">
          {data?.lastMessageId === me ? (
            <span className="text-gray-400 font-medium">Bạn: </span>
          ) : null}
          {data?.lastMessage || "Đã mở cuộc trò chuyện"}
        </p>
      </div>
    </div>
  );
};

const SellerInbox = ({
  scrollRef,
  setOpen,
  newMessage,
  setNewMessage,
  sendMessageHandler,
  messages,
  messagesContainerRef,
  hasMoreMessages,
  loadingOlderMessages,
  loadOlderMessages,
  sellerId,
  userData,
  activeStatus,
  handleImageUpload,
}) => {
  const getAvatarUrl = (userObj) => {
    if (!userObj?.avatar) return "https://cdn-icons-png.flaticon.com/512/149/149071.png";
    let avatar = userObj.avatar;
    if (avatar.startsWith("http://") || avatar.startsWith("https://")) return avatar;
    return `${backend_url}${avatar.replace(/^\/+/, "")}`;
  };

  const getImageUrl = (imgStr) => {
    if (!imgStr) return "";
    if (typeof imgStr === "string") {
      if (imgStr.startsWith("http://") || imgStr.startsWith("https://")) return imgStr;
      return `${backend_url}${imgStr.replace(/^\/+/, "")}`;
    }
    return "";
  };

  return (
    <div className="w-full flex-1 flex flex-col justify-between overflow-hidden">
      {/* Active Chat Header */}
      <div className="p-3 px-4 bg-white border-b border-gray-200 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setOpen(false)}
            className="800px:hidden text-gray-600 hover:text-[#ee4d2d]"
          >
            <span className="text-lg font-bold">←</span>
          </button>
          <div className="relative">
            <img
              src={getAvatarUrl(userData)}
              alt={userData?.name}
              className="w-10 h-10 rounded-full object-cover border border-gray-200"
              onError={(e) => {
                e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png";
              }}
            />
            <div
              className={`w-2.5 h-2.5 rounded-full absolute bottom-0 right-0 border-2 border-white ${
                activeStatus ? "bg-emerald-500" : "bg-gray-300"
              }`}
            />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-800">{userData?.name || "Người mua Shopee"}</h3>
            <p className="text-[11px] text-gray-400">
              {activeStatus ? (
                <span className="text-emerald-600 font-semibold">• Đang hoạt động</span>
              ) : (
                "Ngoại tuyến"
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Messages Feed */}
      <div
        ref={messagesContainerRef}
        className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#f8fafc]"
      >
        {hasMoreMessages && (
          <button
            type="button"
            onClick={loadOlderMessages}
            disabled={loadingOlderMessages}
            className="block mx-auto mb-3 text-sm text-blue-600 disabled:text-gray-400"
          >
            {loadingOlderMessages ? "Đang tải..." : "Tải tin nhắn cũ hơn"}
          </button>
        )}
        {messages && messages.length > 0 ? (
          messages.map((item, index) => {
            const isMe = item.sender === sellerId;
            return (
              <div
                key={index}
                ref={scrollRef}
                className={`flex gap-2.5 max-w-[80%] ${
                  isMe ? "ml-auto flex-row-reverse" : "mr-auto flex-row"
                }`}
              >
                {!isMe && (
                  <img
                    src={getAvatarUrl(userData)}
                    alt=""
                    className="w-8 h-8 rounded-full object-cover shrink-0 border border-gray-200 mt-1"
                  />
                )}

                <div className={`space-y-1 ${isMe ? "items-end text-right" : "items-start text-left"}`}>
                  {item.images && (
                    <img
                      src={getImageUrl(item.images)}
                      alt="Attachment"
                      className="w-56 h-56 object-cover rounded-lg border border-gray-200 shadow-xs mb-1"
                    />
                  )}

                  {item.text && (
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed max-w-md shadow-xs ${
                        isMe
                          ? "bg-[#ee4d2d] text-white rounded-br-xs"
                          : "bg-white text-gray-800 border border-gray-200 rounded-bl-xs"
                      }`}
                    >
                      {item.text}
                    </div>
                  )}

                  <p className="text-[10px] text-gray-400 px-1">
                    {item.createdAt ? format(item.createdAt) : ""}
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="h-full flex items-center justify-center text-gray-400 text-xs">
            Bắt đầu nhắn tin tư vấn với người mua...
          </div>
        )}
      </div>

      {/* Input Box */}
      <form
        onSubmit={sendMessageHandler}
        className="p-3 bg-white border-t border-gray-200 flex items-center gap-2"
      >
        <div>
          <input
            type="file"
            id="chat-image"
            className="hidden"
            onChange={handleImageUpload}
          />
          <label
            htmlFor="chat-image"
            className="p-2 text-gray-500 hover:text-[#ee4d2d] hover:bg-orange-50 rounded-full cursor-pointer transition flex items-center justify-center"
            title="Gửi hình ảnh"
          >
            <TfiGallery size={18} />
          </label>
        </div>

        <input
          type="text"
          placeholder="Nhập tin nhắn tư vấn khách hàng..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 outline-none focus:border-[#ee4d2d] focus:bg-white transition"
        />

        <button
          type="submit"
          disabled={!newMessage.trim()}
          className="p-2.5 bg-[#ee4d2d] hover:bg-[#d73211] disabled:opacity-40 text-white rounded-full transition shadow-xs cursor-pointer flex items-center justify-center shrink-0"
        >
          <AiOutlineSend size={16} />
        </button>
      </form>
    </div>
  );
};

export default DashboardMessages;
