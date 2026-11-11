import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Header from "../components/Layout/Header";
import { useSelector } from "react-redux";
import socketIO from "socket.io-client";
import { format } from "timeago.js";
import { backend_url, server } from "../server";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { AiOutlineArrowRight, AiOutlineSend } from "../Assests/phosphorIcons";
import { TfiGallery } from "../Assests/phosphorIcons";
import styles from "../styles/styles";
import { fetchChatMessages } from "../utils/chatMessages";
import { getMediaUrl } from "../utils/mediaUrl";
const ENDPOINT = "http://localhost:4000/";
const socketId = socketIO(ENDPOINT, { transports: ["websocket"] });

const getAvatarUrl = (avatar) => {
  if (!avatar) return "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
  if (typeof avatar === "string") {
    if (
      avatar.startsWith("http://") ||
      avatar.startsWith("https://") ||
      avatar.startsWith("data:")
    ) {
      return avatar;
    }
    return `${backend_url}${avatar}`;
  }
  return "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
};

const UserInbox = () => {
  const { user } = useSelector((state) => state.user);
  const [conversations, setConversations] = useState([]);
  const [arrivalMessage, setArrivalMessage] = useState(null);
  const [currentChat, setCurrentChat] = useState();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [userData, setUserData] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [images, setImages] = useState();
  const [activeStatus, setActiveStatus] = useState(false);
  const [open, setOpen] = useState(false);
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
        const resonse = await axios.get(
          `${server}/conversation/get-all-conversation-user/${user?._id}`,
          {
            withCredentials: true,
          }
        );

        setConversations(resonse.data.conversations);
      } catch (error) {
        // console.log(error);
      }
    };
    getConversation();
  }, [user?._id]);

  useEffect(() => {
    const queryId = window.location.search
      ? window.location.search.replace("?", "").split("&")[0]
      : null;
    if (queryId && conversations && conversations.length > 0) {
      const foundChat = conversations.find((c) => c._id === queryId);
      if (foundChat) {
        setCurrentChat(foundChat);
        setOpen(true);
        const shopMemberId = foundChat.members.find((m) => m !== user?._id);
        if (shopMemberId) {
          axios
            .get(`${server}/shop/get-shop-info/${shopMemberId}`)
            .then((res) => {
              setUserData(res.data.shop);
            })
            .catch((err) => console.log(err));
        }
      }
    }
  }, [conversations, user]);

  useEffect(() => {
    if (user) {
      const userId = user?._id;
      socketId.emit("addUser", userId);
      socketId.on("getUsers", (data) => {
        setOnlineUsers(data);
      });
    }
  }, [user]);

  const onlineCheck = (chat) => {
    const chatMembers = chat.members.find((member) => member !== user?._id);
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
      if (!currentChat?._id) return;
      try {
        const response = await fetchChatMessages(currentChat._id);
        if (cancelled) return;
        setMessages((previous) => {
          const loadedMessageIds = new Set(
            (response.messages || []).map((message) => message._id)
          );
          const messagesReceivedWhileLoading = previous.filter(
            (message) => !loadedMessageIds.has(message._id)
          );
          return [...(response.messages || []), ...messagesReceivedWhileLoading];
        });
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

  // create new message
  const sendMessageHandler = async (e) => {
    e.preventDefault();

    const message = {
      sender: user._id,
      text: newMessage,
      conversationId: currentChat._id,
    };
    const receiverId = currentChat.members.find(
      (member) => member !== user?._id
    );

    try {
      if (newMessage !== "") {
        await axios
          .post(`${server}/message/create-new-message`, message)
          .then((res) => {
            setMessages((previous) => [...previous, res.data.message]);
            socketId.emit("sendMessage", {
              senderId: user?._id,
              receiverId,
              conversationId: currentChat._id,
              messageId: res.data.message._id,
              text: res.data.message.text,
              images: res.data.message.images,
              createdAt: res.data.message.createdAt,
            });
            updateLastMessage();
          })
          .catch((error) => {
            console.log(error);
          });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const updateLastMessage = async () => {
    socketId.emit("updateLastMessage", {
      lastMessage: newMessage,
      lastMessageId: user._id,
    });

    await axios
      .put(`${server}/conversation/update-last-message/${currentChat._id}`, {
        lastMessage: newMessage,
        lastMessageId: user._id,
      })
      .then((res) => {
        setConversations((previous) =>
          previous.map((conversation) =>
            conversation._id === currentChat._id
              ? res.data.conversation
              : conversation
          )
        );
        setNewMessage("");
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    setImages(file);
    imageSendingHandler(file);
  };

  const imageSendingHandler = async (e) => {
    const formData = new FormData();

    formData.append("images", e);
    formData.append("sender", user._id);
    formData.append("text", newMessage);
    formData.append("conversationId", currentChat._id);

    const receiverId = currentChat.members.find(
      (member) => member !== user._id
    );

    try {
      await axios
        .post(`${server}/message/create-new-message`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        })
        .then((res) => {
          setImages();
          setMessages((previous) => [...previous, res.data.message]);
          socketId.emit("sendMessage", {
            senderId: user._id,
            receiverId,
            conversationId: currentChat._id,
            messageId: res.data.message._id,
            text: res.data.message.text,
            images: res.data.message.images,
            createdAt: res.data.message.createdAt,
          });
          updateLastMessageForImage();
        });
    } catch (error) {
      console.log(error);
    }
  };

  const updateLastMessageForImage = async () => {
    await axios.put(
      `${server}/conversation/update-last-message/${currentChat._id}`,
      {
        lastMessage: "Photo",
        lastMessageId: user._id,
      }
    );
  };

  useEffect(() => {
    if (skipAutoScrollRef.current) {
      skipAutoScrollRef.current = false;
      return;
    }
    scrollRef.current?.scrollIntoView({ beahaviour: "smooth" });
  }, [messages]);

  return (
    <div className="w-full">
      {!open && (
        <>
          <Header />
          <h1 className="text-center text-[30px] py-3 font-Poppins">
            All Messages
          </h1>
          {/* All messages list */}
          {conversations &&
            conversations.map((item, index) => (
              <MessageList
                data={item}
                key={index}
                index={index}
                setOpen={setOpen}
                setCurrentChat={setCurrentChat}
                me={user?._id}
                setUserData={setUserData}
                userData={userData}
                online={onlineCheck(item)}
                setActiveStatus={setActiveStatus}
              />
            ))}
        </>
      )}

      {open && (
        <SellerInbox
          setOpen={setOpen}
          newMessage={newMessage}
          setNewMessage={setNewMessage}
          sendMessageHandler={sendMessageHandler}
          messages={messages}
          sellerId={user._id}
          userData={userData}
          activeStatus={activeStatus}
          scrollRef={scrollRef}
          messagesContainerRef={messagesContainerRef}
          hasMoreMessages={hasMoreMessages}
          loadingOlderMessages={loadingOlderMessages}
          loadOlderMessages={loadOlderMessages}
          handleImageUpload={handleImageUpload}
        />
      )}
    </div>
  );
};

const MessageList = ({
  data,
  index,
  setOpen,
  setCurrentChat,
  me,
  setUserData,
  userData,
  online,
  setActiveStatus,
}) => {
  const [active, setActive] = useState(0);
  const [user, setUser] = useState([]);
  const navigate = useNavigate();
  const handleClick = (id) => {
    navigate(`/inbox?${id}`);
    setOpen(true);
  };

  useEffect(() => {
    setActiveStatus(online);
    const userId = data.members.find((user) => user !== me);
    const getUser = async () => {
      try {
        const res = await axios.get(`${server}/shop/get-shop-info/${userId}`);

        setUser(res.data.shop);
      } catch (error) {
        console.log(error);
      }
    };
    getUser();
  }, [me, data]);

  return (
    <div
      className={`w-full flex p-3 px-3 ${
        active === index ? "bg-[#00000010]" : "bg-transparent"
      }  cursor-pointer`}
      onClick={(e) =>
        setActive(index) ||
        handleClick(data._id) ||
        setCurrentChat(data) ||
        setUserData(user) ||
        setActiveStatus(online)
      }
    >
      <div className="relative">
        <img
          src={
            user?.avatar?.startsWith("http") || user?.avatar?.startsWith("data:")
              ? user?.avatar
              : `${backend_url}${user?.avatar}`
          }
          alt=""
          className="w-[50px] h-[50px] rounded-full object-cover"
        />
        {online ? (
          <div className="w-[12px] h-[12px] bg-green-400 rounded-full absolute top-[2px] right-[2px]" />
        ) : (
          <div className="w-[12px] h-[12px] bg-[#c7b9b9] rounded-full absolute top-[2px] right-[2px]" />
        )}
      </div>
      <div className="pl-3">
        <h1 className="text-[18px]">{userData?.name}</h1>
        <p className="text-[16px] text-[#000c]">
          {data?.lastMessageId !== userData?._id
            ? "You:"
            : userData?.name.split(" ")[0] + ": "}{" "}
          {data?.lastMessage}
        </p>
      </div>
    </div>
  );
};

const SellerInbox = ({
  setOpen,
  newMessage,
  setNewMessage,
  sendMessageHandler,
  messages,
  sellerId,
  userData,
  activeStatus,
  scrollRef,
  messagesContainerRef,
  hasMoreMessages,
  loadingOlderMessages,
  loadOlderMessages,
  handleImageUpload,
}) => {
  return (
    <div className="w-[full] min-h-full flex flex-col justify-between p-5">
      {/* message header */}
      <div className="w-full flex p-3 items-center justify-between bg-slate-200">
        <div className="flex">
          <img
            src={getAvatarUrl(userData?.avatar)}
            alt=""
            className="w-[60px] h-[60px] rounded-full object-cover border border-gray-300"
          />
          <div className="pl-3">
            <h1 className="text-[18px] font-[600]">{userData?.name}</h1>
            <h1>{activeStatus ? "Active Now" : ""}</h1>
          </div>
        </div>
        <AiOutlineArrowRight
          size={20}
          className="cursor-pointer"
          onClick={() => setOpen(false)}
        />
      </div>

      {/* messages */}
      <div
        ref={messagesContainerRef}
        className="px-3 h-[75vh] py-3 overflow-y-scroll"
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
        {messages &&
          messages.map((item, index) => (
            <div
              key={item._id || index}
              className={`flex w-full my-2 ${
                item.sender === sellerId ? "justify-end" : "justify-start"
              }`}
              ref={scrollRef}
            >
              {item.sender !== sellerId && (
                <img
                  src={getAvatarUrl(userData?.avatar)}
                  className="w-[40px] h-[40px] rounded-full mr-3 object-cover border border-gray-300"
                  alt=""
                />
              )}
              {item.images && (
                <img
                  src={getMediaUrl(item.images)}
                  className="w-[300px] h-[300px] object-cover rounded-[10px] ml-2 mb-2"
                  alt=""
                />
              )}
              {item.text !== "" && (
                <div>
                  <div
                    className={`w-max p-2 rounded ${
                      item.sender === sellerId ? "bg-[#000]" : "bg-[#38c776]"
                    } text-[#fff] h-min`}
                  >
                    <p>{item.text}</p>
                  </div>

                  <p className="text-[12px] text-[#000000d3] pt-1">
                    {format(item.createdAt)}
                  </p>
                </div>
              )}
            </div>
          ))}
      </div>

      {/* send message input */}
      <form
        className="p-3 relative w-full flex justify-between items-center"
        onSubmit={sendMessageHandler}
      >
        <div className="w-[30px]">
          <input
            type="file"
            name=""
            id="image"
            className="hidden"
            onChange={handleImageUpload}
          />
          <label htmlFor="image">
            <TfiGallery className="cursor-pointer" size={20} />
          </label>
        </div>
        <div className="w-full">
          <input
            type="text"
            required
            placeholder="Enter your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className={`${styles.input}`}
          />
          <input type="submit" value="Send" className="hidden" id="send" />
          <label htmlFor="send">
            <AiOutlineSend
              size={20}
              className="absolute right-4 top-5 cursor-pointer"
            />
          </label>
        </div>
      </form>
    </div>
  );
};

export default UserInbox;
