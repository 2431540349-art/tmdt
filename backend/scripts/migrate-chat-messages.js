const path = require("path");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, "..", "config", ".env") });

const MONGO_URI =
  process.env.DB_URL || "mongodb://127.0.0.1:27017/multivendor";
const APPLY = process.argv.includes("--apply");
const BATCH_SIZE = 500;

function requireLocalDatabase(uri) {
  const parsed = new URL(uri);
  const hostname = parsed.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!["localhost", "127.0.0.1", "::1"].includes(hostname)) {
    throw new Error(
      "Chat migration is restricted to a local MongoDB URI; remote database was not modified."
    );
  }
  return decodeURIComponent(parsed.pathname.slice(1)) || "multivendor";
}

function toObjectId(value, field) {
  if (value instanceof mongoose.Types.ObjectId) return value;
  if (!mongoose.isValidObjectId(value)) {
    throw new Error(`Invalid ObjectId in ${field}: ${value}`);
  }
  return new mongoose.Types.ObjectId(value);
}

function normalizeMessage(message, conversationId) {
  const sender = message.sender || message.senderId;
  const createdAt = message.createdAt ? new Date(message.createdAt) : new Date();
  if (Number.isNaN(createdAt.getTime())) {
    throw new Error(`Invalid createdAt for message ${message._id || "(no id)"}`);
  }

  return {
    _id: message._id
      ? toObjectId(message._id, "message._id")
      : new mongoose.Types.ObjectId(),
    conversationId,
    sender: toObjectId(sender, "message.sender"),
    text: typeof message.text === "string" ? message.text : "",
    ...(typeof message.images === "string" && message.images
      ? { images: message.images }
      : {}),
    createdAt,
  };
}

async function backupCollection(database, collectionName, backupName) {
  const exists = await database.listCollections({ name: collectionName }).hasNext();
  if (!exists) return null;

  const source = database.collection(collectionName);
  const backup = database.collection(backupName);
  let batch = [];
  let copied = 0;
  for await (const document of source.find({})) {
    batch.push({ insertOne: { document } });
    if (batch.length === BATCH_SIZE) {
      await backup.bulkWrite(batch, { ordered: true });
      copied += batch.length;
      batch = [];
    }
  }
  if (batch.length) {
    await backup.bulkWrite(batch, { ordered: true });
    copied += batch.length;
  }
  return { name: backupName, documents: copied };
}

async function writeMessages(collection, messages) {
  if (!messages.length) return;
  const uniqueIds = [...new Set(messages.map((message) => String(message._id)))];
  await collection.bulkWrite(
    messages.map((message) => ({
      updateOne: {
        filter: { _id: message._id },
        update: { $setOnInsert: message },
        upsert: true,
      },
    })),
    { ordered: false }
  );
  const verifiedCount = await collection.countDocuments({
    _id: { $in: uniqueIds.map((id) => new mongoose.Types.ObjectId(id)) },
  });
  if (verifiedCount !== uniqueIds.length) {
    throw new Error("Chat message import verification failed.");
  }
}

async function migrate() {
  const databaseName = requireLocalDatabase(MONGO_URI);
  await mongoose.connect(MONGO_URI);
  const database = mongoose.connection.db;
  const conversations = database.collection("conversations");
  const oldMessages = database.collection("messages");
  const chatMessages = database.collection("chat_messages");
  const chatMessagesExists = await database
    .listCollections({ name: "chat_messages" })
    .hasNext();
  const conversationCount = await conversations.countDocuments();
  const legacyMessageCount = await oldMessages.countDocuments();
  const chatMessageCount = await chatMessages.countDocuments();
  const embeddedCount = await conversations.countDocuments({
    "messages.0": { $exists: true },
  });

  console.log(
    JSON.stringify(
      {
        database: databaseName,
        mode: APPLY ? "apply" : "dry-run",
        conversations: conversationCount,
        legacyMessageRecords: legacyMessageCount,
        chatMessageRecords: chatMessageCount,
        conversationsWithEmbeddedMessages: embeddedCount,
      },
      null,
      2
    )
  );
  if (!APPLY) {
    console.log("Dry run only. Re-run with --apply to back up and migrate chat data.");
    return;
  }

  const backupSuffix = Date.now();
  const backups = [];
  for (const collectionName of ["conversations", "messages", "chat_messages"]) {
    const backup = await backupCollection(
      database,
      collectionName,
      `_chat_backup_${backupSuffix}_${collectionName}`
    );
    if (backup) backups.push(backup);
  }
  console.log(`Created chat backups: ${JSON.stringify(backups)}`);

  const stageName = `_messages_migration_stage_${backupSuffix}`;
  const stagedMessages = database.collection(stageName);
  let batch = [];
  const flush = async () => {
    if (batch.length) {
      await writeMessages(stagedMessages, batch);
      batch = [];
    }
  };
  const queueMessage = async (message, conversationId) => {
    batch.push(normalizeMessage(message, conversationId));
    if (batch.length >= BATCH_SIZE) await flush();
  };

  for (const [collectionName, collection] of [
    ["messages", oldMessages],
    ["chat_messages", chatMessages],
  ]) {
    for await (const record of collection.find({})) {
      const conversationId = toObjectId(
        record.conversationId,
        `${collectionName}.conversationId`
      );
      const records = Array.isArray(record.messages) ? record.messages : [record];
      for (const message of records) {
        await queueMessage(message, conversationId);
      }
    }
  }

  for await (const conversation of conversations.find({})) {
    for (const message of conversation.messages || []) {
      await queueMessage(message, conversation._id);
    }
  }
  await flush();

  const messageCount = await stagedMessages.countDocuments();
  await stagedMessages.createIndex({
    conversationId: 1,
    createdAt: -1,
    _id: -1,
  });
  const indexes = await stagedMessages.indexes();
  if (
    !indexes.some(
      (index) =>
        index.key.conversationId === 1 &&
        index.key.createdAt === -1 &&
        index.key._id === -1
    )
  ) {
    throw new Error("Message pagination index verification failed.");
  }

  const previousMessagesName = `_messages_previous_${backupSuffix}`;
  const messagesExists = await database
    .listCollections({ name: "messages" })
    .hasNext();
  if (messagesExists) {
    await oldMessages.rename(previousMessagesName);
  }
  try {
    await stagedMessages.rename("messages");
  } catch (error) {
    const previousExists = await database
      .listCollections({ name: previousMessagesName })
      .hasNext();
    const currentExists = await database
      .listCollections({ name: "messages" })
      .hasNext();
    if (previousExists && !currentExists) {
      await database.collection(previousMessagesName).rename("messages");
    }
    throw error;
  }

  if (chatMessagesExists) {
    await chatMessages.drop();
  }
  await conversations.updateMany(
    {},
    { $unset: { messages: "", nextBucketNumber: "" } }
  );

  const remainingEmbedded = await conversations.countDocuments({
    "messages.0": { $exists: true },
  });
  if (remainingEmbedded !== 0) {
    throw new Error("Embedded message cleanup verification failed.");
  }

  console.log(
    JSON.stringify(
      {
        result: "success",
        messages: messageCount,
        legacyMessagesCollection: messagesExists ? previousMessagesName : null,
        chatMessagesCollectionRemoved: chatMessagesExists,
        backups,
      },
      null,
      2
    )
  );
}

migrate()
  .catch((error) => {
    console.error("Chat migration failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
